import { useState, useRef, useEffect } from "react";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Send, Bot, ArrowRight } from "lucide-react";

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

        {/* Chat interface - dark themed like reference */}
        <div className="max-w-lg mx-auto">
          <div className="rounded-2xl overflow-hidden" style={{ background: "#0a0a12", border: "1px solid rgba(255,255,255,0.06)", boxShadow: "0 25px 80px rgba(0,0,0,0.5)" }}>
            {/* Header */}
            <div className="p-5 pb-3">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-green animate-pulse-dot" />
                <h3 className="text-xl font-bold text-white tracking-tight">SlotAI Agent</h3>
              </div>
              <p className="text-xs text-gray-500 ml-[22px] mt-0.5">Ready to help</p>
            </div>

            {/* Messages */}
            <div className="px-4 py-3 h-[360px] overflow-y-auto space-y-2" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.06) transparent" }}>
              {messages.map((msg, i) => (
                <div key={i}>
                  {msg.role === "assistant" && (
                    <div className="flex items-center gap-2 mb-1.5 mt-3">
                      <div className="w-6 h-6 rounded-full bg-[#1e1e2e] flex items-center justify-center">
                        <Bot className="w-3 h-3 text-gray-400" />
                      </div>
                      <span className="text-[11px] font-semibold text-gray-500">AI Agent</span>
                      <span className="text-[10px] text-gray-600">· {new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>
                    </div>
                  )}
                  <div className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-md"
                        : "text-gray-300 rounded-bl-md"
                    }`} style={msg.role === "assistant" ? { background: "#141420" } : {}}>
                      {msg.text}
                    </div>
                  </div>
                </div>
              ))}

              {/* Quick prompts inside chat */}
              {showPrompts && (
                <div className="flex flex-col gap-2 mt-3">
                  {quickPrompts.map((p) => (
                    <button
                      key={p.label}
                      onClick={() => sendMessage(p.message)}
                      className="group flex items-center gap-3 w-full text-left text-[13px] font-medium rounded-xl px-4 py-3 transition-all"
                      style={{
                        border: "1px solid rgba(255,255,255,0.06)",
                        background: "rgba(255,255,255,0.02)",
                        color: "#a78bfa",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "rgba(167,139,250,0.08)";
                        e.currentTarget.style.borderColor = "rgba(167,139,250,0.2)";
                        e.currentTarget.style.transform = "translateX(4px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "rgba(255,255,255,0.02)";
                        e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)";
                        e.currentTarget.style.transform = "translateX(0)";
                      }}
                    >
                      <span className="text-[14px] opacity-50">↳</span>
                      <span>{p.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {streaming && (
                <div className="flex gap-1.5 px-4 py-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary typing-dot-1" />
                  <span className="w-1.5 h-1.5 rounded-full bg-primary typing-dot-2" />
                  <span className="w-1.5 h-1.5 rounded-full bg-primary typing-dot-3" />
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <div className="px-4 pb-4 pt-2" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !streaming && sendMessage(input)}
                  placeholder="Type your message..."
                  className="flex-1 rounded-xl px-4 py-3 text-sm outline-none"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    color: "#f1f5f9",
                  }}
                />
                <button
                  onClick={() => !streaming && sendMessage(input)}
                  disabled={streaming}
                  className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-30"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center py-2" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
              <span className="text-[10px] text-gray-600">Powered by SlotAI</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
