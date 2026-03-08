import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { ArrowRight, Check } from "lucide-react";

export default function FinalCTA() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-28 md:py-36 bg-foreground text-background relative overflow-hidden noise-overlay">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(circle, hsl(0 0% 100%) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-background/[0.02] rounded-full blur-[200px]" />
      </div>

      <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
        <p className="text-[11px] uppercase tracking-[0.15em] text-background/25 mb-6 font-medium">Ready to automate?</p>

        <h2 className="font-heading text-4xl sm:text-5xl md:text-6xl mb-6 leading-tight">
          Your AI agent is
          <br />
          <span className="italic">ready to work.</span>
        </h2>

        <p className="text-background/35 text-base mb-10 max-w-md mx-auto">
          Join 500+ businesses booking appointments on autopilot with SlotAI.
        </p>

        <div className="flex flex-wrap justify-center gap-3 mb-10">
          <a
            href="/login"
            className="group inline-flex items-center gap-2 font-medium bg-background text-foreground rounded-full px-7 py-3.5 text-sm hover:shadow-[0_8px_30px_hsl(0_0%_100%/0.15)] transition-all duration-300"
          >
            Start for Free
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </a>
          <a
            href="/login"
            className="inline-flex items-center gap-1 font-medium border border-background/10 text-background rounded-full px-7 py-3.5 text-sm hover:bg-background/5 transition-all duration-300"
          >
            Book a Demo
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-background/25">
          {["No credit card", "5-min setup", "Free forever plan"].map((t) => (
            <span key={t} className="flex items-center gap-1.5">
              <Check className="w-3 h-3" />
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
