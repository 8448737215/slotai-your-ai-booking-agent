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
    <section ref={ref} id="demo" className="fade-in-section py-20 md:py-28 bg-surface-dark text-surface-dark-foreground">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
          <p className="text-sm uppercase tracking-widest text-surface-dark-foreground/40 mb-3 font-medium">Live Demo</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            See it in action. <span className="italic">Right now.</span>
          </h2>
          <p className="text-surface-dark-foreground/50 text-lg max-w-xl mx-auto">
            This is a real AI agent trained on SlotAI. Chat with it — it responds in real time.
          </p>
        </div>

        {/* Chat interface */}
        <div className="max-w-[420px] mx-auto">
          <div
            className="rounded-3xl overflow-hidden flex flex-col"
            style={{
              background: "#0d0d1a",
              border: "1px solid rgba(255,255,255,0.05)",
              boxShadow: "0 32px 100px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04) inset",
              height: "580px",
            }}
          >
            {/* Header */}
            <div className="px-6 pt-6 pb-4" style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.03) 0%, transparent 100%)" }}>
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden"
                  style={{ background: "#1a1a2e", border: "2px solid rgba(255,255,255,0.06)" }}
                >
                  <Bot className="w-5 h-5 text-slate-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ background: "#22c55e", boxShadow: "0 0 8px rgba(34,197,94,0.5)" }}
                    />
                    <h3 className="text-[17px] font-bold text-white tracking-tight">SlotAI Agent</h3>
                  </div>
                  <p className="text-xs text-slate-500 ml-4">Ready to help</p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div
              className="flex-1 overflow-y-auto px-5 py-3 flex flex-col gap-1"
              style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.04) transparent" }}
            >
              {messages.map((msg, i) => (
                <div key={i}>
                  {msg.role === "assistant" && (
                    <div className="flex items-center gap-2 mt-4 mb-1">
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center"
                        style={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.06)" }}
                      >
                        <Bot className="w-3.5 h-3.5 text-slate-500" />
                      </div>
                      <span className="text-xs font-semibold text-slate-500">SlotAI Agent</span>
                      <span className="text-[11px] text-slate-600">· {timeNow()}</span>
                    </div>
                  )}
                  <div className={`flex ${msg.role === "user" ? "justify-end mt-2" : "justify-start"}`}>
                    <div
                      className={`max-w-[85%] px-4 py-3 text-[14px] leading-relaxed whitespace-pre-wrap ${
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground rounded-[18px] rounded-br-[4px]"
                          : "text-slate-200 rounded-[18px] rounded-bl-[4px]"
                      }`}
                      style={msg.role === "assistant" ? { background: "#161625" } : {}}
                    >
                      {msg.text}
                    </div>
                  </div>
                </div>
              ))}

              {/* Quick prompts as pills */}
              {showPrompts && (
                <div className="flex flex-wrap gap-2 mt-4 mb-2">
                  {quickPrompts.map((p) => (
                    <button
                      key={p.label}
                      onClick={() => sendMessage(p.message)}
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium rounded-full px-4 py-2.5 transition-all duration-200"
                      style={{
                        border: "1px solid rgba(255,255,255,0.08)",
                        background: "rgba(255,255,255,0.03)",
                        color: "#e2e8f0",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "rgba(59,130,246,0.12)";
                        e.currentTarget.style.borderColor = "rgba(59,130,246,0.3)";
                        e.currentTarget.style.color = "#60a5fa";
                        e.currentTarget.style.transform = "translateY(-1px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                        e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                        e.currentTarget.style.color = "#e2e8f0";
                        e.currentTarget.style.transform = "translateY(0)";
                      }}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              )}

              {streaming && (
                <div className="mt-4">
                  <div className="flex items-center gap-2 mb-1">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center"
                      style={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.06)" }}
                    >
                      <Bot className="w-3.5 h-3.5 text-slate-500" />
                    </div>
                    <span className="text-xs font-semibold text-slate-500">SlotAI Agent</span>
                  </div>
                  <div className="flex gap-1.5 px-4 py-3.5 rounded-[18px] rounded-bl-[4px] w-fit" style={{ background: "#161625" }}>
                    <span className="w-[7px] h-[7px] rounded-full bg-primary typing-dot-1 opacity-30" />
                    <span className="w-[7px] h-[7px] rounded-full bg-primary typing-dot-2 opacity-30" />
                    <span className="w-[7px] h-[7px] rounded-full bg-primary typing-dot-3 opacity-30" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <div className="px-5 pb-5 pt-3" style={{ borderTop: "1px solid rgba(255,255,255,0.05)", background: "rgba(255,255,255,0.01)" }}>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !streaming && sendMessage(input)}
                  placeholder="Type your message..."
                  className="flex-1 rounded-full px-5 py-3.5 text-sm outline-none transition-all"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "#f1f5f9",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = "rgba(59,130,246,0.35)";
                    e.currentTarget.style.boxShadow = "0 0 0 3px rgba(59,130,246,0.08)";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                />
                <button
                  onClick={() => !streaming && sendMessage(input)}
                  disabled={streaming}
                  className="w-11 h-11 rounded-full bg-primary text-primary-foreground flex items-center justify-center transition-all disabled:opacity-30 hover:shadow-lg hover:scale-105 active:scale-95"
                  style={{ boxShadow: "0 2px 12px rgba(59,130,246,0.3)" }}
                >
                  <Send className="w-[18px] h-[18px]" />
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center py-2.5" style={{ borderTop: "1px solid rgba(255,255,255,0.03)" }}>
              <span className="text-[11px] text-slate-600 font-medium">Powered by SlotAI</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
