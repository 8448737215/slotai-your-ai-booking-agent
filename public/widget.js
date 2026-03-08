(function () {
    "use strict";
    if (window.__slotai_loaded) return;
    window.__slotai_loaded = true;

    var SUPABASE_URL = "https://cldgzafouuhrwvodumkx.supabase.co";
    var SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNsZGd6YWZvdXVocnd2b2R1bWt4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE3NTkzMDIsImV4cCI6MjA4NzMzNTMwMn0._eb-1eBp7wXskMGoXIds_p-AnrsI_lAmFpV5n2g3gJY";
    var CHAR_BASE = "/characters/";

    var CHATBOT_ID = (window.SlotAI && window.SlotAI.chatbotId)
        || (document.currentScript && document.currentScript.getAttribute("data-bot-id"))
        || (document.querySelector("script[data-bot-id]") && document.querySelector("script[data-bot-id]").getAttribute("data-bot-id"))
        || (typeof window.__SLOTAI_BOT_ID !== "undefined" ? window.__SLOTAI_BOT_ID : null);

    if (!CHATBOT_ID) { console.error("[SlotAI] Missing chatbotId."); return; }

    var sessionId = localStorage.getItem("slotai_sess_" + CHATBOT_ID) || uid();
    localStorage.setItem("slotai_sess_" + CHATBOT_ID, sessionId);
    var hist = [];
    var isOpen = false;
    var busy = false;
    var sentOnce = false;
    var C = { name: "AI Assistant", welcome: "Hi! \ud83d\udc4b I can help you with orders, appointments and more.\n\nWhat can I help you with today?", color: "#f97316", prompts: [], logo: null, character: "salon" };

    var CHAR_IDS = ["salon","doctor","hotel","chef","fitness","realestate","spa","auto","education","dental"];

    function uid() { return "s_" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36); }
    function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }
    function hx2rgb(h) { h = h.replace("#", ""); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
    function lum(r, g, b) { return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
    function timeStr() { var d = new Date(), h = d.getHours(), m = d.getMinutes(), ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return h + ":" + (m < 10 ? "0" : "") + m + " " + ap; }

    function charImg() {
        if (C.logo) return C.logo;
        var id = C.character || "salon";
        if (CHAR_IDS.indexOf(id) === -1) id = "salon";
        return CHAR_BASE + id + ".png";
    }

    function loadFont() {
        if (document.getElementById("sai-font")) return;
        var link = document.createElement("link");
        link.id = "sai-font";
        link.rel = "stylesheet";
        link.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap";
        document.head.appendChild(link);
    }

    function setBrand(hex) {
        var c = hx2rgb(hex);
        var el = document.getElementById("sai-vars");
        if (el) el.remove();
        var s = document.createElement("style");
        s.id = "sai-vars";
        s.textContent =
            "#sai-widget{" +
            "--b:" + hex + ";" +
            "--bl:rgba(" + c[0] + "," + c[1] + "," + c[2] + ",0.08);" +
            "--bm:rgba(" + c[0] + "," + c[1] + "," + c[2] + ",0.18);" +
            "--bt:" + (lum(c[0], c[1], c[2]) > 0.55 ? "#111" : "#fff") + ";" +
            "}";
        document.head.appendChild(s);
    }

    function injectCSS() {
        if (document.getElementById("sai-css")) return;
        var W = "#sai-widget";
        var s = document.createElement("style");
        s.id = "sai-css";
        s.textContent = [
            W + "{all:initial;position:fixed;z-index:99997;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;-webkit-font-smoothing:antialiased;color:#1a1a1a;line-height:1.5;font-size:14px}",
            W + " *:not(svg):not(svg *){margin:0;padding:0;box-sizing:border-box;font-family:inherit;line-height:inherit;color:inherit;font-size:inherit;border:none;outline:none;background:none;text-decoration:none;list-style:none;-webkit-font-smoothing:inherit}",
            W + " svg{display:block;flex-shrink:0}",
            W + " img{display:block;max-width:100%}",
            W + " .sai-fab{position:fixed;bottom:24px;right:24px;width:64px;height:64px;border-radius:50%;background:var(--b);display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:99998;box-shadow:0 4px 24px rgba(0,0,0,.18);transition:transform .25s cubic-bezier(.34,1.56,.64,1),box-shadow .25s;overflow:hidden;padding:0}",
            W + " .sai-fab:hover{transform:scale(1.08);box-shadow:0 6px 32px rgba(0,0,0,.25)}",
            W + " .sai-fab:active{transform:scale(.94)}",
            W + " .sai-fab img{width:100%;height:100%;object-fit:cover;display:block;border-radius:50%}",
            W + " .sai-fab svg{display:block;width:28px;height:28px;fill:var(--bt)}",
            W + ' .sai-fab[data-open="1"]{padding:0}',
            W + " .sai-dot{position:absolute;top:0;right:0;width:14px;height:14px;border-radius:50%;background:#22c55e;border:3px solid #fff;display:block;z-index:1}",
            W + " .sai-win{position:fixed;bottom:100px;right:24px;width:380px;height:580px;max-height:calc(100vh - 120px);max-width:calc(100vw - 32px);background:#fff;border:1px solid #e5e5ea;border-radius:20px;box-shadow:0 12px 48px rgba(0,0,0,.1),0 1px 4px rgba(0,0,0,.04);display:flex;flex-direction:column;overflow:hidden;z-index:99999;transform:translateY(14px) scale(.96);opacity:0;pointer-events:none;transition:transform .3s cubic-bezier(.34,1.56,.64,1),opacity .2s}",
            W + ' .sai-win[data-open="1"]{transform:translateY(0) scale(1);opacity:1;pointer-events:all}',
            W + " .sai-hd{display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid #ebebf0;flex-shrink:0;background:#fff}",
            W + " .sai-av{position:relative;width:46px;height:46px;border-radius:50%;overflow:hidden;flex-shrink:0;border:2.5px solid rgba(0,0,0,.06)}",
            W + " .sai-av img{display:block;width:100%;height:100%;object-fit:cover;border-radius:50%}",
            W + " .sai-on{position:absolute;bottom:1px;right:1px;width:12px;height:12px;border-radius:50%;background:#22c55e;border:2.5px solid #fff;display:block;z-index:1}",
            W + " .sai-hi{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}",
            W + " .sai-nm{font-size:15px;font-weight:700;color:#111;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
            W + " .sai-st{font-size:11.5px;color:#8e8e93;display:flex;align-items:center;gap:5px}",
            W + " .sai-st i{width:6px;height:6px;border-radius:50%;background:#22c55e;display:block}",
            W + " .sai-xb{width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:background .15s}",
            W + " .sai-xb:hover{background:#f3f3f6}",
            W + " .sai-xb svg{display:block;width:17px;height:17px;stroke:#8e8e93;stroke-width:2;fill:none;stroke-linecap:round}",
            W + " .sai-msgs{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:6px;background:#fff;position:relative}",
            W + " .sai-msgs::-webkit-scrollbar{width:4px}",
            W + " .sai-msgs::-webkit-scrollbar-thumb{background:#d1d1d6;border-radius:4px}",
            W + " .sai-msgs::-webkit-scrollbar-track{background:transparent}",
            W + " .sai-dp{text-align:center;margin:6px 0 10px;display:block}",
            W + " .sai-dp em{font-style:normal;font-size:11px;color:#8e8e93;background:#f3f3f6;padding:4px 16px;border-radius:12px;font-weight:500;display:inline-block}",
            W + " .sai-br{display:flex;align-items:flex-end;gap:8px;align-self:flex-start;max-width:88%;animation:saiIn .25s ease}",
            W + " .sai-ba{width:32px;height:32px;border-radius:50%;overflow:hidden;flex-shrink:0;border:1.5px solid #e5e5ea}",
            W + " .sai-ba img{display:block;width:100%;height:100%;object-fit:cover;border-radius:50%}",
            W + " .sai-bb{background:#f0f0f4;border-radius:2px 18px 18px 18px;padding:12px 16px;font-size:14px;color:#1a1a1a;white-space:pre-wrap;word-wrap:break-word;display:block;line-height:1.55}",
            W + " .sai-ts{font-size:10px;color:#aaa;margin:3px 0 8px 40px;display:block}",
            W + " .sai-ur{align-self:flex-end;max-width:80%;animation:saiIn .25s ease}",
            W + " .sai-ub{background:var(--b);color:var(--bt);border-radius:18px 18px 2px 18px;padding:12px 16px;font-size:14px;font-weight:500;white-space:pre-wrap;word-wrap:break-word;display:block;line-height:1.55}",
            "@keyframes saiIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}",
            W + " .sai-tp{display:flex;align-items:flex-end;gap:8px;align-self:flex-start;animation:saiIn .2s}",
            W + " .sai-td{background:#f0f0f4;border-radius:2px 18px 18px 18px;padding:14px 20px;display:flex;gap:5px;align-items:center}",
            W + " .sai-td i{width:6px;height:6px;border-radius:50%;background:#b0b0b8;display:block;animation:saiDot 1.4s infinite ease-in-out}",
            W + " .sai-td i:nth-child(2){animation-delay:.15s}",
            W + " .sai-td i:nth-child(3){animation-delay:.3s}",
            "@keyframes saiDot{0%,80%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-6px);opacity:1}}",
            W + " .sai-bk{display:flex;align-items:flex-end;gap:8px;align-self:flex-start;max-width:90%;animation:saiIn .25s}",
            W + " .sai-bc{border-radius:2px 18px 18px 18px;overflow:hidden;border:1px solid var(--bm);background:#fff;display:block}",
            W + " .sai-bh{padding:10px 14px;background:var(--bl);font-size:13px;font-weight:600;color:var(--b);display:flex;align-items:center;gap:6px}",
            W + " .sai-bh svg{display:block;width:14px;height:14px;stroke:var(--b);fill:none;stroke-width:2}",
            W + " .sai-by{padding:12px 14px;font-size:13px;color:#333;line-height:1.6;white-space:pre-wrap;display:block}",
            W + " .sai-qp{padding:8px 16px 12px;display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;flex-shrink:0}",
            W + " .sai-qb{display:inline-flex;align-items:center;gap:6px;padding:9px 18px;border-radius:24px;border:1.5px solid var(--bm);background:var(--bl);color:#444;font-size:13px;font-weight:500;cursor:pointer;white-space:nowrap;transition:all .2s;position:relative}",
            W + " .sai-qb:hover{border-color:var(--b);color:var(--b);transform:translateY(-1px);box-shadow:0 3px 12px rgba(0,0,0,.06)}",
            W + " .sai-ib{padding:10px 12px 12px;display:flex;align-items:center;gap:8px;border-top:1px solid #ebebf0;flex-shrink:0;background:#fff}",
            W + " .sai-hm{width:38px;height:38px;border-radius:50%;background:var(--b);display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:opacity .15s}",
            W + " .sai-hm:hover{opacity:.85}",
            W + " .sai-hm svg{display:block;width:17px;height:17px;stroke:var(--bt);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
            W + " .sai-in{flex:1;border:1.5px solid #e0e0e6;border-radius:24px;padding:10px 16px;font-size:14px;color:#111;background:#fff;outline:none;display:block;transition:border-color .2s;min-width:0}",
            W + " .sai-in::placeholder{color:#999}",
            W + " .sai-in:focus{border-color:var(--b)}",
            W + " .sai-sb{width:38px;height:38px;border-radius:50%;background:transparent;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:background .15s,opacity .15s}",
            W + " .sai-sb:hover{background:var(--bl)}",
            W + " .sai-sb svg{display:block;width:20px;height:20px;fill:var(--b)}",
            W + ' .sai-sb[data-off="1"]{opacity:.3;cursor:default}',
            W + ' .sai-sb[data-off="1"]:hover{background:transparent}',
            W + " .sai-ft{text-align:center;padding:4px 16px 8px;font-size:10px;color:#aaa;display:block}",
            W + " .sai-ft a{color:var(--b);font-weight:600;text-decoration:none;display:inline;cursor:pointer}",
            W + " .sai-ft a:hover{text-decoration:underline}",

            /* Voice call button */
            W + " .sai-cb{width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:background .15s,color .15s;color:#8e8e93}",
            W + " .sai-cb:hover{background:rgba(34,197,94,0.1);color:#22c55e}",
            W + " .sai-cb svg{display:block;width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
            W + " .sai-cb.sai-ringing{color:#22c55e;animation:saiRing 1s ease-in-out infinite}",
            "@keyframes saiRing{0%,100%{transform:rotate(0)}20%{transform:rotate(-15deg)}40%{transform:rotate(15deg)}60%{transform:rotate(-10deg)}80%{transform:rotate(10deg)}}",

            /* Voice call full screen UI — replaces messages area */
            W + " .sai-vc{display:none;flex-direction:column;align-items:center;justify-content:center;flex:1;background:linear-gradient(180deg,#0a0a1a 0%,#111128 50%,#0a0a1a 100%);position:relative;overflow:hidden;min-height:0}",
            W + " .sai-vc.sai-vc-on{display:flex}",
            /* Subtle animated rings behind avatar */
            W + " .sai-vc-rings{position:absolute;top:50%;left:50%;transform:translate(-50%,-60%);width:200px;height:200px;pointer-events:none}",
            W + " .sai-vc-rings span{position:absolute;inset:0;border-radius:50%;border:1.5px solid var(--bm);opacity:.25;animation:saiRingPulse 3s ease-out infinite}",
            W + " .sai-vc-rings span:nth-child(2){animation-delay:.8s;inset:-20px}",
            W + " .sai-vc-rings span:nth-child(3){animation-delay:1.6s;inset:-40px}",
            "@keyframes saiRingPulse{0%{transform:scale(.8);opacity:.4}100%{transform:scale(1.3);opacity:0}}",
            /* Avatar */
            W + " .sai-vc-ava{width:96px;height:96px;border-radius:50%;overflow:hidden;border:3px solid var(--bm);position:relative;z-index:2;box-shadow:0 0 40px var(--bm)}",
            W + " .sai-vc-ava img{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block}",
            W + " .sai-vc-ava.sai-vc-speaking{animation:saiAvSpeak 1.5s ease-in-out infinite}",
            "@keyframes saiAvSpeak{0%,100%{box-shadow:0 0 20px var(--bm)}50%{box-shadow:0 0 50px var(--b),0 0 80px var(--bm)}}",
            /* Name & status */
            W + " .sai-vc-name{font-size:18px;font-weight:700;color:#fff;margin-top:20px;position:relative;z-index:2}",
            W + " .sai-vc-status{font-size:13px;color:rgba(255,255,255,.5);margin-top:4px;position:relative;z-index:2}",
            /* Timer */
            W + " .sai-vc-timer{font-size:28px;font-weight:700;color:#fff;margin-top:16px;font-variant-numeric:tabular-nums;letter-spacing:2px;position:relative;z-index:2}",
            /* Voice wave bars */
            W + " .sai-vc-wave{display:flex;align-items:center;gap:3px;height:32px;margin-top:20px;position:relative;z-index:2}",
            W + " .sai-vc-wave span{display:block;width:4px;border-radius:3px;background:var(--b);min-height:4px;transition:height .1s ease}",
            W + " .sai-vc-wave span.sai-idle{animation:saiVIdle 1.5s ease-in-out infinite}",
            W + " .sai-vc-wave span:nth-child(1){animation-delay:0s}",
            W + " .sai-vc-wave span:nth-child(2){animation-delay:.15s}",
            W + " .sai-vc-wave span:nth-child(3){animation-delay:.3s}",
            W + " .sai-vc-wave span:nth-child(4){animation-delay:.45s}",
            W + " .sai-vc-wave span:nth-child(5){animation-delay:.6s}",
            W + " .sai-vc-wave span:nth-child(6){animation-delay:.75s}",
            W + " .sai-vc-wave span:nth-child(7){animation-delay:.9s}",
            "@keyframes saiVIdle{0%,100%{height:4px;opacity:.4}50%{height:20px;opacity:1}}",
            /* End call button */
            W + " .sai-vc-end{margin-top:32px;width:56px;height:56px;border-radius:50%;background:#ef4444;display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative;z-index:2;transition:transform .15s,box-shadow .15s;box-shadow:0 4px 20px rgba(239,68,68,.4)}",
            W + " .sai-vc-end:hover{transform:scale(1.08);box-shadow:0 6px 30px rgba(239,68,68,.5)}",
            W + " .sai-vc-end:active{transform:scale(.94)}",
            W + " .sai-vc-end svg{display:block;width:24px;height:24px;fill:#fff;stroke:#fff;stroke-width:1.5;stroke-linecap:round}",
            /* Connecting state */
            W + " .sai-vc-connecting .sai-vc-ava{animation:saiPulseConnect 2s ease-in-out infinite}",
            "@keyframes saiPulseConnect{0%,100%{box-shadow:0 0 20px var(--bm)}50%{box-shadow:0 0 50px var(--b)}}",

            "@media(max-width:520px){" + W + " .sai-win{bottom:0;right:0;width:100%;max-width:100%;height:100dvh;max-height:100dvh;border-radius:0;border:none}" + W + " .sai-fab{bottom:16px;right:16px;width:54px;height:54px}" + W + " .sai-hd{padding:12px 14px;gap:10px}" + W + " .sai-av{width:38px;height:38px}" + W + " .sai-nm{font-size:14px}" + W + " .sai-msgs{padding:12px}" + W + " .sai-bb{padding:10px 14px;font-size:13px}" + W + " .sai-ub{padding:10px 14px;font-size:13px}" + W + " .sai-qp{padding:6px 12px 10px;gap:6px}" + W + " .sai-qb{padding:7px 14px;font-size:12px}" + W + " .sai-ib{padding:8px 10px 10px}" + W + " .sai-in{padding:9px 14px;font-size:13px}" + W + " .sai-hm{width:34px;height:34px}" + W + " .sai-sb{width:34px;height:34px}" + W + " .sai-cb{width:28px;height:28px}" + W + " .sai-vc-ava{width:72px;height:72px}" + W + " .sai-vc-name{font-size:16px;margin-top:16px}" + W + " .sai-vc-timer{font-size:22px;margin-top:12px}" + W + " .sai-vc-wave{margin-top:14px}" + W + " .sai-vc-end{width:48px;height:48px;margin-top:24px}" + "}"
        ].join("\n");
        document.head.appendChild(s);
    }

    var ICO = {
        x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
        xh: '<svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
        home: '<svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
        send: '<svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>',
        chk: '<svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
        phone: '<svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.1a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.62 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.08 6.08l1.97-1.97a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
        endcall: '<svg viewBox="0 0 24 24"><path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',
        phoneDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
    };

    function botAva() { return '<img src="' + esc(charImg()) + '" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block"/>'; }

    function build() {
        var root = document.createElement("div");
        root.id = "sai-widget";
        root.innerHTML =
            '<div class="sai-fab" role="button" tabindex="0"><img src="' + esc(charImg()) + '" alt=""/><div class="sai-dot"></div></div>' +
            '<div class="sai-win">' +
            '<div class="sai-hd">' +
            '<div class="sai-av" id="sai-av"><img src="' + esc(charImg()) + '" alt=""/><div class="sai-on"></div></div>' +
            '<div class="sai-hi">' +
            '<div class="sai-nm" id="sai-nm">' + esc(C.name) + '</div>' +
            '<div class="sai-st"><i></i> Your AI Assistant</div>' +
            '</div>' +
            '<div class="sai-cb" id="sai-cb" title="Voice call">' + ICO.phone + '</div>' +
            '<div class="sai-xb" id="sai-xb">' + ICO.xh + '</div>' +
            '</div>' +
            /* Voice call full-screen UI */
            '<div class="sai-vc" id="sai-vc">' +
            '<div class="sai-vc-rings"><span></span><span></span><span></span></div>' +
            '<div class="sai-vc-ava" id="sai-vc-ava"><img src="' + esc(charImg()) + '" alt=""/></div>' +
            '<div class="sai-vc-name" id="sai-vc-name">' + esc(C.name) + '</div>' +
            '<div class="sai-vc-status" id="sai-vc-st">Connecting...</div>' +
            '<div class="sai-vc-timer" id="sai-vc-timer" style="display:none">0:00</div>' +
            '<div class="sai-vc-wave" id="sai-vc-wave"><span class="sai-idle"></span><span class="sai-idle"></span><span class="sai-idle"></span><span class="sai-idle"></span><span class="sai-idle"></span><span class="sai-idle"></span><span class="sai-idle"></span></div>' +
            '<div class="sai-vc-end" id="sai-vc-end" title="End call">' + ICO.phoneDown + '</div>' +
            '</div>' +
            /* Chat UI */
            '<div class="sai-msgs" id="sai-msgs"></div>' +
            '<div class="sai-qp" id="sai-qp"></div>' +
            '<div class="sai-ib" id="sai-ib">' +
            '<div class="sai-hm" id="sai-hm">' + ICO.home + '</div>' +
            '<input class="sai-in" id="sai-in" type="text" placeholder="Type your message" autocomplete="off"/>' +
            '<div class="sai-sb" id="sai-sb" data-off="1">' + ICO.send + '</div>' +
            '</div>' +
            '<div class="sai-ft">Powered by <a href="https://slotai.in" target="_blank" rel="noopener">SlotAI</a></div>' +
            '</div>';
        document.body.appendChild(root);
    }

    function $(id) { return document.getElementById(id); }

    function bind() {
        var fab = $("sai-widget").querySelector(".sai-fab");
        fab.onclick = toggle;
        $("sai-xb").onclick = shut;
        $("sai-sb").onclick = send;
        $("sai-hm").onclick = reset;
        $("sai-cb").onclick = startVoiceCall;
        $("sai-vc-end").onclick = endVoiceCall;
        var inp = $("sai-in");
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } });
        inp.addEventListener("input", function () { $("sai-sb").setAttribute("data-off", inp.value.trim() ? "0" : "1"); });
    }

    function toggle() { isOpen ? shut() : open(); }

    function open() {
        isOpen = true;
        var win = $("sai-widget").querySelector(".sai-win");
        var fab = $("sai-widget").querySelector(".sai-fab");
        win.setAttribute("data-open", "1");
        fab.setAttribute("data-open", "1");
        fab.innerHTML = ICO.x + '<div class="sai-dot" style="display:none"></div>';
        var dot = $("sai-widget").querySelector(".sai-dot");
        if (dot) dot.style.display = "none";
        setTimeout(function () { var i = $("sai-in"); if (i) i.focus(); }, 250);
    }

    function shut() {
        isOpen = false;
        var win = $("sai-widget").querySelector(".sai-win");
        var fab = $("sai-widget").querySelector(".sai-fab");
        win.setAttribute("data-open", "0");
        fab.setAttribute("data-open", "0");
        fab.innerHTML = '<img src="' + esc(charImg()) + '" alt=""/><div class="sai-dot" style="display:none"></div>';
    }

    function datePill() {
        var m = $("sai-msgs");
        var d = document.createElement("div");
        d.className = "sai-dp";
        d.innerHTML = "<em>Today</em>";
        m.appendChild(d);
    }

    function addBot(text) {
        var m = $("sai-msgs");
        if (!m) return;
        var isBook = /booking confirmed|appointment has been/i.test(text);
        if (isBook) {
            var row = document.createElement("div");
            row.className = "sai-bk";
            row.innerHTML = '<div class="sai-ba">' + botAva() + '</div><div class="sai-bc"><div class="sai-bh">' + ICO.chk + ' Booking Confirmed!</div><div class="sai-by">' + esc(text) + '</div></div>';
            m.appendChild(row);
        } else {
            var row = document.createElement("div");
            row.className = "sai-br";
            row.innerHTML = '<div class="sai-ba">' + botAva() + '</div><div class="sai-bb">' + esc(text) + '</div>';
            m.appendChild(row);
        }
        var ts = document.createElement("div");
        ts.className = "sai-ts";
        ts.textContent = timeStr();
        m.appendChild(ts);
        scroll();
        if (!isOpen) { var d = $("sai-widget").querySelector(".sai-dot"); if (d) d.style.display = "block"; }
    }

    function addUser(text) {
        var m = $("sai-msgs");
        if (!m) return;
        var row = document.createElement("div");
        row.className = "sai-ur";
        row.innerHTML = '<div class="sai-ub">' + esc(text) + '</div>';
        m.appendChild(row);
        scroll();
    }

    function showTyp() {
        var m = $("sai-msgs");
        var t = document.createElement("div");
        t.id = "sai-typ";
        t.className = "sai-tp";
        t.innerHTML = '<div class="sai-ba">' + botAva() + '</div><div class="sai-td"><i></i><i></i><i></i></div>';
        m.appendChild(t);
        scroll();
    }

    function hideTyp() { var t = $("sai-typ"); if (t) t.remove(); }
    function scroll() { var m = $("sai-msgs"); if (m) setTimeout(function () { m.scrollTop = m.scrollHeight; }, 50); }

    function showQP(list) {
        var w = $("sai-qp");
        if (!w || !list || !list.length) return;
        w.innerHTML = "";
        list.forEach(function (p) {
            var b = document.createElement("div");
            b.className = "sai-qb";
            b.setAttribute("role", "button");
            b.setAttribute("tabindex", "0");
            b.textContent = p.label || p.message;
            b.onclick = function () { $("sai-in").value = p.message; send(); };
            w.appendChild(b);
        });
        w.style.display = "flex";
    }

    function hideQP() { var w = $("sai-qp"); if (w) { w.innerHTML = ""; w.style.display = "none"; } }

    function reset() {
        hist = []; sentOnce = false;
        sessionId = uid();
        localStorage.setItem("slotai_sess_" + CHATBOT_ID, sessionId);
        $("sai-msgs").innerHTML = "";
        welcome();
        showQP(C.prompts);
    }

    async function send() {
        var inp = $("sai-in");
        var text = inp.value.trim();
        if (!text || busy) return;
        inp.value = "";
        $("sai-sb").setAttribute("data-off", "1");
        if (!sentOnce) { sentOnce = true; hideQP(); }

        addUser(text);
        hist.push({ role: "user", content: text });
        busy = true;
        showTyp();

        var msgs = hist
            .filter(function (m) { return m.role === "user" || m.role === "assistant"; })
            .map(function (m) { return { role: m.role, content: m.content }; });

        try {
            var res = await fetch(SUPABASE_URL + "/functions/v1/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY },
                body: JSON.stringify({ chatbot_id: CHATBOT_ID, messages: msgs, session_id: sessionId, source_url: window.location.href })
            });

            hideTyp();
            if (!res.ok) { addBot("I'm having trouble right now. Please try again."); busy = false; return; }

            var reader = res.body.getReader();
            var dec = new TextDecoder();
            var txt = "";

            var m = $("sai-msgs");
            var row = document.createElement("div");
            row.className = "sai-br";
            var av = document.createElement("div");
            av.className = "sai-ba";
            av.innerHTML = botAva();
            var bb = document.createElement("div");
            bb.className = "sai-bb";
            bb.textContent = "";
            row.appendChild(av);
            row.appendChild(bb);
            m.appendChild(row);

            while (true) {
                var chunk = await reader.read();
                if (chunk.done) break;
                var lines = dec.decode(chunk.value, { stream: true }).split("\n");
                for (var i = 0; i < lines.length; i++) {
                    if (lines[i].indexOf("data: ") !== 0) continue;
                    var d = lines[i].slice(6).trim();
                    if (d === "[DONE]") continue;
                    try {
                        var p = JSON.parse(d);
                        var delta = p.choices && p.choices[0] && p.choices[0].delta && p.choices[0].delta.content;
                        if (delta) { txt += delta; bb.textContent = txt; scroll(); }
                    } catch (e) { }
                }
            }

            if (txt && /booking confirmed|appointment has been/i.test(txt)) {
                row.className = "sai-bk";
                row.innerHTML = '<div class="sai-ba">' + botAva() + '</div><div class="sai-bc"><div class="sai-bh">' + ICO.chk + ' Booking Confirmed!</div><div class="sai-by">' + esc(txt) + '</div></div>';
            }

            var ts = document.createElement("div");
            ts.className = "sai-ts";
            ts.textContent = timeStr();
            m.appendChild(ts);

            if (!txt) { bb.textContent = "I couldn\u2019t generate a response. Please try again."; txt = bb.textContent; }
            hist.push({ role: "assistant", content: txt });
            if (!isOpen) { var dot = $("sai-widget").querySelector(".sai-dot"); if (dot) dot.style.display = "block"; }

        } catch (e) {
            hideTyp();
            addBot("Connection issue. Please check your internet.");
            console.error("[SlotAI]", e);
        }
        busy = false;
        $("sai-sb").setAttribute("data-off", $("sai-in").value.trim() ? "0" : "1");
    }

    function welcome() {
        datePill();
        if (hist.length === 0 && C.welcome) addBot(C.welcome);
    }

    function apply() {
        var nm = $("sai-nm"); if (nm) nm.textContent = C.name;
        var av = $("sai-av");
        if (av) av.innerHTML = '<img src="' + esc(charImg()) + '" alt=""/><div class="sai-on"></div>';
        setBrand(C.color);
        var fab = $("sai-widget").querySelector(".sai-fab");
        if (fab && !isOpen) {
            fab.innerHTML = '<img src="' + esc(charImg()) + '" alt=""/><div class="sai-dot" style="display:none"></div>';
        }
    }

    /* ═══════════ VOICE CALL MODULE ═══════════ */
    var vapiInstance = null;
    var callTimer = null;
    var callSeconds = 0;
    var voiceConfig = null;

    function loadVapiSDK() {
        return new Promise(function (resolve, reject) {
            if (window.Vapi) { resolve(); return; }
            var cdns = [
                "https://cdn.jsdelivr.net/gh/balacodeio/Vapi-Web-UMD@2.1.0/dist/2.1.0/vapi-web-bundle-2.1.0.min.js",
                "https://unpkg.com/@vapi-ai/web@2.3.10/dist/vapi.umd.js",
                "https://cdn.jsdelivr.net/npm/@vapi-ai/web@2.3.10/dist/vapi.umd.js"
            ];
            var idx = 0;
            function tryNext() {
                if (idx >= cdns.length) { reject(new Error("All Vapi CDN sources failed")); return; }
                var script = document.createElement("script");
                script.src = cdns[idx];
                script.onload = function () {
                    if (window.Vapi) resolve();
                    else { idx++; tryNext(); }
                };
                script.onerror = function () { idx++; tryNext(); };
                document.head.appendChild(script);
            }
            tryNext();
        });
    }

    function showVoiceUI() {
        var vc = $("sai-vc");
        var msgs = $("sai-msgs");
        var qp = $("sai-qp");
        var ib = $("sai-ib");
        var cb = $("sai-cb");
        if (vc) vc.classList.add("sai-vc-on");
        if (msgs) msgs.style.display = "none";
        if (qp) qp.style.display = "none";
        if (ib) ib.style.display = "none";
        if (cb) cb.style.display = "none";
        var nm = $("sai-vc-name");
        if (nm) nm.textContent = voiceConfig ? voiceConfig.chatbot_name || C.name : C.name;
        var ava = $("sai-vc-ava");
        if (ava) ava.innerHTML = '<img src="' + esc(charImg()) + '" alt=""/>';
    }

    function hideVoiceUI() {
        var vc = $("sai-vc");
        var msgs = $("sai-msgs");
        var qp = $("sai-qp");
        var ib = $("sai-ib");
        var cb = $("sai-cb");
        if (vc) vc.classList.remove("sai-vc-on");
        if (msgs) msgs.style.display = "";
        if (qp) qp.style.display = "";
        if (ib) ib.style.display = "";
        if (cb) cb.style.display = "";
    }

    function setVoiceStatus(status) {
        var el = $("sai-vc-st");
        if (el) el.textContent = status;
    }

    function startCallTimer() {
        callSeconds = 0;
        var el = $("sai-vc-timer");
        if (el) { el.style.display = "block"; el.textContent = "0:00"; }
        callTimer = setInterval(function () {
            callSeconds++;
            var m = Math.floor(callSeconds / 60);
            var s = callSeconds % 60;
            if (el) el.textContent = m + ":" + (s < 10 ? "0" : "") + s;
        }, 1000);
    }

    function stopCallTimer() { if (callTimer) clearInterval(callTimer); callTimer = null; }

    function setWaveBars(speaking) {
        var bars = document.querySelectorAll("#sai-vc-wave span");
        bars.forEach(function (b) {
            if (speaking) { b.classList.remove("sai-idle"); }
            else { b.classList.add("sai-idle"); }
        });
    }

    async function startVoiceCall() {
        if (vapiInstance) return;
        if (!isOpen) open();

        showVoiceUI();
        setVoiceStatus("Connecting...");
        var ava = $("sai-vc-ava");

        try {
            // 1. Fetch voice config from edge function
            var res = await fetch(SUPABASE_URL + "/functions/v1/voice-token?chatbot_id=" + CHATBOT_ID, {
                headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY }
            });
            voiceConfig = await res.json();
            console.log("[SlotAI Voice] Config received:", JSON.stringify(voiceConfig));

            if (voiceConfig.error) throw new Error(voiceConfig.error);
            if (!voiceConfig.vapiPublicKey) throw new Error("Voice not configured — missing vapiPublicKey");

            var nm = $("sai-vc-name");
            if (nm) nm.textContent = voiceConfig.chatbotName || C.name;

            setVoiceStatus("Loading voice engine...");

            // 2. Load Vapi Web SDK
            await loadVapiSDK();
            console.log("[SlotAI Voice] SDK loaded, window.Vapi =", typeof window.Vapi);

            setVoiceStatus("Starting call — allow microphone");

            // 3. Initialize Vapi with public key (official Web SDK pattern)
            vapiInstance = new window.Vapi(voiceConfig.vapiPublicKey);

            // 4. Bind events
            vapiInstance.on("call-start", function () {
                console.log("[SlotAI Voice] Call started!");
                setVoiceStatus("Call active");
                startCallTimer();
            });

            vapiInstance.on("call-end", function () {
                console.log("[SlotAI Voice] Call ended");
                onCallEnded();
            });

            vapiInstance.on("speech-start", function () {
                if (ava) ava.classList.add("sai-vc-speaking");
                setWaveBars(true);
            });

            vapiInstance.on("speech-end", function () {
                if (ava) ava.classList.remove("sai-vc-speaking");
                setWaveBars(false);
            });

            vapiInstance.on("volume-level", function (vol) {
                var bars = document.querySelectorAll("#sai-vc-wave span");
                bars.forEach(function (b) {
                    var h = Math.max(4, Math.min(28, vol * 28 + Math.random() * 6));
                    b.style.height = h + "px";
                    b.style.animation = "none";
                });
            });

            vapiInstance.on("message", function (msg) {
                if (msg.type === "transcript" && msg.role && msg.transcript) {
                    console.log("[SlotAI Voice]", msg.role, ":", msg.transcript);
                    if (msg.role === "assistant") {
                        setVoiceStatus(msg.transcript.length > 50 ? msg.transcript.slice(0, 50) + "\u2026" : msg.transcript);
                    }
                }
            });

            vapiInstance.on("error", function (err) {
                var errStr = JSON.stringify(err);
                console.error("[SlotAI Vapi Error]", errStr);
                onCallEnded();
                var msg = "Voice call couldn\u2019t connect.";
                if (err && err.error && err.error.message) {
                    msg = "Voice error: " + (Array.isArray(err.error.message) ? err.error.message[0] : err.error.message);
                } else if (err && err.message) {
                    msg = "Voice error: " + err.message;
                }
                addBot(msg + " Try again or continue in chat.");
            });

            // 5. START CALL — transient assistant with tools and webhook
            console.log("[SlotAI Voice] Starting call with transient assistant config");
            var today = new Date().toISOString().split("T")[0];
            var tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
            var bookingRules = "\n\n=== VOICE BOOKING RULES ===\nTODAY: " + today + " | TOMORROW: " + tomorrow + "\n1. Ask ONE question per response. Keep answers under 2 sentences.\n2. Before booking: collect Service, Date, Time, Name, Mobile (10 digits)\n3. ALWAYS call check_availability before create_booking\n4. Never assume dates/times - always confirm explicitly\n5. After booking: say 'Booking request received' with ID and details\n===";
            
            var vapiConfig = {
                var webhookUrl = SUPABASE_URL + "/functions/v1/vapi-webhook";
                model: {
                    provider: "anthropic",
                    model: "claude-haiku-4-5-20251001",
                    messages: [{ role: "system", content: voiceConfig.systemPrompt + bookingRules }],
                    temperature: 0.7,
                    maxTokens: 200
                },
                tools: [
                    {
                        type: "function",
                        function: {
                            name: "check_availability",
                            description: "Check if a date/time slot is available. Call before create_booking.",
                            parameters: {
                                type: "object",
                                properties: {
                                    date: { type: "string", description: "YYYY-MM-DD format" },
                                    time: { type: "string", description: "HH:MM 24h format" },
                                    service: { type: "string", description: "Service name" }
                                },
                                required: ["date", "time"]
                            }
                        },
                        async: false,
                        server: { url: webhookUrl }
                    },
                    {
                        type: "function",
                        function: {
                            name: "create_booking",
                            description: "Create a booking after all fields collected and user confirms.",
                            parameters: {
                                type: "object",
                                properties: {
                                    customer_name: { type: "string", description: "Full name" },
                                    customer_phone: { type: "string", description: "10+ digit mobile" },
                                    service: { type: "string", description: "Service name" },
                                    date: { type: "string", description: "YYYY-MM-DD" },
                                    time: { type: "string", description: "HH:MM 24h" },
                                    notes: { type: "string", description: "Special requests" }
                                },
                                required: ["customer_name", "customer_phone", "service", "date", "time"]
                            }
                        },
                        async: false,
                        server: { url: webhookUrl }
                    },
                    {
                        type: "function",
                        function: {
                            name: "get_bookings",
                            description: "Look up existing bookings by phone number.",
                            parameters: {
                                type: "object",
                                properties: {
                                    phone: { type: "string", description: "Customer phone" }
                                },
                                required: ["phone"]
                            }
                        },
                        async: false,
                        server: { url: webhookUrl }
                    }
                ],
                voice: { provider: "vapi", voiceId: "Naina" },
                transcriber: { provider: "deepgram", model: "nova-2", language: "en" },
                serverUrl: webhookUrl,
                firstMessage: voiceConfig.firstMessage,
                endCallMessage: "Thank you for calling! Goodbye!",
                endCallPhrases: ["goodbye", "bye", "ok bye", "that's all"],
                silenceTimeoutSeconds: 30,
                maxDurationSeconds: 600,
                metadata: { chatbot_id: CHATBOT_ID }
            };

            try {
                await vapiInstance.start(vapiConfig);
            } catch (startErr) {
                console.warn("[SlotAI Voice] Attempt 1 failed, trying simplified config:", startErr);
                var minConfig = {
                    model: {
                        provider: "anthropic",
                        model: "claude-haiku-4-5-20251001",
                        messages: [{ role: "system", content: voiceConfig.systemPrompt }],
                    },
                    voice: { provider: "vapi", voiceId: "Naina" },
                    transcriber: { provider: "deepgram", model: "nova-2", language: "en" },
                    serverUrl: SUPABASE_URL + "/functions/v1/vapi-webhook",
                    firstMessage: voiceConfig.firstMessage,
                    metadata: { chatbot_id: CHATBOT_ID }
                };
                await vapiInstance.start(minConfig);
            }

        } catch (err) {
            console.error("[SlotAI] Voice call error:", err);
            hideVoiceUI();
            vapiInstance = null;
            addBot("Voice call failed: " + (err.message || "Unknown error") + ". Try again or continue in chat.");
        }
    }

    function endVoiceCall() { if (vapiInstance) { vapiInstance.stop(); } else { onCallEnded(); } }

    function onCallEnded() {
        stopCallTimer();
        vapiInstance = null;
        var ava = $("sai-vc-ava");
        if (ava) { ava.classList.remove("sai-vc-speaking"); }
        hideVoiceUI();
        var timer = $("sai-vc-timer");
        if (timer) { timer.style.display = "none"; timer.textContent = "0:00"; }
        setWaveBars(false);
        var bars = document.querySelectorAll("#sai-vc-wave span");
        bars.forEach(function (b) { b.style.height = ""; b.style.animation = ""; });
        var dur = callSeconds;
        var m = Math.floor(dur / 60);
        var s = dur % 60;
        var ds = dur > 0 ? " (" + m + ":" + (s < 10 ? "0" : "") + s + ")" : "";
        addBot("\ud83d\udcde Voice call ended" + ds + ". Is there anything else I can help you with?");
    }
    /* ═══════════ END VOICE CALL MODULE ═══════════ */

    function init() {
        if ($("sai-widget")) return;
        loadFont();
        injectCSS();
        setBrand(C.color);
        build();
        bind();

        fetch(SUPABASE_URL + "/rest/v1/chatbots?id=eq." + CHATBOT_ID + "&select=name,primary_color,welcome_message,generated_quick_prompts,bot_avatar_url,bot_character,status", {
            headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY }
        })
            .then(function (r) { return r.json(); })
            .then(function (data) {
                if (data && data[0]) {
                    var d = data[0];
                    C.name = d.name || C.name;
                    C.color = d.primary_color || C.color;
                    C.welcome = d.welcome_message || C.welcome;
                    C.prompts = d.generated_quick_prompts || [];
                    C.logo = d.bot_avatar_url || null;
                    C.character = d.bot_character || "salon";
                    apply();
                }
                welcome();
                showQP(C.prompts);
            })
            .catch(function (e) { console.error("[SlotAI] Config:", e); welcome(); });
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
})();
