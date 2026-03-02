import { useState, useRef, useEffect } from "react";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Send, Bot } from "lucide-react";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const DEMO_CHATBOT_ID = import.meta.env.VITE_DEMO_CHATBOT_ID as string | undefined;

const suggestedQuestions = [
  "What does SlotAI do?",
  "How do I embed the widget?",
  "What's in the free plan?",
  "Can it work for my clinic?",
  "How does voice calling work?",
];

type MsgRole = "user" | "assistant";

interface Msg {
  role: MsgRole;
  text: string;
}

export default function LiveDemo() {
  const ref = useScrollFadeIn();
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", text: "Hi! I'm the SlotAI demo agent. Ask me anything about SlotAI!" },
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  const appendAssistantChunk = (chunk: string, baseMessages: Msg[]) => {
    setMessages((prev) => {
      const assistantIndex = prev.length === baseMessages.length + 1 ? prev.length - 1 : -1;
      if (assistantIndex >= 0 && prev[assistantIndex].role === "assistant") {
        const updated = [...prev];
        updated[assistantIndex] = {
          ...updated[assistantIndex],
          text: updated[assistantIndex].text + chunk,
        };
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

    let targetChatbotId = DEMO_CHATBOT_ID;

    // Automatically find a valid trained chatbot if DEMO_CHATBOT_ID isn't configured in .env
    if (!SUPABASE_URL || !SUPABASE_KEY) {
      appendAssistantChunk(
        "Please connect your Supabase instance to enable live chat capabilities.",
        allMsgs,
      );
      return;
    }

    if (!targetChatbotId) {
      try {
        const { createClient } = await import('@supabase/supabase-js');
        const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
        const { data: firstBot } = await supabase
          .from("chatbots")
          .select("id")
          .not("status", "eq", "untrained")
          .limit(1)
          .single();
        if (firstBot) {
          targetChatbotId = firstBot.id;
        } else {
          appendAssistantChunk(
            "This is a demo interface. No AI Agents have been trained on your dashboard yet! Start training an agent to see me work live.",
            allMsgs,
          );
          return;
        }
      } catch (e) {
        appendAssistantChunk(
          "Config missing. Train your core AI agent first or configure VITE_DEMO_CHATBOT_ID in .env",
          allMsgs,
        );
        return;
      }
    }

    setStreaming(true);

    try {
      const resp = await fetch(`${SUPABASE_URL}/functions/v1/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
        body: JSON.stringify({
          chatbot_id: targetChatbotId,
          messages: allMsgs.map((m) => ({ role: m.role, content: m.text })),
        }),
      });

      if (!resp.ok || !resp.body) {
        throw new Error("Chat stream failed");
      }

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
          } catch {
            // ignore malformed chunk
          }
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
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            See it in action. Right now.
          </h2>
          <p className="text-surface-dark-foreground/60 text-lg">
            This demo is trained on SlotAI's own website. Ask it anything.
          </p>
        </div>

        <div className="grid md:grid-cols-[1fr_1.5fr] gap-10 items-start">
          {/* Suggested questions */}
          <div>
            <p className="text-sm text-surface-dark-foreground/50 mb-4 font-medium">Try asking:</p>
            <div className="space-y-2">
              {suggestedQuestions.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="block w-full text-left text-sm border border-surface-dark-foreground/10 rounded-xl px-4 py-3 hover:bg-surface-dark-foreground/5 transition-colors"
                >
                  → {q}
                </button>
              ))}
            </div>
          </div>

          {/* Chat */}
          <div className="rounded-2xl border border-surface-dark-foreground/10 bg-surface-dark-foreground/5 overflow-hidden">
            {/* Header */}
            <div className="flex items-center gap-2 px-5 py-3 border-b border-surface-dark-foreground/10">
              <Bot className="w-5 h-5" />
              <span className="font-medium text-sm">SlotAI Demo</span>
              <span className="w-2 h-2 rounded-full bg-green animate-pulse-dot ml-1" />
            </div>

            {/* Messages */}
            <div className="px-5 py-5 h-[320px] overflow-y-auto space-y-3">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${msg.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-md"
                      : "bg-surface-dark-foreground/10 text-surface-dark-foreground rounded-bl-md"
                      }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {streaming && (
                <div className="flex justify-start">
                  <div className="bg-surface-dark-foreground/10 rounded-2xl rounded-bl-md px-4 py-3 flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-surface-dark-foreground/40 typing-dot-1" />
                    <span className="w-2 h-2 rounded-full bg-surface-dark-foreground/40 typing-dot-2" />
                    <span className="w-2 h-2 rounded-full bg-surface-dark-foreground/40 typing-dot-3" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <div className="px-5 pb-5">
              <div className="flex items-center gap-2 border border-surface-dark-foreground/10 rounded-full px-4 py-2.5">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !streaming && sendMessage(input)}
                  placeholder="Type a message..."
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-surface-dark-foreground/30 text-surface-dark-foreground"
                />
                <button
                  onClick={() => !streaming && sendMessage(input)}
                  className="w-7 h-7 rounded-full bg-surface-dark-foreground text-surface-dark flex items-center justify-center hover:scale-105 transition-transform"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
