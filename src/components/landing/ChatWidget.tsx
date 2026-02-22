import { useState, useEffect } from "react";
import { X, Send, Bot } from "lucide-react";

const quickPrompts = [
  { icon: "💇", label: "Book Appt" },
  { icon: "💰", label: "Pricing" },
  { icon: "🕐", label: "Hours" },
  { icon: "📍", label: "Location" },
];

interface Message {
  role: "bot" | "user";
  text: string;
}

export default function ChatWidget({ className = "" }: { className?: string }) {
  const [phase, setPhase] = useState(0); // 0=empty, 1=typing, 2=message, 3=prompts
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [showPrompts, setShowPrompts] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 1500);
    const t2 = setTimeout(() => {
      setMessages([
        {
          role: "bot",
          text: "Hi! I can help you book appointments and answer questions about this business. What would you like to know?",
        },
      ]);
      setPhase(2);
    }, 2500);
    const t3 = setTimeout(() => {
      setShowPrompts(true);
      setPhase(3);
    }, 3500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setShowPrompts(false);

    // Mock bot reply
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: "Great question! Let me check that for you. We have availability tomorrow at 2 PM and 4 PM. Would either of those work?",
        },
      ]);
    }, 1200);
  };

  return (
    <div
      className={`w-full max-w-sm bg-card rounded-2xl border border-border shadow-lg overflow-hidden animate-bounce-in ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <Bot className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <p className="text-sm font-medium">SlotAI Assistant</p>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green animate-pulse-dot" />
              <span className="text-xs text-muted-foreground">Online now</span>
            </div>
          </div>
        </div>
        <button className="text-muted-foreground hover:text-foreground">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="px-4 py-4 min-h-[220px] max-h-[280px] overflow-y-auto space-y-3">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground rounded-br-md"
                  : "bg-muted text-foreground rounded-bl-md"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {phase === 1 && (
          <div className="flex justify-start">
            <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3 flex gap-1">
              <span className="w-2 h-2 rounded-full bg-muted-foreground typing-dot-1" />
              <span className="w-2 h-2 rounded-full bg-muted-foreground typing-dot-2" />
              <span className="w-2 h-2 rounded-full bg-muted-foreground typing-dot-3" />
            </div>
          </div>
        )}

        {/* Quick prompts */}
        {showPrompts && (
          <div className="grid grid-cols-2 gap-2 pt-1">
            {quickPrompts.map((p) => (
              <button
                key={p.label}
                onClick={() => {
                  setInput(p.label);
                }}
                className="flex items-center gap-2 text-xs border border-border rounded-xl px-3 py-2 hover:bg-muted transition-colors text-left"
              >
                <span>{p.icon}</span>
                <span>{p.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Input */}
      <div className="px-4 pb-4">
        <div className="flex items-center gap-2 border border-border rounded-full px-3 py-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Type a message..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            onClick={handleSend}
            className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:scale-105 transition-transform"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
