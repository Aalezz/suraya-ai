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
    ".sx-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth;overscroll-behavior:contain}" +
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
    resetBtn.onclick = function () { state.history = []; state.items = []; save(); log.innerHTML = ""; greet(); input.focus(); };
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

  function push(item) { state.items.push(item); if (state.items.length > 80) state.items = state.items.slice(-80); save(); render(item, true); }

  function render(it, animate) {
    if (!log) return;
    var node;
    if (it.k === "bot" || it.k === "me") {
      node = el("div", "sx-msg " + (it.k === "bot" ? "sx-bot" : "sx-me"), md(it.text));
    } else if (it.k === "chips") {
      node = el("div", "sx-chips");
      it.options.forEach(function (o) {
        var b = el("button", "sx-chip"); b.type = "button"; b.textContent = o;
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
  function offline(text) {
    var q = text.toLowerCase();
    var has = function (re) { return re.test(q); };
    if (has(/سعر|اسعار|أسعار|تكلف|كم |price|cost|quote|عرض/)) return [{ k: "bot", text: AR ? "الأسعار تعتمد على حجم مشروعك، ونرسل لك عرضًا واضحًا خلال وقت قصير. أرسل لنا تفاصيلك على واتساب:" : "Prices depend on your project, and we send a clear quote quickly. Send us your details on WhatsApp:" }, wa("quote", AR ? "السلام عليكم، أبغى عرض سعر لـ: " : "Hello, I'd like a quote for: ")];
    if (has(/حجز|احجز|استشار|موعد|book|consult|meeting|call/)) return [{ k: "bot", text: AR ? "أكيد! نحجز لك استشارة مجانية قصيرة مع الفريق. اكتب اسمك والوقت المناسب لك في رسالة الواتساب:" : "Sure! Let's book a short free consultation with the team. Add your name and a good time in the WhatsApp message:" }, wa("booking", AR ? "السلام عليكم، أبغى أحجز استشارة. اسمي: … والوقت المناسب: …" : "Hello, I'd like to book a consultation. My name: … Preferred time: …")];
    if (has(/دومين|نطاق|domain/)) return [{ k: "bot", text: AR ? "الدومين هو عنوان موقعك على الإنترنت، مثل **lina.design**. نساعدك تختاره وتسجله، ويكون دائمًا باسمك." : "A domain is your website's address, like **lina.design**. We help you choose and register it, and it's always in your name." }];
    if (has(/متجر|store|shop|ecommerce|e-commerce|مطعم|restaurant/)) return [{ k: "bot", text: AR ? "للمتاجر والمطاعم عندنا باقة جاهزة، ونقدر نضيف لها شات بوت على الواتساب:" : "For shops and restaurants we have a ready package, and we can add a WhatsApp chatbot:" }, { k: "services", services: ["pkg_starter", "chat"] }];
    if (has(/عياد|clinic|طبيب|doctor/)) return [{ k: "bot", text: AR ? "للعيادات عندنا باقة CLINIC: حجز عبر الواتساب، تذكير بالمواعيد، وشات بوت للأسئلة الشائعة." : "For clinics we have the CLINIC package: WhatsApp booking, reminders and an FAQ chatbot." }, { k: "services", services: ["pkg_clinic"] }];
    if (has(/سيرة|cv|resume/)) return [{ k: "services", services: ["cv"] }];
    if (has(/زواج|عرس|مناسب|تخرج|دعوة|wedding|event|invit|graduat/)) return [{ k: "services", services: ["event"] }];
    if (has(/اعلان|إعلان|فيديو|تصميم|محتوى|ad|video|design|content/)) return [{ k: "services", services: ["creative"] }];
    if (has(/فكرة|تطبيق|idea|app/)) return [{ k: "bot", text: AR ? "حلو! أي فكرة نقدر نبنيها. اكتب لنا فكرتك باختصار وأرسلها للفريق:" : "Love it! We can build any idea. Describe it briefly and send it to the team:" }, wa("lead", AR ? "السلام عليكم، عندي فكرة: " : "Hello, I have an idea: ")];
    if (has(/ساعد|اختار|أختار|help|choose|which/)) return [{ k: "bot", text: AR ? "أكيد. أنت فرد، أو شركة، أو جهة تعليمية؟" : "Sure. Are you an individual, a business, or a school/university?" }, { k: "chips", options: AR ? ["فرد", "شركة أو متجر", "مدرسة أو جامعة"] : ["Individual", "Business or store", "School or university"] }];
    if (has(/^فرد|individual/)) return [{ k: "bot", text: AR ? "للأفراد أنسب الخيارات:" : "Best options for individuals:" }, { k: "services", services: ["portfolio", "cv", "event"] }];
    if (has(/شركة|business|company/)) return [{ k: "bot", text: AR ? "للشركات أنسب الخيارات:" : "Best options for businesses:" }, { k: "services", services: ["chat", "automation", "pkg_business"] }];
    if (has(/مدرس|جامع|school|universit/)) return [{ k: "bot", text: AR ? "للمدارس والجامعات: مساعد للقبول والتسجيل، مواقع وفعاليات، ومحتوى تسويقي." : "For schools and universities: an admissions assistant, websites and event pages, and marketing content." }, { k: "services", services: ["chat", "event", "creative"] }];
    if (has(/خدم|وش تسو|services|offer|what do you/)) return [{ k: "bot", text: AR ? "نبني لك أي شي رقمي بالذكاء الاصطناعي. أبرز خدماتنا:" : "We build anything digital with AI. Our main services:" }, { k: "services", services: ["portfolio", "chat", "automation"] }, { k: "chips", options: AR ? ["ساعدني أختار الحل", "أبغى عرض سعر"] : ["Help me choose", "I want a quote"] }];
    return [{ k: "bot", text: AR ? "سؤال ممتاز! خلني أوصلك بالفريق مباشرة عشان يجاوبك بدقة:" : "Great question! Let me connect you with the team for an exact answer:" }, wa("question", text)];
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

    if (!ENDPOINT) { setTimeout(function () { var it = offline(text); done(it, summarize(it)); }, 550); return; }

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
