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

    if (!CHATBOT_ID) {
        console.error("[SlotAI] Missing chatbotId.");
        return;
    }

    var sessionId = localStorage.getItem("slotai_sess_" + CHATBOT_ID) || genId();
    localStorage.setItem("slotai_sess_" + CHATBOT_ID, sessionId);
    var history = [];
    var isOpen = false;
    var isBusy = false;
    var cfg = {
        name: "AI Booking Agent",
        welcome: "Hi! \ud83d\udc4b I'm here to help you book appointments, check availability, and answer questions.\n\nCan I help you with any of these?",
        color: "#8b5cf6",
        prompts: [],
        logo: null
    };

    function genId() { return "s_" + Math.random().toString(36).slice(2) + Date.now(); }
    function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }
    function rgba(hex, a) {
        var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
        return "rgba(" + r + "," + g + "," + b + "," + a + ")";
    }
    function timeNow() {
        var d = new Date();
        var h = d.getHours(), m = d.getMinutes();
        var ampm = h >= 12 ? "PM" : "AM";
        h = h % 12 || 12;
        return h + ":" + (m < 10 ? "0" : "") + m + " " + ampm;
    }

    /* ═══════════ STYLES ═══════════ */
    function injectCSS(c) {
        var s = document.createElement("style");
        s.id = "sa-css";
        s.textContent = [
            '@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap");',

            /* root reset */
            '#sa-root,#sa-root *{margin:0;padding:0;box-sizing:border-box;font-family:"Inter",system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}',

            /* ── BUBBLE ── */
            '#sa-bubble{position:fixed;bottom:24px;right:24px;width:56px;height:56px;border-radius:50%;background:#1a1a2e;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:999999;transition:all .3s cubic-bezier(.34,1.56,.64,1);border:2px solid rgba(255,255,255,.08);box-shadow:0 8px 32px rgba(0,0,0,.4)}',
            '#sa-bubble:hover{transform:scale(1.1);box-shadow:0 8px 32px rgba(0,0,0,.6)}',
            '#sa-bubble:active{transform:scale(.95)}',
            '#sa-bubble svg{width:24px;height:24px;stroke:#fff;fill:none;stroke-width:2;transition:transform .3s}',
            '#sa-bubble.open svg{transform:rotate(90deg)}',
            '#sa-badge{position:absolute;top:-4px;right:-4px;background:#ef4444;color:#fff;min-width:20px;height:20px;border-radius:10px;font-size:10px;font-weight:700;display:none;align-items:center;justify-content:center;padding:0 5px;border:2px solid #1a1a2e;animation:sa-pop .4s cubic-bezier(.34,1.56,.64,1)}',
            '@keyframes sa-pop{0%{transform:scale(0)}60%{transform:scale(1.3)}100%{transform:scale(1)}}',

            /* ── WINDOW ── */
            '#sa-win{position:fixed;bottom:92px;right:24px;width:380px;max-height:600px;height:calc(100vh - 120px);background:#0a0a12;border-radius:20px;display:flex;flex-direction:column;z-index:999998;overflow:hidden;box-shadow:0 25px 80px rgba(0,0,0,.65),0 0 0 1px rgba(255,255,255,.06) inset;transform:translateY(12px) scale(.96);opacity:0;transition:all .3s cubic-bezier(.34,1.56,.64,1);pointer-events:none}',
            '#sa-win.open{transform:translateY(0) scale(1);opacity:1;pointer-events:all}',

            /* ── HEADER ── */
            '#sa-hdr{padding:20px 20px 16px;flex-shrink:0}',
            '#sa-hdr-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:4px}',
            '#sa-hdr-name{font-size:20px;font-weight:700;color:#f1f5f9;display:flex;align-items:center;gap:8px;letter-spacing:-.02em}',
            '#sa-hdr-dot{width:8px;height:8px;border-radius:50%;background:#22c55e;flex-shrink:0;box-shadow:0 0 8px rgba(34,197,94,.6);animation:sa-glow 2s infinite}',
            '@keyframes sa-glow{0%,100%{box-shadow:0 0 8px rgba(34,197,94,.6)}50%{box-shadow:0 0 16px rgba(34,197,94,.3)}}',
            '#sa-hdr-sub{font-size:12px;color:#64748b;letter-spacing:.01em;margin-left:16px}',
            '#sa-hdr-btns{display:flex;gap:4px}',
            '.sa-hbtn{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.06);color:#64748b;cursor:pointer;width:32px;height:32px;border-radius:10px;display:flex;align-items:center;justify-content:center;transition:all .2s;font-size:14px}',
            '.sa-hbtn:hover{background:rgba(255,255,255,.08);color:#e2e8f0}',

            /* ── MESSAGES ── */
            '#sa-msgs{flex:1;overflow-y:auto;padding:4px 16px 16px;display:flex;flex-direction:column;gap:4px;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.06) transparent}',
            '#sa-msgs::-webkit-scrollbar{width:3px}',
            '#sa-msgs::-webkit-scrollbar-thumb{background:rgba(255,255,255,.06);border-radius:3px}',

            /* bot label */
            '.sa-label{font-size:11px;color:#64748b;margin-top:12px;margin-bottom:2px;display:flex;align-items:center;gap:6px}',
            '.sa-label-avatar{width:24px;height:24px;border-radius:50%;background:#1e1e2e;display:flex;align-items:center;justify-content:center;flex-shrink:0;overflow:hidden}',
            '.sa-label-avatar img{width:100%;height:100%;object-fit:cover;border-radius:50%}',
            '.sa-label-avatar svg{width:12px;height:12px;stroke:#94a3b8;fill:none;stroke-width:2}',
            '.sa-label-name{font-weight:600;color:#94a3b8}',
            '.sa-label-time{color:#475569}',

            /* bot msg */
            '.sa-bot{max-width:88%;padding:12px 16px;border-radius:14px;font-size:13.5px;line-height:1.65;color:#d1d5db;background:#141420;align-self:flex-start;white-space:pre-wrap;word-wrap:break-word;animation:sa-in .35s cubic-bezier(.34,1.56,.64,1)}',

            /* user msg */
            '.sa-user{max-width:80%;padding:12px 16px;border-radius:14px;font-size:13.5px;line-height:1.65;align-self:flex-end;white-space:pre-wrap;word-wrap:break-word;animation:sa-in .35s cubic-bezier(.34,1.56,.64,1);background:' + c + ';color:#fff}',

            '@keyframes sa-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}',

            /* booking card */
            '.sa-book{max-width:90%;border-radius:14px;overflow:hidden;align-self:flex-start;border:1px solid ' + rgba(c, .25) + ';animation:sa-in .35s;background:#141420}',
            '.sa-book-h{padding:10px 14px;background:' + rgba(c, .1) + ';font-size:12px;font-weight:600;color:' + c + ';display:flex;align-items:center;gap:6px}',
            '.sa-book-h svg{width:14px;height:14px;stroke:' + c + ';fill:none;stroke-width:2}',
            '.sa-book-b{padding:12px 14px;font-size:13px;color:#d1d5db;line-height:1.6;white-space:pre-wrap}',

            /* typing */
            '.sa-typing{display:flex;gap:5px;padding:14px 16px;align-self:flex-start}',
            '.sa-typing span{width:6px;height:6px;background:' + c + ';border-radius:50%;animation:sa-dot 1s infinite ease-in-out;opacity:.35}',
            '.sa-typing span:nth-child(2){animation-delay:.2s}',
            '.sa-typing span:nth-child(3){animation-delay:.4s}',
            '@keyframes sa-dot{0%,80%,100%{transform:scale(1);opacity:.35}40%{transform:scale(1.4);opacity:1}}',

            /* ── QUICK PROMPTS ── */
            '#sa-qp{padding:0 16px 8px;display:flex;flex-direction:column;gap:6px;flex-shrink:0}',
            '.sa-qbtn{display:flex;align-items:center;gap:10px;padding:11px 16px;border-radius:12px;border:1px solid rgba(255,255,255,.06);background:rgba(255,255,255,.02);color:' + c + ';font-size:13px;font-weight:500;cursor:pointer;transition:all .2s;text-align:left;font-family:inherit;line-height:1.3;width:100%}',
            '.sa-qbtn:hover{background:' + rgba(c, .08) + ';border-color:' + rgba(c, .2) + ';transform:translateX(4px)}',
            '.sa-qbtn-arrow{font-size:14px;opacity:.5;flex-shrink:0;color:' + c + '}',

            /* ── INPUT ── */
            '#sa-input-wrap{padding:12px 16px;display:flex;gap:10px;align-items:center;flex-shrink:0;border-top:1px solid rgba(255,255,255,.04)}',
            '#sa-inp{flex:1;border:1px solid rgba(255,255,255,.06);border-radius:12px;padding:12px 16px;font-size:13.5px;outline:none;background:rgba(255,255,255,.03);color:#f1f5f9;font-family:inherit;transition:all .2s}',
            '#sa-inp::placeholder{color:#3f3f5f}',
            '#sa-inp:focus{border-color:' + rgba(c, .4) + ';background:rgba(255,255,255,.04)}',
            '#sa-send{width:42px;height:42px;border-radius:12px;border:none;background:' + c + ';color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .2s;flex-shrink:0}',
            '#sa-send:hover{box-shadow:0 4px 20px ' + rgba(c, .4) + ';transform:translateY(-1px)}',
            '#sa-send:active{transform:scale(.93)}',
            '#sa-send:disabled{opacity:.3;cursor:not-allowed;transform:none;box-shadow:none}',
            '#sa-send svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2.5}',

            /* ── FOOTER ── */
            '#sa-foot{text-align:center;padding:8px;font-size:10px}',
            '#sa-foot a{color:#2a2a40;text-decoration:none;transition:color .2s}',
            '#sa-foot a:hover{color:' + c + '}',

            /* ── MOBILE ── */
            '@media(max-width:480px){#sa-win{width:100vw;height:100vh;height:100dvh;bottom:0;right:0;border-radius:0;max-height:none}#sa-bubble{bottom:16px;right:16px;width:52px;height:52px}}',
            '@media(min-width:481px) and (max-width:768px){#sa-win{width:360px;max-height:540px}}'
        ].join("\n");
        document.head.appendChild(s);
    }

    /* ═══════════ HTML ═══════════ */
    function injectHTML() {
        var r = document.createElement("div");
        r.id = "sa-root";

        var logo = cfg.logo
            ? '<img src="' + esc(cfg.logo) + '" alt=""/>'
            : '<svg viewBox="0 0 24 24"><path d="M12 8V4m0 0L9 7m3-3 3 3"/><rect x="4" y="8" width="16" height="12" rx="2"/><circle cx="9" cy="14" r="1.5" fill="currentColor"/><circle cx="15" cy="14" r="1.5" fill="currentColor"/></svg>';

        r.innerHTML =
            /* Bubble */
            '<button id="sa-bubble" aria-label="Open chat">' +
            '<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
            '<span id="sa-badge">1</span>' +
            '</button>' +

            /* Window */
            '<div id="sa-win">' +
            /* Header */
            '<div id="sa-hdr">' +
            '<div id="sa-hdr-top">' +
            '<div id="sa-hdr-name"><span id="sa-hdr-dot"></span><span id="sa-name">' + esc(cfg.name) + '</span></div>' +
            '<div id="sa-hdr-btns">' +
            '<button class="sa-hbtn" id="sa-new" title="New chat">\u21BB</button>' +
            '<button class="sa-hbtn" id="sa-close" title="Close">\u2715</button>' +
            '</div>' +
            '</div>' +
            '<div id="sa-hdr-sub">Ready to help</div>' +
            '</div>' +

            /* Messages */
            '<div id="sa-msgs"></div>' +

            /* Quick Prompts */
            '<div id="sa-qp"></div>' +

            /* Input */
            '<div id="sa-input-wrap">' +
            '<input id="sa-inp" type="text" placeholder="Type your message..." autocomplete="off"/>' +
            '<button id="sa-send" aria-label="Send"><svg viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg></button>' +
            '</div>' +

            /* Footer */
            '<div id="sa-foot"><a href="https://slotai.in" target="_blank" rel="noopener">Powered by SlotAI</a></div>' +
            '</div>';

        document.body.appendChild(r);
    }

    /* ═══════════ EVENTS ═══════════ */
    function bind() {
        document.getElementById("sa-bubble").onclick = toggle;
        document.getElementById("sa-close").onclick = close;
        document.getElementById("sa-send").onclick = send;
        document.getElementById("sa-new").onclick = reset;
        document.getElementById("sa-inp").addEventListener("keydown", function (e) {
            if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
        });
    }

    function toggle() { isOpen ? close() : open(); }

    function open() {
        isOpen = true;
        document.getElementById("sa-win").classList.add("open");
        document.getElementById("sa-badge").style.display = "none";
        var b = document.getElementById("sa-bubble");
        b.classList.add("open");
        b.innerHTML = '<svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
        setTimeout(function () { var i = document.getElementById("sa-inp"); if (i) i.focus(); }, 300);
    }

    function close() {
        isOpen = false;
        document.getElementById("sa-win").classList.remove("open");
        var b = document.getElementById("sa-bubble");
        b.classList.remove("open");
        b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span id="sa-badge" style="display:none">1</span>';
    }

    /* ═══════════ MESSAGES ═══════════ */
    function addLabel() {
        var c = document.getElementById("sa-msgs");
        var lbl = document.createElement("div");
        lbl.className = "sa-label";
        var logo = cfg.logo
            ? '<img src="' + esc(cfg.logo) + '" alt=""/>'
            : '<svg viewBox="0 0 24 24"><path d="M12 8V4m0 0L9 7m3-3 3 3"/><rect x="4" y="8" width="16" height="12" rx="2"/><circle cx="9" cy="14" r="1.5" fill="currentColor"/><circle cx="15" cy="14" r="1.5" fill="currentColor"/></svg>';
        lbl.innerHTML = '<span class="sa-label-avatar">' + logo + '</span><span class="sa-label-name">' + esc(cfg.name) + '</span><span class="sa-label-time">\u00b7 ' + timeNow() + '</span>';
        c.appendChild(lbl);
    }

    function addMsg(role, text) {
        var c = document.getElementById("sa-msgs");
        if (!c) return;

        if (role === "bot") {
            addLabel();
            // Check booking confirmation
            if (text.indexOf("Booking confirmed") !== -1 || text.indexOf("booking confirmed") !== -1 || text.indexOf("appointment has been") !== -1) {
                var card = document.createElement("div");
                card.className = "sa-book";
                card.innerHTML = '<div class="sa-book-h"><svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>Booking Confirmed!</div><div class="sa-book-b">' + esc(text) + '</div>';
                c.appendChild(card);
            } else {
                var d = document.createElement("div");
                d.className = "sa-bot";
                d.textContent = text;
                c.appendChild(d);
            }
        } else {
            var d = document.createElement("div");
            d.className = "sa-user";
            d.textContent = text;
            c.appendChild(d);
        }
        scroll();

        if (!isOpen && role === "bot") {
            var badge = document.getElementById("sa-badge");
            if (badge) { badge.style.display = "flex"; }
        }
    }

    function showTyping() {
        var c = document.getElementById("sa-msgs");
        addLabel();
        var t = document.createElement("div");
        t.id = "sa-typing";
        t.className = "sa-typing";
        t.innerHTML = "<span></span><span></span><span></span>";
        c.appendChild(t);
        scroll();
    }

    function hideTyping() {
        // Remove the typing indicator AND its label
        var t = document.getElementById("sa-typing");
        if (t) {
            var prev = t.previousElementSibling;
            if (prev && prev.classList.contains("sa-label")) prev.remove();
            t.remove();
        }
    }

    function scroll() {
        var m = document.getElementById("sa-msgs");
        if (m) setTimeout(function () { m.scrollTop = m.scrollHeight; }, 60);
    }

    /* ═══════════ QUICK PROMPTS ═══════════ */
    function showPrompts(prompts) {
        var w = document.getElementById("sa-qp");
        if (!w || !prompts || !prompts.length) return;
        w.innerHTML = "";
        w.style.display = "flex";
        prompts.forEach(function (p) {
            var b = document.createElement("button");
            b.className = "sa-qbtn";
            b.innerHTML = '<span class="sa-qbtn-arrow">\u21B3</span>' + esc(p.label);
            b.onclick = function () {
                document.getElementById("sa-inp").value = p.message;
                send();
            };
            w.appendChild(b);
        });
    }

    function hidePrompts() {
        var w = document.getElementById("sa-qp");
        if (w) { w.innerHTML = ""; w.style.display = "none"; }
    }

    /* ═══════════ NEW CHAT ═══════════ */
    function reset() {
        history = [];
        sessionId = genId();
        localStorage.setItem("slotai_sess_" + CHATBOT_ID, sessionId);
        document.getElementById("sa-msgs").innerHTML = "";
        welcome();
        showPrompts(cfg.prompts);
    }

    /* ═══════════ SEND ═══════════ */
    async function send() {
        var inp = document.getElementById("sa-inp");
        var text = inp.value.trim();
        if (!text || isBusy) return;

        inp.value = "";
        hidePrompts();
        addMsg("user", text);
        history.push({ role: "user", content: text });
        isBusy = true;
        document.getElementById("sa-send").disabled = true;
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
                addMsg("bot", "I'm having trouble right now. Please try again in a moment.");
                isBusy = false;
                document.getElementById("sa-send").disabled = false;
                return;
            }

            /* Stream SSE */
            var reader = res.body.getReader();
            var decoder = new TextDecoder();
            var botText = "";

            addLabel();
            var c = document.getElementById("sa-msgs");
            var div = document.createElement("div");
            div.className = "sa-bot";
            div.textContent = "";
            c.appendChild(div);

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
                        if (delta) { botText += delta; div.textContent = botText; scroll(); }
                    } catch (e) { }
                }
            }

            /* Post-process booking card */
            if (botText && (botText.indexOf("Booking confirmed") !== -1 || botText.indexOf("booking confirmed") !== -1 || botText.indexOf("appointment has been") !== -1)) {
                div.className = "sa-book";
                div.innerHTML = '<div class="sa-book-h"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>Booking Confirmed!</div><div class="sa-book-b">' + esc(botText) + '</div>';
            }

            if (!botText) { div.textContent = "I couldn\u2019t generate a response. Please try again."; botText = div.textContent; }
            history.push({ role: "assistant", content: botText });

            if (!isOpen) {
                var badge = document.getElementById("sa-badge");
                if (badge) badge.style.display = "flex";
            }

        } catch (e) {
            hideTyping();
            addMsg("bot", "Connection issue. Please check your internet and try again.");
            console.error("[SlotAI]", e);
        }

        isBusy = false;
        document.getElementById("sa-send").disabled = false;
    }

    /* ═══════════ WELCOME ═══════════ */
    function welcome() {
        if (history.length === 0 && cfg.welcome) addMsg("bot", cfg.welcome);
    }

    /* ═══════════ INIT ═══════════ */
    function init() {
        if (document.getElementById("sa-root")) return;
        injectCSS(cfg.color);
        injectHTML();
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

                    /* Update DOM */
                    var n = document.getElementById("sa-name");
                    if (n) n.textContent = cfg.name;

                    /* Re-theme if color changed */
                    if (d.primary_color && d.primary_color !== "#8b5cf6") {
                        var old = document.getElementById("sa-css");
                        if (old) old.remove();
                        injectCSS(d.primary_color);
                    }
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
