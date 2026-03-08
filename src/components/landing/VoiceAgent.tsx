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
      { speaker: "ai", text: "Let me check that for you... Your order #4521 shipped yesterday via BlueDart." },
      { speaker: "customer", text: "When will it arrive?" },
      { speaker: "ai", text: "Expected delivery is March 10th by 6 PM. I'll send you a reminder when it's out for delivery." },
    ],
    result: "✓ Tracked — Arriving March 10",
  },
  {
    id: "support",
    label: "Customer Support",
    icon: ShoppingBag,
    conversation: [
      { speaker: "customer", text: "I received a damaged product, order #7832" },
      { speaker: "ai", text: "I'm sorry about that. I can see your order. Would you like a replacement or refund?" },
      { speaker: "customer", text: "Replacement please" },
      { speaker: "ai", text: "Replacement initiated! You'll receive a pickup notification within 24 hours. Anything else?" },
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
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
          <p className="text-sm uppercase tracking-widest text-muted-foreground mb-3 font-medium">Voice AI</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Your AI doesn't just chat.
            <br className="hidden sm:block" />
            <span className="italic">It picks up the phone.</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            From booking appointments to tracking orders — handle every call scenario with natural voice AI.
          </p>
        </div>

        {/* Use case tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {useCases.map((uc) => (
            <button
              key={uc.id}
              onClick={() => setActiveCase(uc.id)}
              className={`inline-flex items-center gap-2 text-sm font-medium rounded-full px-5 py-2.5 border transition-all duration-300 ${
                activeCase === uc.id
                  ? "bg-foreground text-background border-foreground shadow-md"
                  : "bg-card text-muted-foreground border-border hover:border-foreground/20"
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
            <div className="w-[340px] rounded-[2rem] border border-border bg-card overflow-hidden shadow-2xl shadow-foreground/[0.06] relative">
              {/* Notch */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-foreground/5 rounded-b-2xl" />

              {/* Phone header */}
              <div className="bg-green/5 px-6 pt-10 pb-5 text-center border-b border-border">
                <div className="w-16 h-16 rounded-full bg-green/10 border-2 border-green/20 flex items-center justify-center mx-auto mb-3 relative">
                  <Phone className="w-7 h-7 text-green" />
                  {/* Pulse ring */}
                  <div className="absolute inset-0 rounded-full border-2 border-green/30 animate-ping" />
                </div>
                <p className="text-sm font-semibold">Active Call</p>
                <p className="text-xs text-muted-foreground mt-1">+91 98765 43210</p>
                <div className="flex items-center justify-center gap-1.5 mt-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-green animate-pulse-dot" />
                  <span className="text-xs text-green font-medium">00:42</span>
                </div>
              </div>

              {/* Conversation */}
              <div className="p-5 space-y-3 min-h-[260px]">
                {current.conversation.map((msg, i) => (
                  <div key={i} className="flex gap-2.5">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        msg.speaker === "customer"
                          ? "bg-muted border border-border"
                          : "bg-foreground"
                      }`}
                    >
                      {msg.speaker === "customer" ? (
                        <Mic className="w-3 h-3 text-muted-foreground" />
                      ) : (
                        <Volume2 className="w-3 h-3 text-background" />
                      )}
                    </div>
                    <div
                      className={`rounded-2xl px-4 py-2.5 text-sm max-w-[85%] ${
                        msg.speaker === "customer"
                          ? "bg-muted rounded-bl-sm"
                          : "bg-foreground/[0.03] border border-border rounded-bl-sm"
                      }`}
                    >
                      <p className="text-[10px] text-muted-foreground mb-0.5 uppercase tracking-wider font-medium">
                        {msg.speaker === "customer" ? "Customer" : "AI Agent"}
                      </p>
                      <p className="text-sm leading-relaxed">"{msg.text}"</p>
                    </div>
                  </div>
                ))}

                {/* Result */}
                <div className="flex items-center justify-center pt-2">
                  <span className="text-sm font-medium text-green bg-green/8 border border-green/15 rounded-full px-4 py-2">
                    {current.result}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Info */}
          <div>
            <h3 className="text-2xl font-heading mb-4">
              Forward your number. AI handles the rest.
            </h3>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Your customers call their usual number. SlotAI's voice AI picks up, understands their request,
              and takes action — booking appointments, tracking orders, or handling support — all in natural conversation.
            </p>

            {/* Flow */}
            <div className="flex flex-wrap items-center gap-3 mb-8">
              {[
                { icon: Phone, label: "Customer calls" },
                { icon: Bot, label: "AI answers" },
                { icon: CalendarCheck, label: "Action taken" },
              ].map((step, i) => (
                <div key={step.label} className="flex items-center gap-2">
                  <span className="flex items-center gap-1.5 border border-border rounded-full px-4 py-2 text-sm bg-card">
                    <step.icon className="w-3.5 h-3.5" />
                    {step.label}
                  </span>
                  {i < 2 && <span className="text-muted-foreground">→</span>}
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
                <div key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="w-1.5 h-1.5 rounded-full bg-green shrink-0" />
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
