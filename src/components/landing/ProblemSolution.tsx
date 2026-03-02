import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { X, Check } from "lucide-react";

const before = [
  "Calls go to voicemail at night",
  "Website visitors leave without booking",
  "Receptionist answers same questions 50x/day",
  "WhatsApp booking chaos",
  "Missed appointments = lost revenue",
];

const after = [
  "AI answers calls 24/7 in your voice",
  "Website visitors book instantly via chat",
  "AI trained on YOUR content answers FAQs",
  "Structured bookings with confirmations",
  "Zero missed appointments",
];

export default function ProblemSolution() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-20 md:py-28">
      <div className="max-w-5xl mx-auto px-6">
        <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl text-center mb-14 leading-tight">
          Stop losing bookings to voicemail
          <br className="hidden sm:block" /> and missed chats.
        </h2>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Before */}
          <div className="rounded-xl border border-destructive/20 bg-card p-8">
            <p className="text-lg font-medium mb-5">😩 Without SlotAI</p>
            <ul className="space-y-3">
              {before.map((item) => (
                <li key={item} className="flex items-start gap-3 text-muted-foreground">
                  <X className="w-4 h-4 mt-0.5 text-destructive shrink-0" />
                  <span className="text-sm">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* After */}
          <div className="rounded-xl border border-green/30 bg-card p-8 shadow-sm">
            <p className="text-lg font-medium mb-5">✨ With SlotAI</p>
            <ul className="space-y-3">
              {after.map((item) => (
                <li key={item} className="flex items-start gap-3 text-foreground">
                  <Check className="w-4 h-4 mt-0.5 text-green shrink-0" />
                  <span className="text-sm">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
