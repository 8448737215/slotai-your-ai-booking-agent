import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { ArrowRight, Sparkles } from "lucide-react";

export default function FinalCTA() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-32 md:py-48 bg-black text-white relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white/[0.03] rounded-full blur-3xl" />

      <div className="max-w-[1200px] mx-auto px-6 text-center relative z-10">
        <div className="inline-flex items-center gap-2 border border-white/20 rounded-full px-5 py-2 mb-10 bg-white/5">
          <Sparkles className="w-4 h-4 text-white/80" />
          <span className="text-sm font-bold tracking-wide text-white/80 uppercase">Ready to automate?</span>
        </div>

        <h2 className="font-heading font-black text-5xl sm:text-6xl md:text-[5.5rem] mb-8 leading-[1.05] tracking-tighter">
          Your AI booking agent is
          <br />
          <span className="text-neutral-500">ready to get to work.</span>
        </h2>

        <p className="text-neutral-400 text-xl md:text-2xl font-medium mb-12 max-w-2xl mx-auto">
          Join 500+ businesses that are booking appointments on autopilot with SlotAI.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-10">
          <a
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 font-bold bg-white text-black rounded-full px-8 py-4 text-lg hover:scale-105 transition-transform shadow-2xl"
          >
            Start for Free
            <ArrowRight className="w-5 h-5" />
          </a>
          <a
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 font-bold border-2 border-white/20 text-white rounded-full px-8 py-4 text-lg hover:bg-white hover:text-black hover:border-white transition-colors"
          >
            Book a Demo
          </a>
        </div>

        <p className="text-sm font-bold text-neutral-500">
          No credit card required · Setup in 5 minutes · Free plan available forever
        </p>
      </div>
    </section>
  );
}
