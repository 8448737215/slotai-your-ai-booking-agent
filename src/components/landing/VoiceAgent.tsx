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
      { speaker: "ai", text: "Replacement initiated! You'll receive a pickup notification within 24 hours." },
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
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6 bg-card border border-border/60 text-xs text-muted-foreground font-medium">
            Voice AI
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Your AI doesn't just chat.
            <br className="hidden sm:block" />
            <span className="italic">It picks up the phone.</span>
          </h2>
          <p className="text-muted-foreground text-base max-w-lg mx-auto">
            From booking appointments to tracking orders — handle every call scenario with natural voice AI.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {useCases.map((uc) => (
            <button
              key={uc.id}
              onClick={() => setActiveCase(uc.id)}
              className={`inline-flex items-center gap-2 text-sm font-medium rounded-2xl px-5 py-3 border transition-all duration-300 ${
                activeCase === uc.id
                  ? "bg-foreground text-background border-foreground shadow-[0_4px_16px_hsl(var(--foreground)/0.15)]"
                  : "bg-card text-muted-foreground border-border/50 hover:border-foreground/15"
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
            <div className="w-[300px] rounded-[2.5rem] border-2 border-border/40 bg-card overflow-hidden shadow-[0_32px_80px_-16px_hsl(var(--foreground)/0.1)] relative">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-card rounded-b-3xl border-x-2 border-b-2 border-border/40 z-10" />
              
              {/* Phone header */}
              <div className="bg-green/[0.04] px-5 pt-10 pb-4 text-center border-b border-border/30">
                <div className="w-14 h-14 rounded-2xl bg-green/8 border border-green/15 flex items-center justify-center mx-auto mb-3 relative">
                  <Phone className="w-6 h-6 text-green" />
                  <div className="absolute inset-0 rounded-2xl border border-green/20 animate-ping" />
                </div>
                <p className="text-sm font-semibold">Active Call</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">+91 98765 43210</p>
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
                        msg.speaker === "customer" ? "bg-muted/60 border border-border/40" : "bg-foreground"
                      }`}
                    >
                      {msg.speaker === "customer" ? (
                        <Mic className="w-2.5 h-2.5 text-muted-foreground/60" />
                      ) : (
                        <Volume2 className="w-2.5 h-2.5 text-background" />
                      )}
                    </div>
                    <div className={`rounded-2xl px-3 py-2 text-xs max-w-[85%] ${
                      msg.speaker === "customer" ? "bg-muted/30 rounded-bl-md" : "bg-foreground/[0.03] border border-border/30 rounded-bl-md"
                    }`}>
                      <p className="text-[9px] text-muted-foreground/40 mb-0.5 uppercase tracking-wider font-medium">
                        {msg.speaker === "customer" ? "Customer" : "AI Agent"}
                      </p>
                      <p className="text-xs leading-relaxed">"{msg.text}"</p>
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-center pt-2">
                  <span className="text-xs font-medium text-green bg-green/8 border border-green/15 rounded-full px-3 py-1.5">
                    {current.result}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Info */}
          <div>
            <h3 className="text-2xl font-heading mb-3">Forward your number. AI handles the rest.</h3>
            <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
              Your customers call their usual number. SlotAI's voice AI picks up, understands their request, and takes action — all in natural conversation.
            </p>

            <div className="flex flex-wrap items-center gap-2 mb-8">
              {[
                { icon: Phone, label: "Customer calls" },
                { icon: Bot, label: "AI answers" },
                { icon: CalendarCheck, label: "Action taken" },
              ].map((step, i) => (
                <div key={step.label} className="flex items-center gap-2">
                  <span className="flex items-center gap-1.5 border border-border/50 rounded-2xl px-4 py-2.5 text-xs bg-card font-medium">
                    <step.icon className="w-3.5 h-3.5 text-muted-foreground/50" />
                    {step.label}
                  </span>
                  {i < 2 && <span className="text-muted-foreground/30 text-xs">→</span>}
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
                <div key={item} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                  <div className="w-1.5 h-1.5 rounded-full bg-green/40 shrink-0" />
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
