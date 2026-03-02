import { useScrollFadeIn } from "@/hooks/use-scroll-fade";

export default function FinalCTA() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32 relative overflow-hidden landing-bg">
      {/* Mesh gradient background */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-[#6ee7b7]/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-[#818cf8]/10 rounded-full blur-[100px]" />
      </div>

      {/* Decorative chat bubble outlines */}
      <div className="absolute top-20 left-[10%] w-16 h-12 rounded-2xl rounded-bl-sm border border-white/[0.04] rotate-[-15deg] opacity-50" />
      <div className="absolute bottom-24 right-[10%] w-20 h-14 rounded-2xl rounded-br-sm border border-white/[0.04] rotate-[10deg] opacity-50" />
      <div className="absolute top-1/2 left-[5%] w-12 h-10 rounded-2xl rounded-bl-sm border border-white/[0.03] rotate-[-8deg] opacity-30" />
      <div className="absolute top-1/3 right-[8%] w-14 h-10 rounded-2xl rounded-br-sm border border-white/[0.03] rotate-[12deg] opacity-30" />

      <div className="relative max-w-3xl mx-auto px-6 text-center">
        <h2 className="landing-heading font-bold text-4xl sm:text-5xl md:text-6xl mb-6 leading-tight text-[#e2e8f0]">
          Your website is waiting for a
          <br />
          <span className="shimmer-text">smarter assistant</span>
        </h2>
        <p className="text-[#4a5568] text-lg mb-10 max-w-lg mx-auto">
          Join 500+ businesses already using SlotAI to automate bookings and customer conversations.
        </p>
        <a
          href="/login"
          className="inline-flex items-center gap-2 font-semibold bg-[#6ee7b7] text-[#0a0a0f] rounded-full px-8 py-3.5 text-base hover:shadow-[0_0_30px_rgba(110,231,183,0.3)] hover:scale-[1.02] transition-all"
        >
          Get Started Free →
        </a>
        <p className="text-xs text-[#4a5568] mt-6 landing-mono">
          No credit card · 5 min setup · Cancel anytime
        </p>
      </div>
    </section>
  );
}
