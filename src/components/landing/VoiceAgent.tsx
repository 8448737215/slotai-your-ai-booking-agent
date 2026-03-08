import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Phone, Bot, CalendarCheck, Mic, Volume2, Package, ShoppingBag } from "lucide-react";
import { useState } from "react";

const useCases = [
  {
    id: "booking",
    label: "Appointment Booking",
    icon: CalendarCheck,
    conversation: [
      { speaker: "customer", text: "Hi, I'd like to book a haircut for tomorrow" },
      { speaker: "ai", text: "Sure! We have slots at 10 AM, 2 PM and 4:30 PM. Which works for you?" },
      { speaker: "customer", text: "2 PM, please!" },
      { speaker: "ai", text: "Done! You're booked for tomorrow at 2 PM. You'll get a reminder 1 hour before." },
    ],
    result: "✓ Booked — Tomorrow, 2:00 PM",
  },
  {
    id: "tracking",
    label: "Order Tracking",
    icon: Package,
    conversation: [
      { speaker: "customer", text: "Hi, I want to track my order #4521" },
      { speaker: "ai", text: "Let me check... Your order #4521 shipped yesterday via BlueDart." },
      { speaker: "customer", text: "When will it arrive?" },
      { speaker: "ai", text: "Expected delivery is March 10th by 6 PM. I'll send you a reminder." },
    ],
    result: "✓ Tracked — Arriving March 10",
  },
  {
    id: "support",
    label: "Customer Support",
    icon: ShoppingBag,
    conversation: [
      { speaker: "customer", text: "I received a damaged product, order #7832" },
      { speaker: "ai", text: "I'm sorry about that. Would you like a replacement or refund?" },
      { speaker: "customer", text: "Replacement please" },
      { speaker: "ai", text: "Replacement initiated! Pickup notification within 24 hours." },
    ],
    result: "✓ Replacement initiated",
  },
];

export default function VoiceAgent() {
  const ref = useScrollFadeIn();
  const [activeCase, setActiveCase] = useState("booking");
  const current = useCases.find((c) => c.id === activeCase)!;

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-14">
          <p className="text-xs uppercase tracking-[0.2em] text-[#555] font-semibold mb-4">VOICE AI</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl text-white leading-[1.1] tracking-[-0.02em] mb-4">
            Your AI doesn't just chat.
            <br className="hidden sm:block" />
            <span className="text-brand">It picks up the phone.</span>
          </h2>
          <p className="text-[#888] text-base max-w-lg mx-auto">
            From booking appointments to tracking orders — handle every call with natural voice AI.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {useCases.map((uc) => (
            <button
              key={uc.id}
              onClick={() => setActiveCase(uc.id)}
              className={`inline-flex items-center gap-2 text-sm font-medium rounded-full px-5 py-3 border transition-all duration-300 ${
                activeCase === uc.id
                  ? "bg-brand text-white border-brand"
                  : "bg-transparent text-[#888] border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.15)]"
              }`}
            >
              <uc.icon className="w-4 h-4" />
              {uc.label}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-10 items-center">
          {/* Phone mockup */}
          <div className="flex justify-center">
            <div className="w-[300px] rounded-[2.5rem] border-2 border-[rgba(255,255,255,0.08)] bg-[#111] overflow-hidden shadow-[0_32px_80px_rgba(0,0,0,0.5)] relative">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-[#111] rounded-b-3xl border-x-2 border-b-2 border-[rgba(255,255,255,0.08)] z-10" />

              {/* Phone header */}
              <div className="bg-brand/5 px-5 pt-10 pb-4 text-center border-b border-[rgba(255,255,255,0.06)]">
                <div className="w-14 h-14 rounded-2xl bg-brand/10 border border-brand/20 flex items-center justify-center mx-auto mb-3 relative">
                  <Phone className="w-6 h-6 text-brand" />
                  <div className="absolute inset-0 rounded-2xl animate-glow-ring" />
                </div>
                <p className="text-sm font-semibold text-white">Active Call</p>
                <p className="text-[11px] text-[#555] mt-0.5">+91 98765 43210</p>
                <div className="flex items-center justify-center gap-1.5 mt-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-green animate-pulse-dot" />
                  <span className="text-[11px] text-green font-medium font-mono">00:42</span>
                </div>
              </div>

              {/* Conversation */}
              <div className="p-4 space-y-2.5 min-h-[220px]">
                {current.conversation.map((msg, i) => (
                  <div key={`${activeCase}-${i}`} className="flex gap-2">
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        msg.speaker === "customer" ? "bg-[#1a1a1a] border border-[rgba(255,255,255,0.06)]" : "bg-brand"
                      }`}
                    >
                      {msg.speaker === "customer" ? (
                        <Mic className="w-2.5 h-2.5 text-[#555]" />
                      ) : (
                        <Volume2 className="w-2.5 h-2.5 text-white" />
                      )}
                    </div>
                    <div className={`rounded-2xl px-3 py-2 text-xs max-w-[85%] ${
                      msg.speaker === "customer" ? "bg-[#1a1a1a] rounded-bl-md" : "bg-brand/5 border border-brand/10 rounded-bl-md"
                    }`}>
                      <p className="text-[9px] text-[#444] mb-0.5 uppercase tracking-wider font-medium">
                        {msg.speaker === "customer" ? "Customer" : "AI Agent"}
                      </p>
                      <p className="text-xs text-[#ccc] leading-relaxed">"{msg.text}"</p>
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-center pt-2">
                  <span className="text-xs font-medium text-brand bg-brand/10 border border-brand/20 rounded-full px-3 py-1.5">
                    {current.result}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Info */}
          <div>
            <h3 className="text-2xl font-heading text-white mb-3">Forward your number. AI handles the rest.</h3>
            <p className="text-sm text-[#888] mb-8 leading-relaxed">
              Your customers call their usual number. SlotAI's voice AI picks up, understands their request, and takes action.
            </p>

            <div className="flex flex-wrap items-center gap-2 mb-8">
              {[
                { icon: Phone, label: "Customer calls" },
                { icon: Bot, label: "AI answers" },
                { icon: CalendarCheck, label: "Action taken" },
              ].map((step, i) => (
                <div key={step.label} className="flex items-center gap-2">
                  <span className="flex items-center gap-1.5 border border-[rgba(255,255,255,0.08)] rounded-full px-4 py-2.5 text-xs bg-[#111] font-medium text-[#ccc]">
                    <step.icon className="w-3.5 h-3.5 text-[#555]" />
                    {step.label}
                  </span>
                  {i < 2 && <span className="text-[#333] text-xs">→</span>}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                "Unlimited concurrent calls",
                "Full transcript saved",
                "Outbound reminders",
                "English & Hindi support",
                "Order tracking ready",
                "Custom voice personality",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5 text-sm text-[#888]">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand/50 shrink-0" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
