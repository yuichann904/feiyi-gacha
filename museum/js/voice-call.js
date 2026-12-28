/**
 * 非遗博物馆 · 语音讲解悬浮入口
 *
 * 用法：在页面底部引入 <script src="js/voice-call.js"></script>
 * 可选：data-fab-bottom="calc(76px + 20px + env(safe-area-inset-bottom))" 调整悬浮按钮高度
 *       （例如抽卡页底部有固定导航栏时抬高按钮，避免遮挡）。
 *
 * 点击悬浮按钮弹出通话面板，面板内加载 museum/voice/index.html（Coze 实时语音）。
 * 关闭面板会销毁 iframe，实时连接被断开，麦克风随之释放；再次打开即重新接通。
 */
(function () {
  "use strict";
  if (window.__feiyiVoiceCall) return;
  var script = document.currentScript;
  if (!script) return;
  window.__feiyiVoiceCall = true;

  // 通话页地址按脚本自身位置解析，大厅页与根目录页面（抽卡页）可共用同一脚本。
  var appSrc = new URL("../voice/index.html", script.src).href;
  var fabBottom = script.getAttribute("data-fab-bottom");

  var css = [
    // 悬浮按钮
    ".fv-fab{position:fixed;right:18px;bottom:calc(18px + env(safe-area-inset-bottom));z-index:55;",
    "display:inline-flex;align-items:center;gap:8px;height:50px;padding:0 18px 0 15px;border:1px solid #a5462f;",
    "border-radius:26px;background:linear-gradient(160deg,#b73726,#8f271d);color:#fff6dc;",
    'font:700 15px/1 Song,STSong,"Songti SC",SimSun,serif;letter-spacing:.1em;cursor:pointer;',
    "box-shadow:0 8px 20px #6b2a1a45,inset 0 0 0 2px #a02d1b,inset 0 0 0 3px #e6a569;",
    "transition:transform .18s ease,box-shadow .18s ease}",
    ".fv-fab:hover{transform:translateY(-2px);box-shadow:0 12px 26px #6b2a1a52,inset 0 0 0 2px #a02d1b,inset 0 0 0 3px #e6a569}",
    ".fv-fab:active{transform:none}",
    ".fv-fab svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}",
    ".fv-wave{position:absolute;inset:-4px;border:1px solid #a5462f80;border-radius:28px;pointer-events:none;",
    "animation:fv-pulse 2.6s ease-out infinite}",
    "@keyframes fv-pulse{0%{opacity:.75;transform:scale(1)}70%,100%{opacity:0;transform:scale(1.12)}}",

    // 弹层
    ".fv-overlay{position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:20px}",
    ".fv-overlay[hidden]{display:none}",
    ".fv-backdrop{position:absolute;inset:0;background:rgba(37,23,11,.55);backdrop-filter:blur(6px);",
    "animation:fv-fade .2s ease both}",
    ".fv-panel{position:relative;display:flex;flex-direction:column;width:min(420px,100%);",
    "height:min(780px,94svh);max-height:100%;background:#fcf6e9;border:1px solid #bc9359;border-radius:14px;",
    "overflow:hidden;box-shadow:0 26px 70px rgba(35,20,10,.45),inset 0 0 0 4px #f7ebd4;",
    "animation:fv-rise .28s cubic-bezier(.16,1,.3,1) both}",
    "@keyframes fv-fade{from{opacity:0}to{opacity:1}}",
    "@keyframes fv-rise{from{opacity:0;transform:translateY(16px) scale(.98)}to{opacity:1;transform:none}}",

    // 面板标题栏
    ".fv-head{flex:none;display:flex;align-items:center;gap:9px;padding:12px 12px 12px 16px;",
    "background:#faf3e6;border-bottom:1px solid #ddc7a2}",
    '.fv-head b{font:700 17px/1.2 Song,STSong,"Songti SC",SimSun,serif;letter-spacing:.1em;color:#33221a}',
    ".fv-head small{font-size:12px;color:#8a7157;letter-spacing:.02em}",
    ".fv-close{margin-left:auto;flex:none;width:32px;height:32px;border:1px solid #d6b899;border-radius:50%;",
    "background:#fff9ec;color:#a52c1c;display:grid;place-items:center;cursor:pointer;transition:background .2s}",
    ".fv-close:hover{background:#f6e3c9}",
    ".fv-close svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}",

    // 环境提示
    ".fv-warn{flex:none;margin:0;padding:8px 16px;background:#f7e3c9;color:#8a4a17;font-size:12.5px;",
    "line-height:1.55;border-bottom:1px solid #e2c79c}",
    ".fv-warn[hidden]{display:none}",

    // 通话区域
    ".fv-body{position:relative;flex:1;min-height:0;background:#fbf3f5}",
    ".fv-frame{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fbf3f5;",
    "opacity:0;transition:opacity .3s ease}",
    ".fv-body.ready .fv-frame{opacity:1}",
    ".fv-loading{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;",
    "justify-content:center;gap:14px;background:#fbf3f5;color:#8a7157;font-size:13.5px;letter-spacing:.06em}",
    ".fv-body.ready .fv-loading{display:none}",
    ".fv-dots{display:flex;gap:6px}",
    ".fv-dots i{width:8px;height:8px;border-radius:50%;background:#b73726;opacity:.3;",
    "animation:fv-bounce 1.2s ease-in-out infinite}",
    ".fv-dots i:nth-child(2){animation-delay:.15s}",
    ".fv-dots i:nth-child(3){animation-delay:.3s}",
    "@keyframes fv-bounce{0%,80%,100%{transform:scale(.7);opacity:.3}40%{transform:scale(1);opacity:1}}",

    // 小屏全屏显示
    "@media (max-width:600px){.fv-overlay{padding:0}",
    ".fv-panel{width:100%;height:100%;height:100dvh;border:0;border-radius:0;",
    "box-shadow:none;animation:fv-fade .2s ease both}",
    ".fv-fab{height:46px;padding:0 16px 0 13px;font-size:14px}}",
    "@media (max-width:380px){.fv-head small{display:none}}",
    "@media (prefers-reduced-motion:reduce){.fv-wave,.fv-backdrop,.fv-panel,.fv-dots i{animation:none}}"
  ].join("");

  var iconSound =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5v15M8 7.5v9M16 7.5v9M4 10.5v3M20 10.5v3"/></svg>';
  var iconClose =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M5 19 19 5"/></svg>';

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var fab = document.createElement("button");
  fab.type = "button";
  fab.className = "fv-fab";
  fab.setAttribute("aria-label", "打开语音讲解");
  fab.innerHTML = '<span class="fv-wave" aria-hidden="true"></span>' + iconSound + "<span>语音讲解</span>";
  if (fabBottom) fab.style.bottom = fabBottom;

  var overlay = document.createElement("div");
  overlay.className = "fv-overlay";
  overlay.hidden = true;
  overlay.innerHTML =
    '<div class="fv-backdrop" data-close></div>' +
    '<section class="fv-panel" role="dialog" aria-modal="true" aria-label="语音讲解">' +
    '<header class="fv-head"><b>语音讲解</b><small>与 AI 讲解员实时对话</small>' +
    '<button type="button" class="fv-close" aria-label="结束通话并关闭">' +
    iconClose +
    "</button></header>" +
    '<p class="fv-warn" hidden>当前页面不在 https 或 localhost 环境下打开，浏览器会拦截麦克风；' +
    "请用本地服务器（如 npx serve）或线上地址访问后再通话。</p>" +
    '<div class="fv-body"><div class="fv-loading"><span class="fv-dots"><i></i><i></i><i></i></span>' +
    "正在接通讲解员…</div></div></section>";

  document.body.appendChild(fab);
  document.body.appendChild(overlay);

  var closeBtn = overlay.querySelector(".fv-close");
  var bodyEl = overlay.querySelector(".fv-body");
  var warnEl = overlay.querySelector(".fv-warn");
  if (!window.isSecureContext || location.protocol === "file:") warnEl.hidden = false;

  var frame = null;
  var prevOverflow = null;

  function mountFrame() {
    frame = document.createElement("iframe");
    frame.className = "fv-frame";
    frame.title = "语音讲解";
    frame.allow = "microphone; autoplay; fullscreen; clipboard-write";
    frame.addEventListener("load", function () {
      if (frame === this) bodyEl.classList.add("ready");
    });
    frame.src = appSrc;
    bodyEl.appendChild(frame);
  }

  function open() {
    if (!overlay.hidden) return;
    prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    overlay.hidden = false;
    if (!frame) mountFrame();
    closeBtn.focus({ preventScroll: true });
  }

  function close() {
    if (overlay.hidden) return;
    overlay.hidden = true;
    document.documentElement.style.overflow = prevOverflow || "";
    bodyEl.classList.remove("ready");
    // 移除 iframe 即挂断：实时连接断开，麦克风释放。
    if (frame) {
      frame.remove();
      frame = null;
    }
    fab.focus({ preventScroll: true });
  }

  fab.addEventListener("click", open);
  closeBtn.addEventListener("click", close);
  overlay.addEventListener("click", function (event) {
    if (event.target.hasAttribute("data-close")) close();
  });
  document.addEventListener(
    "keydown",
    function (event) {
      if (event.key === "Escape" && !overlay.hidden) {
        event.stopPropagation();
        close();
      }
    },
    true
  );
})();
