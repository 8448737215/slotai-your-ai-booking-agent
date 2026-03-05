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
    var cfg = { name: "AI Agent", welcome: "Hi! 👋 How can I help you today?", color: "#6ee7b7", prompts: [], logo: null };

    function genId() { return "s_" + Math.random().toString(36).slice(2) + Date.now(); }
    function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }

    function hexToRgb(hex) {
        hex = hex.replace("#", "");
        if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
        return { r: parseInt(hex.slice(0, 2), 16), g: parseInt(hex.slice(2, 4), 16), b: parseInt(hex.slice(4, 6), 16) };
    }
    function getLuminance(r, g, b) { return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }

    /* ═══════════ INJECT BRAND COLOR AS CSS VARS ═══════════ */
    function injectBrandColor(hex) {
        var rgb = hexToRgb(hex);
        var old = document.getElementById("sai-brand-vars");
        if (old) old.remove();
        var s = document.createElement("style");
        s.id = "sai-brand-vars";
        s.textContent =
            "#sai-widget{" +
            "--sai-brand:" + hex + ";" +
            "--sai-brand-dim:rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + ",0.13);" +
            "--sai-brand-mid:rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + ",0.3);" +
            "--sai-user-text:" + (getLuminance(rgb.r, rgb.g, rgb.b) > 0.5 ? "#0a0a0f" : "#ffffff") + ";" +
            "}";
        document.head.appendChild(s);
    }

    /* ═══════════ CSS ═══════════ */
    function injectCSS() {
        var s = document.createElement("style");
        s.id = "sai-css";
        s.textContent = [
            '@import url("https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap");',

            /* reset */
            '#sai-widget,#sai-widget *{margin:0;padding:0;box-sizing:border-box;font-family:"DM Sans",-apple-system,BlinkMacSystemFont,sans-serif;-webkit-font-smoothing:antialiased}',

            /* CSS vars — defaults overridden by injectBrandColor */
            '#sai-widget{' +
            '--sai-brand:#6ee7b7;--sai-brand-dim:rgba(110,231,183,0.13);--sai-brand-mid:rgba(110,231,183,0.3);' +
            '--sai-bg:#0f0f13;--sai-surface:#17171d;--sai-surface2:#1e1e27;' +
            '--sai-border:rgba(255,255,255,0.07);--sai-text:#f0f0f5;--sai-muted:#6b6b80;' +
            '--sai-user-text:#0a0a0f;' +
            '}',

            /* ── LAUNCHER ── */
            '#sai-launcher{position:fixed;bottom:24px;right:24px;width:56px;height:56px;border-radius:16px;background:var(--sai-brand);color:var(--sai-user-text);display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:99998;transition:transform .2s ease,box-shadow .2s ease;border:1px solid rgba(255,255,255,0.12);box-shadow:0 8px 32px var(--sai-brand-mid),0 2px 8px rgba(0,0,0,0.4)}',
            '#sai-launcher:hover{transform:scale(1.06) translateY(-2px);box-shadow:0 12px 40px var(--sai-brand-mid),0 4px 12px rgba(0,0,0,0.5)}',
            '#sai-launcher:active{transform:scale(0.97)}',
            '#sai-launcher svg{width:26px;height:26px;transition:transform .3s ease}',
            '#sai-launcher.sai-open svg{transform:rotate(90deg)}',
            '#sai-unread{position:absolute;top:-3px;right:-3px;width:10px;height:10px;border-radius:50%;background:#f87171;border:2px solid var(--sai-bg);display:none;animation:sai-pulse-dot 1.5s ease-in-out infinite}',
            '@keyframes sai-pulse-dot{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.3);opacity:.7}}',

            /* ── WINDOW ── */
            '#sai-window{position:fixed;bottom:92px;right:24px;width:400px;height:580px;max-height:calc(100vh - 120px);max-width:calc(100vw - 32px);background:var(--sai-bg);border:1px solid var(--sai-border);border-radius:24px;box-shadow:0 32px 80px rgba(0,0,0,0.6),0 0 0 1px rgba(255,255,255,0.04),inset 0 1px 0 rgba(255,255,255,0.06);display:flex;flex-direction:column;overflow:hidden;z-index:99999;transform:scale(0.96) translateY(12px);opacity:0;transition:transform .25s cubic-bezier(.34,1.56,.64,1),opacity .2s ease;pointer-events:none}',
            '#sai-window.sai-open{transform:scale(1) translateY(0);opacity:1;pointer-events:all}',

            /* ── HEADER ── */
            '#sai-header{padding:16px 18px;display:flex;align-items:center;gap:12px;border-bottom:1px solid var(--sai-border);background:var(--sai-surface);flex-shrink:0}',
            '.sai-avatar-wrap{position:relative;flex-shrink:0}',
            '.sai-avatar-ring{width:40px;height:40px;border-radius:12px;background:var(--sai-brand-dim);border:1.5px solid var(--sai-brand-mid);display:flex;align-items:center;justify-content:center;overflow:hidden}',
            '.sai-avatar-ring img{width:100%;height:100%;object-fit:cover}',
            '.sai-avatar-letter{font-size:16px;font-weight:600;color:var(--sai-brand);font-family:"DM Sans",sans-serif}',
            '.sai-online-dot{position:absolute;bottom:-2px;right:-2px;width:10px;height:10px;border-radius:50%;background:#4ade80;border:2px solid var(--sai-surface)}',
            '.sai-header-info{flex:1;min-width:0}',
            '.sai-agent-name{font-size:14px;font-weight:600;color:var(--sai-text);letter-spacing:-0.01em}',
            '.sai-agent-status{font-size:11px;color:var(--sai-muted);display:flex;align-items:center;gap:5px;margin-top:1px}',
            '.sai-status-pulse{width:6px;height:6px;border-radius:50%;background:var(--sai-brand);animation:sai-pulse 2s ease-in-out infinite}',
            '@keyframes sai-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(.8)}}',
            '.sai-header-actions{display:flex;gap:4px;margin-left:auto}',
            '.sai-header-actions button{width:32px;height:32px;border-radius:8px;background:transparent;border:none;color:var(--sai-muted);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s,color .15s}',
            '.sai-header-actions button:hover{background:var(--sai-surface2);color:var(--sai-text)}',
            '.sai-header-actions button svg{width:16px;height:16px}',

            /* ── MESSAGES ── */
            '#sai-messages{flex:1;overflow-y:auto;padding:20px 16px;display:flex;flex-direction:column;gap:12px;background:var(--sai-bg);scroll-behavior:smooth}',
            '#sai-messages::-webkit-scrollbar{width:3px}',
            '#sai-messages::-webkit-scrollbar-track{background:transparent}',
            '#sai-messages::-webkit-scrollbar-thumb{background:var(--sai-surface2);border-radius:2px}',

            /* bot msg */
            '.sai-msg-bot{display:flex;align-items:flex-start;gap:8px;align-self:flex-start;max-width:85%;animation:sai-msg-in .2s ease}',
            '.sai-msg-bot-icon{width:28px;height:28px;border-radius:8px;background:var(--sai-brand-dim);border:1px solid var(--sai-brand-mid);display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:2px;font-size:12px;color:var(--sai-brand);font-weight:600;overflow:hidden}',
            '.sai-msg-bot-icon img{width:100%;height:100%;object-fit:cover}',
            '.sai-msg-bot-bubble{background:var(--sai-surface);border:1px solid var(--sai-border);border-radius:4px 16px 16px 16px;padding:11px 14px;font-size:13.5px;line-height:1.6;color:var(--sai-text);word-wrap:break-word;white-space:pre-wrap}',

            /* user msg */
            '.sai-msg-user{align-self:flex-end;max-width:80%;animation:sai-msg-in .2s ease}',
            '.sai-msg-user-bubble{background:var(--sai-brand);color:var(--sai-user-text);border-radius:16px 4px 16px 16px;padding:11px 14px;font-size:13.5px;line-height:1.6;font-weight:500;word-wrap:break-word}',

            '@keyframes sai-msg-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}',

            /* typing */
            '.sai-typing{display:flex;align-items:flex-start;gap:8px;align-self:flex-start;animation:sai-msg-in .2s ease}',
            '.sai-typing-bubble{background:var(--sai-surface);border:1px solid var(--sai-border);border-radius:4px 16px 16px 16px;padding:14px 18px;display:flex;gap:5px;align-items:center}',
            '.sai-typing-bubble span{width:5px;height:5px;border-radius:50%;background:var(--sai-muted);animation:sai-bounce 1.2s ease-in-out infinite}',
            '.sai-typing-bubble span:nth-child(2){animation-delay:.2s}',
            '.sai-typing-bubble span:nth-child(3){animation-delay:.4s}',
            '@keyframes sai-bounce{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-5px);opacity:1}}',

            /* booking card */
            '.sai-booking{display:flex;align-items:flex-start;gap:8px;align-self:flex-start;max-width:90%;animation:sai-msg-in .2s ease}',
            '.sai-booking-card{border-radius:4px 16px 16px 16px;overflow:hidden;border:1px solid var(--sai-brand-mid);background:var(--sai-surface)}',
            '.sai-booking-header{padding:10px 14px;background:var(--sai-brand-dim);font-size:12px;font-weight:600;color:var(--sai-brand);display:flex;align-items:center;gap:6px}',
            '.sai-booking-header svg{width:14px;height:14px;stroke:var(--sai-brand);fill:none;stroke-width:2}',
            '.sai-booking-body{padding:12px 14px;font-size:13px;color:var(--sai-text);line-height:1.6;white-space:pre-wrap}',

            /* ── QUICK PROMPTS ── */
            '#sai-quick-wrap{padding:0 16px 12px;flex-shrink:0;border-top:1px solid var(--sai-border);padding-top:10px}',
            '.sai-quick-label{font-size:10px;font-weight:500;text-transform:uppercase;letter-spacing:.08em;color:var(--sai-muted);margin-bottom:8px}',
            '#sai-quick-scroll{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;-ms-overflow-style:none;padding-bottom:2px}',
            '#sai-quick-scroll::-webkit-scrollbar{display:none}',
            '.sai-chip{display:flex;align-items:center;gap:5px;padding:7px 12px;border-radius:20px;border:1px solid var(--sai-border);background:var(--sai-surface);color:var(--sai-text);font-size:12px;font-weight:500;cursor:pointer;white-space:nowrap;transition:all .15s ease;font-family:"DM Sans",sans-serif;flex-shrink:0}',
            '.sai-chip:hover{background:var(--sai-brand-dim);border-color:var(--sai-brand-mid);color:var(--sai-brand);transform:translateY(-1px)}',
            '.sai-chip-emoji{font-size:13px}',

            /* ── INPUT BAR ── */
            '#sai-input-bar{padding:12px 16px 14px;background:var(--sai-bg);border-top:1px solid var(--sai-border);flex-shrink:0}',
            '.sai-input-wrap{display:flex;align-items:center;gap:8px;background:var(--sai-surface);border:1px solid var(--sai-border);border-radius:14px;padding:4px 4px 4px 14px;transition:border-color .2s,box-shadow .2s}',
            '.sai-input-wrap:focus-within{border-color:var(--sai-brand-mid);box-shadow:0 0 0 3px var(--sai-brand-dim)}',
            '#sai-input{flex:1;background:transparent;border:none;outline:none;font-size:13.5px;color:var(--sai-text);font-family:"DM Sans",sans-serif;padding:8px 0;min-width:0}',
            '#sai-input::placeholder{color:var(--sai-muted)}',
            '#sai-send{width:36px;height:36px;border-radius:10px;background:var(--sai-brand);border:none;color:var(--sai-user-text);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .15s ease;flex-shrink:0}',
            '#sai-send:hover:not(:disabled){transform:scale(1.05);box-shadow:0 4px 12px var(--sai-brand-mid)}',
            '#sai-send:disabled{opacity:.3;cursor:not-allowed}',
            '#sai-send svg{width:16px;height:16px}',

            /* ── FOOTER ── */
            '#sai-footer{text-align:center;padding:6px 16px 10px;font-size:10px;color:var(--sai-muted);background:var(--sai-bg);opacity:.7}',
            '#sai-footer a{color:var(--sai-muted);text-decoration:none;font-weight:500;transition:color .15s}',
            '#sai-footer a:hover{color:var(--sai-brand)}',

            /* ── MOBILE ── */
            '@media(max-width:520px){#sai-window{bottom:0;right:0;width:100%;max-width:100%;height:100dvh;max-height:100dvh;border-radius:0;border:none}#sai-launcher{bottom:20px;right:20px}}'
        ].join("\n");
        document.head.appendChild(s);
    }

    /* ═══════════ SVG ICONS ═══════════ */
    var ICON = {
        spark: '<svg viewBox="0 0 24 24" fill="none" width="26" height="26"><path d="M12 3C7.03 3 3 6.69 3 11.25c0 2.4 1.1 4.57 2.88 6.1L5 21l4.14-1.55A9.7 9.7 0 0012 19.5c4.97 0 9-3.69 9-8.25S16.97 3 12 3z" fill="currentColor" opacity="0.15"/><circle cx="8.5" cy="11.5" r="1.2" fill="currentColor"/><circle cx="12" cy="11.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="11.5" r="1.2" fill="currentColor"/><path d="M12 2L13.5 5h3l-2.5 2 1 3L12 8.5 9 10l1-3L7.5 5h3z" fill="currentColor" opacity="0.6"/></svg>',
        close: '<svg viewBox="0 0 24 24" fill="none" width="26" height="26"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
        refresh: '<svg viewBox="0 0 24 24" fill="none"><path d="M1 4v6h6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        x: '<svg viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
        send: '<svg viewBox="0 0 24 24" fill="none" width="16" height="16"><path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        check: '<svg viewBox="0 0 24 24" fill="none" width="14" height="14"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><polyline points="22 4 12 14.01 9 11.01" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    };

    /* ═══════════ HTML ═══════════ */
    function buildHTML() {
        var root = document.createElement("div");
        root.id = "sai-widget";

        var letter = cfg.name ? cfg.name[0].toUpperCase() : "A";
        var avatarContent = cfg.logo
            ? '<img src="' + esc(cfg.logo) + '" alt=""/>'
            : '<span class="sai-avatar-letter">' + letter + '</span>';

        root.innerHTML =
            /* Launcher */
            '<button id="sai-launcher" aria-label="Open chat">' +
            ICON.spark +
            '<span id="sai-unread"></span>' +
            '</button>' +

            /* Window */
            '<div id="sai-window">' +
            /* Header */
            '<div id="sai-header">' +
            '<div class="sai-avatar-wrap">' +
            '<div class="sai-avatar-ring" id="sai-avatar">' + avatarContent + '</div>' +
            '<span class="sai-online-dot"></span>' +
            '</div>' +
            '<div class="sai-header-info">' +
            '<div class="sai-agent-name" id="sai-name">' + esc(cfg.name) + '</div>' +
            '<div class="sai-agent-status">' +
            '<span class="sai-status-pulse"></span>' +
            'AI Agent · Ready to help' +
            '</div>' +
            '</div>' +
            '<div class="sai-header-actions">' +
            '<button id="sai-refresh" title="New conversation">' + ICON.refresh + '</button>' +
            '<button id="sai-close" title="Close">' + ICON.x + '</button>' +
            '</div>' +
            '</div>' +

            /* Messages */
            '<div id="sai-messages"></div>' +

            /* Quick prompts */
            '<div id="sai-quick-wrap" style="display:none">' +
            '<div class="sai-quick-label">Suggested questions</div>' +
            '<div id="sai-quick-scroll"></div>' +
            '</div>' +

            /* Input */
            '<div id="sai-input-bar">' +
            '<div class="sai-input-wrap">' +
            '<input id="sai-input" type="text" placeholder="Ask anything..." autocomplete="off"/>' +
            '<button id="sai-send" disabled>' + ICON.send + '</button>' +
            '</div>' +
            '</div>' +

            /* Footer */
            '<div id="sai-footer"><a href="https://slotai.in" target="_blank" rel="noopener">Powered by SlotAI</a></div>' +
            '</div>';

        document.body.appendChild(root);
    }

    /* ═══════════ BOT ICON ═══════════ */
    function botIconHTML() {
        if (cfg.logo) return '<img src="' + esc(cfg.logo) + '" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:8px"/>';
        return '<span style="font-size:12px;font-weight:600;color:var(--sai-brand)">' + (cfg.name ? cfg.name[0].toUpperCase() : "A") + '</span>';
    }

    /* ═══════════ EVENTS ═══════════ */
    function bind() {
        document.getElementById("sai-launcher").onclick = toggle;
        document.getElementById("sai-close").onclick = closeWin;
        document.getElementById("sai-send").onclick = send;
        document.getElementById("sai-refresh").onclick = reset;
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
        btn.classList.add("sai-open");
        btn.innerHTML = ICON.close + '<span id="sai-unread" style="display:none"></span>';
        setTimeout(function () { var i = document.getElementById("sai-input"); if (i) i.focus(); }, 300);
    }

    function closeWin() {
        isOpen = false;
        document.getElementById("sai-window").classList.remove("sai-open");
        var btn = document.getElementById("sai-launcher");
        btn.classList.remove("sai-open");
        btn.innerHTML = ICON.spark + '<span id="sai-unread" style="display:none"></span>';
    }

    /* ═══════════ MESSAGES ═══════════ */
    function addBotMsg(text) {
        var c = document.getElementById("sai-messages");
        if (!c) return;

        var isBooking = text.indexOf("Booking confirmed") !== -1 || text.indexOf("booking confirmed") !== -1 || text.indexOf("appointment has been") !== -1;

        if (isBooking) {
            var wrap = document.createElement("div");
            wrap.className = "sai-booking";
            wrap.innerHTML =
                '<div class="sai-msg-bot-icon">' + botIconHTML() + '</div>' +
                '<div class="sai-booking-card">' +
                '<div class="sai-booking-header">' + ICON.check + ' Booking Confirmed!</div>' +
                '<div class="sai-booking-body">' + esc(text) + '</div>' +
                '</div>';
            c.appendChild(wrap);
        } else {
            var wrap = document.createElement("div");
            wrap.className = "sai-msg-bot";
            wrap.innerHTML =
                '<div class="sai-msg-bot-icon">' + botIconHTML() + '</div>' +
                '<div class="sai-msg-bot-bubble">' + esc(text) + '</div>';
            c.appendChild(wrap);
        }
        scrollDown();
        showUnread();
    }

    function addUserMsg(text) {
        var c = document.getElementById("sai-messages");
        if (!c) return;
        var wrap = document.createElement("div");
        wrap.className = "sai-msg-user";
        wrap.innerHTML = '<div class="sai-msg-user-bubble">' + esc(text) + '</div>';
        c.appendChild(wrap);
        scrollDown();
    }

    function showTyping() {
        var c = document.getElementById("sai-messages");
        var t = document.createElement("div");
        t.id = "sai-typing";
        t.className = "sai-typing";
        t.innerHTML =
            '<div class="sai-msg-bot-icon">' + botIconHTML() + '</div>' +
            '<div class="sai-typing-bubble"><span></span><span></span><span></span></div>';
        c.appendChild(t);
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
        var wrap = document.getElementById("sai-quick-wrap");
        var scroll = document.getElementById("sai-quick-scroll");
        if (!wrap || !scroll || !prompts || !prompts.length) return;
        scroll.innerHTML = "";
        prompts.forEach(function (p) {
            var chip = document.createElement("button");
            chip.className = "sai-chip";
            /* Split emoji from label */
            var label = p.label || "";
            var emojiMatch = label.match(/^(\p{Emoji_Presentation}|\p{Emoji}\uFE0F?)/u);
            var emoji = emojiMatch ? emojiMatch[0] : "";
            var text = emoji ? label.slice(emoji.length).trim() : label;
            chip.innerHTML = (emoji ? '<span class="sai-chip-emoji">' + emoji + '</span>' : '') + '<span>' + esc(text) + '</span>';
            chip.onclick = function () {
                document.getElementById("sai-input").value = p.message;
                send();
            };
            scroll.appendChild(chip);
        });
        wrap.style.display = "block";
    }

    function hidePrompts() {
        var wrap = document.getElementById("sai-quick-wrap");
        if (wrap) wrap.style.display = "none";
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
            var msgWrap = document.createElement("div");
            msgWrap.className = "sai-msg-bot";
            var iconDiv = document.createElement("div");
            iconDiv.className = "sai-msg-bot-icon";
            iconDiv.innerHTML = botIconHTML();
            var bubble = document.createElement("div");
            bubble.className = "sai-msg-bot-bubble";
            bubble.textContent = "";
            msgWrap.appendChild(iconDiv);
            msgWrap.appendChild(bubble);
            c.appendChild(msgWrap);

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

            /* Post-process: booking card upgrade */
            if (botText && (botText.indexOf("Booking confirmed") !== -1 || botText.indexOf("booking confirmed") !== -1 || botText.indexOf("appointment has been") !== -1)) {
                msgWrap.className = "sai-booking";
                msgWrap.innerHTML =
                    '<div class="sai-msg-bot-icon">' + botIconHTML() + '</div>' +
                    '<div class="sai-booking-card">' +
                    '<div class="sai-booking-header">' + ICON.check + ' Booking Confirmed!</div>' +
                    '<div class="sai-booking-body">' + esc(botText) + '</div>' +
                    '</div>';
            }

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

    /* ═══════════ WELCOME ═══════════ */
    function welcome() {
        if (history.length === 0 && cfg.welcome) addBotMsg(cfg.welcome);
    }

    /* ═══════════ UPDATE DOM WITH CONFIG ═══════════ */
    function applyConfig() {
        /* Name */
        var nameEl = document.getElementById("sai-name");
        if (nameEl) nameEl.textContent = cfg.name;

        /* Avatar */
        var av = document.getElementById("sai-avatar");
        if (av) {
            if (cfg.logo) {
                av.innerHTML = '<img src="' + esc(cfg.logo) + '" alt=""/>';
            } else {
                av.innerHTML = '<span class="sai-avatar-letter">' + (cfg.name ? cfg.name[0].toUpperCase() : "A") + '</span>';
            }
        }

        /* Brand color */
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
