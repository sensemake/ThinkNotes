let overlay: HTMLElement | null = null;

export function startScreenshot() {
  if (overlay) return;

  overlay = document.createElement('div');
  overlay.id = 'thinknotes-screenshot-overlay';

  const shadow = overlay.attachShadow({ mode: 'closed' });

  shadow.innerHTML = `
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      .overlay {
        position: fixed;
        top: 0; left: 0;
        width: 100vw; height: 100vh;
        z-index: 2147483647;
        cursor: crosshair;
        user-select: none;
      }
      canvas {
        position: absolute;
        top: 0; left: 0;
        width: 100%; height: 100%;
      }
      .selection {
        position: absolute;
        border: 2px solid #667eea;
        background: transparent;
        display: none;
        pointer-events: none;
      }
      .size-label {
        position: absolute;
        background: #667eea;
        color: #fff;
        padding: 2px 8px;
        border-radius: 4px;
        font-size: 12px;
        font-family: monospace;
        pointer-events: none;
        white-space: nowrap;
        display: none;
      }
      .hint {
        position: fixed;
        top: 50%; left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0, 0, 0, 0.75);
        color: #fff;
        padding: 14px 28px;
        border-radius: 10px;
        font-size: 14px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        pointer-events: none;
        transition: opacity 0.2s;
        text-align: center;
        line-height: 1.6;
      }
      .hint kbd {
        background: rgba(255,255,255,0.15);
        padding: 2px 6px;
        border-radius: 4px;
        font-size: 12px;
      }
    </style>
    <div class="overlay">
      <canvas id="tn-canvas"></canvas>
      <div class="selection" id="tn-selection"></div>
      <div class="size-label" id="tn-size"></div>
      <div class="hint" id="tn-hint">
        拖拽选择截图区域<br/>
        按 <kbd>ESC</kbd> 取消
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const canvas = shadow.getElementById('tn-canvas') as HTMLCanvasElement;
  const selection = shadow.getElementById('tn-selection') as HTMLElement;
  const hint = shadow.getElementById('tn-hint') as HTMLElement;
  const sizeLabel = shadow.getElementById('tn-size') as HTMLElement;
  const overlayEl = shadow.querySelector('.overlay') as HTMLElement;

  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.width = window.innerWidth + 'px';
  canvas.style.height = window.innerHeight + 'px';

  const ctx = canvas.getContext('2d')!;
  ctx.scale(dpr, dpr);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

  let isDrawing = false;
  let startX = 0;
  let startY = 0;

  function redraw(x: number, y: number, w: number, h: number) {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.clearRect(x, y, w, h);

    selection.style.display = 'block';
    selection.style.left = x + 'px';
    selection.style.top = y + 'px';
    selection.style.width = w + 'px';
    selection.style.height = h + 'px';

    sizeLabel.style.display = 'block';
    sizeLabel.style.left = x + 'px';
    sizeLabel.style.top = (y + h + 8) + 'px';
    sizeLabel.textContent = `${Math.round(w)} × ${Math.round(h)}`;
  }

  overlayEl.addEventListener('mousedown', (e: MouseEvent) => {
    isDrawing = true;
    startX = e.clientX;
    startY = e.clientY;
    hint.style.opacity = '0';
  });

  overlayEl.addEventListener('mousemove', (e: MouseEvent) => {
    if (!isDrawing) return;
    const x = Math.min(startX, e.clientX);
    const y = Math.min(startY, e.clientY);
    const w = Math.abs(e.clientX - startX);
    const h = Math.abs(e.clientY - startY);
    redraw(x, y, w, h);
  });

  overlayEl.addEventListener('mouseup', (e: MouseEvent) => {
    if (!isDrawing) return;
    isDrawing = false;

    const x = Math.min(startX, e.clientX);
    const y = Math.min(startY, e.clientY);
    const w = Math.abs(e.clientX - startX);
    const h = Math.abs(e.clientY - startY);

    if (w < 10 || h < 10) {
      cleanup();
      return;
    }

    const rect = { x, y, width: w, height: h };
    const pageInfo = {
      devicePixelRatio: window.devicePixelRatio || 1,
      url: window.location.href,
      title: document.title,
      favicon: getFavicon(),
    };

    cleanup();

    chrome.runtime.sendMessage({
      action: 'CAPTURE_SCREENSHOT',
      payload: { rect, ...pageInfo },
    });
  });

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      cleanup();
      document.removeEventListener('keydown', onKeyDown);
    }
  }
  document.addEventListener('keydown', onKeyDown);

  function cleanup() {
    document.removeEventListener('keydown', onKeyDown);
    if (overlay) {
      overlay.remove();
      overlay = null;
    }
  }
}

function getFavicon(): string {
  const link = document.querySelector<HTMLLinkElement>(
    'link[rel="icon"], link[rel="shortcut icon"], link[rel~="icon"]'
  );
  return link?.href || `${window.location.origin}/favicon.ico`;
}
