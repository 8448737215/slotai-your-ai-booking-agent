import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const WIDGET_JS = `(function () {
    "use strict";
    if (window.__slotai_loaded) return;
    window.__slotai_loaded = true;

    var SUPABASE_URL = "https://cldgzafouuhrwvodumkx.supabase.co";
    var SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNsZGd6YWZvdXVocnd2b2R1bWt4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE3NTkzMDIsImV4cCI6MjA4NzMzNTMwMn0._eb-1eBp7wXskMGoXIds_p-AnrsI_lAmFpV5n2g3gJY";
    var CHAR_BASE = "https://slotai-your-ai-booking-agent.vercel.app/characters/";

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
    var voicePlanAllowed = false;

    var HIST_KEY = "slotai_hist_" + CHATBOT_ID;
    var HIST_TS_KEY = "slotai_hist_ts_" + CHATBOT_ID;
    var HIST_TTL = 24 * 60 * 60 * 1000;

    function saveHist() {
        try {
            localStorage.setItem(HIST_KEY, JSON.stringify(hist));
            if (!localStorage.getItem(HIST_TS_KEY)) localStorage.setItem(HIST_TS_KEY, String(Date.now()));
        } catch(e) {}
    }

    function loadHist() {
        try {
            var ts = localStorage.getItem(HIST_TS_KEY);
            if (ts && (Date.now() - Number(ts)) > HIST_TTL) { clearHist(); return []; }
            var raw = localStorage.getItem(HIST_KEY);
            if (raw) { var parsed = JSON.parse(raw); if (Array.isArray(parsed)) return parsed; }
        } catch(e) {}
        return [];
    }

    function clearHist() {
        localStorage.removeItem(HIST_KEY);
        localStorage.removeItem(HIST_TS_KEY);
    }
    var C = { name: "AI Assistant", welcome: "Hi! \\ud83d\\udc4b I can help you with orders, appointments and more.\\n\\nWhat can I help you with today?", color: "#f97316", prompts: [], logo: null, character: "salon" };

    var CHAR_IDS = ["salon","doctor","hotel","chef","fitness","realestate","spa","auto","education","dental"];

    var CHAR_EMOJIS = {
        salon: "💇",
        doctor: "🩺",
        hotel: "🏨",
        chef: "👨‍🍳",
        fitness: "💪",
        realestate: "🏠",
        spa: "🧖",
        auto: "🚗",
        education: "🎓",
        dental: "🦷"
    };

    function uid() { return "sai_" + Math.random().toString(36).slice(2) + Date.now().toString(36); }

    function esc(s) { if (!s) return ""; var d = document.createElement("div"); d.appendChild(document.createTextNode(s)); return d.innerHTML; }

    function hx2rgb(hex) {
        hex = hex.replace(/^#/, "");
        if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
        var n = parseInt(hex, 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }

    function lum(r, g, b) { return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }

    function timeStr() {
        var d = new Date();
        var h = d.getHours();
        var m = d.getMinutes();
        var ap = h >= 12 ? "PM" : "AM";
        h = h % 12 || 12;
        return h + ":" + (m < 10 ? "0" : "") + m + " " + ap;
    }

    function characterKey(raw) {
        if (!raw) return "salon";
        var v = String(raw).toLowerCase().trim();
        v = v.replace(/\.png$/i, "").replace(/[_\s-]/g, "");
        // Keep compatibility with older stored values
        if (v === "default" || v === "stylist") return "salon";
        if (v === "realestateagent") return "realestate";
        if (v === "restaurant" || v === "cafe") return "chef";
        if (v === "beauty") return "salon";
        if (v === "medical" || v === "healthcare") return "doctor";
        if (v === "autoshop") return "auto";
        if (v === "wellness") return "spa";
        return CHAR_IDS.indexOf(v) !== -1 ? v : "salon";
    }

    function isCustomLogo(url) {
        if (!url || typeof url !== "string") return false;
        if (url.indexOf("http") !== 0) return false;
        if (url.indexOf("/characters/") !== -1) return false;
        return true;
    }

    function charImg() {
        if (C.logo && isCustomLogo(C.logo)) return C.logo;
        var id = characterKey(C.character);
        return CHAR_BASE + id + ".png";
    }

    function charSvg(id) {
        var safeId = characterKey(id || C.character);
        var emoji = CHAR_EMOJIS[safeId] || "🤖";
        var bg = (typeof C.color === "string" && /^#[0-9a-fA-F]{6}$/.test(C.color)) ? C.color : "#f97316";
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">'
            + '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
            + '<stop offset="0%" stop-color="' + bg + '"/>'
            + '<stop offset="100%" stop-color="#111827"/>'
            + '</linearGradient></defs>'
            + '<circle cx="128" cy="128" r="124" fill="url(#g)"/>'
            + '<circle cx="128" cy="128" r="102" fill="rgba(255,255,255,0.14)"/>'
            + '<text x="128" y="152" text-anchor="middle" font-size="110">' + emoji + '</text>'
            + '</svg>';
        return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
    }

    function imgOnError() {
        var id = characterKey(C.character);
        var svgFallback = charSvg(id);
        return "this.onerror=null;this.src='" + svgFallback + "';";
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
            W + " .sai-fab{position:fixed;bottom:24px;right:24px;width:64px;height:64px;border-radius:50%;background:var(--b);display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:99998;box-shadow:0 4px 24px rgba(0,0,0,.18);transition:transform .25s cubic-bezier(.34,1.56,.64,1),box-shadow .25s;overflow:visible;padding:0}",
            W + " .sai-fab:hover{transform:scale(1.08);box-shadow:0 6px 32px rgba(0,0,0,.25)}",
            W + " .sai-fab-img{width:100%;height:100%;object-fit:cover;display:block;border-radius:50%;overflow:hidden}",
            W + " .sai-fab-online{position:absolute;bottom:2px;right:2px;width:14px;height:14px;border-radius:50%;background:#22c55e;border:2.5px solid #fff;display:block;z-index:2;box-shadow:0 0 0 0 rgba(34,197,94,0.4);animation:saiOnlinePulse 2s infinite}",
            "@keyframes saiOnlinePulse{0%{box-shadow:0 0 0 0 rgba(34,197,94,0.4)}70%{box-shadow:0 0 0 8px rgba(34,197,94,0)}100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}}",
            W + " .sai-pop{position:fixed;bottom:96px;right:24px;z-index:99998;background:#fff;border-radius:16px;padding:12px 18px;box-shadow:0 8px 32px rgba(0,0,0,.12),0 2px 8px rgba(0,0,0,.06);border:1px solid #ebebf0;max-width:220px;animation:saiPopIn .4s cubic-bezier(.34,1.56,.64,1);cursor:pointer;display:none;transition:opacity .2s}",
            W + " .sai-pop::after{content:'';position:absolute;bottom:-7px;right:28px;width:14px;height:14px;background:#fff;border-right:1px solid #ebebf0;border-bottom:1px solid #ebebf0;transform:rotate(45deg)}",
            W + " .sai-pop-text{font-size:13.5px;font-weight:600;color:#111;display:flex;align-items:center;gap:8px;line-height:1.4}",
            W + " .sai-pop-text span{font-size:18px}",
            W + " .sai-pop-close{position:absolute;top:6px;right:8px;width:18px;height:18px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#aaa;font-size:12px;font-weight:700;transition:background .15s}",
            W + " .sai-pop-close:hover{background:#f3f3f6;color:#666}",
            "@keyframes saiPopIn{from{opacity:0;transform:translateY(10px) scale(.9)}to{opacity:1;transform:translateY(0) scale(1)}}",
            W + " .sai-fab:active{transform:scale(.94)}",
            W + " .sai-fab svg{display:block;width:28px;height:28px;fill:var(--bt)}",
            W + ' .sai-fab[data-open="1"]{padding:0}',
            W + " .sai-dot{position:absolute;top:0;right:0;width:14px;height:14px;border-radius:50%;background:#22c55e;border:3px solid #fff;display:block;z-index:1}",
            W + " .sai-win{position:fixed;bottom:100px;right:24px;width:380px;height:580px;max-height:calc(100vh - 120px);max-width:calc(100vw - 32px);background:#fff;border:1px solid #e5e5ea;border-radius:20px;box-shadow:0 12px 48px rgba(0,0,0,.1),0 1px 4px rgba(0,0,0,.04);display:flex;flex-direction:column;overflow:hidden;z-index:99999;transform:translateY(14px) scale(.96);opacity:0;pointer-events:none;transition:transform .3s cubic-bezier(.34,1.56,.64,1),opacity .2s}",
            W + ' .sai-win[data-open="1"]{transform:translateY(0) scale(1);opacity:1;pointer-events:all}',
            W + " .sai-hd{display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:none;flex-shrink:0;background:var(--b);border-radius:20px 20px 0 0}",
            W + " .sai-av{position:relative;width:46px;height:46px;border-radius:50%;overflow:hidden;flex-shrink:0;border:2.5px solid rgba(255,255,255,.25)}",
            W + " .sai-av img{display:block;width:100%;height:100%;object-fit:cover;border-radius:50%}",
            W + " .sai-on{position:absolute;bottom:1px;right:1px;width:12px;height:12px;border-radius:50%;background:#22c55e;border:2.5px solid var(--b);display:block;z-index:1}",
            W + " .sai-hi{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}",
            W + " .sai-nm{font-size:15px;font-weight:700;color:var(--bt);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
            W + " .sai-st{font-size:11.5px;color:var(--bt);opacity:.8;display:flex;align-items:center;gap:5px}",
            W + " .sai-st i{width:6px;height:6px;border-radius:50%;background:#22c55e;display:block}",
            W + " .sai-xb{width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:background .15s}",
            W + " .sai-xb:hover{background:rgba(255,255,255,.15)}",
            W + " .sai-xb svg{display:block;width:17px;height:17px;stroke:var(--bt);stroke-width:2;fill:none;stroke-linecap:round}",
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
            W + " .sai-cb{width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:background .15s,color .15s;color:var(--bt);opacity:.8}",
            W + " .sai-cb:hover{background:rgba(255,255,255,.15);opacity:1}",
            W + " .sai-cb svg{display:block;width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
            W + " .sai-cb.sai-ringing{color:#22c55e;animation:saiRing 1s ease-in-out infinite}",
            "@keyframes saiRing{0%,100%{transform:rotate(0)}20%{transform:rotate(-15deg)}40%{transform:rotate(15deg)}60%{transform:rotate(-10deg)}80%{transform:rotate(10deg)}}",
            W + " .sai-ca{display:none;align-items:center;gap:6px}",
            W + " .sai-ct{font-size:12px;font-weight:600;color:var(--bt);font-variant-numeric:tabular-nums}",
            W + " .sai-vb{display:flex;align-items:center;gap:2px;height:16px}",
            W + " .sai-vb span{display:block;width:3px;background:var(--b);border-radius:2px;min-height:3px;animation:saiVIdle 1.5s ease-in-out infinite}",
            W + " .sai-vb span:nth-child(1){animation-delay:0s}",
            W + " .sai-vb span:nth-child(2){animation-delay:.2s}",
            W + " .sai-vb span:nth-child(3){animation-delay:.4s}",
            W + " .sai-vb span:nth-child(4){animation-delay:.6s}",
            "@keyframes saiVIdle{0%,100%{height:4px}50%{height:14px}}",
            W + " .sai-vb span.sai-spk{animation:saiVSpk .3s ease-in-out infinite alternate}",
            "@keyframes saiVSpk{from{height:4px}to{height:14px}}",
            W + " .sai-ec{width:28px;height:28px;border-radius:50%;background:#ef4444;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:opacity .15s}",
            W + " .sai-ec:hover{opacity:.85}",
            W + " .sai-ec svg{display:block;width:14px;height:14px;fill:#fff;stroke:none}",
            W + " .sai-co{position:absolute;inset:0;background:radial-gradient(circle at 20% 20%,rgba(255,255,255,.08) 0%,transparent 45%),linear-gradient(165deg,#0f1222 0%,#090b14 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;z-index:10;backdrop-filter:blur(12px);border-radius:0 0 20px 20px;padding:24px}",
            W + " .sai-co .sai-co-card{width:min(92%,320px);padding:22px 18px;border-radius:26px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.12);box-shadow:0 20px 60px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.12);display:flex;flex-direction:column;align-items:center;gap:14px}",
            W + " .sai-co .sai-coa{position:relative;width:104px;height:104px;border-radius:50%;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:4px;background:linear-gradient(140deg,var(--b),rgba(255,255,255,.8))}",
            W + " .sai-co .sai-coa img{width:100%;height:100%;object-fit:cover;border-radius:50%;position:relative;z-index:2;border:2px solid rgba(0,0,0,.22)}",
            W + " .sai-co .sai-coa::before{content:'';position:absolute;inset:-10px;border-radius:50%;border:2px solid var(--b);opacity:.65;animation:saiRing1 1.8s ease-in-out infinite;z-index:1}",
            W + " .sai-co .sai-coa::after{content:'';position:absolute;inset:-22px;border-radius:50%;border:1px solid rgba(255,255,255,.35);opacity:.3;animation:saiRing1 1.8s ease-in-out infinite .45s;z-index:0}",
            "@keyframes saiRing1{0%,100%{transform:scale(.92);opacity:.28}50%{transform:scale(1.08);opacity:.9}}",
            W + " .sai-co .sai-cos{font-size:18px;font-weight:700;color:#fff;text-align:center;letter-spacing:.2px}",
            W + " .sai-co .sai-csu{font-size:12px;color:rgba(255,255,255,.68);text-align:center;max-width:240px;line-height:1.45}",
            W + " .sai-co .sai-call-row{display:flex;align-items:center;gap:10px;padding:8px 14px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12)}",
            W + " .sai-co .sai-cancel-btn{margin-top:6px;width:58px;height:58px;border-radius:999px;background:linear-gradient(180deg,#ff5a63 0%,#e32738 100%);display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 10px 24px rgba(227,39,56,.48);transition:transform .15s,box-shadow .15s}",
            W + " .sai-co .sai-cancel-btn:hover{transform:translateY(-1px) scale(1.04);box-shadow:0 14px 30px rgba(227,39,56,.55)}",
            W + " .sai-co .sai-cancel-btn svg{display:block;width:24px;height:24px;fill:#fff;stroke:none}",
            W + " .sai-co .sai-call-timer{font-size:20px;font-weight:700;color:#fff;font-variant-numeric:tabular-nums;letter-spacing:1px}",
            W + " .sai-co .sai-voice-bars{display:flex;align-items:flex-end;gap:4px;height:20px}",
            W + " .sai-co .sai-voice-bars span{display:block;width:4px;background:var(--b);border-radius:999px;min-height:4px;animation:saiVIdle 1.5s ease-in-out infinite}",
            W + " .sai-co .sai-voice-bars span:nth-child(1){animation-delay:0s}",
            W + " .sai-co .sai-voice-bars span:nth-child(2){animation-delay:.15s}",
            W + " .sai-co .sai-voice-bars span:nth-child(3){animation-delay:.3s}",
            W + " .sai-co .sai-voice-bars span:nth-child(4){animation-delay:.45s}",
            W + " .sai-co .sai-voice-bars span:nth-child(5){animation-delay:.6s}",
            "@keyframes saiPulse{0%,100%{box-shadow:0 0 0 0 var(--bm)}50%{box-shadow:0 0 0 12px transparent}}",
            "@media(max-width:520px){" + W + " .sai-win{bottom:0;right:0;width:100%;max-width:100%;height:100dvh;max-height:100dvh;border-radius:0;border:none}" + W + " .sai-hd{border-radius:0}" + W + " .sai-fab{bottom:16px;right:16px;width:56px;height:56px}" + W + " .sai-pop{bottom:80px;right:16px;max-width:200px}" + W + " .sai-co{border-radius:0}}"
        ].join("\\n");
        document.head.appendChild(s);
    }

    var ICO = {
        x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
        xh: '<svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
        home: '<svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
        send: '<svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>',
        chk: '<svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
        phone: '<svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.1a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.62 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.08 6.08l1.97-1.97a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
        endcall: '<svg viewBox="0 0 24 24"><path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
    };

    function botAva() { return '<img src="' + charImg() + '" alt="AI" onerror="' + imgOnError() + '" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block"/>'; }

    function build() {
        var root = document.createElement("div");
        root.id = "sai-widget";
        root.innerHTML =
            '<div class="sai-fab" role="button" tabindex="0"><div class="sai-fab-img"><img src="' + charImg() + '" alt="" onerror="' + imgOnError() + '" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:50%"/></div><div class="sai-fab-online"></div></div>' +
            '<div class="sai-pop" id="sai-pop"><div class="sai-pop-close" id="sai-pop-close">&times;</div><div class="sai-pop-text"><span>\\ud83d\\udc4b</span> How can I help you today?</div></div>' +
            '<div class="sai-win">' +
            '<div class="sai-hd">' +
            '<div class="sai-av" id="sai-av"><img src="' + charImg() + '" alt="" onerror="' + imgOnError() + '"/><div class="sai-on"></div></div>' +
            '<div class="sai-hi">' +
            '<div class="sai-nm" id="sai-nm">' + esc(C.name) + '</div>' +
            '<div class="sai-st"><i></i> Your AI Assistant</div>' +
            '</div>' +
            // hidden by default; enabled only on Growth/Scale
            '<div class="sai-cb" id="sai-cb" title="Voice call" style="display:flex">' + ICO.phone + '</div>' +
            '<div class="sai-ca" id="sai-ca">' +
            '<div class="sai-ct" id="sai-ct">0:00</div>' +
            '<div class="sai-vb" id="sai-vb"><span></span><span></span><span></span><span></span></div>' +
            '<div class="sai-ec" id="sai-ec" title="End call">' + ICO.endcall + '</div>' +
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

    function $(id) { return document.getElementById(id); }

    function bind() {
        var fab = $("sai-widget").querySelector(".sai-fab");
        fab.onclick = function() { hidePopup(); toggle(); };
        $("sai-xb").onclick = shut;
        $("sai-sb").onclick = send;
        $("sai-hm").onclick = reset;
        $("sai-cb").onclick = startVoiceCall;
        $("sai-ec").onclick = endVoiceCall;
        var pop = $("sai-pop");
        if (pop) pop.onclick = function(e) { if (e.target.id !== "sai-pop-close") { hidePopup(); open(); } };
        var pc = $("sai-pop-close");
        if (pc) pc.onclick = function(e) { e.stopPropagation(); hidePopup(); popDismissed = true; };
        var inp = $("sai-in");
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } });
        inp.addEventListener("input", function () { $("sai-sb").setAttribute("data-off", inp.value.trim() ? "0" : "1"); });
    }

    var popDismissed = false;
    var popTimer = null;

    function showPopup() {
        if (popDismissed || isOpen) return;
        var p = $("sai-pop");
        if (p) p.style.display = "block";
    }

    function hidePopup() {
        var p = $("sai-pop");
        if (p) p.style.display = "none";
        if (popTimer) clearTimeout(popTimer);
    }

    function schedulePopup() {
        if (popDismissed) return;
        popTimer = setTimeout(showPopup, 3000);
    }

    function toggle() { isOpen ? shut() : open(); }

    function open() {
        isOpen = true;
        hidePopup();
        var win = $("sai-widget").querySelector(".sai-win");
        var fab = $("sai-widget").querySelector(".sai-fab");
        win.setAttribute("data-open", "1");
        fab.setAttribute("data-open", "1");
        fab.innerHTML = '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center">' + ICO.x + '</div>';
        var ol = fab.querySelector(".sai-fab-online");
        if (ol) ol.style.display = "none";
        setTimeout(function () { var i = $("sai-in"); if (i) i.focus(); }, 250);
    }

    function shut() {
        isOpen = false;
        var win = $("sai-widget").querySelector(".sai-win");
        var fab = $("sai-widget").querySelector(".sai-fab");
        win.setAttribute("data-open", "0");
        fab.setAttribute("data-open", "0");
        fab.innerHTML = '<div class="sai-fab-img"><img src="' + charImg() + '" alt="" onerror="' + imgOnError() + '" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:50%"/></div><div class="sai-fab-online"></div>';
        schedulePopup();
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
        clearHist();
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
        saveHist();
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
                var lines = dec.decode(chunk.value, { stream: true }).split("\\n");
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

            if (!txt) { bb.textContent = "I couldn\\u2019t generate a response. Please try again."; txt = bb.textContent; }
            hist.push({ role: "assistant", content: txt });
            saveHist();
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

    function restoreHist() {
        var saved = loadHist();
        if (saved.length > 0) {
            hist = saved;
            sentOnce = true;
            datePill();
            for (var i = 0; i < saved.length; i++) {
                if (saved[i].role === "user") addUser(saved[i].content);
                else addBot(saved[i].content);
            }
            hideQP();
        }
    }

    function updateAllAvatars() {
        var src = charImg();
        var errHandler = imgOnError();
        var imgs = document.querySelectorAll('#sai-widget .sai-fab img, #sai-widget .sai-av img, #sai-widget .sai-ba img, #sai-widget .sai-coa img');
        for (var i = 0; i < imgs.length; i++) { imgs[i].onerror = null; imgs[i].setAttribute("onerror", errHandler); imgs[i].src = src; }
    }

    function apply() {
        var nm = $("sai-nm"); if (nm) nm.textContent = C.name;
        setBrand(C.color);
        var av = $("sai-av");
        if (av) av.innerHTML = '<img src="' + charImg() + '" alt="AI" onerror="' + imgOnError() + '"/><div class="sai-on"></div>';
        var fab = $("sai-widget").querySelector(".sai-fab");
        if (fab && !isOpen) {
            fab.innerHTML = '<div class="sai-fab-img"><img src="' + charImg() + '" alt="AI" onerror="' + imgOnError() + '" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:50%"/></div><div class="sai-fab-online"></div>';
        }
        updateAllAvatars();
    }

    /* Voice Call Module */
    var vapiInstance = null;
    var callTimer = null;
    var callSeconds = 0;
    var micWarmupStream = null;

    async function warmupMic() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
        try {
            var stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true,
                    channelCount: 1,
                    sampleRate: 48000
                }
            });
            var tracks = stream.getAudioTracks ? stream.getAudioTracks() : [];
            if (tracks[0] && tracks[0].applyConstraints) {
                try {
                    await tracks[0].applyConstraints({
                        echoCancellation: true,
                        noiseSuppression: true,
                        autoGainControl: true,
                        channelCount: 1
                    });
                } catch (_) {}
            }
            return stream;
        } catch (e) {
            console.warn("[SlotAI] Mic warmup skipped", e);
            return null;
        }
    }

    function releaseMic(stream) {
        if (!stream) return;
        try {
            var tracks = stream.getTracks ? stream.getTracks() : [];
            tracks.forEach(function (t) { try { t.stop(); } catch (_) {} });
        } catch (_) {}
    }

    function loadVapiSDK(callback) {
        if (window.Vapi) { callback(); return; }
        var script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/gh/balacodeio/Vapi-Web-UMD@latest/dist/latest/vapi-web-bundle.min.js";
        script.onload = function() { if (window.Vapi) callback(); else { console.error("[SlotAI] Vapi not found after load"); } };
        script.onerror = function () { console.error("[SlotAI] Failed to load Vapi SDK"); };
        document.head.appendChild(script);
    }

    function showCallOverlay(status, sub) {
        var m = $("sai-msgs");
        if (!m) return;
        var existing = document.getElementById("sai-co");
        if (existing) existing.remove();
        var ov = document.createElement("div");
        ov.id = "sai-co";
        ov.className = "sai-co";
        ov.innerHTML =
            '<div class="sai-co-card">' +
            '<div class="sai-coa"><img src="' + charImg() + '" alt="" onerror="' + imgOnError() + '"/></div>' +
            '<div class="sai-cos" id="sai-cos">' + esc(status || "Connecting...") + '</div>' +
            '<div class="sai-call-row" id="sai-co-row">' +
            '<div class="sai-call-timer" id="sai-co-timer" style="display:none">0:00</div>' +
            '<div class="sai-voice-bars" id="sai-co-bars" style="display:none"><span></span><span></span><span></span><span></span><span></span></div>' +
            '</div>' +
            '<div class="sai-csu" id="sai-csu">' + esc(sub || "Please allow microphone access") + '</div>' +
            '<div class="sai-cancel-btn" id="sai-co-cancel" title="End Call">' + ICO.endcall + '</div>' +
            '</div>';
        m.appendChild(ov);
        var cancelBtn = document.getElementById("sai-co-cancel");
        if (cancelBtn) cancelBtn.onclick = function() { endVoiceCall(); };
    }

    function hideCallOverlay() { var ov = document.getElementById("sai-co"); if (ov) ov.remove(); }

    function updateCallOverlay(status, sub) {
        var ov = document.getElementById("sai-co");
        if (!ov) return;
        var s = ov.querySelector(".sai-cos");
        var u = ov.querySelector(".sai-csu");
        if (s) s.textContent = status;
        if (u) u.textContent = sub || "";
    }

    function startCallTimer() {
        callSeconds = 0;
        callTimer = setInterval(function () {
            callSeconds++;
            var m = Math.floor(callSeconds / 60);
            var s = callSeconds % 60;
            var ts = m + ":" + (s < 10 ? "0" : "") + s;
            var el = $("sai-ct");
            if (el) el.textContent = ts;
            var ot = document.getElementById("sai-co-timer");
            if (ot) ot.textContent = ts;
        }, 1000);
    }

    function stopCallTimer() { if (callTimer) clearInterval(callTimer); callTimer = null; }

    function setVoiceBarsActive(active) {
        var bars = document.querySelectorAll("#sai-widget .sai-vb span");
        bars.forEach(function (b) {
            if (active) b.classList.add("sai-spk");
            else b.classList.remove("sai-spk");
        });
    }

    async function startVoiceCall() {
        if (vapiInstance) return;
        if (!voicePlanAllowed) {
            addBot("\\ud83d\\udd12 Voice calls are available on Growth and Scale plans. Please upgrade to use this feature.");
            return;
        }
        var cb = $("sai-cb");
        if (cb) cb.classList.add("sai-ringing");
        showCallOverlay("Connecting...", "Fetching your AI assistant config");

        try {
            micWarmupStream = await warmupMic();

            var res = await fetch(SUPABASE_URL + "/functions/v1/voice-token?chatbot_id=" + CHATBOT_ID, {
                headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY }
            });
            var vc = await res.json();

            // Plan gating: if voice not allowed, show upgrade message
            if (vc.plan_required || res.status === 403) {
                releaseMic(micWarmupStream);
                micWarmupStream = null;
                hideCallOverlay();
                if (cb) cb.classList.remove("sai-ringing");
                addBot("\\ud83d\\udd12 Voice calls are available on Growth and Scale plans. Please upgrade to use this feature.");
                return;
            }

            if (!vc.vapiPublicKey && !vc.vapi_public_key) throw new Error("Voice not configured");
            var vapiKey = vc.vapiPublicKey || vc.vapi_public_key;
            var vSysPrompt = vc.systemPrompt || vc.system_prompt || "";
            var vFirstMsg = vc.firstMessage || vc.first_message || "Hi! How can I help you?";

            updateCallOverlay("Loading voice engine...", "Almost ready");

            await new Promise(function (resolve, reject) {
                loadVapiSDK(function () { if (window.Vapi) resolve(); else reject(new Error("SDK load failed")); });
            });

            updateCallOverlay("Starting call...", "Please allow microphone access when prompted");

            vapiInstance = new window.Vapi(vapiKey);

            vapiInstance.on("call-start", function () {
                releaseMic(micWarmupStream);
                micWarmupStream = null;
                updateCallOverlay("Call Connected", C.name + " is listening...");
                var timer = document.getElementById("sai-co-timer");
                var bars = document.getElementById("sai-co-bars");
                if (timer) timer.style.display = "block";
                if (bars) bars.style.display = "flex";
                if (cb) cb.style.display = "none";
                var ca = $("sai-ca");
                if (ca) ca.style.display = "flex";
                startCallTimer();
                var inp = $("sai-in");
                var sb = $("sai-sb");
                if (inp) { inp.disabled = true; inp.placeholder = "Voice call active..."; }
                if (sb) sb.style.pointerEvents = "none";
            });

            vapiInstance.on("call-end", function () { onCallEnded(); });
            vapiInstance.on("speech-start", function () { setVoiceBarsActive(true); });
            vapiInstance.on("speech-end", function () { setVoiceBarsActive(false); });

            vapiInstance.on("volume-level", function (vol) {
                var bars = document.querySelectorAll("#sai-widget .sai-vb span, #sai-widget .sai-voice-bars span");
                bars.forEach(function (b) {
                    var h = Math.max(3, Math.min(18, vol * 18 + Math.random() * 5));
                    b.style.height = h + "px";
                });
            });

            vapiInstance.on("error", function (err) {
                var errStr = typeof err === "object" ? JSON.stringify(err) : String(err);
                console.error("[SlotAI Vapi Error]", errStr);
                onCallEnded();
                var msg = "Voice call couldn't connect.";
                if (err && err.error && err.error.message) {
                    msg = "Voice error: " + (Array.isArray(err.error.message) ? err.error.message[0] : err.error.message);
                }
                addBot(msg + " Try again or continue in chat.");
            });

            var webhookUrl = SUPABASE_URL + "/functions/v1/vapi-webhook?chatbot_id=" + encodeURIComponent(CHATBOT_ID) + "&session_id=" + encodeURIComponent(sessionId);
            var today = new Date().toISOString().split("T")[0];
            var tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
            var bookingRules = "\\n\\n=== VOICE BOOKING RULES ===\\nTODAY: " + today + " | TOMORROW: " + tomorrow + "\\n1. Ask ONE question per response. Keep answers under 2 sentences.\\n2. Before booking: collect Service, Date, Time, Name, Mobile (10 digits)\\n3. ALWAYS call check_availability before create_booking\\n4. Never assume dates/times - always confirm explicitly\\n5. After booking: say Booking request received with ID and details\\n===";
            var vapiCfg = {
                model: {
                    provider: "openrouter",
                    model: "arcee-ai/trinity-large-preview:free",
                    messages: [{ role: "system", content: vSysPrompt + bookingRules }],
                    temperature: 0.7,
                    maxTokens: 200,
                    tools: [
                        {
                            type: "function",
                            function: {
                                name: "check_availability",
                                description: "Check if a date/time slot is available for booking. MUST call this before create_booking.",
                                parameters: { type: "object", properties: { date: { type: "string", description: "Date in YYYY-MM-DD format" }, time: { type: "string", description: "Time in HH:MM 24-hour format" }, service: { type: "string", description: "Service name" } }, required: ["date", "time"] }
                            },
                            async: false,
                            server: { url: webhookUrl }
                        },
                        {
                            type: "function",
                            function: {
                                name: "create_booking",
                                description: "Create a confirmed booking after collecting ALL required fields and user confirmation. Required: customer_name, customer_phone, service, date, time.",
                                parameters: { type: "object", properties: { customer_name: { type: "string", description: "Customer full name" }, customer_phone: { type: "string", description: "10+ digit mobile number" }, service: { type: "string", description: "Service name" }, date: { type: "string", description: "Date in YYYY-MM-DD format" }, time: { type: "string", description: "Time in HH:MM 24-hour format" }, notes: { type: "string", description: "Special requests or notes" } }, required: ["customer_name", "customer_phone", "service", "date", "time"] }
                            },
                            async: false,
                            server: { url: webhookUrl }
                        },
                        {
                            type: "function",
                            function: {
                                name: "get_bookings",
                                description: "Look up existing bookings by customer phone number.",
                                parameters: { type: "object", properties: { phone: { type: "string", description: "Customer phone number" } }, required: ["phone"] }
                            },
                            async: false,
                            server: { url: webhookUrl }
                        },
                        {
                            type: "function",
                            function: {
                                name: "check_order_status",
                                description: "Check Shopify order status by order number, email, or phone.",
                                parameters: { type: "object", properties: { order_number: { type: "string", description: "Order number" }, email: { type: "string", description: "Customer email" }, phone: { type: "string", description: "Customer phone" } }, required: [] }
                            },
                            async: false,
                            server: { url: webhookUrl }
                        }
                    ]
                },
                voice: { provider: "vapi", voiceId: "Naina" },
                transcriber: { provider: "deepgram", model: "nova-2", language: "en" },
                serverUrl: webhookUrl,
                serverMessages: ["tool-calls", "end-of-call-report", "status-update"],
                firstMessage: vFirstMsg,
                endCallMessage: "Thank you for calling! Goodbye!",
                endCallPhrases: ["goodbye", "bye", "ok bye", "that's all"],
                maxDurationSeconds: 600,
                backgroundSound: "off",
                clientMessages: ["transcript", "speech-update", "status-update", "tool-calls", "tool-calls-result"],
                metadata: { chatbot_id: CHATBOT_ID, session_id: sessionId, source_url: window.location.href }
            };

            try {
                await vapiInstance.start(vapiCfg);
            } catch (startErr) {
                console.warn("[SlotAI Voice] Attempt 1 failed, trying minimal config:", startErr);
                var minCfg = {
                    model: {
                        provider: "openrouter",
                        model: "arcee-ai/trinity-large-preview:free",
                        messages: [{ role: "system", content: vSysPrompt }],
                    },
                    voice: { provider: "vapi", voiceId: "Naina" },
                    transcriber: { provider: "deepgram", model: "nova-2", language: "en" },
                    serverUrl: webhookUrl,
                    firstMessage: vFirstMsg,
                    metadata: { chatbot_id: CHATBOT_ID }
                };
                await vapiInstance.start(minCfg);
            }

        } catch (err) {
            console.error("[SlotAI] Voice call error:", err);
            releaseMic(micWarmupStream);
            micWarmupStream = null;
            hideCallOverlay();
            if (cb) cb.classList.remove("sai-ringing");
            vapiInstance = null;
            addBot("Voice call failed to start. Try again or continue in chat.");
        }
    }

    function endVoiceCall() { if (vapiInstance) vapiInstance.stop(); }

    function onCallEnded() {
        stopCallTimer();
        releaseMic(micWarmupStream);
        micWarmupStream = null;
        hideCallOverlay();
        vapiInstance = null;
        var cb = $("sai-cb");
        var ca = $("sai-ca");
        if (cb) { cb.style.display = "flex"; cb.classList.remove("sai-ringing"); }
        if (ca) ca.style.display = "none";
        setVoiceBarsActive(false);
        var inp = $("sai-in");
        var sb = $("sai-sb");
        if (inp) { inp.disabled = false; inp.placeholder = "Type your message"; }
        if (sb) sb.style.pointerEvents = "";
        var dur = callSeconds;
        var m = Math.floor(dur / 60);
        var s = dur % 60;
        var ds = dur > 0 ? " (" + m + ":" + (s < 10 ? "0" : "") + s + ")" : "";
        addBot("\\ud83d\\udcde Voice call ended" + ds + ". Is there anything else I can help you with?");
    }

    function init() {
        if ($("sai-widget")) return;
        loadFont();
        injectCSS();
        setBrand(C.color);
        build();
        bind();

        fetch(SUPABASE_URL + "/rest/v1/chatbots?id=eq." + CHATBOT_ID + "&select=name,primary_color,welcome_message,generated_quick_prompts,bot_avatar_url,bot_character,status,businesses(user_id)", {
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
                    C.character = characterKey(d.bot_character || C.character);
                    C.logo = isCustomLogo(d.bot_avatar_url) ? d.bot_avatar_url : null;
                    apply();

                    // Plan gating (public): use voice-token because subscriptions table is protected by RLS
                    fetch(SUPABASE_URL + "/functions/v1/voice-token?chatbot_id=" + CHATBOT_ID, {
                        headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY }
                    })
                        .then(function (r2) {
                            return r2.json().then(function (body) { return { status: r2.status, body: body || {} }; });
                        })
                        .then(function (res2) {
                            var body = res2.body || {};
                            var plan = String(body.plan || body.current_plan || "free").toLowerCase();
                            voicePlanAllowed = (plan === "growth" || plan === "scale") && res2.status !== 403 && !body.plan_required;
                        })
                        .catch(function () {
                            voicePlanAllowed = false;
                        });
                }
                var saved = loadHist();
                if (saved.length > 0) { restoreHist(); } else { welcome(); showQP(C.prompts); }
                if (window.SlotAI && window.SlotAI.autoOpen) { setTimeout(open, 600); } else { schedulePopup(); }
            })
            .catch(function (e) { console.error("[SlotAI] Config:", e); var saved = loadHist(); if (saved.length > 0) { restoreHist(); } else { welcome(); } if (window.SlotAI && window.SlotAI.autoOpen) { setTimeout(open, 600); } else { schedulePopup(); } });
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
})();`;

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "*",
      },
    });
  }

  return new Response(WIDGET_JS, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-cache, no-store, must-revalidate",
      "Pragma": "no-cache",
      "Expires": "0",
    },
  });
});
