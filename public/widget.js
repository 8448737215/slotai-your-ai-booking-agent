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

    var sessionId = localStorage.getItem("slotai_sess_" + CHATBOT_ID) || uid();
    localStorage.setItem("slotai_sess_" + CHATBOT_ID, sessionId);
    var hist = [];
    var isOpen = false;
    var busy = false;
    var sentOnce = false;
    var C = { name: "AI Assistant", welcome: "Hi! \ud83d\udc4b I can help you with orders, appointments and more.\n\nWhat can I help you with today?", color: "#f97316", prompts: [], logo: null, character: "default" };

    function uid() { return "s_" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36); }
    function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }
    function hx2rgb(h) { h = h.replace("#", ""); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
    function lum(r, g, b) { return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
    function timeStr() { var d = new Date(), h = d.getHours(), m = d.getMinutes(), ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return h + ":" + (m < 10 ? "0" : "") + m + " " + ap; }

    /* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 CHARACTER SVGs \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */
    var CHARS = {
        default: '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="40" cy="40" r="38" fill="CCC"/><circle cx="40" cy="32" r="14" fill="FFF"/><path d="M20 62c0-11 9-20 20-20s20 9 20 20" fill="FFF"/><circle cx="35" cy="30" r="2" fill="CCC"/><circle cx="45" cy="30" r="2" fill="CCC"/><path d="M35 38c2 3 8 3 10 0" stroke="CCC" stroke-width="1.5" stroke-linecap="round"/><circle cx="56" cy="20" r="4" fill="BBB" opacity=".6"/><circle cx="62" cy="28" r="2.5" fill="BBB" opacity=".4"/><circle cx="60" cy="14" r="1.8" fill="BBB" opacity=".3"/></svg>',
        concierge: '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="40" cy="40" r="38" fill="CCC"/><circle cx="40" cy="33" r="13" fill="FFF"/><rect x="27" y="22" rx="4" width="26" height="8" fill="BBB"/><rect x="33" y="18" rx="2" width="14" height="6" fill="BBB"/><circle cx="35" cy="32" r="2" fill="CCC"/><circle cx="45" cy="32" r="2" fill="CCC"/><path d="M35 38c2 3 8 3 10 0" stroke="CCC" stroke-width="1.5" stroke-linecap="round"/><path d="M22 62c0-10 8-18 18-18s18 8 18 18" fill="FFF"/><rect x="34" y="46" rx="1" width="12" height="4" fill="BBB"/></svg>',
        stylist: '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="40" cy="40" r="38" fill="CCC"/><circle cx="40" cy="33" r="13" fill="FFF"/><path d="M28 28c0-8 5-14 12-14s12 6 12 14" fill="BBB"/><circle cx="35" cy="32" r="2" fill="CCC"/><circle cx="45" cy="32" r="2" fill="CCC"/><path d="M35 38c2 3 8 3 10 0" stroke="CCC" stroke-width="1.5" stroke-linecap="round"/><path d="M22 62c0-10 8-18 18-18s18 8 18 18" fill="FFF"/><path d="M56 24l6-8M56 24l8 2M56 24l4 7" stroke="BBB" stroke-width="2" stroke-linecap="round"/></svg>',
        doctor: '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="40" cy="40" r="38" fill="CCC"/><circle cx="40" cy="33" r="13" fill="FFF"/><circle cx="35" cy="32" r="2" fill="CCC"/><circle cx="45" cy="32" r="2" fill="CCC"/><path d="M35 38c2 3 8 3 10 0" stroke="CCC" stroke-width="1.5" stroke-linecap="round"/><path d="M22 62c0-10 8-18 18-18s18 8 18 18" fill="FFF"/><circle cx="40" cy="54" r="4" stroke="BBB" stroke-width="2" fill="none"/><line x1="40" y1="51" x2="40" y2="57" stroke="BBB" stroke-width="1.5"/><line x1="37" y1="54" x2="43" y2="54" stroke="BBB" stroke-width="1.5"/><circle cx="22" cy="42" r="5" fill="BBB" opacity=".5"/><path d="M20 40v4M22 38v8" stroke="FFF" stroke-width="1" stroke-linecap="round"/></svg>',
        chef: '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="40" cy="40" r="38" fill="CCC"/><circle cx="40" cy="34" r="13" fill="FFF"/><ellipse cx="40" cy="20" rx="16" ry="10" fill="FFF" stroke="DDD" stroke-width="1"/><circle cx="32" cy="16" r="5" fill="FFF"/><circle cx="40" cy="13" r="5" fill="FFF"/><circle cx="48" cy="16" r="5" fill="FFF"/><circle cx="35" cy="33" r="2" fill="CCC"/><circle cx="45" cy="33" r="2" fill="CCC"/><path d="M35 39c2 3 8 3 10 0" stroke="CCC" stroke-width="1.5" stroke-linecap="round"/><path d="M22 64c0-10 8-18 18-18s18 8 18 18" fill="FFF"/></svg>',
        agent: '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="40" cy="40" r="38" fill="CCC"/><circle cx="40" cy="33" r="13" fill="FFF"/><rect x="29" y="24" rx="2" width="22" height="5" fill="BBB"/><circle cx="35" cy="32" r="2" fill="CCC"/><circle cx="45" cy="32" r="2" fill="CCC"/><path d="M35 38c2 3 8 3 10 0" stroke="CCC" stroke-width="1.5" stroke-linecap="round"/><path d="M22 62c0-10 8-18 18-18s18 8 18 18" fill="FFF"/><path d="M36 46l4 8 4-8" fill="BBB"/><line x1="40" y1="54" x2="40" y2="60" stroke="BBB" stroke-width="1"/></svg>',
        trainer: '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="40" cy="40" r="38" fill="CCC"/><circle cx="40" cy="33" r="13" fill="FFF"/><path d="M28 30c1-6 6-10 12-10s11 4 12 10" fill="BBB"/><circle cx="35" cy="32" r="2" fill="CCC"/><circle cx="45" cy="32" r="2" fill="CCC"/><path d="M34 38c3 3 9 3 12 0" stroke="CCC" stroke-width="1.5" stroke-linecap="round"/><path d="M22 62c0-10 8-18 18-18s18 8 18 18" fill="FFF"/><rect x="54" y="36" rx="2" width="16" height="4" fill="BBB"/><circle cx="54" cy="38" r="4" stroke="BBB" stroke-width="2" fill="none"/><circle cx="70" cy="38" r="4" stroke="BBB" stroke-width="2" fill="none"/></svg>',
        teacher: '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="40" cy="40" r="38" fill="CCC"/><circle cx="40" cy="33" r="13" fill="FFF"/><circle cx="35" cy="32" r="2" fill="CCC"/><circle cx="45" cy="32" r="2" fill="CCC"/><rect x="32" y="29" rx="1" width="8" height="5" stroke="BBB" stroke-width="1.5" fill="none"/><path d="M35 38c2 3 8 3 10 0" stroke="CCC" stroke-width="1.5" stroke-linecap="round"/><path d="M22 62c0-10 8-18 18-18s18 8 18 18" fill="FFF"/><rect x="54" y="28" rx="1" width="10" height="14" fill="BBB" opacity=".6"/><rect x="55" y="30" width="4" height="1.5" fill="FFF" opacity=".5"/><rect x="55" y="33" width="6" height="1" fill="FFF" opacity=".3"/></svg>'
    };

    /* Colorize character SVG with brand colors */
    function charSvg(id, size) {
        var svg = CHARS[id] || CHARS["default"];
        var c = hx2rgb(C.color);
        var brandLight = "rgba(" + c[0] + "," + c[1] + "," + c[2] + ",0.15)";
        var brandMid = "rgba(" + c[0] + "," + c[1] + "," + c[2] + ",0.35)";
        svg = svg.replace(/fill="CCC"/g, 'fill="' + brandLight + '"')
            .replace(/fill="BBB"/g, 'fill="' + C.color + '"')
            .replace(/fill="FFF"/g, 'fill="#fff"')
            .replace(/fill="DDD"/g, 'fill="' + brandMid + '"')
            .replace(/stroke="CCC"/g, 'stroke="' + C.color + '"')
            .replace(/stroke="BBB"/g, 'stroke="' + C.color + '"')
            .replace(/stroke="DDD"/g, 'stroke="' + brandMid + '"')
            .replace(/stroke="FFF"/g, 'stroke="#fff"');
        return '<div style="width:' + size + 'px;height:' + size + 'px;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;flex-shrink:0">' + svg + '</div>';
    }

    /* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 FONT \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */
    function loadFont() {
        if (document.getElementById("sai-font")) return;
        var link = document.createElement("link");
        link.id = "sai-font";
        link.rel = "stylesheet";
        link.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap";
        document.head.appendChild(link);
    }

    /* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 BRAND COLOR VARS \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */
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

    /* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 CSS \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */
    function injectCSS() {
        if (document.getElementById("sai-css")) return;
        var W = "#sai-widget";
        var s = document.createElement("style");
        s.id = "sai-css";
        s.textContent = [

            /* \u2500\u2500 HARD RESET \u2500\u2500 */
            W + "{all:initial;position:fixed;z-index:99997;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;-webkit-font-smoothing:antialiased;color:#1a1a1a;line-height:1.5;font-size:14px}",
            W + " *:not(svg):not(svg *){margin:0;padding:0;box-sizing:border-box;font-family:inherit;line-height:inherit;color:inherit;font-size:inherit;border:none;outline:none;background:none;text-decoration:none;list-style:none;-webkit-font-smoothing:inherit}",
            W + " svg{display:block;flex-shrink:0}",
            W + " img{display:block;max-width:100%}",

            /* \u2500\u2500 LAUNCHER \u2500\u2500 */
            W + " .sai-fab{position:fixed;bottom:24px;right:24px;width:62px;height:62px;border-radius:50%;background:var(--b);display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:99998;box-shadow:0 4px 24px rgba(0,0,0,.18);transition:transform .25s cubic-bezier(.34,1.56,.64,1),box-shadow .25s;overflow:hidden}",
            W + " .sai-fab:hover{transform:scale(1.08);box-shadow:0 6px 32px rgba(0,0,0,.25)}",
            W + " .sai-fab:active{transform:scale(.94)}",
            W + " .sai-fab svg{display:block;width:28px;height:28px;fill:var(--bt)}",
            W + " .sai-fab-char{width:100%;height:100%;display:flex;align-items:center;justify-content:center}",
            W + ' .sai-fab[data-open="1"]{background:var(--b)}',
            W + " .sai-dot{position:absolute;top:0;right:0;width:14px;height:14px;border-radius:50%;background:#22c55e;border:3px solid #fff;display:block;z-index:1}",

            /* \u2500\u2500 WINDOW \u2500\u2500 */
            W + " .sai-win{position:fixed;bottom:96px;right:24px;width:380px;height:570px;max-height:calc(100vh - 120px);max-width:calc(100vw - 32px);background:#fff;border:1px solid #e5e5ea;border-radius:20px;box-shadow:0 12px 48px rgba(0,0,0,.1),0 1px 4px rgba(0,0,0,.04);display:flex;flex-direction:column;overflow:hidden;z-index:99999;transform:translateY(14px) scale(.96);opacity:0;pointer-events:none;transition:transform .3s cubic-bezier(.34,1.56,.64,1),opacity .2s}",
            W + ' .sai-win[data-open="1"]{transform:translateY(0) scale(1);opacity:1;pointer-events:all}',

            /* \u2500\u2500 HEADER \u2500\u2500 */
            W + " .sai-hd{display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid #ebebf0;flex-shrink:0;background:#fff}",
            W + " .sai-av{position:relative;width:44px;height:44px;border-radius:50%;background:#f3f3f6;display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0;border:2px solid #e5e5ea}",
            W + " .sai-av img{display:block;width:100%;height:100%;object-fit:cover;border-radius:50%}",
            W + " .sai-av span{font-size:17px;font-weight:700;color:var(--b);display:block}",
            W + " .sai-on{position:absolute;bottom:0;right:0;width:11px;height:11px;border-radius:50%;background:#22c55e;border:2.5px solid #fff;display:block;z-index:1}",
            W + " .sai-hi{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}",
            W + " .sai-nm{font-size:15px;font-weight:700;color:#111;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
            W + " .sai-st{font-size:11.5px;color:#8e8e93;display:flex;align-items:center;gap:4px}",
            W + " .sai-st i{width:6px;height:6px;border-radius:50%;background:#22c55e;display:block}",
            W + " .sai-xb{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:background .15s}",
            W + " .sai-xb:hover{background:#f3f3f6}",
            W + " .sai-xb svg{display:block;width:17px;height:17px;stroke:#8e8e93;stroke-width:2;fill:none;stroke-linecap:round}",

            /* \u2500\u2500 MESSAGES \u2500\u2500 */
            W + " .sai-msgs{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:6px;background:#fff}",
            W + " .sai-msgs::-webkit-scrollbar{width:4px}",
            W + " .sai-msgs::-webkit-scrollbar-thumb{background:#d1d1d6;border-radius:4px}",
            W + " .sai-msgs::-webkit-scrollbar-track{background:transparent}",

            /* date pill */
            W + " .sai-dp{text-align:center;margin:6px 0 10px;display:block}",
            W + " .sai-dp em{font-style:normal;font-size:11px;color:#8e8e93;background:#f3f3f6;padding:3px 14px;border-radius:10px;font-weight:500;display:inline-block}",

            /* bot row */
            W + " .sai-br{display:flex;align-items:flex-end;gap:8px;align-self:flex-start;max-width:88%;animation:saiIn .2s ease}",
            W + " .sai-ba{width:30px;height:30px;border-radius:50%;background:#f3f3f6;display:flex;align-items:center;justify-content:center;flex-shrink:0;overflow:hidden;border:1px solid #e5e5ea}",
            W + " .sai-ba img{display:block;width:100%;height:100%;object-fit:cover;border-radius:50%}",
            W + " .sai-ba span{font-size:10px;font-weight:700;color:var(--b);display:block}",
            W + " .sai-bb{background:#f0f0f4;border-radius:2px 18px 18px 18px;padding:12px 16px;font-size:14px;color:#1a1a1a;white-space:pre-wrap;word-wrap:break-word;display:block;line-height:1.55}",

            /* timestamp */
            W + " .sai-ts{font-size:10px;color:#aaa;margin:2px 0 8px 38px;display:block}",

            /* user row */
            W + " .sai-ur{align-self:flex-end;max-width:80%;animation:saiIn .2s ease}",
            W + " .sai-ub{background:var(--b);color:var(--bt);border-radius:18px 18px 2px 18px;padding:12px 16px;font-size:14px;font-weight:500;white-space:pre-wrap;word-wrap:break-word;display:block;line-height:1.55}",

            "@keyframes saiIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}",

            /* typing */
            W + " .sai-tp{display:flex;align-items:flex-end;gap:8px;align-self:flex-start;animation:saiIn .2s}",
            W + " .sai-td{background:#f0f0f4;border-radius:2px 18px 18px 18px;padding:14px 20px;display:flex;gap:5px;align-items:center}",
            W + " .sai-td i{width:6px;height:6px;border-radius:50%;background:#b0b0b8;display:block;animation:saiDot 1.4s infinite ease-in-out}",
            W + " .sai-td i:nth-child(2){animation-delay:.15s}",
            W + " .sai-td i:nth-child(3){animation-delay:.3s}",
            "@keyframes saiDot{0%,80%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-6px);opacity:1}}",

            /* booking card */
            W + " .sai-bk{display:flex;align-items:flex-end;gap:8px;align-self:flex-start;max-width:90%;animation:saiIn .2s}",
            W + " .sai-bc{border-radius:2px 18px 18px 18px;overflow:hidden;border:1px solid var(--bm);background:#fff;display:block}",
            W + " .sai-bh{padding:10px 14px;background:var(--bl);font-size:13px;font-weight:600;color:var(--b);display:flex;align-items:center;gap:6px}",
            W + " .sai-bh svg{display:block;width:14px;height:14px;stroke:var(--b);fill:none;stroke-width:2}",
            W + " .sai-by{padding:12px 14px;font-size:13px;color:#333;line-height:1.6;white-space:pre-wrap;display:block}",

            /* \u2500\u2500 QUICK PROMPTS \u2500\u2500 */
            W + " .sai-qp{padding:6px 16px 10px;display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;flex-shrink:0}",
            W + " .sai-qb{display:inline-flex;align-items:center;gap:6px;padding:8px 16px;border-radius:22px;border:1.5px solid #e0e0e6;background:#fff;color:#444;font-size:13px;font-weight:500;cursor:pointer;white-space:nowrap;transition:all .2s;position:relative;overflow:hidden}",
            W + " .sai-qb::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--b);border-radius:0 2px 2px 0;opacity:0;transition:opacity .2s}",
            W + " .sai-qb:hover{border-color:var(--b);color:var(--b);background:var(--bl);transform:translateY(-1px);box-shadow:0 2px 8px rgba(0,0,0,.06)}",
            W + " .sai-qb:hover::before{opacity:1}",

            /* \u2500\u2500 INPUT BAR \u2500\u2500 */
            W + " .sai-ib{padding:10px 12px 12px;display:flex;align-items:center;gap:8px;border-top:1px solid #ebebf0;flex-shrink:0;background:#fff}",
            W + " .sai-hm{width:38px;height:38px;border-radius:50%;background:var(--b);display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:opacity .15s}",
            W + " .sai-hm:hover{opacity:.85}",
            W + " .sai-hm svg{display:block;width:17px;height:17px;stroke:var(--bt);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
            W + " .sai-in{flex:1;border:1.5px solid #e0e0e6;border-radius:22px;padding:10px 16px;font-size:14px;color:#111;background:#fff;outline:none;display:block;transition:border-color .2s;min-width:0}",
            W + " .sai-in::placeholder{color:#999}",
            W + " .sai-in:focus{border-color:var(--b)}",
            W + " .sai-sb{width:38px;height:38px;border-radius:50%;background:transparent;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:background .15s,opacity .15s}",
            W + " .sai-sb:hover{background:var(--bl)}",
            W + " .sai-sb svg{display:block;width:20px;height:20px;fill:var(--b)}",
            W + ' .sai-sb[data-off="1"]{opacity:.3;cursor:default}',
            W + ' .sai-sb[data-off="1"]:hover{background:transparent}',

            /* \u2500\u2500 FOOTER \u2500\u2500 */
            W + " .sai-ft{text-align:center;padding:4px 16px 8px;font-size:10px;color:#aaa;display:block}",
            W + " .sai-ft a{color:var(--b);font-weight:600;text-decoration:none;display:inline;cursor:pointer}",
            W + " .sai-ft a:hover{text-decoration:underline}",

            /* \u2500\u2500 MOBILE \u2500\u2500 */
            "@media(max-width:520px){" + W + " .sai-win{bottom:0;right:0;width:100%;max-width:100%;height:100dvh;max-height:100dvh;border-radius:0;border:none}" + W + " .sai-fab{bottom:20px;right:20px;width:56px;height:56px}}"

        ].join("\n");
        document.head.appendChild(s);
    }

    /* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 ICONS \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */
    var ICO = {
        x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
        xh: '<svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
        home: '<svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
        send: '<svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>',
        chk: '<svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>'
    };

    /* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 AVATAR HELPERS \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */
    function avatarHTML(size) {
        if (C.logo) return '<img src="' + esc(C.logo) + '" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block"/>';
        if (C.character && C.character !== "default") return charSvg(C.character, size);
        return '<span>' + (C.name ? C.name[0].toUpperCase() : "A") + '</span>';
    }

    function fabContent() {
        if (C.logo) return '<img src="' + esc(C.logo) + '" alt="" style="width:100%;height:100%;object-fit:cover;display:block"/>';
        if (C.character && C.character !== "default") return '<div class="sai-fab-char">' + charSvg(C.character, 62) + '</div>';
        return '<svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>';
    }

    /* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 BUILD HTML \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */
    function build() {
        var root = document.createElement("div");
        root.id = "sai-widget";

        root.innerHTML =
            /* FAB */
            '<div class="sai-fab" role="button" tabindex="0">' +
            fabContent() +
            '<div class="sai-dot"></div>' +
            '</div>' +

            /* WIN */
            '<div class="sai-win">' +
            '<div class="sai-hd">' +
            '<div class="sai-av" id="sai-av">' + avatarHTML(40) + '<div class="sai-on"></div></div>' +
            '<div class="sai-hi">' +
            '<div class="sai-nm" id="sai-nm">' + esc(C.name) + '</div>' +
            '<div class="sai-st"><i></i> Your AI Assistant</div>' +
            '</div>' +
            '<div class="sai-xb" id="sai-xb">' + ICO.xh + '</div>' +
            '</div>' +
            '<div class="sai-msgs" id="sai-msgs"></div>' +
            '<div class="sai-qp" id="sai-qp"></div>' +
            '<div class="sai-ib">' +
            '<div class="sai-hm" id="sai-hm">' + ICO.home + '</div>' +
            '<input class="sai-in" id="sai-in" type="text" placeholder="Type your message" autocomplete="off"/>' +
            '<div class="sai-sb" id="sai-sb" data-off="1">' + ICO.send + '</div>' +
            '</div>' +
            '<div class="sai-ft">Powered by <a href="https://slotai.in" target="_blank" rel="noopener">SlotAI</a></div>' +
            '</div>';

        document.body.appendChild(root);
    }

    /* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 DOM HELPERS \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */
    function $(id) { return document.getElementById(id); }
    function botAva() { return avatarHTML(28); }

    /* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 EVENTS \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */
    function bind() {
        var fab = $("sai-widget").querySelector(".sai-fab");
        fab.onclick = toggle;
        $("sai-xb").onclick = shut;
        $("sai-sb").onclick = send;
        $("sai-hm").onclick = reset;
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
        fab.innerHTML = fabContent() + '<div class="sai-dot" style="display:none"></div>';
    }

    /* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 MESSAGES \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */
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

    /* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 QUICK PROMPTS \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */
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

    /* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 RESET \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */
    function reset() {
        hist = []; sentOnce = false;
        sessionId = uid();
        localStorage.setItem("slotai_sess_" + CHATBOT_ID, sessionId);
        $("sai-msgs").innerHTML = "";
        welcome();
        showQP(C.prompts);
    }

    /* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 SEND \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */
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

    /* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 WELCOME \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */
    function welcome() {
        datePill();
        if (hist.length === 0 && C.welcome) addBot(C.welcome);
    }

    /* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 APPLY CONFIG \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */
    function apply() {
        var nm = $("sai-nm"); if (nm) nm.textContent = C.name;
        var av = $("sai-av");
        if (av) av.innerHTML = avatarHTML(40) + '<div class="sai-on"></div>';
        setBrand(C.color);

        /* Update FAB */
        var fab = $("sai-widget").querySelector(".sai-fab");
        if (fab && !isOpen) {
            fab.innerHTML = fabContent() + '<div class="sai-dot" style="display:none"></div>';
        }
    }

    /* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 INIT \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */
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
                    C.character = d.bot_character || "default";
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
