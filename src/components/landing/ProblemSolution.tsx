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
    <section ref={ref} className="fade-in-section py-24 md:py-32 bg-[#0a0a0a]">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <p className="text-xs uppercase tracking-[0.2em] text-[#555] font-semibold mb-4">WHY SLOTAI</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl text-white leading-[1.1] tracking-[-0.02em]">
            Stop losing customers to
            <br className="hidden sm:block" />
            <span className="text-brand">missed calls & slow booking.</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-[20px] border border-[rgba(255,255,255,0.07)] bg-[#111] p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-destructive/10 border border-destructive/20 flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-destructive" />
              </div>
              <h3 className="text-lg font-heading text-white">Without SlotAI</h3>
            </div>
            <div className="space-y-4">
              {problems.map((item) => (
                <div key={item.text} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-destructive/10 flex items-center justify-center shrink-0">
                    <item.icon className="w-3 h-3 text-destructive" />
                  </div>
                  <span className="text-sm text-[#888]">{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[20px] border border-[rgba(249,115,22,0.2)] bg-[#111] p-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_50%_0%,rgba(249,115,22,0.04),transparent)]" />
            <div className="relative">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-brand/10 border border-brand/20 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-brand" />
                </div>
                <h3 className="text-lg font-heading text-white">With SlotAI</h3>
              </div>
              <div className="space-y-4">
                {solutions.map((item) => (
                  <div key={item.text} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-brand/10 flex items-center justify-center shrink-0">
                      <item.icon className="w-3 h-3 text-brand" />
                    </div>
                    <span className="text-sm text-[#ccc]">{item.text}</span>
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
