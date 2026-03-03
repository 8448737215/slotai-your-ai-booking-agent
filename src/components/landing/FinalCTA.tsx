import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { ArrowRight, Sparkles } from "lucide-react";

export default function FinalCTA() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32 bg-surface-dark text-surface-dark-foreground relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 dot-grid opacity-20" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-surface-dark-foreground/[0.02] rounded-full blur-3xl" />

      <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
        <div className="inline-flex items-center gap-2 border border-surface-dark-foreground/10 rounded-full px-4 py-1.5 mb-8 bg-surface-dark-foreground/5">
          <Sparkles className="w-3.5 h-3.5 text-surface-dark-foreground/60" />
          <span className="text-sm text-surface-dark-foreground/60">Ready to automate?</span>
        </div>

        <h2 className="font-heading text-4xl sm:text-5xl md:text-6xl mb-6 leading-tight">
          Your AI booking agent is
          <br />
          <span className="italic">ready to get to work.</span>
        </h2>

        <p className="text-surface-dark-foreground/50 text-lg mb-10 max-w-lg mx-auto">
          Join 500+ businesses that are booking appointments on autopilot with SlotAI.
        </p>

        <div className="flex flex-wrap justify-center gap-4 mb-8">
          <a
            href="/login"
            className="inline-flex items-center gap-2 font-medium bg-surface-dark-foreground text-surface-dark rounded-full px-8 py-3.5 text-base hover:scale-[1.02] transition-transform shadow-lg"
          >
            Start for Free
            <ArrowRight className="w-4 h-4" />
          </a>
          <a
            href="/login"
            className="inline-flex items-center gap-1 font-medium border border-surface-dark-foreground/20 text-surface-dark-foreground rounded-full px-8 py-3.5 text-base hover:bg-surface-dark-foreground/10 transition-colors"
          >
            Book a Demo
          </a>
        </div>

        <p className="text-xs text-surface-dark-foreground/30">
          No credit card required · Setup in 5 minutes · Free plan available forever
        </p>
      </div>
    </section>
  );
}
