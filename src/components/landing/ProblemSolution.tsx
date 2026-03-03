import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { X, Check, TrendingUp, TrendingDown } from "lucide-react";

const before = [
  { text: "Calls go to voicemail at night", stat: "67% calls missed" },
  { text: "Website visitors leave without booking", stat: "89% bounce rate" },
  { text: "Receptionist answers same questions 50x/day", stat: "3hrs wasted" },
  { text: "Missed appointments = lost revenue", stat: "₹50K/mo lost" },
];

const after = [
  { text: "AI answers calls 24/7 in your brand voice", stat: "0 missed calls" },
  { text: "Website visitors book instantly via chat", stat: "3x bookings" },
  { text: "AI trained on YOUR content answers FAQs", stat: "95% resolved" },
  { text: "Zero missed appointments with reminders", stat: "₹1.5L/mo saved" },
];

export default function ProblemSolution() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
          <p className="text-sm uppercase tracking-widest text-muted-foreground mb-3 font-medium">The problem</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl leading-tight">
            Stop losing bookings to voicemail
            <br className="hidden sm:block" /> and missed chats.
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Before */}
          <div className="rounded-2xl border border-destructive/15 bg-card p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-destructive/[0.03] rounded-full blur-2xl" />
            <div className="flex items-center gap-2 mb-6">
              <TrendingDown className="w-5 h-5 text-destructive" />
              <p className="text-lg font-semibold">Without SlotAI</p>
            </div>
            <ul className="space-y-4">
              {before.map((item) => (
                <li key={item.text} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-destructive/10 flex items-center justify-center mt-0.5 shrink-0">
                    <X className="w-3 h-3 text-destructive" />
                  </div>
                  <div className="flex-1">
                    <span className="text-sm text-muted-foreground">{item.text}</span>
                    <span className="block text-xs font-mono text-destructive/70 mt-0.5">{item.stat}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* After */}
          <div className="rounded-2xl border border-green/20 bg-card p-8 relative overflow-hidden shadow-sm">
            <div className="absolute top-0 right-0 w-32 h-32 bg-green/[0.04] rounded-full blur-2xl" />
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="w-5 h-5 text-green" />
              <p className="text-lg font-semibold">With SlotAI</p>
            </div>
            <ul className="space-y-4">
              {after.map((item) => (
                <li key={item.text} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-green/10 flex items-center justify-center mt-0.5 shrink-0">
                    <Check className="w-3 h-3 text-green" />
                  </div>
                  <div className="flex-1">
                    <span className="text-sm text-foreground">{item.text}</span>
                    <span className="block text-xs font-mono text-green/70 mt-0.5">{item.stat}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
