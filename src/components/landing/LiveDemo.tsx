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
    <section ref={ref} id="demo" className="fade-in-section py-24 md:py-32 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 dot-grid" />

      <div className="max-w-5xl mx-auto px-6 relative z-10">
        <div className="text-center mb-14">
          <p className="text-xs uppercase tracking-[0.2em] text-[#555] font-semibold mb-4">LIVE DEMO</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl text-white leading-[1.1] tracking-[-0.02em] mb-4">
            See it in action.
            <br className="hidden sm:block" />
            <span className="text-brand">Right now.</span>
          </h2>
          <p className="text-[#888] text-base max-w-lg mx-auto">
            This is a real AI agent trained on SlotAI. Chat with it — it responds in real time.
          </p>
        </div>

        {/* Chat interface */}
        <div className="max-w-[420px] mx-auto">
          <div
            className="rounded-[20px] overflow-hidden flex flex-col border border-[rgba(255,255,255,0.08)] bg-[#111]"
            style={{
              boxShadow: "0 32px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04) inset",
              height: "560px",
            }}
          >
            {/* Header */}
            <div className="px-5 pt-5 pb-4 border-b border-[rgba(255,255,255,0.06)]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-brand/10 border border-brand/20 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-brand" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green" style={{ boxShadow: "0 0 8px rgba(34,197,94,0.4)" }} />
                    <h3 className="text-sm font-semibold text-white">SlotAI Agent</h3>
                  </div>
                  <p className="text-[11px] text-[#444] ml-4">Ready to help</p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-1" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.04) transparent" }}>
              {messages.map((msg, i) => (
                <div key={i}>
                  {msg.role === "assistant" && (
                    <div className="flex items-center gap-2 mt-3 mb-1">
                      <div className="w-6 h-6 rounded-lg bg-brand/10 flex items-center justify-center">
                        <Bot className="w-3 h-3 text-brand" />
                      </div>
                      <span className="text-[11px] font-medium text-[#444]">SlotAI</span>
                      <span className="text-[10px] text-[#333]">· {timeNow()}</span>
                    </div>
                  )}
                  <div className={`flex ${msg.role === "user" ? "justify-end mt-2" : "justify-start"}`}>
                    <div
                      className={`max-w-[85%] px-4 py-3 text-[13px] leading-relaxed whitespace-pre-wrap ${
                        msg.role === "user"
                          ? "bg-brand text-white rounded-2xl rounded-br-md"
                          : "text-[#ccc] rounded-2xl rounded-bl-md bg-[#1a1a1a]"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                </div>
              ))}

              {showPrompts && (
                <div className="flex flex-wrap gap-2 mt-3 mb-2">
                  {quickPrompts.map((p) => (
                    <button
                      key={p.label}
                      onClick={() => sendMessage(p.message)}
                      className="text-[12px] font-medium rounded-full px-4 py-2.5 transition-all duration-200 hover:scale-[1.02] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] text-[#888] hover:bg-[rgba(255,255,255,0.06)] hover:text-white"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              )}

              {streaming && (
                <div className="mt-3">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded-lg bg-brand/10 flex items-center justify-center">
                      <Bot className="w-3 h-3 text-brand" />
                    </div>
                    <span className="text-[11px] font-medium text-[#444]">SlotAI</span>
                  </div>
                  <div className="flex gap-1.5 px-4 py-3 rounded-2xl rounded-bl-md w-fit bg-[#1a1a1a]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#555] typing-dot-1" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#555] typing-dot-2" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#555] typing-dot-3" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <div className="px-4 pb-4 pt-2 border-t border-[rgba(255,255,255,0.04)]">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !streaming && sendMessage(input)}
                  placeholder="Type your message..."
                  className="flex-1 rounded-full px-4 py-3 text-sm outline-none bg-[#1a1a1a] border border-[rgba(255,255,255,0.08)] text-white placeholder:text-[#555] focus:border-brand/30"
                />
                <button
                  onClick={() => !streaming && sendMessage(input)}
                  disabled={streaming}
                  className="w-11 h-11 rounded-full bg-brand text-white flex items-center justify-center transition-all disabled:opacity-20 hover:brightness-110 hover:-translate-y-[1px] active:scale-95"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="text-center py-2.5 border-t border-[rgba(255,255,255,0.03)]">
              <span className="text-[10px] text-[#333] font-medium">Powered by SlotAI</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
