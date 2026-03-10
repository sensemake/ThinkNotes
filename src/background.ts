import { db, type NoteRecord } from './storage/db';

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'save-selection',
    title: '保存选中文字到 ThinkNotes',
    contexts: ['selection'],
  });

  chrome.contextMenus.create({
    id: 'take-screenshot',
    title: '截图保存到 ThinkNotes',
    contexts: ['page', 'image', 'video'],
  });

  chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch(console.error);
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab?.id) return;

  if (info.menuItemId === 'save-selection' && info.selectionText) {
    const note: NoteRecord = {
      type: 'text',
      content: info.selectionText,
      url: tab.url || '',
      title: tab.title || '',
      favicon: tab.favIconUrl || '',
      tags: [],
      createdAt: new Date(),
    };
    await db.notes.add(note);
    chrome.tabs.sendMessage(tab.id, { action: 'NOTE_SAVED' });
  }

  if (info.menuItemId === 'take-screenshot') {
    chrome.tabs.sendMessage(tab.id, { action: 'ENTER_SCREENSHOT_MODE' });
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'SAVE_NOTE') {
    const { type, content, url, title, favicon } = message.payload;
    const note: NoteRecord = {
      type,
      content,
      url,
      title,
      favicon,
      tags: [],
      createdAt: new Date(),
    };
    db.notes.add(note).then(() => {
      if (sender.tab?.id) {
        chrome.tabs.sendMessage(sender.tab.id, { action: 'NOTE_SAVED' });
      }
      sendResponse({ success: true });
    });
    return true;
  }

  if (message.action === 'CAPTURE_SCREENSHOT') {
    const { rect, devicePixelRatio, url, title, favicon } = message.payload;
    const tabId = sender.tab?.id;
    if (!tabId) return;

    setTimeout(async () => {
      try {
        const dataUrl = await chrome.tabs.captureVisibleTab(undefined, {
          format: 'png',
        });

        const response = await fetch(dataUrl);
        const blob = await response.blob();

        const sx = Math.round(rect.x * devicePixelRatio);
        const sy = Math.round(rect.y * devicePixelRatio);
        const sw = Math.round(rect.width * devicePixelRatio);
        const sh = Math.round(rect.height * devicePixelRatio);

        const bitmap = await createImageBitmap(blob, sx, sy, sw, sh);
        const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(bitmap, 0, 0);
        const croppedBlob = await canvas.convertToBlob({ type: 'image/png' });

        const note: NoteRecord = {
          type: 'screenshot',
          content: '',
          imageBlob: croppedBlob,
          url,
          title,
          favicon,
          tags: [],
          createdAt: new Date(),
        };
        await db.notes.add(note);
        chrome.tabs.sendMessage(tabId, { action: 'SCREENSHOT_SAVED' });
      } catch (err) {
        console.error('[ThinkNotes] Screenshot failed:', err);
      }
    }, 200);

    return true;
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'take-screenshot') {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    if (tab?.id) {
      chrome.tabs.sendMessage(tab.id, { action: 'ENTER_SCREENSHOT_MODE' });
    }
  }
});
