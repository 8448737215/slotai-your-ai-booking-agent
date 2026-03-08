import { useState, useEffect } from "react";
import { Bot, Send, CalendarCheck, User } from "lucide-react";

interface ChatMsg {
  role: "bot" | "user";
  text: string;
  isBooking?: boolean;
}

const conversationFlow: ChatMsg[] = [
  { role: "bot", text: "Hi! 👋 Welcome to Glamour Studio. How can I help you today?" },
  { role: "user", text: "I'd like to book a haircut for tomorrow" },
  { role: "bot", text: "Sure! We have these slots available tomorrow:" },
  { role: "bot", text: "✅ 10:00 AM\n✅ 2:00 PM\n✅ 4:30 PM\n\nWhich one works for you?" },
  { role: "user", text: "2 PM please" },
  { role: "bot", text: "Great choice! Let me book that for you.", isBooking: true },
  { role: "bot", text: "✨ Appointment confirmed!\n📅 Tomorrow, 2:00 PM\n💇 Haircut at Glamour Studio\n\nYou'll get a reminder 1 hour before. See you!" },
];

export default function HeroChatDemo() {
  const [visibleMsgs, setVisibleMsgs] = useState<ChatMsg[]>([]);
  const [typing, setTyping] = useState(false);
  const [msgIndex, setMsgIndex] = useState(0);
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    if (msgIndex >= conversationFlow.length) return;
    const msg = conversationFlow[msgIndex];
    const delay = msgIndex === 0 ? 1000 : msg.role === "user" ? 1500 : 2000;

    const t1 = setTimeout(() => {
      if (msg.role === "bot") setTyping(true);
    }, delay - 800);

    const t2 = setTimeout(() => {
      setTyping(false);
      if (msg.isBooking) {
        setBooked(true);
        setTimeout(() => setBooked(false), 2000);
      }
      setVisibleMsgs((prev) => [...prev, msg]);
      setMsgIndex((prev) => prev + 1);
    }, delay);

    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [msgIndex]);

  useEffect(() => {
    if (msgIndex >= conversationFlow.length) {
      const restart = setTimeout(() => {
        setVisibleMsgs([]);
        setMsgIndex(0);
        setBooked(false);
      }, 5000);
      return () => clearTimeout(restart);
    }
  }, [msgIndex]);

  return (
    <div className="relative flex min-h-[420px] md:min-h-[460px]">
      {/* Fake website content */}
      <div className="flex-1 p-8 md:p-10 hidden sm:block bg-[#0d0d0d]">
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl bg-[#1a1a1a]" />
            <div className="h-4 w-28 rounded-full bg-[#1a1a1a]" />
          </div>
          <div className="h-8 w-3/4 rounded-xl bg-[#151515]" />
          <div className="space-y-2.5">
            <div className="h-3.5 w-full rounded-full bg-[#131313]" />
            <div className="h-3.5 w-5/6 rounded-full bg-[#131313]" />
            <div className="h-3.5 w-4/6 rounded-full bg-[#131313]" />
          </div>
          <div className="mt-8 grid grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl bg-[#151515] aspect-[4/3] border border-[rgba(255,255,255,0.04)]" />
            ))}
          </div>
        </div>
      </div>

      {/* Chat widget */}
      <div className="w-full sm:w-[360px] border-l border-[rgba(255,255,255,0.06)] bg-[#111] flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[rgba(255,255,255,0.06)] bg-brand">
          <div className="w-9 h-9 rounded-xl bg-[rgba(255,255,255,0.15)] flex items-center justify-center">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-white">Glamour Studio AI</p>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse-dot" />
              <span className="text-[11px] text-white/60">Online</span>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 px-4 py-4 overflow-y-auto space-y-3">
          {visibleMsgs.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} ${
                i === visibleMsgs.length - 1 ? (msg.role === "user" ? "animate-slide-in-right" : "animate-slide-in-left") : ""
              }`}
            >
              {msg.role === "bot" && (
                <div className="w-6 h-6 rounded-lg bg-brand flex items-center justify-center mr-2 mt-1 shrink-0">
                  <Bot className="w-3 h-3 text-white" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-line ${
                  msg.role === "user"
                    ? "bg-brand text-white rounded-br-md"
                    : "bg-[#1a1a1a] text-white/80 rounded-bl-md"
                }`}
              >
                {msg.text}
              </div>
              {msg.role === "user" && (
                <div className="w-6 h-6 rounded-lg bg-[#1a1a1a] flex items-center justify-center ml-2 mt-1 shrink-0">
                  <User className="w-3 h-3 text-[#888]" />
                </div>
              )}
            </div>
          ))}

          {typing && (
            <div className="flex justify-start animate-slide-in-left">
              <div className="w-6 h-6 rounded-lg bg-brand flex items-center justify-center mr-2 mt-1 shrink-0">
                <Bot className="w-3 h-3 text-white" />
              </div>
              <div className="bg-[#1a1a1a] rounded-2xl rounded-bl-md px-4 py-3 flex gap-1">
                <span className="w-2 h-2 rounded-full bg-[#555] typing-dot-1" />
                <span className="w-2 h-2 rounded-full bg-[#555] typing-dot-2" />
                <span className="w-2 h-2 rounded-full bg-[#555] typing-dot-3" />
              </div>
            </div>
          )}

          {booked && (
            <div className="flex justify-center animate-bounce-in">
              <div className="flex items-center gap-2 bg-[rgba(249,115,22,0.1)] border border-[rgba(249,115,22,0.25)] text-brand rounded-full px-4 py-2 text-sm font-medium">
                <CalendarCheck className="w-4 h-4" />
                Booking confirmed!
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="px-4 pb-4">
          <div className="flex items-center gap-2 border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-3 bg-[#1a1a1a]">
            <input
              type="text"
              placeholder="Type a message..."
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-[#555] text-white"
              disabled
            />
            <button className="w-8 h-8 rounded-xl bg-brand text-white flex items-center justify-center">
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[10px] text-[#333] text-center mt-2">Powered by SlotAI</p>
        </div>
      </div>
    </div>
  );
}
