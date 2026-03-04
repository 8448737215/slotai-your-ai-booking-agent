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
        console.error("[SlotAI] Missing chatbotId. Set window.SlotAI = { chatbotId: 'YOUR_ID' } or use data-bot-id attribute.");
        return;
    }

    var sessionId = localStorage.getItem("slotai_session_" + CHATBOT_ID) || genId();
    localStorage.setItem("slotai_session_" + CHATBOT_ID, sessionId);
    var conversationHistory = [];
    var isOpen = false;
    var isStreaming = false;
    var config = {
        botName: "AI Booking Agent",
        welcomeMessage: "Hi! I'm your AI booking assistant. I can help you schedule appointments, check availability, and answer questions. How can I help? 🗓️",
        primaryColor: "#6ee7b7",
        quickPrompts: [],
        logoUrl: null,
        position: "bottom-right"
    };

    function genId() { return "sess_" + Math.random().toString(36).slice(2) + Date.now(); }
    function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }
    function hexToRgba(hex, alpha) {
        var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
        return "rgba(" + r + "," + g + "," + b + "," + alpha + ")";
    }
    function isLightColor(hex) {
        var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
        return (r * 0.299 + g * 0.587 + b * 0.114) > 150;
    }

    // ━━ INJECT CSS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    function injectStyles(c) {
        var textOnPrimary = isLightColor(c) ? "#0a0a0f" : "#ffffff";
        var glow = hexToRgba(c, 0.35);
        var glowHover = hexToRgba(c, 0.5);
        var s = document.createElement("style");
        s.id = "slotai-styles";
        s.textContent = [
            /* Reset */
            '#slotai-root,#slotai-root *{margin:0;padding:0;box-sizing:border-box;font-family:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}',

            /* Bubble */
            '.slotai-bubble{position:fixed;bottom:24px;right:24px;width:60px;height:60px;border-radius:50%;background:' + c + ';cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 24px ' + glow + ';z-index:999999;transition:all .3s cubic-bezier(.4,0,.2,1);border:none;color:' + textOnPrimary + ';outline:none}',
            '.slotai-bubble:hover{transform:scale(1.1);box-shadow:0 6px 32px ' + glowHover + '}',
            '.slotai-bubble:active{transform:scale(0.95)}',
            '.slotai-bubble svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2;transition:transform .3s}',
            '.slotai-bubble.slotai-active svg{transform:rotate(90deg)}',

            /* Badge */
            '.slotai-badge{position:absolute;top:-2px;right:-2px;background:#ef4444;color:#fff;min-width:20px;height:20px;border-radius:10px;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 5px;border:2px solid #fff;animation:slotai-pop .3s cubic-bezier(.4,0,.2,1)}',
            '@keyframes slotai-pop{0%{transform:scale(0)}50%{transform:scale(1.2)}100%{transform:scale(1)}}',

            /* Window */
            '.slotai-window{position:fixed;bottom:96px;right:24px;width:380px;height:580px;background:#0c0c14;border:1px solid rgba(255,255,255,0.06);border-radius:20px;display:flex;flex-direction:column;z-index:999998;overflow:hidden;box-shadow:0 25px 80px rgba(0,0,0,0.6),0 0 0 1px rgba(255,255,255,0.05) inset;transform:scale(0.92) translateY(20px);opacity:0;transition:all .35s cubic-bezier(.4,0,.2,1);pointer-events:none}',
            '.slotai-window.slotai-open{transform:scale(1) translateY(0);opacity:1;pointer-events:all}',

            /* Header */
            '.slotai-header{padding:16px 18px;display:flex;align-items:center;gap:12px;flex-shrink:0;background:linear-gradient(135deg,' + hexToRgba(c, 0.15) + ' 0%,rgba(12,12,20,0.95) 100%);border-bottom:1px solid rgba(255,255,255,0.06);backdrop-filter:blur(20px)}',
            '.slotai-logo{width:40px;height:40px;border-radius:12px;background:' + c + ';display:flex;align-items:center;justify-content:center;flex-shrink:0;overflow:hidden;box-shadow:0 2px 8px ' + hexToRgba(c, 0.3) + '}',
            '.slotai-logo img{width:100%;height:100%;object-fit:cover;border-radius:12px}',
            '.slotai-logo svg{width:22px;height:22px;fill:none;stroke:' + textOnPrimary + ';stroke-width:2}',
            '.slotai-hdr-info{flex:1;display:flex;flex-direction:column;gap:2px}',
            '.slotai-hdr-name{font-size:15px;font-weight:600;color:#f1f5f9;letter-spacing:-0.01em}',
            '.slotai-hdr-status{font-size:11px;color:' + c + ';display:flex;align-items:center;gap:4px}',
            '.slotai-hdr-status::before{content:"";width:6px;height:6px;border-radius:50%;background:' + c + ';display:inline-block;animation:slotai-pulse 2s infinite}',
            '@keyframes slotai-pulse{0%,100%{opacity:1}50%{opacity:.4}}',
            '.slotai-hdr-btns{display:flex;gap:4px}',
            '.slotai-hdr-btn{background:rgba(255,255,255,0.06);border:none;color:#94a3b8;cursor:pointer;width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;transition:all .2s;font-size:14px}',
            '.slotai-hdr-btn:hover{background:rgba(255,255,255,0.1);color:#e2e8f0}',

            /* Booking Bar */
            '.slotai-booking-bar{padding:8px 16px;background:linear-gradient(90deg,' + hexToRgba(c, 0.1) + ',transparent);border-bottom:1px solid rgba(255,255,255,0.04);display:flex;align-items:center;gap:8px;flex-shrink:0}',
            '.slotai-booking-bar svg{width:14px;height:14px;stroke:' + c + ';fill:none;stroke-width:2;flex-shrink:0}',
            '.slotai-booking-bar span{font-size:11px;color:#94a3b8;letter-spacing:0.02em}',
            '.slotai-booking-bar strong{color:' + c + '}',

            /* Messages */
            '.slotai-messages{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px;scroll-behavior:smooth;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,0.08) transparent}',
            '.slotai-messages::-webkit-scrollbar{width:4px}',
            '.slotai-messages::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.08);border-radius:4px}',

            /* Bot message */
            '.slotai-msg-bot{max-width:84%;padding:12px 16px;border-radius:16px 16px 16px 4px;font-size:13.5px;line-height:1.6;word-wrap:break-word;white-space:pre-wrap;align-self:flex-start;background:rgba(255,255,255,0.06);color:#e2e8f0;animation:slotai-msg-in .3s cubic-bezier(.4,0,.2,1);position:relative;border:1px solid rgba(255,255,255,0.04)}',

            /* User message */
            '.slotai-msg-user{max-width:84%;padding:12px 16px;border-radius:16px 16px 4px 16px;font-size:13.5px;line-height:1.6;word-wrap:break-word;white-space:pre-wrap;align-self:flex-end;background:' + c + ';color:' + textOnPrimary + ';animation:slotai-msg-in .3s cubic-bezier(.4,0,.2,1);box-shadow:0 2px 12px ' + hexToRgba(c, 0.25) + '}',

            /* Booking confirmation card */
            '.slotai-booking-card{max-width:88%;padding:0;border-radius:16px;align-self:flex-start;background:rgba(255,255,255,0.04);border:1px solid ' + hexToRgba(c, 0.2) + ';overflow:hidden;animation:slotai-msg-in .3s}',
            '.slotai-booking-card-header{padding:10px 14px;background:' + hexToRgba(c, 0.1) + ';border-bottom:1px solid ' + hexToRgba(c, 0.1) + ';font-size:12px;font-weight:600;color:' + c + ';display:flex;align-items:center;gap:6px}',
            '.slotai-booking-card-body{padding:12px 14px;font-size:13px;color:#e2e8f0;line-height:1.5}',

            '@keyframes slotai-msg-in{from{opacity:0;transform:translateY(8px) scale(0.98)}to{opacity:1;transform:translateY(0) scale(1)}}',

            /* Typing */
            '.slotai-typing{display:flex;gap:4px;padding:12px 16px;align-self:flex-start}',
            '.slotai-typing span{width:7px;height:7px;background:' + c + ';border-radius:50%;animation:slotai-dot .8s infinite ease-in-out;opacity:0.4}',
            '.slotai-typing span:nth-child(2){animation-delay:.15s}',
            '.slotai-typing span:nth-child(3){animation-delay:.3s}',
            '@keyframes slotai-dot{0%,80%,100%{transform:scale(1);opacity:0.4}40%{transform:scale(1.3);opacity:1}}',

            /* Quick Actions */
            '.slotai-actions{padding:8px 14px 4px;display:flex;flex-wrap:wrap;gap:6px;flex-shrink:0}',
            '.slotai-action{padding:7px 14px;border-radius:20px;border:1px solid rgba(255,255,255,0.08);color:#cbd5e1;background:rgba(255,255,255,0.03);font-size:12.5px;cursor:pointer;transition:all .2s;font-family:inherit;line-height:1.3;backdrop-filter:blur(4px)}',
            '.slotai-action:hover{background:' + hexToRgba(c, 0.15) + ';border-color:' + hexToRgba(c, 0.3) + ';color:' + c + ';transform:translateY(-1px)}',

            /* Input */
            '.slotai-input-area{padding:12px 14px;border-top:1px solid rgba(255,255,255,0.06);display:flex;gap:8px;background:rgba(12,12,20,0.8);flex-shrink:0;backdrop-filter:blur(20px)}',
            '.slotai-input{flex:1;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:11px 16px;font-size:13.5px;outline:none;background:rgba(255,255,255,0.04);color:#f1f5f9;font-family:inherit;transition:all .2s;resize:none}',
            '.slotai-input::placeholder{color:#4b5563}',
            '.slotai-input:focus{border-color:' + hexToRgba(c, 0.5) + ';background:rgba(255,255,255,0.06);box-shadow:0 0 0 3px ' + hexToRgba(c, 0.1) + '}',
            '.slotai-send-btn{width:42px;height:42px;border-radius:14px;border:none;background:' + c + ';color:' + textOnPrimary + ';cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .2s;flex-shrink:0}',
            '.slotai-send-btn:hover{box-shadow:0 4px 16px ' + hexToRgba(c, 0.4) + ';transform:translateY(-1px)}',
            '.slotai-send-btn:active{transform:scale(0.95)}',
            '.slotai-send-btn:disabled{opacity:.3;cursor:not-allowed;transform:none;box-shadow:none}',
            '.slotai-send-btn svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2}',

            /* Footer */
            '.slotai-footer{text-align:center;padding:8px;font-size:10px;background:rgba(12,12,20,0.6);border-top:1px solid rgba(255,255,255,0.04)}',
            '.slotai-footer a{color:#4b5563;text-decoration:none;font-family:inherit;transition:color .2s}',
            '.slotai-footer a:hover{color:' + c + '}',

            /* Mobile */
            '@media(max-width:480px){.slotai-window{width:100vw;height:100vh;height:100dvh;bottom:0;right:0;border-radius:0;max-height:100vh}.slotai-bubble{bottom:16px;right:16px;width:54px;height:54px}}',

            /* Tablet */
            '@media(min-width:481px) and (max-width:768px){.slotai-window{width:340px;height:500px}}',

            /* Loading font */
            '@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap")',
        ].join("\n");
        document.head.appendChild(s);
    }

    // ━━ INJECT HTML ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    function injectUI() {
        var root = document.createElement("div");
        root.id = "slotai-root";

        // Logo HTML
        var logoHtml = config.logoUrl
            ? '<img src="' + esc(config.logoUrl) + '" alt="' + esc(config.botName) + '"/>'
            : '<svg viewBox="0 0 24 24"><path d="M12 8V4m0 0L9 7m3-3 3 3"/><rect x="4" y="8" width="16" height="12" rx="2"/><circle cx="9" cy="14" r="1.5" fill="currentColor"/><circle cx="15" cy="14" r="1.5" fill="currentColor"/></svg>';

        root.innerHTML =
            /* Bubble */
            '<button class="slotai-bubble" id="slotai-bubble" aria-label="Open chat">' +
            '<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
            '<span class="slotai-badge" id="slotai-badge" style="display:none">1</span>' +
            '</button>' +

            /* Window */
            '<div class="slotai-window" id="slotai-window">' +
            /* Header */
            '<div class="slotai-header">' +
            '<div class="slotai-logo" id="slotai-logo">' + logoHtml + '</div>' +
            '<div class="slotai-hdr-info">' +
            '<span class="slotai-hdr-name" id="slotai-name">' + esc(config.botName) + '</span>' +
            '<span class="slotai-hdr-status">Ready to help</span>' +
            '</div>' +
            '<div class="slotai-hdr-btns">' +
            '<button class="slotai-hdr-btn" id="slotai-new" title="New conversation">\u21BB</button>' +
            '<button class="slotai-hdr-btn" id="slotai-close" title="Close">\u2715</button>' +
            '</div>' +
            '</div>' +
            /* Booking indicator bar */
            '<div class="slotai-booking-bar">' +
            '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' +
            '<span><strong>AI Booking Agent</strong> \u2022 Book appointments instantly</span>' +
            '</div>' +
            /* Messages */
            '<div class="slotai-messages" id="slotai-messages"></div>' +
            /* Quick actions */
            '<div class="slotai-actions" id="slotai-actions"></div>' +
            /* Input */
            '<div class="slotai-input-area">' +
            '<input type="text" class="slotai-input" id="slotai-input" placeholder="Ask about services, book an appointment..." autocomplete="off"/>' +
            '<button class="slotai-send-btn" id="slotai-send" aria-label="Send message"><svg viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button>' +
            '</div>' +
            /* Footer */
            '<div class="slotai-footer"><a href="https://slotai.in" target="_blank" rel="noopener">Powered by SlotAI</a></div>' +
            '</div>';

        document.body.appendChild(root);
    }

    // ━━ EVENTS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    function bindEvents() {
        document.getElementById("slotai-bubble").onclick = toggleChat;
        document.getElementById("slotai-close").onclick = closeChat;
        document.getElementById("slotai-send").onclick = sendMessage;
        document.getElementById("slotai-new").onclick = newChat;
        document.getElementById("slotai-input").addEventListener("keydown", function (e) {
            if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
        });
    }

    function toggleChat() { isOpen ? closeChat() : openChat(); }

    function openChat() {
        isOpen = true;
        document.getElementById("slotai-window").classList.add("slotai-open");
        document.getElementById("slotai-badge").style.display = "none";
        var bubble = document.getElementById("slotai-bubble");
        bubble.classList.add("slotai-active");
        bubble.innerHTML = '<svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
        setTimeout(function () {
            var inp = document.getElementById("slotai-input");
            if (inp) inp.focus();
        }, 300);
    }

    function closeChat() {
        isOpen = false;
        document.getElementById("slotai-window").classList.remove("slotai-open");
        var bubble = document.getElementById("slotai-bubble");
        bubble.classList.remove("slotai-active");
        bubble.innerHTML = '<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span class="slotai-badge" id="slotai-badge" style="display:none">1</span>';
    }

    // ━━ MESSAGES ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    function appendMessage(role, text) {
        var container = document.getElementById("slotai-messages");
        if (!container) return;
        var div = document.createElement("div");

        // Check if it's a booking confirmation
        if (role === "bot" && (text.indexOf("Booking confirmed") !== -1 || text.indexOf("booking confirmed") !== -1 || text.indexOf("appointment has been") !== -1)) {
            div.className = "slotai-booking-card";
            div.innerHTML = '<div class="slotai-booking-card-header"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> Booking Confirmed!</div><div class="slotai-booking-card-body">' + esc(text) + '</div>';
        } else {
            div.className = role === "user" ? "slotai-msg-user" : "slotai-msg-bot";
            div.textContent = text;
        }

        container.appendChild(div);
        scrollToBottom();

        if (!isOpen && role !== "user") {
            var badge = document.getElementById("slotai-badge");
            if (badge) badge.style.display = "flex";
        }
    }

    function showTyping() {
        var container = document.getElementById("slotai-messages");
        var t = document.createElement("div");
        t.id = "slotai-typing";
        t.className = "slotai-typing";
        t.innerHTML = '<span></span><span></span><span></span>';
        container.appendChild(t);
        scrollToBottom();
    }

    function hideTyping() {
        var el = document.getElementById("slotai-typing");
        if (el) el.remove();
    }

    function scrollToBottom() {
        var m = document.getElementById("slotai-messages");
        if (m) setTimeout(function () { m.scrollTop = m.scrollHeight; }, 50);
    }

    // ━━ QUICK ACTIONS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    function renderQuickActions(prompts) {
        var wrap = document.getElementById("slotai-actions");
        if (!wrap || !prompts || !prompts.length) return;
        wrap.innerHTML = "";
        wrap.style.display = "flex";
        prompts.forEach(function (p) {
            var btn = document.createElement("button");
            btn.className = "slotai-action";
            btn.textContent = p.label;
            btn.onclick = function () {
                document.getElementById("slotai-input").value = p.message;
                sendMessage();
            };
            wrap.appendChild(btn);
        });
    }

    function hideQuickActions() {
        var wrap = document.getElementById("slotai-actions");
        if (wrap) { wrap.innerHTML = ""; wrap.style.display = "none"; }
    }

    // ━━ NEW CHAT ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    function newChat() {
        conversationHistory = [];
        sessionId = genId();
        localStorage.setItem("slotai_session_" + CHATBOT_ID, sessionId);
        var msgs = document.getElementById("slotai-messages");
        if (msgs) msgs.innerHTML = "";
        showWelcome(config.welcomeMessage);
        renderQuickActions(config.quickPrompts);
    }

    // ━━ SEND ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    async function sendMessage() {
        var input = document.getElementById("slotai-input");
        var text = input.value.trim();
        if (!text || isStreaming) return;

        input.value = "";
        hideQuickActions();
        appendMessage("user", text);
        conversationHistory.push({ role: "user", content: text });
        isStreaming = true;
        document.getElementById("slotai-send").disabled = true;
        showTyping();

        var chatMessages = conversationHistory
            .filter(function (m) { return m.role === "user" || m.role === "assistant"; })
            .map(function (m) { return { role: m.role, content: m.content }; });

        try {
            var resp = await fetch(SUPABASE_URL + "/functions/v1/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    apikey: SUPABASE_KEY,
                    Authorization: "Bearer " + SUPABASE_KEY
                },
                body: JSON.stringify({
                    chatbot_id: CHATBOT_ID,
                    messages: chatMessages,
                    session_id: sessionId,
                    source_url: window.location.href
                })
            });

            hideTyping();

            if (!resp.ok) {
                appendMessage("bot", "I'm having trouble connecting right now. Please try again in a moment.");
                isStreaming = false;
                document.getElementById("slotai-send").disabled = false;
                return;
            }

            var reader = resp.body.getReader();
            var decoder = new TextDecoder();
            var botText = "";

            var container = document.getElementById("slotai-messages");
            var botDiv = document.createElement("div");
            botDiv.className = "slotai-msg-bot";
            botDiv.textContent = "";
            container.appendChild(botDiv);

            while (true) {
                var result = await reader.read();
                if (result.done) break;
                var chunk = decoder.decode(result.value, { stream: true });
                var lines = chunk.split("\n");
                for (var i = 0; i < lines.length; i++) {
                    var line = lines[i];
                    if (line.indexOf("data: ") !== 0) continue;
                    var data = line.slice(6).trim();
                    if (data === "[DONE]") continue;
                    try {
                        var parsed = JSON.parse(data);
                        var delta = parsed.choices && parsed.choices[0] && parsed.choices[0].delta && parsed.choices[0].delta.content;
                        if (delta) {
                            botText += delta;
                            botDiv.textContent = botText;
                            scrollToBottom();
                        }
                    } catch (e) { /* ignore */ }
                }
            }

            // Post-process: check if it's a booking confirmation and re-render as card
            if (botText && (botText.indexOf("Booking confirmed") !== -1 || botText.indexOf("booking confirmed") !== -1 || botText.indexOf("appointment has been") !== -1)) {
                botDiv.className = "slotai-booking-card";
                botDiv.innerHTML = '<div class="slotai-booking-card-header"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> Booking Confirmed!</div><div class="slotai-booking-card-body">' + esc(botText) + '</div>';
            }

            if (!botText) {
                botDiv.textContent = "I couldn't generate a response. Please try again.";
                botText = botDiv.textContent;
            }

            conversationHistory.push({ role: "assistant", content: botText });

            if (!isOpen) {
                var badge = document.getElementById("slotai-badge");
                if (badge) badge.style.display = "flex";
            }

        } catch (e) {
            hideTyping();
            appendMessage("bot", "Connection issue. Please check your internet and try again.");
            console.error("[SlotAI] Chat error:", e);
        }

        isStreaming = false;
        document.getElementById("slotai-send").disabled = false;
    }

    // ━━ WELCOME ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    function showWelcome(msg) {
        if (conversationHistory.length === 0 && msg) {
            appendMessage("bot", msg);
        }
    }

    // ━━ INIT ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    function init() {
        if (document.getElementById("slotai-root")) return;

        injectStyles(config.primaryColor);
        injectUI();
        bindEvents();

        // Fetch chatbot config
        fetch(SUPABASE_URL + "/rest/v1/chatbots?id=eq." + CHATBOT_ID + "&select=name,primary_color,welcome_message,generated_quick_prompts,bot_avatar_url,widget_position,status", {
            headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY }
        })
            .then(function (r) { return r.json(); })
            .then(function (data) {
                if (data && data[0]) {
                    var c = data[0];
                    config.botName = c.name || config.botName;
                    config.primaryColor = c.primary_color || config.primaryColor;
                    config.welcomeMessage = c.welcome_message || config.welcomeMessage;
                    config.quickPrompts = c.generated_quick_prompts || [];
                    config.logoUrl = c.bot_avatar_url || null;
                    config.position = c.widget_position || "bottom-right";

                    // Update name
                    var nameEl = document.getElementById("slotai-name");
                    if (nameEl) nameEl.textContent = config.botName;

                    // Update logo
                    if (config.logoUrl) {
                        var logoEl = document.getElementById("slotai-logo");
                        if (logoEl) logoEl.innerHTML = '<img src="' + esc(config.logoUrl) + '" alt="' + esc(config.botName) + '"/>';
                    }

                    // Re-inject styles if color different
                    if (c.primary_color && c.primary_color !== "#6ee7b7") {
                        var oldStyle = document.getElementById("slotai-styles");
                        if (oldStyle) oldStyle.remove();
                        injectStyles(c.primary_color);
                    }
                }
                showWelcome(config.welcomeMessage);
                renderQuickActions(config.quickPrompts);
            })
            .catch(function (e) {
                console.error("[SlotAI] Config load failed:", e);
                showWelcome(config.welcomeMessage);
            });
    }

    // Wait for DOM
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
