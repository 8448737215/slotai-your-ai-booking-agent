(function () {
    "use strict";
    if (window.__slotai_loaded) return;
    window.__slotai_loaded = true;

    var SUPABASE_URL = "https://cldgzafouuhrwvodumkx.supabase.co";
    var SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNsZGd6YWZvdXVocnd2b2R1bWt4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE3NTkzMDIsImV4cCI6MjA4NzMzNTMwMn0._eb-1eBp7wXskMGoXIds_p-AnrsI_lAmFpV5n2g3gJY";

    // Support both window.SlotAI and data-bot-id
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
    var config = { botName: "AI Assistant", welcomeMessage: "Hi! How can I help you today?", primaryColor: "#6ee7b7", quickPrompts: [] };

    function genId() { return "sess_" + Math.random().toString(36).slice(2) + Date.now(); }
    function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }

    // ━━ INJECT CSS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    function injectStyles(color) {
        var s = document.createElement("style");
        s.id = "slotai-styles";
        s.textContent = [
            '.slotai-bubble{position:fixed;bottom:24px;right:24px;width:56px;height:56px;border-radius:50%;background:' + color + ';cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 20px rgba(110,231,183,0.4);z-index:999999;transition:transform .2s,box-shadow .2s;border:none;color:#0a0a0f}',
            '.slotai-bubble:hover{transform:scale(1.08);box-shadow:0 6px 28px rgba(110,231,183,0.5)}',
            '.slotai-bubble svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2}',
            '.slotai-unread{position:absolute;top:-4px;right:-4px;background:#f87171;color:#fff;width:18px;height:18px;border-radius:50%;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif}',
            '.slotai-window{position:fixed;bottom:90px;right:24px;width:370px;height:540px;background:#111118;border:1px solid #1e1e2e;border-radius:16px;display:flex;flex-direction:column;z-index:999998;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.5);transform:scale(0.95) translateY(10px);opacity:0;transition:all .25s ease;pointer-events:none;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}',
            '.slotai-window.slotai-open{transform:scale(1) translateY(0);opacity:1;pointer-events:all}',
            '.slotai-header{padding:14px 16px;display:flex;align-items:center;gap:10px;border-bottom:1px solid #1e1e2e;flex-shrink:0;background:#0d0d14}',
            '.slotai-avatar{width:36px;height:36px;border-radius:50%;background:' + color + ';display:flex;align-items:center;justify-content:center;flex-shrink:0}',
            '.slotai-avatar svg{width:20px;height:20px;fill:none;stroke:#0a0a0f;stroke-width:2}',
            '.slotai-header-info{flex:1;display:flex;flex-direction:column;gap:1px}',
            '.slotai-name{font-size:14px;font-weight:600;color:#e2e8f0}',
            '.slotai-status{font-size:11px;color:' + color + '}',
            '.slotai-close,.slotai-new-chat{background:none;border:none;color:#a0a0b0;cursor:pointer;font-size:18px;padding:4px;line-height:1;transition:color .15s}',
            '.slotai-close:hover,.slotai-new-chat:hover{color:#fff}',
            '.slotai-new-chat{font-size:14px;margin-left:auto;border:1px solid #2a2a3a;border-radius:6px;padding:2px 8px}',
            '.slotai-messages{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin;scrollbar-color:#2a2a3a transparent}',
            '.slotai-messages::-webkit-scrollbar{width:4px}',
            '.slotai-messages::-webkit-scrollbar-thumb{background:#2a2a3a;border-radius:4px}',
            '.slotai-msg-bot,.slotai-msg-user{max-width:80%;padding:10px 14px;border-radius:12px;font-size:14px;line-height:1.5;word-wrap:break-word;white-space:pre-wrap;animation:slotai-slide-up .2s ease}',
            '.slotai-msg-bot{background:#1e1e2e;color:#e2e8f0;align-self:flex-start;border-bottom-left-radius:4px}',
            '.slotai-msg-user{background:' + color + ';color:#0a0a0f;align-self:flex-end;border-bottom-right-radius:4px}',
            '.slotai-quick-btns{padding:0 12px 8px;display:flex;flex-wrap:wrap;gap:6px}',
            '.slotai-qbtn{padding:6px 12px;border-radius:20px;border:1px solid ' + color + ';color:' + color + ';background:transparent;font-size:12px;cursor:pointer;transition:all .15s;font-family:inherit}',
            '.slotai-qbtn:hover{background:' + color + ';color:#0a0a0f}',
            '.slotai-input-row{padding:12px;border-top:1px solid #1e1e2e;display:flex;gap:8px;background:#0d0d14;flex-shrink:0}',
            '.slotai-input{flex:1;border:1px solid #2a2a3a;border-radius:12px;padding:10px 14px;font-size:14px;outline:none;background:#1e1e2e;color:#e2e8f0;font-family:inherit;transition:border-color .15s}',
            '.slotai-input:focus{border-color:' + color + '}',
            '.slotai-input::placeholder{color:#555}',
            '.slotai-send{width:40px;height:40px;border-radius:12px;border:none;background:' + color + ';color:#0a0a0f;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:opacity .15s;flex-shrink:0}',
            '.slotai-send:disabled{opacity:.4;cursor:not-allowed}',
            '.slotai-send svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2}',
            '.slotai-footer{text-align:center;padding:6px;font-size:10px;background:#0d0d14;border-top:1px solid #1e1e2e}',
            '.slotai-footer a{color:#555;text-decoration:none;font-family:inherit}',
            '.slotai-footer a:hover{color:' + color + '}',
            '.slotai-dots{display:inline-flex;gap:4px}',
            '.slotai-dots span{width:6px;height:6px;background:#666;border-radius:50%;animation:slotai-bounce .6s infinite alternate}',
            '.slotai-dots span:nth-child(2){animation-delay:.15s}',
            '.slotai-dots span:nth-child(3){animation-delay:.3s}',
            '@keyframes slotai-bounce{to{opacity:.3;transform:translateY(-4px)}}',
            '@keyframes slotai-slide-up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}',
            '@media(max-width:480px){.slotai-window{width:100vw;height:100vh;bottom:0;right:0;border-radius:0;max-height:100vh}.slotai-bubble{bottom:16px;right:16px}}'
        ].join("\n");
        document.head.appendChild(s);
    }

    // ━━ INJECT HTML ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    function injectUI() {
        var wrap = document.createElement("div");
        wrap.id = "slotai-widget-root";
        wrap.innerHTML =
            '<button class="slotai-bubble" id="slotai-bubble">' +
            '<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
            '<span class="slotai-unread" id="slotai-unread" style="display:none">1</span>' +
            '</button>' +
            '<div class="slotai-window" id="slotai-window">' +
            '<div class="slotai-header">' +
            '<div class="slotai-avatar"><svg viewBox="0 0 24 24"><path d="M12 8V4m0 0L9 7m3-3 3 3"/><rect x="4" y="8" width="16" height="12" rx="2"/><circle cx="9" cy="14" r="1.5" fill="currentColor"/><circle cx="15" cy="14" r="1.5" fill="currentColor"/></svg></div>' +
            '<div class="slotai-header-info">' +
            '<span class="slotai-name" id="slotai-name">' + esc(config.botName) + '</span>' +
            '<span class="slotai-status">\u25CF Online</span>' +
            '</div>' +
            '<button class="slotai-new-chat" id="slotai-new-chat" title="New Chat">\u21BB</button>' +
            '<button class="slotai-close" id="slotai-close">\u2715</button>' +
            '</div>' +
            '<div class="slotai-messages" id="slotai-messages"></div>' +
            '<div class="slotai-quick-btns" id="slotai-quick-btns"></div>' +
            '<div class="slotai-input-row">' +
            '<input type="text" class="slotai-input" id="slotai-input" placeholder="Type a message..." autocomplete="off"/>' +
            '<button class="slotai-send" id="slotai-send"><svg viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button>' +
            '</div>' +
            '<div class="slotai-footer"><a href="https://slotai.in" target="_blank" rel="noopener">Powered by SlotAI</a></div>' +
            '</div>';
        document.body.appendChild(wrap);
    }

    // ━━ EVENT BINDING ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    function bindEvents() {
        document.getElementById("slotai-bubble").onclick = toggleChat;
        document.getElementById("slotai-close").onclick = closeChat;
        document.getElementById("slotai-send").onclick = sendMessage;
        document.getElementById("slotai-new-chat").onclick = newChat;
        document.getElementById("slotai-input").addEventListener("keydown", function (e) {
            if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
        });
    }

    // ━━ CHAT TOGGLE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    function toggleChat() { isOpen ? closeChat() : openChat(); }

    function openChat() {
        isOpen = true;
        document.getElementById("slotai-window").classList.add("slotai-open");
        document.getElementById("slotai-unread").style.display = "none";
        // Change bubble icon to X
        document.getElementById("slotai-bubble").innerHTML =
            '<svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
        setTimeout(function () {
            var inp = document.getElementById("slotai-input");
            if (inp) inp.focus();
        }, 250);
    }

    function closeChat() {
        isOpen = false;
        document.getElementById("slotai-window").classList.remove("slotai-open");
        document.getElementById("slotai-bubble").innerHTML =
            '<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
    }

    // ━━ MESSAGES ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    function appendMessage(role, text) {
        var container = document.getElementById("slotai-messages");
        if (!container) return;
        var div = document.createElement("div");
        div.className = role === "user" ? "slotai-msg-user" : "slotai-msg-bot";
        div.textContent = text;
        container.appendChild(div);
        scrollToBottom();
        // Show unread badge if chat is closed and it's a bot message
        if (!isOpen && role !== "user") {
            document.getElementById("slotai-unread").style.display = "flex";
        }
    }

    function showTyping() {
        var container = document.getElementById("slotai-messages");
        var t = document.createElement("div");
        t.id = "slotai-typing";
        t.className = "slotai-msg-bot";
        t.innerHTML = '<span class="slotai-dots"><span>.</span><span>.</span><span>.</span></span>';
        container.appendChild(t);
        scrollToBottom();
    }

    function hideTyping() {
        var el = document.getElementById("slotai-typing");
        if (el) el.remove();
    }

    function scrollToBottom() {
        var m = document.getElementById("slotai-messages");
        if (m) m.scrollTop = m.scrollHeight;
    }

    // ━━ QUICK PROMPTS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    function renderQuickButtons(prompts) {
        var wrap = document.getElementById("slotai-quick-btns");
        if (!wrap || !prompts || !prompts.length) return;
        wrap.innerHTML = "";
        wrap.style.display = "flex";
        prompts.forEach(function (p) {
            var btn = document.createElement("button");
            btn.className = "slotai-qbtn";
            btn.textContent = p.label;
            btn.onclick = function () {
                document.getElementById("slotai-input").value = p.message;
                sendMessage();
            };
            wrap.appendChild(btn);
        });
    }

    function hideQuickButtons() {
        var wrap = document.getElementById("slotai-quick-btns");
        if (wrap) wrap.style.display = "none";
    }

    // ━━ NEW CHAT ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    function newChat() {
        conversationHistory = [];
        sessionId = genId();
        localStorage.setItem("slotai_session_" + CHATBOT_ID, sessionId);
        var msgs = document.getElementById("slotai-messages");
        if (msgs) msgs.innerHTML = "";
        showWelcome(config.welcomeMessage);
        renderQuickButtons(config.quickPrompts);
    }

    // ━━ SEND MESSAGE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    async function sendMessage() {
        var input = document.getElementById("slotai-input");
        var text = input.value.trim();
        if (!text || isStreaming) return;

        input.value = "";
        hideQuickButtons();
        appendMessage("user", text);
        conversationHistory.push({ role: "user", content: text });
        isStreaming = true;
        document.getElementById("slotai-send").disabled = true;
        showTyping();

        // Build messages array (exclude welcome message)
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
                appendMessage("bot", "Sorry, something went wrong. Please try again.");
                isStreaming = false;
                document.getElementById("slotai-send").disabled = false;
                return;
            }

            // SSE streaming response
            var reader = resp.body.getReader();
            var decoder = new TextDecoder();
            var botText = "";

            // Create a placeholder bot message div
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

            if (!botText) {
                botDiv.textContent = "Sorry, I couldn't generate a response. Please try again.";
                botText = botDiv.textContent;
            }

            conversationHistory.push({ role: "assistant", content: botText });

            // Show unread badge if closed
            if (!isOpen) {
                document.getElementById("slotai-unread").style.display = "flex";
            }

        } catch (e) {
            hideTyping();
            appendMessage("bot", "Connection error. Please check your internet and try again.");
            console.error("[SlotAI] Chat error:", e);
        }

        isStreaming = false;
        document.getElementById("slotai-send").disabled = false;
    }

    // ━━ WELCOME ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    function showWelcome(msg) {
        if (conversationHistory.length === 0 && msg) {
            appendMessage("bot", msg);
        }
    }

    // ━━ INIT ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    function init() {
        if (document.getElementById("slotai-widget-root")) return;

        // Inject styles with default color first
        injectStyles(config.primaryColor);
        injectUI();
        bindEvents();

        // Fetch chatbot config from Supabase
        fetch(SUPABASE_URL + "/rest/v1/chatbots?id=eq." + CHATBOT_ID + "&select=name,primary_color,welcome_message,generated_quick_prompts,status", {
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

                    // Update UI with fetched config
                    var nameEl = document.getElementById("slotai-name");
                    if (nameEl) nameEl.textContent = config.botName;

                    // Re-inject styles with actual color if different
                    if (c.primary_color && c.primary_color !== "#6ee7b7") {
                        var oldStyle = document.getElementById("slotai-styles");
                        if (oldStyle) oldStyle.remove();
                        injectStyles(c.primary_color);
                    }
                }
                showWelcome(config.welcomeMessage);
                renderQuickButtons(config.quickPrompts);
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
