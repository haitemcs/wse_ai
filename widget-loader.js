(function () {
  const script = document.currentScript;
  const widgetUrl = script?.dataset.widgetUrl || "/embed";
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", "Open English consultant");
  button.textContent = "✳";
  button.style.cssText = "position:fixed;right:26px;bottom:24px;width:62px;height:62px;border:0;border-radius:50%;background:#c51f3b;color:#fff;font-size:27px;box-shadow:0 10px 30px #39101b35;cursor:pointer;z-index:2147483000";
  const panel = document.createElement("div");
  panel.style.cssText = "display:none;position:fixed;right:26px;bottom:100px;width:min(390px,calc(100vw - 32px));height:min(640px,calc(100vh - 125px));background:#fff;border:1px solid #eee;border-radius:14px;overflow:hidden;box-shadow:0 18px 60px #20151d30;z-index:2147483000";
  const frame = document.createElement("iframe");
  frame.title = "AI English Consultant";
  frame.src = widgetUrl;
  frame.style.cssText = "width:100%;height:100%;border:0";
  frame.allow = "clipboard-write";
  panel.appendChild(frame);
  button.addEventListener("click", () => {
    const open = panel.style.display !== "block";
    panel.style.display = open ? "block" : "none";
    button.textContent = open ? "×" : "✳";
    button.setAttribute("aria-expanded", String(open));
  });
  document.body.appendChild(panel);
  document.body.appendChild(button);
  window.WSEConsultant = {open: () => {
    panel.style.display = "block";
    button.textContent = "×";
    button.setAttribute("aria-expanded","true");
  }};
})();