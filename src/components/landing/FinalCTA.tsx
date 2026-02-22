import { useScrollFadeIn } from "@/hooks/use-scroll-fade";

export default function FinalCTA() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32 bg-surface-dark text-surface-dark-foreground dot-grid">
      <div className="max-w-3xl mx-auto px-6 text-center">
        <h2 className="font-heading text-4xl sm:text-5xl md:text-6xl mb-8 leading-tight">
          Your AI booking agent is
          <br />
          ready to get to work.
        </h2>
        <div className="flex flex-wrap justify-center gap-4 mb-6">
          <a
            href="#pricing"
            className="inline-flex items-center gap-1 font-medium bg-surface-dark-foreground text-surface-dark rounded-full px-7 py-3 text-base hover:scale-[1.02] transition-transform"
          >
            Start for Free →
          </a>
          <a
            href="#demo"
            className="inline-flex items-center gap-1 font-medium border border-surface-dark-foreground/20 text-surface-dark-foreground rounded-full px-7 py-3 text-base hover:bg-surface-dark-foreground/10 transition-colors"
          >
            Book a Demo
          </a>
        </div>
        <p className="text-sm text-surface-dark-foreground/50">
          No credit card required · Setup in 5 minutes · Free plan available forever
        </p>
      </div>
    </section>
  );
}
