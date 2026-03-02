import { useState, useRef, useEffect } from "react";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Send, Bot } from "lucide-react";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

const suggestedQuestions = [
  "What services do you offer?",
  "How do I book an appointment?",
  "What are your timings?",
  "Do you have any offers?",
];

type Msg = { role: "user" | "assistant"; text: string };

export default function LiveDemo() {
  const ref = useScrollFadeIn();
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", text: "Hi! I'm the SlotAI demo agent. Ask me anything about SlotAI! 👋" },
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  const appendChunk = (chunk: string, base: Msg[]) => {
    setMessages((prev) => {
      const idx = prev.length === base.length + 1 ? prev.length - 1 : -1;
      if (idx >= 0 && prev[idx].role === "assistant") {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], text: updated[idx].text + chunk };
        return updated;
      }
      return [...prev, { role: "assistant", text: chunk }];
    });
  };

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    const userMsg: Msg = { role: "user", text };
    const allMsgs = [...messages, userMsg];
    setMessages(allMsgs);
    setInput("");

    if (!SUPABASE_URL || !SUPABASE_KEY) {
      appendChunk("Connect your Supabase to enable live chat.", allMsgs);
      return;
    }

    let chatbotId: string | undefined;
    try {
      const { createClient } = await import("@supabase/supabase-js");
      const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
      const { data } = await supabase.from("chatbots").select("id").not("status", "eq", "untrained").limit(1).single();
      chatbotId = data?.id;
    } catch { }

    if (!chatbotId) {
      appendChunk("No trained agents found. Train one first from your dashboard!", allMsgs);
      return;
    }

    setStreaming(true);
    try {
      const resp = await fetch(`${SUPABASE_URL}/functions/v1/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${SUPABASE_KEY}` },
        body: JSON.stringify({
          chatbot_id: chatbotId,
          messages: allMsgs.map((m) => ({ role: m.role, content: m.text })),
        }),
      });
      if (!resp.ok || !resp.body) throw new Error("fail");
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
          const json = line.slice(6).trim();
          if (json === "[DONE]") break;
          try {
            const parsed = JSON.parse(json);
            const c = parsed.choices?.[0]?.delta?.content;
            if (c) appendChunk(c, allMsgs);
          } catch { }
        }
      }
    } catch {
      appendChunk("Sorry, something went wrong.", allMsgs);
    }
    setStreaming(false);
  };

  return (
    <section ref={ref} id="demo" className="fade-in-section py-20 md:py-28 landing-bg relative">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
          <h2 className="landing-heading font-bold text-3xl sm:text-4xl md:text-5xl mb-4 text-[#e2e8f0]">
            Talk to a <span className="gradient-text">live agent</span> right now
          </h2>
          <p className="text-[#4a5568] text-lg">
            This demo is trained on SlotAI's own website. Ask it anything.
          </p>
        </div>

        <div className="max-w-[520px] mx-auto relative">
          {/* Chat widget glow */}
          <div className="absolute inset-0 blur-[60px] bg-[#6ee7b7]/[0.08] rounded-3xl pointer-events-none" />

          <div className="relative glass-card overflow-hidden" style={{ boxShadow: '0 0 60px rgba(110,231,183,0.1)' }}>
            {/* Header */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-white/5">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6ee7b7] to-[#818cf8] flex items-center justify-center">
                <Bot className="w-4 h-4 text-[#0a0a0f]" />
              </div>
              <span className="font-semibold text-sm text-[#e2e8f0]">SlotAI Demo</span>
              <span className="w-2 h-2 rounded-full bg-[#6ee7b7] animate-pulse-dot ml-1" />
            </div>

            {/* Messages */}
            <div className="px-5 py-5 h-[320px] overflow-y-auto space-y-3" style={{ scrollbarWidth: 'none' }}>
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} msg-slide-up`}>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${msg.role === "user"
                        ? "bg-gradient-to-r from-[#6ee7b7]/20 to-[#818cf8]/20 text-[#e2e8f0] rounded-br-sm"
                        : "bg-white/5 text-[#e2e8f0]/90 rounded-bl-sm"
                      }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {streaming && (
                <div className="flex justify-start">
                  <div className="bg-white/5 rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#6ee7b7] typing-dot" />
                    <span className="w-2 h-2 rounded-full bg-[#6ee7b7] typing-dot" />
                    <span className="w-2 h-2 rounded-full bg-[#6ee7b7] typing-dot" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick questions */}
            {messages.length <= 1 && (
              <div className="px-5 pb-3 flex gap-2 flex-wrap">
                {suggestedQuestions.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="text-[11px] px-3 py-1.5 rounded-full border border-[#1e1e2e] text-[#4a5568] hover:border-[#6ee7b7]/30 hover:text-[#6ee7b7] transition-all"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="px-5 pb-5">
              <div className="flex items-center gap-2 border border-[#1e1e2e] rounded-full px-4 py-2.5 focus-within:border-[#6ee7b7]/30 transition-colors">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !streaming && sendMessage(input)}
                  placeholder="Type a message..."
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-[#4a5568] text-[#e2e8f0]"
                />
                <button
                  onClick={() => !streaming && sendMessage(input)}
                  className="w-7 h-7 rounded-full bg-gradient-to-r from-[#6ee7b7] to-[#818cf8] flex items-center justify-center hover:scale-105 transition-transform"
                >
                  <Send className="w-3.5 h-3.5 text-[#0a0a0f]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
