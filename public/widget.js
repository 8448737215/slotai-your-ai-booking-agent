(function () {
    "use strict";
    if (window.__slotai_loaded) return;
    window.__slotai_loaded = true;

    var SUPABASE_URL = "https://cldgzafouuhrwvodumkx.supabase.co";
    var SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNsZGd6YWZvdXVocnd2b2R1bWt4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE3NTkzMDIsImV4cCI6MjA4NzMzNTMwMn0._eb-1eBp7wXskMGoXIds_p-AnrsI_lAmFpV5n2g3gJY";

    var CHATBOT_ID = (window.SlotAI && window.SlotAI.chatbotId)
        || (document.currentScript && document.currentScript.getAttribute("data-bot-id"))
        || (document.querySelector("script[data-bot-id]") && document.querySelector("script[data-bot-id]").getAttribute("data-bot-id"))
        || (typeof window.__SLOTAI_BOT_ID !== "undefined" ? window.__SLOTAI_BOT_ID : null);

    if (!CHATBOT_ID) { console.error("[SlotAI] Missing chatbotId."); return; }

    var sessionId = localStorage.getItem("slotai_sess_" + CHATBOT_ID) || genId();
    localStorage.setItem("slotai_sess_" + CHATBOT_ID, sessionId);
    var history = [];
    var isOpen = false;
    var isBusy = false;
    var hasUserSent = false;
    var cfg = { name: "AI Assistant", welcome: "Hi! 👋 How can I help you today?", color: "#f97316", prompts: [], logo: null };

    function genId() { return "s_" + Math.random().toString(36).slice(2) + Date.now(); }
    function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }
    function hexToRgb(hex) {
        hex = hex.replace("#", "");
        if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
        return { r: parseInt(hex.slice(0, 2), 16), g: parseInt(hex.slice(2, 4), 16), b: parseInt(hex.slice(4, 6), 16) };
    }
    function getLuminance(r, g, b) { return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
    function todayLabel() {
        var d = new Date();
        var days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        var h = d.getHours(), m = d.getMinutes();
        var ampm = h >= 12 ? "PM" : "AM";
        h = h % 12 || 12;
        return days[d.getDay()] + " " + h + ":" + (m < 10 ? "0" : "") + m + " " + ampm;
    }

    /* ═══════════ INJECT BRAND COLOR ═══════════ */
    function injectBrandColor(hex) {
        var rgb = hexToRgb(hex);
        var old = document.getElementById("sai-brand-vars");
        if (old) old.remove();
        var s = document.createElement("style");
        s.id = "sai-brand-vars";
        s.textContent =
            "#sai-widget{" +
            "--sai-brand:" + hex + ";" +
            "--sai-brand-light:rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + ",0.08);" +
            "--sai-brand-mid:rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + ",0.2);" +
            "--sai-brand-text:" + (getLuminance(rgb.r, rgb.g, rgb.b) > 0.55 ? "#1a1a1a" : "#ffffff") + ";" +
            "}";
        document.head.appendChild(s);
    }

    /* ═══════════ CSS ═══════════ */
    function injectCSS() {
        var s = document.createElement("style");
        s.id = "sai-css";
        s.textContent = [
            '@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap");',

            /* reset */
            '#sai-widget,#sai-widget *{margin:0;padding:0;box-sizing:border-box;font-family:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased;line-height:1.5}',

            /* vars */
            '#sai-widget{' +
            '--sai-brand:#f97316;--sai-brand-light:rgba(249,115,22,0.08);--sai-brand-mid:rgba(249,115,22,0.2);--sai-brand-text:#ffffff;' +
            '--sai-bg:#ffffff;--sai-surface:#f7f7f8;--sai-border:#e5e5ea;--sai-text:#1a1a1a;--sai-muted:#8e8e93;--sai-bot-bg:#f0f0f5;' +
            '}',

            /* ── LAUNCHER ── */
            '#sai-launcher{position:fixed;bottom:24px;right:24px;width:60px;height:60px;border-radius:50%;background:var(--sai-brand);color:var(--sai-brand-text);display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:99998;transition:all .25s cubic-bezier(.34,1.56,.64,1);border:none;box-shadow:0 4px 20px rgba(0,0,0,.15)}',
            '#sai-launcher:hover{transform:scale(1.08);box-shadow:0 6px 28px rgba(0,0,0,.2)}',
            '#sai-launcher:active{transform:scale(.95)}',
            '#sai-launcher svg{width:28px;height:28px;fill:currentColor;transition:transform .3s}',
            '#sai-unread{position:absolute;top:0;right:0;width:12px;height:12px;border-radius:50%;background:#ef4444;border:2px solid #fff;display:none;animation:sai-pop .4s cubic-bezier(.34,1.56,.64,1)}',
            '@keyframes sai-pop{0%{transform:scale(0)}60%{transform:scale(1.4)}100%{transform:scale(1)}}',

            /* ── WINDOW ── */
            '#sai-window{position:fixed;bottom:96px;right:24px;width:380px;height:560px;max-height:calc(100vh - 120px);max-width:calc(100vw - 32px);background:var(--sai-bg);border:1px solid var(--sai-border);border-radius:20px;box-shadow:0 12px 60px rgba(0,0,0,.12),0 2px 8px rgba(0,0,0,.06);display:flex;flex-direction:column;overflow:hidden;z-index:99999;transform:translateY(16px) scale(.95);opacity:0;transition:all .3s cubic-bezier(.34,1.56,.64,1);pointer-events:none}',
            '#sai-window.sai-open{transform:translateY(0) scale(1);opacity:1;pointer-events:all}',

            /* ── HEADER ── */
            '#sai-header{padding:14px 16px;display:flex;align-items:center;gap:12px;border-bottom:1px solid var(--sai-border);background:var(--sai-bg);flex-shrink:0}',
            '#sai-avatar{width:42px;height:42px;border-radius:50%;background:var(--sai-surface);display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0;border:2px solid var(--sai-border);position:relative}',
            '#sai-avatar img{width:100%;height:100%;object-fit:cover}',
            '#sai-avatar-letter{font-size:17px;font-weight:700;color:var(--sai-brand)}',
            '.sai-online{position:absolute;bottom:0;right:0;width:10px;height:10px;border-radius:50%;background:#22c55e;border:2px solid var(--sai-bg)}',
            '.sai-hdr-info{flex:1;min-width:0}',
            '.sai-hdr-name{font-size:15px;font-weight:700;color:var(--sai-text);letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
            '.sai-hdr-sub{font-size:12px;color:var(--sai-muted);display:flex;align-items:center;gap:4px}',
            '.sai-hdr-sub .sai-dot{width:6px;height:6px;border-radius:50%;background:#22c55e}',
            '#sai-close-btn{width:32px;height:32px;border-radius:50%;background:transparent;border:none;color:var(--sai-muted);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s}',
            '#sai-close-btn:hover{background:var(--sai-surface);color:var(--sai-text)}',
            '#sai-close-btn svg{width:18px;height:18px}',

            /* ── MESSAGES ── */
            '#sai-messages{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:4px;background:var(--sai-bg)}',
            '#sai-messages::-webkit-scrollbar{width:4px}',
            '#sai-messages::-webkit-scrollbar-thumb{background:#d1d1d6;border-radius:4px}',
            '#sai-messages::-webkit-scrollbar-track{background:transparent}',

            /* date separator */
            '.sai-date-sep{text-align:center;margin:8px 0 12px}',
            '.sai-date-sep span{font-size:11px;color:var(--sai-muted);background:var(--sai-surface);padding:3px 12px;border-radius:10px;font-weight:500}',

            /* bot row */
            '.sai-bot-row{display:flex;align-items:flex-end;gap:8px;max-width:88%;align-self:flex-start;animation:sai-in .25s ease}',
            '.sai-bot-ava{width:30px;height:30px;border-radius:50%;background:var(--sai-surface);display:flex;align-items:center;justify-content:center;flex-shrink:0;overflow:hidden;border:1px solid var(--sai-border)}',
            '.sai-bot-ava img{width:100%;height:100%;object-fit:cover}',
            '.sai-bot-ava-letter{font-size:11px;font-weight:700;color:var(--sai-brand)}',
            '.sai-bot-bubble{background:var(--sai-bot-bg);border-radius:0 16px 16px 16px;padding:12px 16px;font-size:14px;color:var(--sai-text);word-wrap:break-word;white-space:pre-wrap;line-height:1.55}',

            /* bot timestamp */
            '.sai-bot-time{font-size:10px;color:var(--sai-muted);margin-left:38px;margin-top:2px;margin-bottom:8px}',

            /* user bubble */
            '.sai-user-row{max-width:80%;align-self:flex-end;animation:sai-in .25s ease}',
            '.sai-user-bubble{background:var(--sai-brand);color:var(--sai-brand-text);border-radius:16px 16px 0 16px;padding:12px 16px;font-size:14px;font-weight:500;word-wrap:break-word;white-space:pre-wrap;line-height:1.55}',

            '@keyframes sai-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}',

            /* typing */
            '.sai-typing-row{display:flex;align-items:flex-end;gap:8px;align-self:flex-start;animation:sai-in .25s ease}',
            '.sai-typing-dots{background:var(--sai-bot-bg);border-radius:0 16px 16px 16px;padding:14px 20px;display:flex;gap:4px;align-items:center}',
            '.sai-typing-dots span{width:6px;height:6px;border-radius:50%;background:#b0b0b8;animation:sai-bounce 1.4s infinite ease-in-out}',
            '.sai-typing-dots span:nth-child(2){animation-delay:.15s}',
            '.sai-typing-dots span:nth-child(3){animation-delay:.3s}',
            '@keyframes sai-bounce{0%,80%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-6px);opacity:1}}',

            /* booking card */
            '.sai-booking-row{display:flex;align-items:flex-end;gap:8px;max-width:88%;align-self:flex-start;animation:sai-in .25s ease}',
            '.sai-booking-card{border-radius:0 16px 16px 16px;overflow:hidden;border:1px solid var(--sai-brand-mid);background:var(--sai-bg)}',
            '.sai-booking-head{padding:10px 14px;background:var(--sai-brand-light);font-size:13px;font-weight:600;color:var(--sai-brand);display:flex;align-items:center;gap:6px}',
            '.sai-booking-head svg{width:15px;height:15px;stroke:var(--sai-brand);fill:none;stroke-width:2}',
            '.sai-booking-body{padding:12px 14px;font-size:13px;color:var(--sai-text);line-height:1.6;white-space:pre-wrap}',

            /* ── QUICK PROMPTS ── */
            '#sai-prompts{padding:8px 16px 12px;display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;flex-shrink:0}',
            '.sai-prompt-btn{padding:9px 18px;border-radius:20px;border:1.5px solid var(--sai-border);background:var(--sai-bg);color:var(--sai-text);font-size:13px;font-weight:500;cursor:pointer;transition:all .2s;font-family:inherit;white-space:nowrap}',
            '.sai-prompt-btn:hover{border-color:var(--sai-brand);color:var(--sai-brand);background:var(--sai-brand-light)}',

            /* ── INPUT ── */
            '#sai-input-bar{padding:10px 12px 12px;display:flex;align-items:center;gap:8px;border-top:1px solid var(--sai-border);background:var(--sai-bg);flex-shrink:0}',
            '#sai-home-btn{width:36px;height:36px;border-radius:50%;background:var(--sai-brand);border:none;color:var(--sai-brand-text);cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:opacity .15s}',
            '#sai-home-btn:hover{opacity:.85}',
            '#sai-home-btn svg{width:16px;height:16px}',
            '#sai-input{flex:1;border:1.5px solid var(--sai-border);border-radius:22px;padding:10px 16px;font-size:14px;outline:none;background:var(--sai-bg);color:var(--sai-text);font-family:inherit;transition:border-color .2s}',
            '#sai-input::placeholder{color:var(--sai-muted)}',
            '#sai-input:focus{border-color:var(--sai-brand)}',
            '#sai-send{width:36px;height:36px;border-radius:50%;border:none;background:transparent;color:var(--sai-brand);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .15s;flex-shrink:0}',
            '#sai-send:hover:not(:disabled){background:var(--sai-brand-light)}',
            '#sai-send:disabled{opacity:.3;cursor:not-allowed}',
            '#sai-send svg{width:20px;height:20px}',

            /* ── FOOTER ── */
            '#sai-footer{text-align:center;padding:4px 16px 8px;font-size:10px;color:var(--sai-muted)}',
            '#sai-footer a{color:var(--sai-brand);text-decoration:none;font-weight:600}',
            '#sai-footer a:hover{text-decoration:underline}',

            /* ── MOBILE ── */
            '@media(max-width:520px){#sai-window{bottom:0;right:0;width:100%;max-width:100%;height:100dvh;max-height:100dvh;border-radius:0;border:none}#sai-launcher{bottom:20px;right:20px;width:56px;height:56px}}'
        ].join("\n");
        document.head.appendChild(s);
    }

    /* ═══════════ HTML ═══════════ */
    function buildHTML() {
        var root = document.createElement("div");
        root.id = "sai-widget";

        var avatarInner = cfg.logo
            ? '<img src="' + esc(cfg.logo) + '" alt=""/>'
            : '<span id="sai-avatar-letter">' + (cfg.name ? cfg.name[0].toUpperCase() : "A") + '</span>';

        root.innerHTML =
            /* Launcher — chat bubble icon */
            '<button id="sai-launcher" aria-label="Open chat">' +
            '<svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>' +
            '<span id="sai-unread"></span>' +
            '</button>' +

            /* Window */
            '<div id="sai-window">' +

            /* Header */
            '<div id="sai-header">' +
            '<div id="sai-avatar">' + avatarInner + '<span class="sai-online"></span></div>' +
            '<div class="sai-hdr-info">' +
            '<div class="sai-hdr-name" id="sai-name">' + esc(cfg.name) + '</div>' +
            '<div class="sai-hdr-sub"><span class="sai-dot"></span> Your AI Assistant</div>' +
            '</div>' +
            '<button id="sai-close-btn" title="Close">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
            '</button>' +
            '</div>' +

            /* Messages */
            '<div id="sai-messages"></div>' +

            /* Quick prompts */
            '<div id="sai-prompts"></div>' +

            /* Input */
            '<div id="sai-input-bar">' +
            '<button id="sai-home-btn" title="New chat">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>' +
            '</button>' +
            '<input id="sai-input" type="text" placeholder="Type your message" autocomplete="off"/>' +
            '<button id="sai-send" disabled title="Send">' +
            '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>' +
            '</button>' +
            '</div>' +

            /* Footer */
            '<div id="sai-footer">Powered by <a href="https://slotai.in" target="_blank" rel="noopener">SlotAI</a></div>' +
            '</div>';

        document.body.appendChild(root);
    }

    /* ═══════════ AVATAR mini icon ═══════════ */
    function botAvaHTML() {
        if (cfg.logo) return '<img src="' + esc(cfg.logo) + '" alt=""/>';
        return '<span class="sai-bot-ava-letter">' + (cfg.name ? cfg.name[0].toUpperCase() : "A") + '</span>';
    }

    /* ═══════════ EVENTS ═══════════ */
    function bind() {
        document.getElementById("sai-launcher").onclick = toggle;
        document.getElementById("sai-close-btn").onclick = closeWin;
        document.getElementById("sai-send").onclick = send;
        document.getElementById("sai-home-btn").onclick = reset;
        var inp = document.getElementById("sai-input");
        inp.addEventListener("keydown", function (e) {
            if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
        });
        inp.addEventListener("input", function () {
            document.getElementById("sai-send").disabled = !inp.value.trim();
        });
    }

    function toggle() { isOpen ? closeWin() : openWin(); }

    function openWin() {
        isOpen = true;
        document.getElementById("sai-window").classList.add("sai-open");
        document.getElementById("sai-unread").style.display = "none";
        var btn = document.getElementById("sai-launcher");
        btn.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
            '<span id="sai-unread" style="display:none"></span>';
        setTimeout(function () { var i = document.getElementById("sai-input"); if (i) i.focus(); }, 300);
    }

    function closeWin() {
        isOpen = false;
        document.getElementById("sai-window").classList.remove("sai-open");
        var btn = document.getElementById("sai-launcher");
        btn.innerHTML =
            '<svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" fill="currentColor"/></svg>' +
            '<span id="sai-unread" style="display:none"></span>';
    }

    /* ═══════════ ADD DATE SEPARATOR ═══════════ */
    function addDateSep() {
        var c = document.getElementById("sai-messages");
        var sep = document.createElement("div");
        sep.className = "sai-date-sep";
        sep.innerHTML = "<span>Today</span>";
        c.appendChild(sep);
    }

    /* ═══════════ MESSAGES ═══════════ */
    function addBotMsg(text) {
        var c = document.getElementById("sai-messages");
        if (!c) return;

        var isBooking = text.indexOf("Booking confirmed") !== -1 || text.indexOf("booking confirmed") !== -1 || text.indexOf("appointment has been") !== -1;

        if (isBooking) {
            var row = document.createElement("div");
            row.className = "sai-booking-row";
            row.innerHTML =
                '<div class="sai-bot-ava">' + botAvaHTML() + '</div>' +
                '<div class="sai-booking-card">' +
                '<div class="sai-booking-head"><svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>Booking Confirmed!</div>' +
                '<div class="sai-booking-body">' + esc(text) + '</div>' +
                '</div>';
            c.appendChild(row);
        } else {
            var row = document.createElement("div");
            row.className = "sai-bot-row";
            row.innerHTML =
                '<div class="sai-bot-ava">' + botAvaHTML() + '</div>' +
                '<div class="sai-bot-bubble">' + esc(text) + '</div>';
            c.appendChild(row);
        }

        /* Timestamp */
        var ts = document.createElement("div");
        ts.className = "sai-bot-time";
        ts.textContent = todayLabel();
        c.appendChild(ts);

        scrollDown();
        showUnread();
    }

    function addUserMsg(text) {
        var c = document.getElementById("sai-messages");
        if (!c) return;
        var row = document.createElement("div");
        row.className = "sai-user-row";
        row.innerHTML = '<div class="sai-user-bubble">' + esc(text) + '</div>';
        c.appendChild(row);
        scrollDown();
    }

    function showTyping() {
        var c = document.getElementById("sai-messages");
        var row = document.createElement("div");
        row.id = "sai-typing";
        row.className = "sai-typing-row";
        row.innerHTML =
            '<div class="sai-bot-ava">' + botAvaHTML() + '</div>' +
            '<div class="sai-typing-dots"><span></span><span></span><span></span></div>';
        c.appendChild(row);
        scrollDown();
    }

    function hideTyping() {
        var t = document.getElementById("sai-typing");
        if (t) t.remove();
    }

    function showUnread() {
        if (!isOpen) {
            var dot = document.getElementById("sai-unread");
            if (dot) dot.style.display = "block";
        }
    }

    function scrollDown() {
        var m = document.getElementById("sai-messages");
        if (m) setTimeout(function () { m.scrollTop = m.scrollHeight; }, 60);
    }

    /* ═══════════ QUICK PROMPTS ═══════════ */
    function showPrompts(prompts) {
        var wrap = document.getElementById("sai-prompts");
        if (!wrap || !prompts || !prompts.length) return;
        wrap.innerHTML = "";
        prompts.forEach(function (p) {
            var btn = document.createElement("button");
            btn.className = "sai-prompt-btn";
            btn.textContent = p.label || p.message;
            btn.onclick = function () {
                document.getElementById("sai-input").value = p.message;
                send();
            };
            wrap.appendChild(btn);
        });
        wrap.style.display = "flex";
    }

    function hidePrompts() {
        var wrap = document.getElementById("sai-prompts");
        if (wrap) { wrap.innerHTML = ""; wrap.style.display = "none"; }
    }

    /* ═══════════ RESET ═══════════ */
    function reset() {
        history = [];
        hasUserSent = false;
        sessionId = genId();
        localStorage.setItem("slotai_sess_" + CHATBOT_ID, sessionId);
        document.getElementById("sai-messages").innerHTML = "";
        welcome();
        showPrompts(cfg.prompts);
    }

    /* ═══════════ SEND ═══════════ */
    async function send() {
        var inp = document.getElementById("sai-input");
        var text = inp.value.trim();
        if (!text || isBusy) return;

        inp.value = "";
        document.getElementById("sai-send").disabled = true;
        if (!hasUserSent) { hasUserSent = true; hidePrompts(); }

        addUserMsg(text);
        history.push({ role: "user", content: text });
        isBusy = true;
        showTyping();

        var msgs = history
            .filter(function (m) { return m.role === "user" || m.role === "assistant"; })
            .map(function (m) { return { role: m.role, content: m.content }; });

        try {
            var res = await fetch(SUPABASE_URL + "/functions/v1/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY },
                body: JSON.stringify({ chatbot_id: CHATBOT_ID, messages: msgs, session_id: sessionId, source_url: window.location.href })
            });

            hideTyping();

            if (!res.ok) {
                addBotMsg("I'm having trouble right now. Please try again in a moment.");
                isBusy = false;
                return;
            }

            /* Stream SSE */
            var reader = res.body.getReader();
            var decoder = new TextDecoder();
            var botText = "";

            var c = document.getElementById("sai-messages");
            var msgRow = document.createElement("div");
            msgRow.className = "sai-bot-row";
            var avaDiv = document.createElement("div");
            avaDiv.className = "sai-bot-ava";
            avaDiv.innerHTML = botAvaHTML();
            var bubble = document.createElement("div");
            bubble.className = "sai-bot-bubble";
            bubble.textContent = "";
            msgRow.appendChild(avaDiv);
            msgRow.appendChild(bubble);
            c.appendChild(msgRow);

            while (true) {
                var chunk = await reader.read();
                if (chunk.done) break;
                var lines = decoder.decode(chunk.value, { stream: true }).split("\n");
                for (var i = 0; i < lines.length; i++) {
                    if (lines[i].indexOf("data: ") !== 0) continue;
                    var d = lines[i].slice(6).trim();
                    if (d === "[DONE]") continue;
                    try {
                        var p = JSON.parse(d);
                        var delta = p.choices && p.choices[0] && p.choices[0].delta && p.choices[0].delta.content;
                        if (delta) { botText += delta; bubble.textContent = botText; scrollDown(); }
                    } catch (e) { }
                }
            }

            /* Booking card upgrade */
            if (botText && (botText.indexOf("Booking confirmed") !== -1 || botText.indexOf("booking confirmed") !== -1 || botText.indexOf("appointment has been") !== -1)) {
                msgRow.className = "sai-booking-row";
                msgRow.innerHTML =
                    '<div class="sai-bot-ava">' + botAvaHTML() + '</div>' +
                    '<div class="sai-booking-card">' +
                    '<div class="sai-booking-head"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>Booking Confirmed!</div>' +
                    '<div class="sai-booking-body">' + esc(botText) + '</div>' +
                    '</div>';
            }

            /* Timestamp */
            var ts = document.createElement("div");
            ts.className = "sai-bot-time";
            ts.textContent = todayLabel();
            c.appendChild(ts);

            if (!botText) { bubble.textContent = "I couldn\u2019t generate a response. Please try again."; botText = bubble.textContent; }
            history.push({ role: "assistant", content: botText });
            showUnread();

        } catch (e) {
            hideTyping();
            addBotMsg("Connection issue. Please check your internet and try again.");
            console.error("[SlotAI]", e);
        }

        isBusy = false;
        var inp2 = document.getElementById("sai-input");
        document.getElementById("sai-send").disabled = !inp2.value.trim();
    }

    /* ═══════════ WELCOME MESSAGE ═══════════ */
    function welcome() {
        addDateSep();
        if (history.length === 0 && cfg.welcome) addBotMsg(cfg.welcome);
    }

    /* ═══════════ APPLY CONFIG ═══════════ */
    function applyConfig() {
        var nameEl = document.getElementById("sai-name");
        if (nameEl) nameEl.textContent = cfg.name;

        var av = document.getElementById("sai-avatar");
        if (av) {
            var online = '<span class="sai-online"></span>';
            if (cfg.logo) {
                av.innerHTML = '<img src="' + esc(cfg.logo) + '" alt=""/>' + online;
            } else {
                av.innerHTML = '<span id="sai-avatar-letter">' + (cfg.name ? cfg.name[0].toUpperCase() : "A") + '</span>' + online;
            }
        }
        injectBrandColor(cfg.color);
    }

    /* ═══════════ INIT ═══════════ */
    function init() {
        if (document.getElementById("sai-widget")) return;
        injectCSS();
        injectBrandColor(cfg.color);
        buildHTML();
        bind();

        fetch(SUPABASE_URL + "/rest/v1/chatbots?id=eq." + CHATBOT_ID + "&select=name,primary_color,welcome_message,generated_quick_prompts,bot_avatar_url,status", {
            headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY }
        })
            .then(function (r) { return r.json(); })
            .then(function (data) {
                if (data && data[0]) {
                    var d = data[0];
                    cfg.name = d.name || cfg.name;
                    cfg.color = d.primary_color || cfg.color;
                    cfg.welcome = d.welcome_message || cfg.welcome;
                    cfg.prompts = d.generated_quick_prompts || [];
                    cfg.logo = d.bot_avatar_url || null;
                    applyConfig();
                }
                welcome();
                showPrompts(cfg.prompts);
            })
            .catch(function (e) {
                console.error("[SlotAI] Config:", e);
                welcome();
            });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
