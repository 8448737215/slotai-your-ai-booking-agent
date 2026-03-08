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
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <p className="text-sm uppercase tracking-widest text-muted-foreground mb-3 font-medium">Why SlotAI</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl leading-tight">
            From missed calls to
            <br className="hidden sm:block" />
            <span className="italic">booked calendars.</span>
          </h2>
        </div>

        <div className="space-y-4">
          {comparisons.map((item, i) => (
            <div
              key={i}
              className="group grid md:grid-cols-[1fr_auto_1fr] gap-4 items-center rounded-2xl border border-border bg-card p-5 md:p-6 hover:shadow-md transition-all duration-300"
            >
              {/* Before */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-destructive/8 flex items-center justify-center shrink-0 mt-0.5">
                  <X className="w-4 h-4 text-destructive" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{item.before.text}</p>
                  <p className="text-xs font-mono text-destructive/60 mt-1">{item.before.stat}</p>
                </div>
              </div>

              {/* Arrow */}
              <div className="hidden md:flex items-center justify-center">
                <div className="w-10 h-10 rounded-full bg-muted border border-border flex items-center justify-center group-hover:bg-green/10 group-hover:border-green/20 transition-colors">
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-green transition-colors" />
                </div>
              </div>

              {/* After */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-green/8 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-4 h-4 text-green" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{item.after.text}</p>
                  <p className="text-xs font-mono text-green/70 mt-1">{item.after.stat}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
