(function(){let h=null;function T(e,t){h&&(h.remove(),h=null);const o=document.createElement("div");o.id="thinknotes-toast";const i=o.attachShadow({mode:"closed"}),a=e.length>100?e.slice(0,100)+"...":e;i.innerHTML=`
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
        <div class="preview">${k(a)}</div>
      </div>
      <div class="actions">
        <button class="btn btn-cancel" id="tn-cancel">取消</button>
        <button class="btn btn-save" id="tn-save">保存</button>
      </div>
    </div>
  `,document.body.appendChild(o),h=o,i.getElementById("tn-save").addEventListener("click",()=>{chrome.runtime.sendMessage({action:"SAVE_NOTE",payload:{type:"text",content:e,...t}}),r()}),i.getElementById("tn-cancel").addEventListener("click",r);const l=setTimeout(r,8e3);function r(){clearTimeout(l),h===o&&(o.remove(),h=null)}}function w(e,t=!0){const o=document.getElementById("thinknotes-result-toast");o&&o.remove();const i=document.createElement("div");i.id="thinknotes-result-toast";const a=i.attachShadow({mode:"closed"}),l=t?"#10b981":"#ef4444";a.innerHTML=`
    <style>
      .toast {
        position: fixed;
        bottom: 24px;
        right: 24px;
        background: ${l};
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
      ${k(e)}
    </div>
  `,document.body.appendChild(i),setTimeout(()=>i.remove(),2500)}function k(e){const t=document.createElement("div");return t.textContent=e,t.innerHTML}let d=null;function z(){if(d)return;d=document.createElement("div"),d.id="thinknotes-screenshot-overlay";const e=d.attachShadow({mode:"closed"});e.innerHTML=`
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
  `,document.body.appendChild(d);const t=e.getElementById("tn-canvas"),o=e.getElementById("tn-selection"),i=e.getElementById("tn-hint"),a=e.getElementById("tn-size"),l=e.querySelector(".overlay"),r=window.devicePixelRatio||1;t.width=window.innerWidth*r,t.height=window.innerHeight*r,t.style.width=window.innerWidth+"px",t.style.height=window.innerHeight+"px";const c=t.getContext("2d");c.scale(r,r),c.fillStyle="rgba(0, 0, 0, 0.3)",c.fillRect(0,0,window.innerWidth,window.innerHeight);let x=!1,u=0,g=0;function E(n,p,f,s){c.clearRect(0,0,window.innerWidth,window.innerHeight),c.fillStyle="rgba(0, 0, 0, 0.3)",c.fillRect(0,0,window.innerWidth,window.innerHeight),c.clearRect(n,p,f,s),o.style.display="block",o.style.left=n+"px",o.style.top=p+"px",o.style.width=f+"px",o.style.height=s+"px",a.style.display="block",a.style.left=n+"px",a.style.top=p+s+8+"px",a.textContent=`${Math.round(f)} × ${Math.round(s)}`}l.addEventListener("mousedown",n=>{x=!0,u=n.clientX,g=n.clientY,i.style.opacity="0"}),l.addEventListener("mousemove",n=>{if(!x)return;const p=Math.min(u,n.clientX),f=Math.min(g,n.clientY),s=Math.abs(n.clientX-u),m=Math.abs(n.clientY-g);E(p,f,s,m)}),l.addEventListener("mouseup",n=>{if(!x)return;x=!1;const p=Math.min(u,n.clientX),f=Math.min(g,n.clientY),s=Math.abs(n.clientX-u),m=Math.abs(n.clientY-g);if(s<10||m<10){v();return}const S={x:p,y:f,width:s,height:m},M={devicePixelRatio:window.devicePixelRatio||1,url:window.location.href,title:document.title,favicon:L()};v(),chrome.runtime.sendMessage({action:"CAPTURE_SCREENSHOT",payload:{rect:S,...M}})});function b(n){n.key==="Escape"&&(v(),document.removeEventListener("keydown",b))}document.addEventListener("keydown",b);function v(){document.removeEventListener("keydown",b),d&&(d.remove(),d=null)}}function L(){const e=document.querySelector('link[rel="icon"], link[rel="shortcut icon"], link[rel~="icon"]');return(e==null?void 0:e.href)||`${window.location.origin}/favicon.ico`}function R(){const e=document.querySelector('link[rel="icon"], link[rel="shortcut icon"], link[rel~="icon"]');return(e==null?void 0:e.href)||`${window.location.origin}/favicon.ico`}let y=!0;chrome.storage.local.get("settings",e=>{e.settings&&(y=e.settings.copyDetection!==!1)});chrome.storage.onChanged.addListener(e=>{var t;(t=e.settings)!=null&&t.newValue&&(y=e.settings.newValue.copyDetection!==!1)});document.addEventListener("copy",()=>{if(!y)return;const e=window.getSelection();if(!e)return;const t=e.toString().trim();t&&T(t,{url:window.location.href,title:document.title,favicon:R()})});chrome.runtime.onMessage.addListener(e=>{switch(e.action){case"ENTER_SCREENSHOT_MODE":z();break;case"NOTE_SAVED":w("已保存到 ThinkNotes");break;case"SCREENSHOT_SAVED":w("截图已保存到 ThinkNotes");break}});
})()
