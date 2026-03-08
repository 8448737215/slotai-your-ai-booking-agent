import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { X, Check, ArrowRight } from "lucide-react";

const comparisons = [
  {
    before: { text: "Calls go to voicemail at night", stat: "67% calls missed" },
    after: { text: "AI answers calls 24/7 in your voice", stat: "0 missed calls" },
  },
  {
    before: { text: "Visitors leave without booking", stat: "89% bounce rate" },
    after: { text: "Chat widget books instantly", stat: "3× more bookings" },
  },
  {
    before: { text: "Staff answers same questions 50×/day", stat: "3 hrs wasted daily" },
    after: { text: "AI handles all FAQs automatically", stat: "95% resolved" },
  },
  {
    before: { text: "No-shows drain revenue", stat: "₹50K/mo lost" },
    after: { text: "Auto voice reminders reduce no-shows", stat: "80% fewer no-shows" },
  },
];

export default function ProblemSolution() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6 bg-card border border-border/60 text-xs text-muted-foreground font-medium">
            Why SlotAI
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl leading-tight">
            From missed calls to
            <br className="hidden sm:block" />
            <span className="italic">booked calendars.</span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {comparisons.map((item, i) => (
            <div
              key={i}
              className="group rounded-3xl border border-border/50 bg-card p-6 hover:shadow-[0_8px_32px_-8px_hsl(var(--foreground)/0.06)] transition-all duration-500 hover:border-border"
            >
              {/* Before */}
              <div className="flex items-start gap-3 mb-4 pb-4 border-b border-border/30">
                <div className="w-8 h-8 rounded-xl bg-destructive/8 flex items-center justify-center shrink-0">
                  <X className="w-3.5 h-3.5 text-destructive/60" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.before.text}</p>
                  <p className="text-xs font-mono text-destructive/40 mt-1">{item.before.stat}</p>
                </div>
              </div>

              {/* After */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-green/8 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 text-green/60" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground leading-relaxed">{item.after.text}</p>
                  <p className="text-xs font-mono text-green/50 mt-1">{item.after.stat}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
