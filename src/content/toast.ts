let currentToast: HTMLElement | null = null;

interface PageInfo {
  url: string;
  title: string;
  favicon: string;
}

export function showSaveToast(text: string, pageInfo: PageInfo) {
  if (currentToast) {
    currentToast.remove();
    currentToast = null;
  }

  const container = document.createElement('div');
  container.id = 'thinknotes-toast';

  const shadow = container.attachShadow({ mode: 'closed' });
  const previewText = text.length > 100 ? text.slice(0, 100) + '...' : text;

  shadow.innerHTML = `
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      .toast-container {
        position: fixed;
        bottom: 24px;
        right: 24px;
        width: 340px;
        background: #fff;
        border-radius: 12px;
        box-shadow: 0 8px 30px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.08);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
        z-index: 2147483647;
        animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        overflow: hidden;
        border: 1px solid rgba(0,0,0,0.06);
      }
      .header {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px 16px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: #fff;
      }
      .header svg { width: 18px; height: 18px; flex-shrink: 0; }
      .header-title { font-size: 13px; font-weight: 600; }
      .body { padding: 12px 16px; }
      .preview {
        font-size: 13px;
        color: #374151;
        line-height: 1.5;
        background: #f9fafb;
        padding: 8px 12px;
        border-radius: 6px;
        border-left: 3px solid #667eea;
        max-height: 80px;
        overflow: hidden;
        word-break: break-word;
      }
      .actions {
        display: flex;
        gap: 8px;
        padding: 8px 16px 12px;
        justify-content: flex-end;
      }
      .btn {
        padding: 6px 16px;
        border-radius: 6px;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        border: none;
        transition: all 0.15s ease;
        font-family: inherit;
      }
      .btn-save {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: #fff;
      }
      .btn-save:hover { opacity: 0.9; transform: translateY(-1px); }
      .btn-cancel { background: #f3f4f6; color: #6b7280; }
      .btn-cancel:hover { background: #e5e7eb; }
      @keyframes slideUp {
        from { transform: translateY(20px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }
    </style>
    <div class="toast-container">
      <div class="header">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
        </svg>
        <span class="header-title">保存到 ThinkNotes？</span>
      </div>
      <div class="body">
        <div class="preview">${escapeHtml(previewText)}</div>
      </div>
      <div class="actions">
        <button class="btn btn-cancel" id="tn-cancel">取消</button>
        <button class="btn btn-save" id="tn-save">保存</button>
      </div>
    </div>
  `;

  document.body.appendChild(container);
  currentToast = container;

  shadow.getElementById('tn-save')!.addEventListener('click', () => {
    chrome.runtime.sendMessage({
      action: 'SAVE_NOTE',
      payload: { type: 'text', content: text, ...pageInfo },
    });
    dismiss();
  });

  shadow.getElementById('tn-cancel')!.addEventListener('click', dismiss);

  const autoTimer = setTimeout(dismiss, 8000);

  function dismiss() {
    clearTimeout(autoTimer);
    if (currentToast === container) {
      container.remove();
      currentToast = null;
    }
  }
}

export function showResultToast(message: string, success = true) {
  const existing = document.getElementById('thinknotes-result-toast');
  if (existing) existing.remove();

  const container = document.createElement('div');
  container.id = 'thinknotes-result-toast';

  const shadow = container.attachShadow({ mode: 'closed' });
  const bg = success ? '#10b981' : '#ef4444';

  shadow.innerHTML = `
    <style>
      .toast {
        position: fixed;
        bottom: 24px;
        right: 24px;
        background: ${bg};
        color: #fff;
        padding: 12px 20px;
        border-radius: 8px;
        font-size: 14px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 2147483647;
        animation: slideIn 0.3s ease, fadeOut 0.3s ease 2s forwards;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      svg { width: 18px; height: 18px; }
      @keyframes slideIn {
        from { transform: translateY(20px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }
      @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
      }
    </style>
    <div class="toast">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
      ${escapeHtml(message)}
    </div>
  `;

  document.body.appendChild(container);
  setTimeout(() => container.remove(), 2500);
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
