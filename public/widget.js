(function () {
    "use strict";

    const SUPABASE_URL = "https://cldgzafouuhrwvodumkx.supabase.co";
    const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNsZGd6YWZvdXVocnd2b2R1bWt4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE3NTkzMDIsImV4cCI6MjA4NzMzNTMwMn0._eb-1eBp7wXskMGoXIds_p-AnrsI_lAmFpV5n2g3gJY";

    // Support both static <script> tags and dynamic injection (Requestly, GTM, tag managers)
    var script = document.currentScript
        || document.querySelector("script[data-bot-id]")
        || document.querySelector("[data-bot-id]");
    var botId = (script && script.getAttribute("data-bot-id"))
        || (typeof window.__SLOTAI_BOT_ID !== "undefined" ? window.__SLOTAI_BOT_ID : null);

    if (!botId) {
        console.error("[SlotAI] Missing data-bot-id. Add data-bot-id to the script tag or set window.__SLOTAI_BOT_ID before loading.");
        return;
    }

    var config = { name: "AI Assistant", color: "#000", welcome: "Hi! How can I help you today?", prompts: [] };
    var messages = [];
    var sessionId = localStorage.getItem("slotai_session_" + botId) || crypto.randomUUID();
    localStorage.setItem("slotai_session_" + botId, sessionId);
    var isOpen = false;
    var isStreaming = false;
    var container = null;

    // ── Helpers ──
    function escHtml(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }
    function escAttr(s) { return s.replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }

    // ── Render ──
    function render() {
        if (!container) return;
        var c = config.color;
        container.innerHTML =
            '<div id="slotai-bubble" style="background:' + c + '">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
            '</div>' +
            '<div id="slotai-panel">' +
            '<div class="slotai-hdr" style="background:' + c + '">' +
            '<div class="slotai-avatar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 8V4m0 0L9 7m3-3 3 3"/><rect x="4" y="8" width="16" height="12" rx="2"/><circle cx="9" cy="14" r="1.5" fill="currentColor"/><circle cx="15" cy="14" r="1.5" fill="currentColor"/></svg></div>' +
            '<span class="name">' + escHtml(config.name) + '</span>' +
            '<button class="slotai-new-chat" id="slotai-new-chat" title="New Chat">↻</button>' +
            '<button class="close" id="slotai-close">&times;</button>' +
            '</div>' +
            '<div class="slotai-body" id="slotai-body"></div>' +
            '<div class="slotai-qp" id="slotai-qp"></div>' +
            '<div class="slotai-footer">' +
            '<input id="slotai-input" type="text" placeholder="Type a message..." autocomplete="off" />' +
            '<button id="slotai-send"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button>' +
            '</div>' +
            '<div class="slotai-pw"><a href="https://slotai.in" target="_blank">Powered by SlotAI</a></div>' +
            '</div>';

        document.getElementById("slotai-bubble").onclick = toggle;
        document.getElementById("slotai-close").onclick = toggle;
        document.getElementById("slotai-send").onclick = send;
        document.getElementById("slotai-new-chat").onclick = newChat;
        document.getElementById("slotai-input").addEventListener("keydown", function (e) {
            if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
        });

        if (messages.length === 0) {
            addBotMsg(config.welcome);
            renderQuickPrompts();
        } else {
            renderMessages();
        }
    }

    function toggle() {
        isOpen = !isOpen;
        var panel = document.getElementById("slotai-panel");
        var bubble = document.getElementById("slotai-bubble");
        if (isOpen) {
            panel.classList.add("open");
            bubble.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
            setTimeout(function () { var inp = document.getElementById("slotai-input"); if (inp) inp.focus(); }, 200);
        } else {
            panel.classList.remove("open");
            bubble.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
        }
    }

    function addBotMsg(text) { messages.push({ role: "assistant", content: text }); renderMessages(); }
    function addUserMsg(text) { messages.push({ role: "user", content: text }); renderMessages(); }

    function newChat() {
        messages = [];
        sessionId = crypto.randomUUID();
        localStorage.setItem("slotai_session_" + botId, sessionId);
        addBotMsg(config.welcome);
        renderQuickPrompts();
    }

    function renderMessages() {
        var body = document.getElementById("slotai-body");
        if (!body) return;
        body.innerHTML = messages.map(function (m) {
            return '<div class="slotai-msg ' + (m.role === "user" ? "user" : "bot") + '">' + escHtml(m.content) + '</div>';
        }).join("");
        body.scrollTop = body.scrollHeight;
    }

    function renderQuickPrompts() {
        var qp = document.getElementById("slotai-qp");
        if (!qp || !config.prompts || !config.prompts.length) return;
        qp.innerHTML = config.prompts.map(function (p) {
            return '<button data-msg="' + escAttr(p.message) + '">' + escHtml(p.label) + '</button>';
        }).join("");
        qp.querySelectorAll("button").forEach(function (btn) {
            btn.onclick = function () {
                var msg = btn.getAttribute("data-msg");
                if (msg) { document.getElementById("slotai-input").value = msg; send(); }
            };
        });
    }

    function showTyping() {
        var body = document.getElementById("slotai-body");
        var el = document.createElement("div");
        el.className = "slotai-msg bot typing";
        el.id = "slotai-typing";
        el.innerHTML = '<div class="dots"><span></span><span></span><span></span></div>';
        body.appendChild(el);
        body.scrollTop = body.scrollHeight;
    }

    function removeTyping() {
        var el = document.getElementById("slotai-typing");
        if (el) el.remove();
    }

    async function send() {
        var input = document.getElementById("slotai-input");
        var text = input.value.trim();
        if (!text || isStreaming) return;
        input.value = "";
        addUserMsg(text);

        var qp = document.getElementById("slotai-qp");
        if (qp) qp.innerHTML = "";

        isStreaming = true;
        document.getElementById("slotai-send").disabled = true;
        showTyping();

        var chatMessages = messages
            .filter(function (m) { return m.role === "user" || m.role === "assistant"; })
            .filter(function (m) { return m.content !== config.welcome; })
            .map(function (m) { return { role: m.role, content: m.content }; });

        try {
            var resp = await fetch(SUPABASE_URL + "/functions/v1/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY },
                body: JSON.stringify({ chatbot_id: botId, messages: chatMessages, session_id: sessionId, source_url: window.location.href }),
            });

            removeTyping();

            if (!resp.ok) {
                addBotMsg("Sorry, something went wrong. Please try again.");
                isStreaming = false;
                document.getElementById("slotai-send").disabled = false;
                return;
            }

            var reader = resp.body.getReader();
            var decoder = new TextDecoder();
            var botText = "";
            messages.push({ role: "assistant", content: "" });
            var idx = messages.length - 1;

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
                            messages[idx].content = botText;
                            renderMessages();
                        }
                    } catch (e) { /* ignore parse errors */ }
                }
            }

            if (!botText) {
                messages[idx].content = "Sorry, I couldn't generate a response. Please try again.";
                renderMessages();
            }
        } catch (e) {
            removeTyping();
            addBotMsg("Connection error. Please check your internet and try again.");
            console.error("[SlotAI] Chat error:", e);
        }

        isStreaming = false;
        document.getElementById("slotai-send").disabled = false;
    }

    // ── Init — called when DOM is ready ──
    function init() {
        if (document.getElementById("slotai-widget")) return;

        // Inject CSS
        var style = document.createElement("style");
        style.textContent =
            '#slotai-widget *{margin:0;padding:0;box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}' +
            '#slotai-bubble{position:fixed;bottom:24px;right:24px;width:60px;height:60px;border-radius:50%;background:#000;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 24px rgba(0,0,0,.25);z-index:99998;transition:transform .2s,box-shadow .2s}' +
            '#slotai-bubble:hover{transform:scale(1.08);box-shadow:0 6px 32px rgba(0,0,0,.35)}' +
            '#slotai-bubble svg{width:28px;height:28px}' +
            '#slotai-panel{position:fixed;bottom:96px;right:24px;width:380px;max-width:calc(100vw - 32px);height:540px;max-height:calc(100vh - 120px);background:#fff;border-radius:20px;box-shadow:0 12px 48px rgba(0,0,0,.18);z-index:99999;display:none;flex-direction:column;overflow:hidden;animation:slotai-slide .25s ease}' +
            '#slotai-panel.open{display:flex}' +
            '@keyframes slotai-slide{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}' +
            '.slotai-hdr{padding:16px 18px;color:#fff;display:flex;align-items:center;gap:10px;flex-shrink:0}' +
            '.slotai-hdr .name{font-weight:600;font-size:15px;flex:1}' +
            '.slotai-hdr .close{background:none;border:none;color:#fff;cursor:pointer;font-size:20px;opacity:.8;transition:opacity .15s}' +
            '.slotai-hdr .close:hover{opacity:1}' +
            '.slotai-new-chat{background:none;border:1px solid rgba(255,255,255,.3);color:#fff;cursor:pointer;font-size:14px;border-radius:8px;padding:2px 8px;opacity:.7;transition:opacity .15s;margin-left:auto}' +
            '.slotai-new-chat:hover{opacity:1}' +
            '.slotai-avatar{width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center}' +
            '.slotai-avatar svg{width:20px;height:20px}' +
            '.slotai-body{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:#f9fafb}' +
            '.slotai-msg{max-width:82%;padding:10px 14px;border-radius:16px;font-size:14px;line-height:1.5;word-wrap:break-word;white-space:pre-wrap}' +
            '.slotai-msg.user{align-self:flex-end;background:#000;color:#fff;border-bottom-right-radius:4px}' +
            '.slotai-msg.bot{align-self:flex-start;background:#fff;color:#1a1a1a;border:1px solid #e5e7eb;border-bottom-left-radius:4px}' +
            '.slotai-msg.typing .dots{display:inline-flex;gap:4px}' +
            '.slotai-msg.typing .dots span{width:6px;height:6px;background:#999;border-radius:50%;animation:slotai-bounce .6s infinite alternate}' +
            '.slotai-msg.typing .dots span:nth-child(2){animation-delay:.15s}' +
            '.slotai-msg.typing .dots span:nth-child(3){animation-delay:.3s}' +
            '@keyframes slotai-bounce{to{opacity:.3;transform:translateY(-4px)}}' +
            '.slotai-qp{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 8px}' +
            '.slotai-qp button{background:#fff;border:1px solid #e5e7eb;border-radius:20px;padding:6px 14px;font-size:12px;cursor:pointer;color:#374151;transition:all .15s}' +
            '.slotai-qp button:hover{background:#f3f4f6;border-color:#d1d5db}' +
            '.slotai-footer{padding:12px 14px;border-top:1px solid #f0f0f0;display:flex;gap:8px;background:#fff;flex-shrink:0}' +
            '.slotai-footer input{flex:1;border:1px solid #e5e7eb;border-radius:12px;padding:10px 14px;font-size:14px;outline:none;transition:border .15s}' +
            '.slotai-footer input:focus{border-color:#000}' +
            '.slotai-footer button{width:40px;height:40px;border-radius:12px;border:none;background:#000;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:opacity .15s}' +
            '.slotai-footer button:disabled{opacity:.4;cursor:not-allowed}' +
            '.slotai-footer button svg{width:18px;height:18px}' +
            '.slotai-pw{text-align:center;padding:6px;font-size:10px;color:#aaa;background:#fff}' +
            '.slotai-pw a{color:#888;text-decoration:none}' +
            '@media(max-width:480px){#slotai-panel{bottom:0;right:0;width:100%;max-width:100%;height:100vh;max-height:100vh;border-radius:0}}';
        document.head.appendChild(style);

        // Create container
        container = document.createElement("div");
        container.id = "slotai-widget";
        document.body.appendChild(container);

        // Load config then render
        fetch(SUPABASE_URL + "/rest/v1/chatbots?id=eq." + botId + "&select=name,primary_color,welcome_message,generated_quick_prompts", {
            headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY },
        })
            .then(function (r) { return r.json(); })
            .then(function (data) {
                if (data && data[0]) {
                    var c = data[0];
                    config.name = c.name || config.name;
                    config.color = c.primary_color || config.color;
                    config.welcome = c.welcome_message || config.welcome;
                    config.prompts = c.generated_quick_prompts || [];
                }
                render();
            })
            .catch(function (e) {
                console.error("[SlotAI] Config load failed:", e);
                render(); // Render with defaults anyway
            });
    }

    // Wait for DOM to be ready
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
