import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { ArrowRight, Sparkles } from "lucide-react";

export default function FinalCTA() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32 relative overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-orange-500/20 via-rose-500/10 to-transparent rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-indigo-500/10 via-purple-500/5 to-transparent rounded-full blur-3xl" />

      <div className="relative max-w-3xl mx-auto px-6 text-center">
        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 rounded-full px-4 py-1.5 text-sm text-white/70 font-medium mb-8">
          <Sparkles className="w-4 h-4" /> Get started in minutes
        </div>
        <h2 className="font-heading text-4xl sm:text-5xl md:text-6xl mb-6 leading-tight text-white">
          Your AI booking agent is
          <br />
          <span className="bg-gradient-to-r from-orange-400 to-rose-400 bg-clip-text text-transparent">
            ready to get to work.
          </span>
        </h2>
        <p className="text-white/50 text-lg mb-10 max-w-lg mx-auto">
          Join 500+ businesses already using SlotAI to automate their bookings and customer conversations.
        </p>
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          <a
            href="/login"
            className="inline-flex items-center gap-2 font-semibold bg-gradient-to-r from-orange-500 to-rose-500 text-white rounded-full px-8 py-3.5 text-base hover:shadow-lg hover:shadow-orange-500/25 hover:scale-[1.02] transition-all"
          >
            Start for Free <ArrowRight className="w-4 h-4" />
          </a>
          <a
            href="/login"
            className="inline-flex items-center gap-2 font-medium border border-white/20 text-white rounded-full px-8 py-3.5 text-base hover:bg-white/10 transition-all"
          >
            Book a Demo
          </a>
        </div>
        <p className="text-sm text-white/30">
          No credit card required · Setup in 5 minutes · Free plan available forever
        </p>
      </div>
    </section>
  );
}
