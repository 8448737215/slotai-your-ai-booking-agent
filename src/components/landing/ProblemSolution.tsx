import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { TrendingDown, TrendingUp, X, Check } from "lucide-react";

const problems = [
  { icon: X, text: "Missed calls = missed revenue" },
  { icon: X, text: "Manual booking takes 10+ min" },
  { icon: X, text: "No-shows cost you ₹50K/month" },
  { icon: X, text: "Can't answer after hours" },
];

const solutions = [
  { icon: Check, text: "AI picks up every call 24/7" },
  { icon: Check, text: "Instant booking in 30 seconds" },
  { icon: Check, text: "Auto reminders cut no-shows 80%" },
  { icon: Check, text: "Works while you sleep" },
];

export default function ProblemSolution() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32 bg-muted">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-semibold mb-4">WHY SLOTAI</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl text-foreground leading-[1.1] tracking-[-0.02em]">
            Stop losing customers to
            <br className="hidden sm:block" />
            missed calls & slow booking.
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-[20px] border border-foreground/[0.07] bg-card p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-destructive/10 border border-destructive/20 flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-destructive" />
              </div>
              <h3 className="text-lg font-heading text-foreground">Without SlotAI</h3>
            </div>
            <div className="space-y-4">
              {problems.map((item) => (
                <div key={item.text} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-destructive/10 flex items-center justify-center shrink-0">
                    <item.icon className="w-3 h-3 text-destructive" />
                  </div>
                  <span className="text-sm text-muted-foreground">{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[20px] border border-foreground/20 bg-card p-8 relative overflow-hidden">
            <div className="relative">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-foreground/[0.05] border border-foreground/10 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-foreground" />
                </div>
                <h3 className="text-lg font-heading text-foreground">With SlotAI</h3>
              </div>
              <div className="space-y-4">
                {solutions.map((item) => (
                  <div key={item.text} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-foreground/[0.05] flex items-center justify-center shrink-0">
                      <item.icon className="w-3 h-3 text-foreground" />
                    </div>
                    <span className="text-sm text-foreground/70">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
