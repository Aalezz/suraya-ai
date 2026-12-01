/* SURAYAI website assistant — chat widget.
 * Set the server address before this script loads:
 *   <script>window.SURAYAI_CHAT = { endpoint: "https://surayai-chat.<you>.workers.dev/chat" };</script>
 * With no endpoint (or if the server is down) the widget still works in guided mode
 * and hands visitors over to WhatsApp.
 */
(function () {
  "use strict";
  if (window.__surayaiChat) return;
  window.__surayaiChat = true;

  var CFG = window.SURAYAI_CHAT || {};
  var ENDPOINT = CFG.endpoint || "";
  var WA = "966564124426";
  var AR = (document.documentElement.lang || "ar").slice(0, 2) !== "en";
  var LANG = AR ? "ar" : "en";
  var STORE = "surayai-chat-" + LANG;

  var T = AR ? {
    name: "مساعد سُريا", status: "متصل الآن · يرد خلال ثوانٍ", open: "افتح المحادثة", close: "إغلاق المحادثة",
    placeholder: "اكتب رسالتك…", send: "إرسال", reset: "محادثة جديدة",
    hello: "أهلًا بك في **سُريا** 👋\nأنا المساعد الذكي. أقدر أعرّفك بخدماتنا، أساعدك تختار الحل المناسب، أو أوصلك بالفريق لعرض سعر أو حجز استشارة.",
    starters: ["وش خدماتكم؟", "ساعدني أختار الحل", "أبغى عرض سعر", "احجز استشارة"],
    teaser: "عندك فكرة؟ اسألني 👋",
    wa: "أرسلها عبر واتساب", waTitle: { quote: "طلب عرض سعر", booking: "حجز استشارة", lead: "فكرتك جاهزة للإرسال", question: "تواصل مع الفريق" },
    view: "شاهد التفاصيل", error: "صار خلل بسيط في الاتصال. تقدر تحاول مرة ثانية، أو تكلمنا مباشرة على واتساب.",
    busy: "فيه ضغط على المساعد الآن. جرّب بعد دقيقة، أو تواصل معنا على واتساب.",
    note: "مساعد ذكي — قد يخطئ أحيانًا. للتأكيد تواصل مع الفريق.", typing: "يكتب…"
  } : {
    name: "SURAYAI assistant", status: "Online · replies in seconds", open: "Open chat", close: "Close chat",
    placeholder: "Type your message…", send: "Send", reset: "New chat",
    hello: "Welcome to **SURAYAI** 👋\nI'm the AI assistant. I can walk you through our services, help you pick the right solution, or connect you with the team for a quote or a consultation.",
    starters: ["What do you offer?", "Help me choose", "I want a quote", "Book a consultation"],
    teaser: "Have an idea? Ask me 👋",
    wa: "Send on WhatsApp", waTitle: { quote: "Quote request", booking: "Consultation booking", lead: "Your idea is ready to send", question: "Contact the team" },
    view: "See details", error: "Something went wrong with the connection. Try again, or reach us directly on WhatsApp.",
    busy: "The assistant is busy right now. Try again in a minute, or reach us on WhatsApp.",
    note: "AI assistant — it can make mistakes. Confirm details with the team.", typing: "typing…"
  };

  var SERVICES = {
    portfolio: { i: 0, ar: ["موقع معرض أعمال", "للمصممين والمستقلين · 5–7 أيام"], en: ["Portfolio website", "For creatives & freelancers · 5–7 days"] },
    cv: { i: 1, ar: ["سيرة ذاتية ذكية", "صفحة + PDF بالعربي والإنجليزي · 2–3 أيام"], en: ["Smart CV", "Online page + PDF, AR & EN · 2–3 days"] },
    event: { i: 2, ar: ["موقع مناسبة ودعوة", "دعوة متحركة وتأكيد حضور · 3–5 أيام"], en: ["Event & invitation site", "Animated invite + RSVP · 3–5 days"] },
    creative: { i: 3, ar: ["استوديو المحتوى", "إعلانات وفيديو وكتابة وترجمة · 1–3 أيام"], en: ["Creative studio", "Ads, video, copy, translation · 1–3 days"] },
    chat: { i: 4, ar: ["المحادثة وخدمة العملاء", "شات بوت وواتساب وحجز ذكي · من أسبوع"], en: ["AI chat & customer service", "Chatbot, WhatsApp, smart booking · from 1 week"] },
    data: { i: 5, ar: ["البيانات والمستندات", "تحليل مستندات وتقارير ولوحات · من أسبوع"], en: ["Data & documents", "Documents, reports, dashboards · from 1 week"] },
    automation: { i: 6, ar: ["أتمتة الأعمال", "أتمتة المهام والبريد والتقارير · من أسبوع"], en: ["Business automation", "Tasks, email, reports · from 1 week"] },
    pkg_starter: { pkg: 1, ar: ["باقة STARTER", "للمتاجر والمطاعم"], en: ["STARTER package", "For shops & restaurants"] },
    pkg_business: { pkg: 1, ar: ["باقة BUSINESS", "للشركات الصغيرة"], en: ["BUSINESS package", "For small companies"] },
    pkg_clinic: { pkg: 1, ar: ["باقة CLINIC", "للعيادات والمراكز"], en: ["CLINIC package", "For clinics & medical centres"] }
  };

  /* ---------- styles ---------- */
  var css = "" +
    ".sx-root{--sx-bg:#0F1115;--sx-panel:#14171D;--sx-card:#1B1E26;--sx-line:#2A2E38;--sx-ink:#F3F1EC;--sx-mute:#A3A8B3;--sx-acc:#FF6A3D;--sx-acc2:#FF8A63;position:fixed;inset-block-end:20px;inset-inline-end:20px;z-index:2147483000;font-family:" + (AR ? "'IBM Plex Sans Arabic'," : "") + "Inter,system-ui,sans-serif;color:var(--sx-ink)}" +
    ".sx-root *{box-sizing:border-box}" +
    ".sx-fab{width:64px;height:64px;border-radius:20px;border:1px solid rgba(255,106,61,.6);background:linear-gradient(160deg,#232733,#14171D);box-shadow:0 14px 36px rgba(0,0,0,.5),0 0 0 6px rgba(255,106,61,.10);cursor:pointer;display:flex;align-items:center;justify-content:center;position:relative;transition:transform .25s}" +
    ".sx-fab:hover{transform:translateY(-3px) scale(1.03)}.sx-fab:focus-visible,.sx-root button:focus-visible,.sx-root a:focus-visible,.sx-root textarea:focus-visible{outline:2px solid var(--sx-acc2);outline-offset:3px}" +
    ".sx-fab .sx-ping{position:absolute;inset:-4px;border-radius:24px;border:2px solid rgba(255,106,61,.55);animation:sxPing 2.6s ease-out infinite}" +
    "@keyframes sxPing{0%{opacity:.9;transform:scale(.92)}100%{opacity:0;transform:scale(1.25)}}" +
    ".sx-dot{position:absolute;inset-block-start:-3px;inset-inline-end:-3px;width:14px;height:14px;border-radius:50%;background:#3DDC84;border:3px solid var(--sx-bg)}" +
    ".sx-teaser{position:absolute;inset-block-end:76px;inset-inline-end:0;background:var(--sx-ink);color:#15171C;font-weight:600;font-size:14px;padding:10px 14px;border-radius:14px;white-space:nowrap;box-shadow:0 12px 30px rgba(0,0,0,.35);animation:sxUp .4s ease both;cursor:pointer;border:0;font-family:inherit}" +
    ".sx-panel{position:absolute;inset-block-end:80px;inset-inline-end:0;width:390px;height:min(640px,calc(100vh - 120px));background:var(--sx-panel);border:1px solid var(--sx-line);border-radius:24px;box-shadow:0 30px 80px rgba(0,0,0,.6);display:flex;flex-direction:column;overflow:hidden;transform-origin:bottom " + (AR ? "left" : "right") + ";animation:sxOpen .35s cubic-bezier(.2,.8,.2,1) both}" +
    "@keyframes sxOpen{from{opacity:0;transform:perspective(900px) rotateX(14deg) translateY(24px) scale(.94)}to{opacity:1;transform:none}}" +
    "@keyframes sxUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}" +
    ".sx-head{display:flex;align-items:center;gap:12px;padding:14px 16px;background:linear-gradient(180deg,#1B1E26,#14171D);border-bottom:1px solid var(--sx-line)}" +
    ".sx-head b{display:block;font-size:16px}.sx-head small{display:flex;align-items:center;gap:6px;color:var(--sx-mute);font-size:12px}" +
    ".sx-head small:before{content:'';width:8px;height:8px;border-radius:50%;background:#3DDC84}" +
    ".sx-head .sx-sp{flex:1}.sx-ibtn{width:40px;height:40px;border-radius:12px;border:1px solid var(--sx-line);background:transparent;color:var(--sx-mute);cursor:pointer;display:flex;align-items:center;justify-content:center}" +
    ".sx-ibtn:hover{color:var(--sx-ink);border-color:#3A3F4B}" +
    ".sx-log::-webkit-scrollbar{width:8px}.sx-log::-webkit-scrollbar-track{background:transparent}.sx-log::-webkit-scrollbar-thumb{background:#2E333D;border-radius:8px}" +
    ".sx-log{scrollbar-width:thin;scrollbar-color:#2E333D transparent;flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth;overscroll-behavior:contain}" +
    ".sx-msg{max-width:86%;padding:10px 14px;border-radius:16px;font-size:15px;line-height:1.6;white-space:pre-wrap;word-wrap:break-word;animation:sxUp .3s ease both}" +
    ".sx-bot{align-self:flex-start;background:var(--sx-card);border:1px solid var(--sx-line);border-start-start-radius:4px}" +
    ".sx-me{align-self:flex-end;background:var(--sx-acc);color:#1A0C06;font-weight:500;border-start-end-radius:4px}" +
    ".sx-msg a{color:var(--sx-acc2)}.sx-me a{color:#1A0C06}.sx-msg ul{margin:4px 0;padding-inline-start:18px}" +
    ".sx-typing{align-self:flex-start;display:flex;gap:5px;padding:14px 16px;background:var(--sx-card);border:1px solid var(--sx-line);border-radius:16px;border-start-start-radius:4px}" +
    ".sx-typing i{width:7px;height:7px;border-radius:50%;background:var(--sx-acc2);animation:sxB 1.2s infinite ease-in-out}.sx-typing i:nth-child(2){animation-delay:.15s}.sx-typing i:nth-child(3){animation-delay:.3s}" +
    "@keyframes sxB{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-4px)}}" +
    ".sx-chips{display:flex;flex-wrap:wrap;gap:8px;align-self:stretch;animation:sxUp .3s ease both}" +
    ".sx-chip{border:1px solid rgba(255,106,61,.55);background:rgba(255,106,61,.08);color:var(--sx-ink);font-weight:600;font-size:14px;font-family:inherit;padding:8px 14px;border-radius:999px;cursor:pointer;min-height:38px}" +
    ".sx-chip:hover{background:rgba(255,106,61,.18)}" +
    ".sx-cards{display:flex;flex-direction:column;gap:8px;align-self:stretch;animation:sxUp .3s ease both}" +
    ".sx-card{display:flex;align-items:center;gap:12px;text-align:start;width:100%;background:var(--sx-card);border:1px solid var(--sx-line);border-radius:14px;padding:12px;color:var(--sx-ink);cursor:pointer;font-family:inherit}" +
    ".sx-card:hover{border-color:var(--sx-acc)}.sx-card .sx-ic{width:38px;height:38px;border-radius:10px;background:#2A1A14;display:flex;align-items:center;justify-content:center;flex:none}" +
    ".sx-card b{display:block;font-size:14px}.sx-card small{color:var(--sx-mute);font-size:12px}.sx-card em{margin-inline-start:auto;font-style:normal;color:var(--sx-acc2);font-size:12px;font-weight:600;white-space:nowrap}" +
    ".sx-wa{align-self:stretch;background:linear-gradient(160deg,#1E2A23,#16201B);border:1px solid #2E5A43;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:10px;animation:sxUp .3s ease both}" +
    ".sx-wa p{margin:0;font-size:13px;color:#BFD8C9;line-height:1.55;white-space:pre-wrap}.sx-wa b{font-size:14px}" +
    ".sx-wa a{display:flex;align-items:center;justify-content:center;gap:8px;background:#25D366;color:#0B2414;text-decoration:none;font-weight:700;font-size:15px;border-radius:12px;min-height:46px}" +
    ".sx-foot{border-top:1px solid var(--sx-line);padding:10px 12px 8px;background:#12141A}" +
    ".sx-form{display:flex;align-items:flex-end;gap:8px}" +
    ".sx-form textarea{flex:1;resize:none;max-height:120px;min-height:46px;background:var(--sx-card);border:1px solid var(--sx-line);border-radius:14px;color:var(--sx-ink);font-size:16px;line-height:1.45;font-family:inherit;padding:11px 14px}" +
    ".sx-form textarea:focus{border-color:var(--sx-acc);outline:none}" +
    ".sx-send{width:46px;height:46px;border-radius:14px;border:0;background:var(--sx-acc);color:#1A0C06;cursor:pointer;display:flex;align-items:center;justify-content:center;flex:none}" +
    ".sx-send:disabled{opacity:.45;cursor:default}.sx-note{margin:6px 2px 0;font-size:11px;color:#7D838F;text-align:center}" +
    "@media (max-width:520px){.sx-root{inset-block-end:14px;inset-inline-end:14px}.sx-panel{position:fixed;inset:0;width:auto;height:auto;border-radius:0;border:0}.sx-open .sx-fab,.sx-open .sx-teaser{display:none}}" +
    "@media (prefers-reduced-motion:reduce){.sx-root *{animation:none!important;transition:none!important}}";

  var LOGO = '<svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="sxg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC7AE"/><stop offset="1" stop-color="#FF5A2A"/></linearGradient></defs><rect x="6" y="6" width="28" height="28" rx="6.5" fill="#1B1E26" stroke="#FF6A3D" stroke-opacity=".7" stroke-width="1.2"/><path d="M27 11.5H16.4L13.5 14.4V16.9L16.4 19.8H23.6L26.5 22.7V25.6L23.6 28.5H13" fill="none" stroke="url(#sxg)" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="28.4" cy="11.5" r="2.5" fill="#1B1E26" stroke="#FFC7AE" stroke-width="1.6"/><circle cx="11.6" cy="28.5" r="2.5" fill="#1B1E26" stroke="#FF5A2A" stroke-width="1.6"/></svg>';
  var I_SEND = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="transform:scaleX(' + (AR ? -1 : 1) + ')"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  var I_X = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var I_NEW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4"/></svg>';
  var I_WA = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-1.4-.7-2.6-1.6-3.4-3-.2-.4.2-.4.6-1.2.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.2-.3-.3-.5-.4z"/></svg>';
  var I_SV = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FF8A63" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8z"/></svg>';

  /* ---------- helpers ---------- */
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function md(s) {
    var lines = esc(s).split("\n"), out = [], list = false;
    lines.forEach(function (l) {
      var m = /^\s*[-•*]\s+(.*)$/.exec(l);
      if (m) { if (!list) { out.push("<ul>"); list = true; } out.push("<li>" + m[1] + "</li>"); return; }
      if (list) { out.push("</ul>"); list = false; }
      out.push(l + "\n");
    });
    if (list) out.push("</ul>");
    return out.join("").replace(/\n$/, "")
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/(https?:\/\/[^\s<]+[^\s<.,)!؟?])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
  }
  function load() { try { return JSON.parse(sessionStorage.getItem(STORE) || "null"); } catch (e) { return null; } }
  function save() { try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }

  var state = load() || { open: false, history: [], items: [], teased: false };

  /* ---------- DOM ---------- */
  var style = el("style"); style.textContent = css; document.head.appendChild(style);
  var root = el("div", "sx-root"); root.setAttribute("dir", AR ? "rtl" : "ltr"); root.setAttribute("lang", LANG);
  var fab = el("button", "sx-fab", '<span class="sx-ping"></span>' + LOGO + '<span class="sx-dot"></span>');
  fab.type = "button"; fab.setAttribute("aria-label", T.open); fab.setAttribute("aria-expanded", "false");
  root.appendChild(fab);
  document.body.appendChild(root);

  var panel, log, input, sendBtn, busy = false;

  function buildPanel() {
    panel = el("section", "sx-panel");
    panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", T.name);
    var head = el("div", "sx-head", LOGO + '<div><b>' + T.name + '</b><small>' + T.status + '</small></div><span class="sx-sp"></span>');
    var resetBtn = el("button", "sx-ibtn", I_NEW); resetBtn.type = "button"; resetBtn.title = T.reset; resetBtn.setAttribute("aria-label", T.reset);
    var closeBtn = el("button", "sx-ibtn", I_X); closeBtn.type = "button"; closeBtn.setAttribute("aria-label", T.close);
    head.appendChild(resetBtn); head.appendChild(closeBtn);
    log = el("div", "sx-log"); log.setAttribute("aria-live", "polite");
    var foot = el("div", "sx-foot");
    var form = el("form", "sx-form");
    input = el("textarea"); input.rows = 1; input.placeholder = T.placeholder; input.setAttribute("aria-label", T.placeholder); input.maxLength = 1000;
    sendBtn = el("button", "sx-send", I_SEND); sendBtn.type = "submit"; sendBtn.setAttribute("aria-label", T.send);
    form.appendChild(input); form.appendChild(sendBtn);
    foot.appendChild(form); foot.appendChild(el("p", "sx-note", T.note));
    panel.appendChild(head); panel.appendChild(log); panel.appendChild(foot);
    root.insertBefore(panel, fab);

    closeBtn.onclick = function () { toggle(false); };
    resetBtn.onclick = function () { state.history = []; state.items = []; state.flow = null; state.misses = 0; save(); log.innerHTML = ""; greet(); input.focus(); };
    form.onsubmit = function (e) { e.preventDefault(); send(input.value); };
    input.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(input.value); } });
    input.addEventListener("input", function () { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 120) + "px"; });
    panel.addEventListener("keydown", function (e) { if (e.key === "Escape") toggle(false); });

    if (!state.items.length) greet(); else state.items.forEach(function (it) { render(it, false); });
    scroll();
  }

  function greet() { push({ k: "bot", text: T.hello }); push({ k: "chips", options: T.starters }); }

  function toggle(open) {
    state.open = open; save();
    root.classList.toggle("sx-open", open);
    fab.setAttribute("aria-expanded", String(open));
    var teaser = root.querySelector(".sx-teaser"); if (teaser) teaser.remove();
    if (open) { if (!panel) buildPanel(); else panel.style.display = ""; setTimeout(function () { input.focus(); }, 60); scroll(); }
    else if (panel) { panel.style.display = "none"; fab.focus(); }
  }
  fab.onclick = function () { toggle(!(panel && panel.style.display !== "none" && state.open)); };

  function scroll() { if (log) requestAnimationFrame(function () { log.scrollTop = log.scrollHeight; }); }

  function push(item) {
    if (item.k === "chips") {
      state.items = state.items.filter(function (x) { return x.k !== "chips"; });
      if (log) Array.prototype.forEach.call(log.querySelectorAll(".sx-chips"), function (n) { n.remove(); });
    }
    state.items.push(item); if (state.items.length > 80) state.items = state.items.slice(-80); save(); render(item, true); }

  function render(it, animate) {
    if (!log) return;
    var node;
    if (it.k === "bot" || it.k === "me") {
      node = el("div", "sx-msg " + (it.k === "bot" ? "sx-bot" : "sx-me"), md(it.text)); node.dir = "auto";
    } else if (it.k === "chips") {
      node = el("div", "sx-chips");
      it.options.forEach(function (o) {
        var b = el("button", "sx-chip"); b.type = "button"; b.textContent = o; b.dir = "auto";
        b.onclick = function () { node.remove(); state.items = state.items.filter(function (x) { return x !== it; }); save(); send(o); };
        node.appendChild(b);
      });
    } else if (it.k === "services") {
      node = el("div", "sx-cards");
      it.services.forEach(function (id) {
        var s = SERVICES[id]; if (!s) return;
        var t = s[LANG];
        var b = el("button", "sx-card", '<span class="sx-ic">' + I_SV + '</span><span><b>' + esc(t[0]) + '</b><small>' + esc(t[1]) + '</small></span><em>' + T.view + '</em>');
        b.type = "button";
        b.onclick = function () { openService(s); };
        node.appendChild(b);
      });
    } else if (it.k === "wa") {
      node = el("div", "sx-wa", '<b>' + esc(T.waTitle[it.purpose] || T.waTitle.question) + '</b><p>' + esc(it.message) + '</p>');
      var a = el("a", null, I_WA + '<span>' + T.wa + '</span>');
      a.href = it.url; a.target = "_blank"; a.rel = "noopener";
      node.appendChild(a);
    }
    if (!node) return;
    if (!animate) node.style.animation = "none";
    log.appendChild(node); scroll();
  }

  function openService(s) {
    if (window.matchMedia("(max-width:520px)").matches) toggle(false);
    if (s.pkg) { var b = document.getElementById("business"); if (b) b.scrollIntoView({ behavior: "smooth" }); return; }
    var cards = document.querySelectorAll("#services .svc");
    if (cards[s.i]) cards[s.i].click();
    var d = document.getElementById("svc-detail") || document.getElementById("services");
    if (d) setTimeout(function () { d.scrollIntoView({ behavior: "smooth", block: "start" }); }, 80);
  }

  function typing(on) {
    var t = log && log.querySelector(".sx-typing");
    if (on && !t) { t = el("div", "sx-typing", "<i></i><i></i><i></i>"); t.setAttribute("aria-label", T.typing); log.appendChild(t); scroll(); }
    if (!on && t) t.remove();
  }

  function wa(purpose, message) { return { k: "wa", purpose: purpose, message: message, url: "https://wa.me/" + WA + "?text=" + encodeURIComponent(message) }; }

  /* ---------- guided answers (no server, or server down) ---------- */
  var KB = [
    { id: "thanks", re: /شكر|يعطيك العافي|مشكور|تسلم|thank|thx|appreciate/i,
      ar: "العفو، هذا واجبنا! إذا احتجت أي شي أنا موجود.", en: "You're welcome! I'm here if you need anything else." },
    { id: "bye", re: /مع السلامة|باي|bye|see you|goodbye/i,
      ar: "في أمان الله! نتشرف بخدمتك في أي وقت.", en: "Take care! We're here whenever you need us." },
    { id: "human", re: /موظف|شخص حقيقي|إنسان|انسان|أكلم أحد|اكلم احد|أكلم الفريق|اكلم الفريق|human|real person|talk to (someone|a person|the team)|agent/i,
      ar: "أكيد! تقدر تكلم الفريق مباشرة على الواتساب، ويردون عليك بأقرب وقت:", en: "Of course! You can talk to the team directly on WhatsApp, and they'll reply as soon as possible:",
      wa: ["question", "السلام عليكم، حاب أتكلم مع الفريق بخصوص: ", "Hello, I'd like to talk to the team about: "] },
    { id: "founder", re: /م[ؤو]+س+(?![سمهة])|مين وراء|من وراء|صاحب الشرك|مالك الشرك|مين صاحب|من صاحب|مين يشتغل|من يشتغل|مين الفريق|فريق ?العمل|فريقكم|الفريق|founder|owner|who (is behind|runs|owns|founded|started|works)|your team|the team|ceo/i,
      ar: "خلف **سُريا** فريق عمل متخصص في هندسة الذكاء الاصطناعي وتطوير البرمجيات والتصميم، يجمع بين الخبرة التقنية وفهم احتياجات الأعمال الفعلية.\nكل مشروع يتابعه الفريق معك خطوة بخطوة، من الفكرة إلى الإطلاق. وإذا حاب تتعرف على الفريق أكثر، نرتب لك استشارة مجانية تتكلم فيها معهم مباشرة.", en: "**SURAYAI** is run by a specialised team in AI engineering, software development and design, combining technical expertise with a practical understanding of business needs.\nThe team follows every project with you step by step, from idea to launch. If you'd like to meet the team, we can set up a free consultation with them.",
      chips: ["book", "services"] },
    { id: "experience", re: /خبر|عملاء|عملائكم|اعمال سابق|أعمال سابق|مشاريع سابق|شغلكم السابق|نماذج من شغل|سابقة أعمال|past work|previous (work|projects)|clients|experience|case stud/i,
      ar: "سُريا شركة ناشئة بفريق متخصص، وتقدر تشوف في موقعنا نماذج من تصاميمنا وأنظمتنا. وفي الاستشارة المجانية يعرض لك الفريق أمثلة قريبة من مشروعك ويشرح لك كيف بننفذه.", en: "SURAYAI is a young company with a specialised team. You can see examples of our designs and systems on this site, and in a free consultation the team will show you examples close to your project and explain how we'd build it.",
      chips: ["book"] },
    { id: "trust", re: /ضمان|ضمانات|اثق|أثق|ثقة|موثوق|نصب|guarantee|trust|reliable|legit/i,
      ar: "نتفق معك على كل شي **مكتوب قبل البدء**: المخرجات والمدة والسعر. تشوف التصميم وتعدّل عليه قبل الإطلاق، والموقع والدومين يصيرون ملكك بعد السداد.", en: "We agree everything **in writing before we start**: deliverables, timeline and price. You review and revise the design before launch, and the site and domain are yours once paid." },
    { id: "support", re: /دعم|صيانة|بعد الإطلاق|بعد التسليم|support|maintenance|after launch/i,
      ar: "نعم، ندعمك بعد الإطلاق. باقات الأعمال تشمل دعم من 30 يوم إلى 3 أشهر، ومتاح باقة دعم شهرية نتولى فيها التحديثات عنك.", en: "Yes, we support you after launch. Business packages include 30 days to 3 months of support, and a monthly support plan is available where we handle updates for you." },
    { id: "tech", re: /تقنيات|تقنية تستخدم|وش تستخدمون|ايش تستخدمون|لغة برمجة|لغات برمجة|برمجة|technolog|tech stack|stack|framework|which (tools|ai)/i,
      ar: "نستخدم تقنيات حديثة ونختار الأنسب لكل مشروع، مثل نماذج الذكاء الاصطناعي (GPT وClaude وLlama)، وتقنية RAG للبحث في معلومات شركتك، وPython/FastAPI، وخدمات سحابية مثل AWS وAzure.", en: "We use modern technology and pick what fits each project: AI models (GPT, Claude, Llama), RAG to search your company knowledge, Python/FastAPI, and cloud services like AWS and Azure." },
    { id: "hours", re: /متى تردون|وقت الرد|اوقات الدوام|أوقات الدوام|دوامكم|الدوام|working hours|response time|when (do|will) you reply|open hours/i,
      ar: "نرد على رسائل الواتساب بأقرب وقت، وأنا موجود هنا على مدار الساعة للإجابة على أسئلتك.", en: "We reply to WhatsApp messages as soon as possible, and I'm here around the clock to answer your questions." },
    { id: "price", re: /سعر|اسعار|أسعار|تكلف|بكم|كم يكلف|كم السعر|price|pricing|cost|how much|quote|عرض سعر/i,
      ar: "الأسعار تعتمد على حجم مشروعك وتفاصيله، وعشان كذا نعطيك عرض سعر واضح ومكتوب قبل ما نبدأ.", en: "Prices depend on your project's size and details, so we give you a clear written quote before we start.",
      flow: "quote" },
    { id: "book", re: /حجز|احجز|أحجز|استشار|موعد|اجتماع|مكالمة|book|consult|meeting|appointment|schedule a call/i,
      ar: "يسعدنا! نحجز لك **استشارة مجانية قصيرة** مع الفريق.", en: "Happy to! Let's book a **short free consultation** with the team.",
      flow: "booking" },
    { id: "who", re: /مين انتم|من انتم|من أنتم|وش سريا|ما هي سريا|عن الشركة|عنكم|who are you|about you|about surayai|what is surayai|your company/i,
      ar: "**سُريا (SURAYAI)** استوديو ذكاء اصطناعي يحوّل الأفكار إلى مواقع ومحتوى وأنظمة ذكية، بالعربي والإنجليزي، للأفراد والشركات والمدارس والجامعات.\nشعارنا: فكرتك اليوم، منتجك بكرة.", en: "**SURAYAI** is an AI studio that turns ideas into websites, content and intelligent systems, in Arabic and English, for individuals, businesses, schools and universities.\nOur motto: your idea today, your product tomorrow.", chips: true },
    { id: "services", re: /خدم|وش تسو|ايش تسو|إيش تسو|وش تقدم|تقدمون|services|what do you (offer|do)|offer/i,
      ar: "نبني لك أي شي رقمي بالذكاء الاصطناعي:\n- مواقع شخصية وسير ذاتية ومواقع مناسبات\n- استوديو محتوى: إعلانات وفيديو وكتابة وترجمة\n- مساعدين أذكياء وشات بوت على الواتساب\n- تحليل البيانات والمستندات\n- أتمتة الأعمال المتكررة", en: "We build anything digital with AI:\n- Personal websites, CVs and event sites\n- Creative studio: ads, video, copy and translation\n- AI assistants and WhatsApp chatbots\n- Data and document analysis\n- Business automation",
      services: ["portfolio", "chat", "automation"], chips: ["help", "quote"] },
    { id: "portfolio", re: /بورتفوليو|بورتفلي|معرض اعمال|معرض أعمال|موقع شخصي|portfolio|personal (web)?site/i,
      ar: "موقع معرض الأعمال يعرض شغلك باحتراف: حتى 5 صفحات، معرض مشاريع، نموذج تواصل وزر واتساب، ودومين باسمك. **يجهز خلال 5–7 أيام.**", en: "A portfolio website shows your work professionally: up to 5 pages, a project gallery, contact form and WhatsApp button, and your own domain. **Ready in 5–7 days.**", services: ["portfolio"] },
    { id: "cv", re: /سيرة|سي في|cv|resume|résumé/i,
      ar: "السيرة الذاتية الذكية: صفحة أونلاين برابط خاص فيك + ملف PDF جاهز للتقديم، بصياغة محسّنة بالذكاء الاصطناعي، بالعربي والإنجليزي. **تجهز خلال 2–3 أيام.**", en: "Smart CV: an online page with your own link plus a print-ready PDF, wording polished with AI, in Arabic and English. **Ready in 2–3 days.**", services: ["cv"] },
    { id: "event", re: /زواج|عرس|زفاف|ملكة|خطوب|مناسب|تخرج|دعوة|wedding|event|invit|graduat|engagement/i,
      ar: "موقع المناسبة يغنيك عن كروت الورق: دعوة متحركة مع عدّاد، تأكيد حضور وقائمة ضيوف، موقع المكان، ومعرض صور بعد المناسبة. **يجهز خلال 3–5 أيام.**", en: "An event site replaces paper cards: animated invitation with countdown, RSVP and guest list, venue map, and a photo gallery after the event. **Ready in 3–5 days.**", services: ["event"] },
    { id: "creative", re: /اعلان|إعلان|فيديو|ريلز|تصميم|محتوى|سوشيال|بوست|منشور|ترجم|ad\b|ads|video|reel|design|content|social media|post|translat|copywrit/i,
      ar: "استوديو المحتوى يجهز لك: تصاميم إعلانات للسوشيال، صور وفيديوهات بالذكاء الاصطناعي، كتابة محتوى تسويقي، وترجمة عربي–إنجليزي. **من 1–3 أيام.**", en: "Our creative studio makes social media ad designs, AI images and videos, marketing copy, and Arabic–English translation. **Ready in 1–3 days.**", services: ["creative"] },
    { id: "chatbot", re: /شات|بوت|روبوت محادثة|مساعد ذكي|رد آلي|رد الي|واتساب|خدمة العملاء|chatbot|chat bot|whatsapp|customer service|assistant/i,
      ar: "نبني لك مساعد ذكي يرد على عملائك 24 ساعة: على موقعك أو على الواتساب، يجاوب من معلومات شركتك، يستقبل الطلبات ويحجز المواعيد. **من أسبوع.**", en: "We build an AI assistant that answers your customers 24/7, on your site or on WhatsApp: it answers from your company info, takes orders and books appointments. **From 1 week.**", services: ["chat", "pkg_starter"] },
    { id: "data", re: /بيانات|تقارير|تقرير|مستند|فواتير|لوحة|داشبورد|data|report|dashboard|document|invoice|analytics/i,
      ar: "نحوّل ملفاتك وأرقامك لتقارير ولوحات بيانات واضحة، ونستخرج المعلومات من العقود والفواتير تلقائيًا. **من أسبوع.**", en: "We turn your files and numbers into clear reports and dashboards, and pull key information from contracts and invoices automatically. **From 1 week.**", services: ["data"] },
    { id: "automation", re: /اتمت|أتمت|تلقائي|روتين|متكرر|automat|workflow|repetitive/i,
      ar: "الأتمتة تربط أدواتك عشان الأعمال المتكررة تخلص لحالها: البريد، التقارير، البحث الداخلي، وغيرها، ووقتك يروح للأهم. **من أسبوع.**", en: "Automation connects your tools so repetitive work runs by itself: email, reports, internal search and more, so your time goes to what matters. **From 1 week.**", services: ["automation"] },
    { id: "company", re: /^\s*(شركة|شركه|business|company)|موقع شركة|company website|شركتي|شركتنا|my (business|company)|small business/i,
      ar: "للشركات أنسب الخيارات: مساعد ذكي لخدمة العملاء، أتمتة الأعمال، وباقة BUSINESS المتكاملة.", en: "For businesses, the best fits are an AI customer assistant, business automation, and the all-in-one BUSINESS package.", services: ["chat", "automation", "pkg_business"] },
    { id: "store", re: /متجر|تجار|منتجات|بيع|store|shop|ecommerce|e-commerce|sell/i,
      ar: "للمتاجر نبني متجر إلكتروني، ونضيف له مساعد ذكي يرد على الزبائن ويتابع الطلبات على الواتساب.", en: "For stores we build an online shop and add an AI assistant that answers shoppers and tracks orders on WhatsApp.", services: ["pkg_starter", "chat"] },
    { id: "restaurant", re: /مطعم|كافيه|مقهى|restaurant|cafe|café/i,
      ar: "للمطاعم والكافيهات: طلبات وحجوزات على الواتساب، مساعد للمنيو، وتحليل تقييمات الزبائن، ضمن باقة STARTER.", en: "For restaurants and cafés: orders and reservations on WhatsApp, a menu assistant and review analysis, in the STARTER package.", services: ["pkg_starter"] },
    { id: "clinic", re: /عياد|طبي|مستشف|مركز صحي|clinic|medical|hospital|dental/i,
      ar: "للعيادات عندنا باقة **CLINIC**: حجز عبر الواتساب، تذكير بالمواعيد، شات بوت للأسئلة الشائعة، وتلخيص الملفات. (نبني البرمجيات فقط، بدون استشارات طبية.)", en: "For clinics we have the **CLINIC** package: WhatsApp booking, reminders, an FAQ chatbot and file summaries. (We build the software only, no medical advice.)", services: ["pkg_clinic"] },
    { id: "edu", re: /مدرس|جامع|تعليم|طلاب|معهد|تدريب|school|universit|education|student|training|academy/i,
      ar: "للمدارس والجامعات ومراكز التدريب: مساعد ذكي للقبول والتسجيل، مواقع وصفحات للفعاليات، وتوليد اختبارات للمعلمين.", en: "For schools, universities and training centres: an AI assistant for admissions and registration, websites and event pages, and quiz generation for teachers.", services: ["chat", "event", "creative"] },
    { id: "individual", re: /^\s*(فرد|أنا فرد|انا فرد)|^\s*(individual|personal|myself)\b/i,
      ar: "للأفراد أنسب الخيارات:", en: "Best options for individuals:", services: ["portfolio", "cv", "event"] },
    { id: "time", re: /كم ياخذ|كم يأخذ|كم تاخذ|مدة|المدة|متى يجهز|متى يخلص|وقت التنفيذ|how long|timeline|delivery time|when ready/i,
      ar: "المدة حسب الخدمة:\n- سيرة ذاتية: 2–3 أيام\n- موقع مناسبة: 3–5 أيام\n- موقع معرض أعمال: 5–7 أيام\n- متجر إلكتروني: من أسبوع\n- محتوى وإعلانات: 1–3 أيام\n- أنظمة الذكاء الاصطناعي والأتمتة: من أسبوع\nونرسل لك أول تصميم غالبًا خلال 48 ساعة.", en: "Timing depends on the service:\n- Smart CV: 2–3 days\n- Event site: 3–5 days\n- Portfolio site: 5–7 days\n- Online store: from 1 week\n- Content and ads: 1–3 days\n- AI systems and automation: from 1 week\nYou usually see a first design within 48 hours." },
    { id: "website", re: /موقع|ويب|صفحة|website|web site|landing|webpage|site/i,
      ar: "أكيد نسوي لك موقع! وش نوع الموقع اللي تحتاجه؟", en: "Sure, we'll build your website! What kind of site do you need?",
      opts: { ar: ["موقع شخصي", "متجر إلكتروني", "موقع شركة", "موقع مناسبة"], en: ["Personal site", "Online store", "Company website", "Event site"] } },
    { id: "app", re: /تطبيق|ابلكيشن|app\b|application|mobile/i,
      ar: "نبني تطبيقات وأنظمة حسب فكرتك، مثل تطبيقات الحجز ولوحات البيانات.", en: "We build apps and systems around your idea, like booking apps and dashboards.",
      flow: "lead" },
    { id: "idea", re: /فكرة|فكره|مشروع|idea|project|startup/i,
      ar: "حلو! أي فكرة نقدر نبنيها 💡", en: "Love it! We can build any idea 💡",
      flow: "lead" },
    { id: "help", re: /ساعد|اختار|أختار|انسب|أنسب|وش يناسبني|help me|choose|which (one|service)|recommend|not sure/i,
      ar: "أكيد، خلني أساعدك. أنت فرد، أو شركة/متجر، أو جهة تعليمية؟", en: "Sure, let me help. Are you an individual, a business/store, or a school/university?",
      opts: { ar: ["فرد", "شركة أو متجر", "مدرسة أو جامعة"], en: ["Individual", "Business or store", "School or university"] } },
    { id: "process", re: /كيف تشتغلون|طريقة العمل|الخطوات|كيف نبدأ|كيف ابدأ|كيف أبدأ|process|how do(es)? (it|you) work|how to start|steps/i,
      ar: "نشتغل بأربع خطوات بسيطة:\n- أخبرنا عنك (محادثة 10 دقائق على الواتساب)\n- تشوف أول تصميم خلال 48 ساعة غالبًا\n- تعديلين مجانيين لين يعجبك\n- نطلق الموقع ونعلمك كيف تعدّل عليه", en: "We work in four simple steps:\n- Tell us about you (a 10-minute WhatsApp chat)\n- See your first design, usually within 48 hours\n- Two free revisions until you love it\n- We launch and show you how to update it", chips: ["quote", "book"] },
    { id: "domain", re: /دومين|نطاق|domain/i,
      ar: "الدومين هو عنوان موقعك على الإنترنت، مثل **lina.design**. نساعدك تختاره وتسجله، ويكون دائمًا باسمك.", en: "A domain is your website's address, like **lina.design**. We help you choose and register it, and it's always in your name." },
    { id: "lang", re: /عربي|انجليزي|إنجليزي|لغة|لغات|english|arabic|language|rtl/i,
      ar: "أكيد، كل مواقعنا وأنظمتنا تقدر تكون بالعربي والإنجليزي، مع عربي كامل من اليمين لليسار وزر لتغيير اللغة.", en: "Yes, everything we build can be in Arabic and English, with full right-to-left Arabic and a language switch." },
    { id: "edit", re: /اعدل|أعدل|تعديل|تعديلات|revision|edit|change later|update it/i,
      ar: "تحصل على **تعديلين مجانيين** على التصميم، وبعد الإطلاق نعلمك كيف تعدّل النصوص والصور بنفسك، أو تختار باقة دعم شهرية ونتولى عنك.", en: "You get **two free design revisions**, and after launch we show you how to edit text and photos yourself, or you can choose a monthly support plan." },
    { id: "own", re: /ملك|ملكية|own|ownership|belongs/i,
      ar: "الموقع والدومين يصيرون **ملكك بالكامل** بعد سداد قيمة المشروع.", en: "The website and domain are **fully yours** once the project is paid." },
    { id: "pay", re: /دفع|ادفع|أدفع|تحويل|payment|pay\b|installment|تقسيط/i,
      ar: "طريقة الدفع ومراحلها نتفق عليها معك في عرض السعر المكتوب قبل البدء.", en: "Payment method and stages are agreed with you in the written quote before we start.", chips: ["quote"] },
    { id: "where", re: /وين مكانكم|وين انتم|مكانكم|موقعكم|دولة|بلد|where are you|location|country|based/i,
      ar: "نخدم عملاءنا في كل مكان أونلاين، والتواصل الأسرع معنا عبر الواتساب.", en: "We work with clients everywhere, online. The fastest way to reach us is WhatsApp." },
    { id: "contact", re: /تواصل|رقمكم|رقم|ايميل|إيميل|بريد|contact|phone|number|email|reach you/i,
      ar: "تقدر تتواصل معنا مباشرة على الواتساب **+966 56 412 4426**، والفريق يرد عليك بسرعة.", en: "You can reach us directly on WhatsApp at **+966 56 412 4426**, and the team replies quickly.",
      wa: ["question", "السلام عليكم، ", "Hello, "] },
    { id: "ai", re: /ذكاء اصطناعي|الذكاء|ai\b|artificial intelligence|gpt|chatgpt/i,
      ar: "الذكاء الاصطناعي يقدر يوفر عليك وقت كبير: يرد على عملائك 24 ساعة، يحجز المواعيد، يحلل بياناتك، ويخلص المهام المتكررة لحاله.", en: "AI can save you a lot of time: it answers customers 24/7, books appointments, analyses your data, and handles repetitive tasks on its own.", services: ["chat", "data", "automation"] },
    { id: "greet", re: /^\s*(hi+|hello|hey|hola|yo|salam|good (morning|evening|afternoon))\b|^\s*(السلام|سلام|مرحب|هلا|هلو|اهلا|أهلا|حياك|صباح|مساء|هاي)/i,
      ar: "هلا والله وحياك! 👋\nأنا مساعد **سُريا**. وش تحب نسوي اليوم؟", en: "Hi there, welcome! 👋\nI'm the **SURAYAI** assistant. How can I help you today?", chips: true },
    { id: "how", re: /كيف حالك|كيفك|شلونك|how are you|how r u/i,
      ar: "بخير والحمد لله، شكرًا على سؤالك! 😊 كيف أقدر أساعدك؟", en: "I'm doing great, thanks for asking! 😊 How can I help?", chips: true }
  ];

  var STARTER_KEYS = ["services", "help", "quote", "book"];
  var CHIP_TEXT = {
    services: { ar: "وش خدماتكم؟", en: "What do you offer?" },
    help: { ar: "ساعدني أختار الحل", en: "Help me choose" },
    quote: { ar: "أبغى عرض سعر", en: "I want a quote" },
    book: { ar: "احجز استشارة", en: "Book a consultation" }
  };


  /* ---------- conversations that collect details, then write the WhatsApp message ---------- */
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  var DAYS = "(?:الأحد|الاحد|الإثنين|الاثنين|الثلاثاء|الثلاثا|الأربعاء|الاربعاء|الخميس|الجمعة|الجمعه|السبت|بكرة|بكره|بكرا|غدًا|غدا|اليوم|بعد بكرة|بعد بكره|sunday|monday|tuesday|wednesday|thursday|friday|saturday|tomorrow|today)";
  var TIME_RE = new RegExp("(?:(?:يوم\\s+)?" + DAYS + ")|(?:(?:الساعة|الساعه|ساعة|ساعه|at)\\s*\\d{1,2}(?::\\d{2})?(?:\\s*(?:ص|م|صباحًا|صباحا|مساءً|مساء|العصر|الظهر|بالليل|الليل|am|pm))?)|(?:\\b\\d{1,2}(?::\\d{2})?\\s*(?:ص|م|صباحًا|صباحا|مساءً|مساء|العصر|الظهر|am|pm)\\b)|(?:الصباح|الصبح|الظهر|العصر|المغرب|المساء|بالليل|morning|afternoon|evening|tonight)", "gi");
  var NAME_RE = /(?:اسمي|إسمي|انا|أنا|معك|معاك|my name is|my name's|i'm|i am|this is|it's)\s+([^\s،,.!؟?\d]+(?:\s+(?!الساعة|الساعه|يوم|بكرة|بكره|و)[^\s،,.!؟?\d]+)?)/i;
  function findTime(t) { var m = t.match(TIME_RE); return m ? m.map(function (x) { return x.trim(); }).join(" ") : ""; }
  function findName(t, allowBare) {
    var m = NAME_RE.exec(t);
    if (m) return m[1].trim();
    if (!allowBare) return "";
    var clean = t.replace(TIME_RE, "").replace(/[^؀-ۿa-zA-Z\s]/g, " ").replace(/\s+/g, " ").trim();
    var words = clean.split(" ").filter(Boolean);
    return words.length && words.length <= 3 && !/[\d]/.test(t) ? words.join(" ") : "";
  }

  var FT = {
    ar: {
      bookName: ["وش اسمك الكريم؟", "عشان أرتب لك الموعد، وش اسمك؟"],
      bookTime: "تشرفنا يا {n} 🌟 أي يوم ووقت يناسبك؟",
      bookDone: "تمام يا {n}! جهزت لك طلب الحجز لموعد {w}. اضغط الزر وتوصل رسالتك للفريق، وبيأكدون معك الموعد 👍",
      bookMsg: "السلام عليكم، معك {n}. حاب أحجز استشارة مع الفريق، والوقت المناسب لي: {w}. شكرًا لكم!",
      quoteNeed: "على أي خدمة أو باقة تبغى عرض السعر؟ اختر من هنا، أو اكتبها بنفسك:",
      quoteOther: "أكيد، اكتب لي وش تحتاج بالضبط (مثلًا: تطبيق حجز لصالون، أو متجر عطور مع شات بوت):",
      quoteName: ["واضح 👌 وش اسمك عشان أكتب الطلب باسمك؟", "تمام! وش اسمك الكريم؟"],
      quoteDone: "جاهز يا {n}! كتبت لك الطلب، أرسله للفريق ويرجعون لك بعرض سعر واضح.",
      quoteMsg: "السلام عليكم، معك {n}. أبغى عرض سعر لـ: {x}.",
      leadIdea: "احكي لي عن فكرتك باختصار، وش تبغى تبني؟",
      leadName: ["فكرة حلوة! 👏 وش اسمك؟", "جميل جدًا! وش اسمك الكريم؟"],
      leadDone: "تمام يا {n}، لخصت فكرتك في رسالة للفريق. أرسلها ويتواصلون معك بالحل والمدة والسعر.",
      leadMsg: "السلام عليكم، معك {n}. عندي فكرة: {x}. أبغى أعرف كيف تقدرون تساعدوني.",
      noName: "ما التقطت اسمك 😅 اكتب اسمك فقط، مثلًا: محمد",
      noTime: "أي يوم أو وقت يناسبك؟ مثلًا: الأحد الساعة 4 العصر",
      cancel: "ولا يهمك، ألغيت الطلب. كيف أقدر أساعدك؟", at: "", day: ""
    },
    en: {
      bookName: ["What's your name?", "So I can set it up, what's your name?"],
      bookTime: "Nice to meet you, {n}! 🌟 What day and time suit you?",
      bookDone: "All set, {n}! I've prepared your booking request for {w}. Tap the button to send it to the team, and they'll confirm with you 👍",
      bookMsg: "Hello, this is {n}. I'd like to book a consultation with the team. A good time for me: {w}. Thank you!",
      quoteNeed: "Which service or package would you like a quote for? Pick one, or type it:",
      quoteOther: "Sure, tell me exactly what you need (e.g. a booking app for a salon, or a perfume store with a chatbot):",
      quoteName: ["Got it 👌 What's your name so I can put it on the request?", "Great! What's your name?"],
      quoteDone: "Ready, {n}! I've written your request. Send it to the team and they'll get back to you with a clear quote.",
      quoteMsg: "Hello, this is {n}. I'd like a quote for: {x}.",
      leadIdea: "Tell me about your idea in a few words. What would you like to build?",
      leadName: ["Great idea! 👏 What's your name?", "Love it! What's your name?"],
      leadDone: "Thanks, {n}! I've summed up your idea in a message to the team. Send it and they'll come back with a solution, timeline and price.",
      leadMsg: "Hello, this is {n}. I have an idea: {x}. I'd like to know how you can help.",
      noName: "I didn't catch your name 😅 Just type your name, e.g. Sarah",
      noTime: "What day or time works for you? e.g. Sunday at 4 pm",
      cancel: "No problem, I've cancelled that. How can I help?"
    }
  };
  function fill(t, f) { return t.replace("{n}", f.name || "").replace("{w}", f.when || "").replace("{x}", f.x || "").replace(/\s+([.،!])/g, "$1").replace(/\s{2,}/g, " "); }
  var GENERIC = /^\s*(أبغى|ابغى|أبي|ابي|أريد|اريد)?\s*(عرض سعر|احجز استشارة|أحجز|احجز|حجز|استشارة|i want a quote|book a consultation|quote|book)\s*[.!؟?]*\s*$/i;

  function cleanNeed(t) {
    return t.replace(/^\s*(السلام عليكم|مرحبا|هلا)[،,\s]*/i, "")
      .replace(/(كم|بكم|ايش|إيش|وش)\s+(سعر|اسعار|أسعار|تكلفة|يكلف|يكلفني)\s*(ال)?/g, "")
      .replace(/(أبغى|ابغى|أبي|ابي|أريد|اريد)\s+(عرض\s+سعر\s*(لـ|ل|على)?)/g, "")
      .replace(/how much (is|does|for|would)?\s*(it cost (to build|for)?)?\s*(a|an)?/i, "")
      .replace(/(i want|i'd like|i need)\s+a quote (for)?/i, "")
      .replace(/[؟?!.\s]+$/g, "").trim() || t.trim();
  }

  var QUOTE_OPTS = {
    ar: [["باقة STARTER", "باقة STARTER (المتاجر والمطاعم)"], ["باقة BUSINESS", "باقة BUSINESS (الشركات الصغيرة)"], ["باقة CLINIC", "باقة CLINIC (العيادات والمراكز)"],
      ["موقع أو متجر", "موقع إلكتروني / متجر إلكتروني"], ["سيرة ذاتية", "خدمة السيرة الذاتية الذكية"], ["موقع مناسبة", "موقع مناسبة ودعوة"],
      ["إعلانات ومحتوى", "استوديو المحتوى (إعلانات وفيديو وكتابة)"], ["شات بوت وأتمتة", "مساعد ذكي (شات بوت) وأتمتة الأعمال"], ["شي ثاني", ""]],
    en: [["STARTER package", "the STARTER package (shops & restaurants)"], ["BUSINESS package", "the BUSINESS package (small companies)"], ["CLINIC package", "the CLINIC package (clinics & medical centres)"],
      ["Website or store", "a website / online store"], ["Smart CV", "the Smart CV service"], ["Event site", "an event & invitation site"],
      ["Ads & content", "the creative studio (ads, video, copy)"], ["Chatbot & automation", "an AI chatbot and business automation"], ["Something else", ""]]
  };
  function quoteOpt(text, L) {
    var t = text.trim().toLowerCase(), list = QUOTE_OPTS[L] || QUOTE_OPTS.ar;
    for (var i = 0; i < list.length; i++) if (list[i][0].toLowerCase() === t) return list[i];
    return null;
  }

  function startFlow(type, text, L, intro) {
    var f = { type: type, L: L, name: findName(text, false), when: findTime(text), x: "" };
    if (type === "quote" && !GENERIC.test(text) && text.length > 14) f.x = cleanNeed(text);
    if ((type === "lead") && !/^\s*(عندي فكرة|فكرة|idea|i have an idea)\s*[.!؟?]*$/i.test(text) && text.length > 18) f.x = text;
    state.flow = f;
    var out = [];
    if (intro) out.push({ k: "bot", text: intro });
    return out.concat(nextStep(f, true));
  }

  function nextStep(f, first) {
    var t = FT[f.L], out = [];
    if (f.type === "booking") {
      if (!f.name) { out.push({ k: "bot", text: pick(t.bookName) }); f.step = "name"; }
      else if (!f.when) { out.push({ k: "bot", text: fill(t.bookTime, f) }); f.step = "time"; }
      else return finish(f);
    } else if (f.type === "quote") {
      if (!f.x) { out.push({ k: "bot", text: f.other ? t.quoteOther : t.quoteNeed }); if (!f.other) out.push({ k: "chips", options: QUOTE_OPTS[f.L].map(function (o) { return o[0]; }) }); f.step = "x"; }
      else if (!f.name) { out.push({ k: "bot", text: pick(t.quoteName) }); f.step = "name"; }
      else return finish(f);
    } else {
      if (!f.x) { out.push({ k: "bot", text: t.leadIdea }); f.step = "x"; }
      else if (!f.name) { out.push({ k: "bot", text: pick(t.leadName) }); f.step = "name"; }
      else return finish(f);
    }
    state.flow = f;
    return out;
  }

  function finish(f) {
    var t = FT[f.L];
    state.flow = null;
    var key = f.type === "booking" ? "book" : f.type;
    var w = (f.when || "").trim();
    var g = { name: f.name, when: w, x: f.x };
    return [{ k: "bot", text: fill(t[key + "Done"], g) }, wa(f.type === "booking" ? "booking" : f.type === "quote" ? "quote" : "lead", fill(t[key + "Msg"], g))];
  }

  function handleFlow(text) {
    var f = state.flow, t = FT[f.L];
    if (/^\s*(الغاء|إلغاء|الغي|ألغي|cancel|stop|never ?mind)\s*$/i.test(text)) { state.flow = null; return [{ k: "bot", text: t.cancel }]; }
    if (f.step === "x" && f.type === "quote") {
      var qo = quoteOpt(text, f.L);
      if (qo && !qo[1]) { f.other = true; return nextStep(f); }
      if (qo) { f.x = qo[1]; return nextStep(f); }
    }
    if (f.step === "x") { f.x = cleanNeed(text).slice(0, 300); if (!f.name) f.name = findName(text, false); if (!f.when) f.when = findTime(text); return nextStep(f); }
    if (f.step === "name") {
      var n = findName(text, true);
      if (!n) { if (!f.tries) { f.tries = 1; return [{ k: "bot", text: t.noName }]; } n = text.slice(0, 40); }
      f.name = n; f.tries = 0; if (!f.when) f.when = findTime(text); return nextStep(f);
    }
    if (f.step === "time") {
      var w = findTime(text) || (text.length <= 40 ? text.trim() : "");
      if (!w) return [{ k: "bot", text: t.noTime }];
      f.when = w; return nextStep(f);
    }
    state.flow = null; return null;
  }

  function offline(text) {
    var L = /[؀-ۿ]/.test(text) ? "ar" : (/[a-z]/i.test(text) ? "en" : LANG);
    var norm = text.replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ـ/g, "").replace(/([\u0600-\u06FFa-z])\1{2,}/gi, "$1");
    var hit = null;
    for (var i = 0; i < KB.length; i++) { if (KB[i].re.test(text) || KB[i].re.test(norm)) { hit = KB[i]; break; } }
    if (state.flow) {
      var isQ = /[؟?]/.test(text) || /^\s*(كم |متى |وش |ايش |إيش |كيف |هل |ليش |وين |لماذا |what |how |when |where |why |which |can |do you|does )/i.test(text);
      var other = hit && hit.flow !== state.flow.type && state.flow.step !== "x" && (isQ || ["services", "help", "who", "price", "book", "contact", "thanks", "bye", "time", "process"].indexOf(hit.id) > -1);
      if (other) state.flow = null;
      else { var r = handleFlow(text); if (r) return r; }
    }
    var out = [];
    if (!hit) {
      state.misses = (state.misses || 0) + 1;
      if (state.misses < 2) {
        out.push({ k: "bot", text: L === "ar" ? "ما فهمت عليك تمامًا 🙏 تقدر تكتب سؤالك بطريقة ثانية، أو تختار من هنا:" : "I didn't quite get that 🙏 Could you rephrase, or pick one of these:" });
        out.push({ k: "chips", options: STARTER_KEYS.map(function (k) { return CHIP_TEXT[k][L]; }) });
      } else {
        state.misses = 0;
        out.push({ k: "bot", text: L === "ar" ? "خلني أوصل سؤالك للفريق مباشرة عشان يجاوبك بدقة:" : "Let me pass your question to the team so they can answer exactly:" });
        out.push(wa("question", (L === "ar" ? "السلام عليكم، عندي استفسار: " : "Hello, I have a question: ") + text));
      }
      return out;
    }
    state.misses = 0;
    if (hit.flow) return startFlow(hit.flow, text, L, hit[L]);
    out.push({ k: "bot", text: hit[L] });
    if (hit.services) out.push({ k: "services", services: hit.services });
    if (hit.wa) out.push(wa(hit.wa[0], L === "ar" ? hit.wa[1] : hit.wa[2]));
    if (hit.opts) out.push({ k: "chips", options: hit.opts[L] });
    var chips = hit.chips === true ? STARTER_KEYS : hit.chips;
    if (chips) out.push({ k: "chips", options: chips.map(function (k) { return CHIP_TEXT[k][L]; }) });
    return out;
  }

  /* ---------- send ---------- */
  function send(raw) {
    var text = String(raw || "").trim();
    if (!text || busy) return;
    input.value = ""; input.style.height = "auto";
    push({ k: "me", text: text });
    state.history.push({ role: "user", content: text.slice(0, 1000) });
    state.history = state.history.slice(-16); save();
    busy = true; sendBtn.disabled = true; typing(true);

    var done = function (items, botText) {
      typing(false); busy = false; sendBtn.disabled = false;
      items.forEach(push);
      state.history.push({ role: "assistant", content: botText || "…" });
      state.history = state.history.slice(-16); save();
      input.focus();
    };

    if (!ENDPOINT) { var it0 = offline(text); var len = it0.reduce(function (a, x) { return a + (x.text ? x.text.length : 40); }, 0); setTimeout(function () { done(it0, summarize(it0)); }, Math.min(1600, 500 + len * 6)); return; }

    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 25000);
    fetch(ENDPOINT, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang: LANG, messages: state.history }), signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, j: j }; });
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) {
        if (res.status === 503 || res.status === 403 || res.status === 404) { var it = offline(text); return done(it, summarize(it)); }
        return done([{ k: "bot", text: res.status === 429 ? T.busy : T.error }, wa("question", text)], "");
      }
      var items = [];
      if (res.j.reply) items.push({ k: "bot", text: res.j.reply });
      (res.j.actions || []).forEach(function (a) {
        if (a.type === "whatsapp_handoff" && a.message) items.push(wa(a.purpose, a.message));
        else if (a.type === "suggest_services" && a.services) items.push({ k: "services", services: a.services });
        else if (a.type === "quick_replies" && a.options) items.push({ k: "chips", options: a.options });
      });
      if (!items.length) items.push({ k: "bot", text: T.error });
      done(items, summarize(items));
    }).catch(function () {
      clearTimeout(timer);
      var it = offline(text); done(it, summarize(it));
    });
  }

  function summarize(items) {
    return items.map(function (it) {
      if (it.k === "bot") return it.text;
      if (it.k === "services") return "[" + it.services.join(", ") + "]";
      if (it.k === "wa") return "[WhatsApp: " + it.message + "]";
      if (it.k === "chips") return "[" + it.options.join(" | ") + "]";
      return "";
    }).join("\n").slice(0, 1000);
  }

  /* ---------- teaser & restore ---------- */
  if (state.open) toggle(true);
  else if (!state.teased) {
    setTimeout(function () {
      if (state.open || root.querySelector(".sx-teaser")) return;
      var tz = el("button", "sx-teaser"); tz.type = "button"; tz.textContent = T.teaser;
      tz.onclick = function () { toggle(true); };
      root.appendChild(tz);
      state.teased = true; save();
      setTimeout(function () { if (tz.parentNode) tz.remove(); }, 9000);
    }, 4500);
  }
})();
