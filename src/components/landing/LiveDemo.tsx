import { useState, useRef, useEffect } from "react";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Send, Bot } from "lucide-react";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const DEMO_CHATBOT_ID = import.meta.env.VITE_DEMO_CHATBOT_ID as string | undefined;

const quickPrompts = [
  { label: "📅 Schedule a demo", message: "I'd like to schedule a demo of SlotAI" },
  { label: "💰 Pricing plans", message: "What are the pricing plans?" },
  { label: "🔌 How to embed?", message: "How do I embed the widget on my website?" },
  { label: "🎙️ Voice calling", message: "How does voice calling work?" },
];

type MsgRole = "user" | "assistant";
interface Msg { role: MsgRole; text: string; }

function timeNow() {
  const d = new Date();
  let h = d.getHours();
  const m = d.getMinutes();
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${m < 10 ? "0" : ""}${m} ${ampm}`;
}

export default function LiveDemo() {
  const ref = useScrollFadeIn();
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", text: "Hi! 👋 I'm the SlotAI demo agent. Ask me anything about SlotAI — pricing, features, how it works, or try booking a demo!" },
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [showPrompts, setShowPrompts] = useState(true);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [sessionId] = useState(() => {
    const stored = sessionStorage.getItem("slotai_demo_session");
    if (stored) return stored;
    const id = crypto.randomUUID();
    sessionStorage.setItem("slotai_demo_session", id);
    return id;
  });

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  const appendAssistantChunk = (chunk: string, baseMessages: Msg[]) => {
    setMessages((prev) => {
      const assistantIndex = prev.length === baseMessages.length + 1 ? prev.length - 1 : -1;
      if (assistantIndex >= 0 && prev[assistantIndex].role === "assistant") {
        const updated = [...prev];
        updated[assistantIndex] = { ...updated[assistantIndex], text: updated[assistantIndex].text + chunk };
        return updated;
      }
      return [...prev, { role: "assistant", text: chunk }];
    });
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || streaming) return;
    const userMsg: Msg = { role: "user", text };
    const allMsgs = [...messages, userMsg];
    setMessages(allMsgs);
    setInput("");
    setShowPrompts(false);

    let targetChatbotId = DEMO_CHATBOT_ID;

    if (!SUPABASE_URL || !SUPABASE_KEY) {
      appendAssistantChunk("Please connect your Supabase instance to enable live chat.", allMsgs);
      return;
    }

    if (!targetChatbotId) {
      try {
        const { createClient } = await import("@supabase/supabase-js");
        const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
        const { data: firstBot } = await supabase.from("chatbots").select("id").not("status", "eq", "untrained").limit(1).single();
        if (firstBot) targetChatbotId = firstBot.id;
        else {
          appendAssistantChunk("No AI Agents have been trained yet. Train one first to see this demo work live.", allMsgs);
          return;
        }
      } catch {
        appendAssistantChunk("Configure VITE_DEMO_CHATBOT_ID in .env to power this demo.", allMsgs);
        return;
      }
    }

    setStreaming(true);
    try {
      const chatHistory = allMsgs
        .filter(m => m.text !== messages[0]?.text)
        .map((m) => ({ role: m.role, content: m.text }));

      const resp = await fetch(`${SUPABASE_URL}/functions/v1/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${SUPABASE_KEY}` },
        body: JSON.stringify({
          chatbot_id: targetChatbotId,
          messages: chatHistory,
          session_id: sessionId,
          source_url: window.location.href,
        }),
      });

      if (!resp.ok || !resp.body) throw new Error("Chat stream failed");
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let idx;
        while ((idx = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) appendAssistantChunk(content, allMsgs);
          } catch { /* skip */ }
        }
      }
    } catch (e) {
      console.error(e);
      appendAssistantChunk("Sorry, something went wrong. Please try again.", allMsgs);
    }
    setStreaming(false);
  };

  return (
    <section ref={ref} id="demo" className="fade-in-section py-24 md:py-32 bg-foreground text-background relative overflow-hidden noise-overlay">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(circle, hsl(0 0% 100%) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
      </div>

      <div className="max-w-5xl mx-auto px-6 relative z-10">
        <div className="text-center mb-14">
          <p className="text-[11px] uppercase tracking-[0.15em] text-background/30 mb-4 font-medium">Live Demo</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            See it in action. <span className="italic">Right now.</span>
          </h2>
          <p className="text-background/40 text-base max-w-lg mx-auto">
            This is a real AI agent trained on SlotAI. Chat with it — it responds in real time.
          </p>
        </div>

        {/* Chat interface */}
        <div className="max-w-[400px] mx-auto">
          <div
            className="rounded-2xl overflow-hidden flex flex-col border border-background/[0.06]"
            style={{
              background: "rgba(255,255,255,0.03)",
              boxShadow: "0 32px 80px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.04) inset",
              height: "560px",
            }}
          >
            {/* Header */}
            <div className="px-5 pt-5 pb-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <Bot className="w-4 h-4 text-background/50" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-green" style={{ boxShadow: "0 0 6px rgba(34,197,94,0.4)" }} />
                    <h3 className="text-sm font-semibold text-background/90">SlotAI Agent</h3>
                  </div>
                  <p className="text-[11px] text-background/30 ml-3.5">Ready to help</p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-1" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.04) transparent" }}>
              {messages.map((msg, i) => (
                <div key={i}>
                  {msg.role === "assistant" && (
                    <div className="flex items-center gap-2 mt-3 mb-1">
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: "rgba(255,255,255,0.04)" }}>
                        <Bot className="w-3 h-3 text-background/40" />
                      </div>
                      <span className="text-[11px] font-medium text-background/30">SlotAI</span>
                      <span className="text-[10px] text-background/15">· {timeNow()}</span>
                    </div>
                  )}
                  <div className={`flex ${msg.role === "user" ? "justify-end mt-2" : "justify-start"}`}>
                    <div
                      className={`max-w-[85%] px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap ${
                        msg.role === "user"
                          ? "bg-background text-foreground rounded-2xl rounded-br-sm"
                          : "text-background/80 rounded-2xl rounded-bl-sm"
                      }`}
                      style={msg.role === "assistant" ? { background: "rgba(255,255,255,0.04)" } : {}}
                    >
                      {msg.text}
                    </div>
                  </div>
                </div>
              ))}

              {showPrompts && (
                <div className="flex flex-wrap gap-1.5 mt-3 mb-2">
                  {quickPrompts.map((p) => (
                    <button
                      key={p.label}
                      onClick={() => sendMessage(p.message)}
                      className="text-[12px] font-medium rounded-full px-3.5 py-2 transition-all duration-200"
                      style={{ border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)", color: "rgba(255,255,255,0.6)" }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "rgba(255,255,255,0.06)";
                        e.currentTarget.style.color = "rgba(255,255,255,0.8)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "rgba(255,255,255,0.02)";
                        e.currentTarget.style.color = "rgba(255,255,255,0.6)";
                      }}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              )}

              {streaming && (
                <div className="mt-3">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: "rgba(255,255,255,0.04)" }}>
                      <Bot className="w-3 h-3 text-background/40" />
                    </div>
                    <span className="text-[11px] font-medium text-background/30">SlotAI</span>
                  </div>
                  <div className="flex gap-1.5 px-3.5 py-3 rounded-2xl rounded-bl-sm w-fit" style={{ background: "rgba(255,255,255,0.04)" }}>
                    <span className="w-1.5 h-1.5 rounded-full bg-background/30 typing-dot-1" />
                    <span className="w-1.5 h-1.5 rounded-full bg-background/30 typing-dot-2" />
                    <span className="w-1.5 h-1.5 rounded-full bg-background/30 typing-dot-3" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <div className="px-4 pb-4 pt-2" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !streaming && sendMessage(input)}
                  placeholder="Type your message..."
                  className="flex-1 rounded-xl px-4 py-3 text-sm outline-none"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.9)" }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; }}
                />
                <button
                  onClick={() => !streaming && sendMessage(input)}
                  disabled={streaming}
                  className="w-10 h-10 rounded-xl bg-background text-foreground flex items-center justify-center transition-all disabled:opacity-20 hover:scale-105 active:scale-95"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center py-2" style={{ borderTop: "1px solid rgba(255,255,255,0.03)" }}>
              <span className="text-[10px] text-background/20 font-medium">Powered by SlotAI</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
