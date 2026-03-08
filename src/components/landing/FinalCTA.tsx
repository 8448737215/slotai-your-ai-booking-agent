import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function FinalCTA() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32 relative">
      <div className="max-w-3xl mx-auto px-6 relative z-10">
        <div className="rounded-[24px] border border-foreground/[0.07] bg-foreground p-10 md:p-16 text-center relative overflow-hidden">
          <div className="absolute top-8 left-8 w-16 h-16 border border-background/[0.06] rounded-xl rotate-12" />
          <div className="absolute bottom-12 right-12 w-12 h-12 border border-background/[0.06] rounded-lg -rotate-12" />
          <div className="relative">
            <h2 className="font-heading text-3xl sm:text-4xl md:text-[56px] text-background leading-[1.1] tracking-[-0.02em] mb-4">
              Take Control of Your
              <br />
              Bookings Now
            </h2>
            <p className="text-background/50 text-base max-w-md mx-auto mb-8">Join hundreds of businesses already using SlotAI to grow on autopilot.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/login" className="group inline-flex items-center gap-2 font-semibold bg-background text-foreground rounded-full px-8 py-4 text-sm hover:bg-background/90 hover:-translate-y-[2px] transition-all duration-300">
                Start Free<ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <a href="#demo" className="inline-flex items-center gap-2 font-medium text-background rounded-full px-8 py-4 text-sm border border-background/20 hover:bg-background/[0.05] transition-all">
                Watch Demo<ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
