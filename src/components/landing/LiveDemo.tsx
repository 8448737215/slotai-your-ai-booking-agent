import { useState, useRef, useEffect } from "react";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Send, Bot } from "lucide-react";

const suggestedQuestions = [
  "What does SlotAI do?",
  "How do I embed the widget?",
  "What's in the free plan?",
  "Can it work for my clinic?",
  "How does voice calling work?",
];

interface Msg {
  role: "bot" | "user";
  text: string;
}

const botResponses: Record<string, string> = {
  "What does SlotAI do?":
    "SlotAI is an AI-powered booking agent that you can embed on your website or connect to your phone line. It answers customer questions, handles appointment bookings, and works 24/7 — all trained on your actual website content.",
  "How do I embed the widget?":
    "Just paste a single script tag into your website's HTML — it works on any platform. WordPress, Shopify, Wix, custom sites... everything. Takes about 30 seconds.",
  "What's in the free plan?":
    "The free plan includes 1 chatbot, 100 chats/month, and 50 bookings. No credit card required, and it's free forever. Upgrade anytime for unlimited usage and voice agents.",
  "Can it work for my clinic?":
    "Absolutely! SlotAI works for any appointment-based business — clinics, salons, spas, restaurants, coaching practices, gyms, and more. It learns your specific services and availability.",
  "How does voice calling work?":
    "Just forward your business number to SlotAI. When customers call, our AI picks up, answers their questions naturally, and books appointments — handling unlimited concurrent calls.",
};

export default function LiveDemo() {
  const ref = useScrollFadeIn();
  const [messages, setMessages] = useState<Msg[]>([
    { role: "bot", text: "Hi! I'm the SlotAI demo agent. Ask me anything about SlotAI!" },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text }]);
    setTyping(true);

    const response =
      botResponses[text] ||
      "That's a great question! SlotAI can handle a wide range of inquiries. For more details, sign up for a free account and try it with your own website.";

    // Typewriter effect
    setTimeout(() => {
      setTyping(false);
      let displayed = "";
      const words = response.split(" ");
      let i = 0;
      const interval = setInterval(() => {
        displayed += (i > 0 ? " " : "") + words[i];
        i++;
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?.role === "bot" && i > 1) {
            return [...prev.slice(0, -1), { role: "bot", text: displayed }];
          }
          return [...prev, { role: "bot", text: displayed }];
        });
        if (i >= words.length) clearInterval(interval);
      }, 40);
    }, 800);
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
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-md"
                        : "bg-surface-dark-foreground/10 text-surface-dark-foreground rounded-bl-md"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {typing && (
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
                  onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
                  placeholder="Type a message..."
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-surface-dark-foreground/30 text-surface-dark-foreground"
                />
                <button
                  onClick={() => sendMessage(input)}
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
