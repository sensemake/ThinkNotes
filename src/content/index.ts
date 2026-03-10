import { showSaveToast, showResultToast } from './toast';
import { startScreenshot } from './screenshot';

function getFavicon(): string {
  const link = document.querySelector<HTMLLinkElement>(
    'link[rel="icon"], link[rel="shortcut icon"], link[rel~="icon"]'
  );
  return link?.href || `${window.location.origin}/favicon.ico`;
}

let copyDetectionEnabled = true;

chrome.storage.local.get('settings', (result) => {
  if (result.settings) {
    copyDetectionEnabled = result.settings.copyDetection !== false;
  }
});

chrome.storage.onChanged.addListener((changes) => {
  if (changes.settings?.newValue) {
    copyDetectionEnabled = changes.settings.newValue.copyDetection !== false;
  }
});

document.addEventListener('copy', () => {
  if (!copyDetectionEnabled) return;

  const selection = window.getSelection();
  if (!selection) return;

  const text = selection.toString().trim();
  if (!text) return;

  showSaveToast(text, {
    url: window.location.href,
    title: document.title,
    favicon: getFavicon(),
  });
});

chrome.runtime.onMessage.addListener((message) => {
  switch (message.action) {
    case 'ENTER_SCREENSHOT_MODE':
      startScreenshot();
      break;
    case 'NOTE_SAVED':
      showResultToast('已保存到 ThinkNotes');
      break;
    case 'SCREENSHOT_SAVED':
      showResultToast('截图已保存到 ThinkNotes');
      break;
  }
});
