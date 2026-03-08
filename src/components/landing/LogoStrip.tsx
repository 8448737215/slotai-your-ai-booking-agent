import { useScrollFadeIn } from "@/hooks/use-scroll-fade";

const logos = [
  "Shopify", "Squarespace", "Wix", "Square", "Calendly",
  "WordPress", "Webflow", "Stripe", "Google", "Notion",
];

export default function LogoStrip() {
  const ref = useScrollFadeIn();

  return (
    <section
      ref={ref}
      className="fade-in-section py-8 border-y border-foreground/[0.06] bg-muted overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-6 flex items-center gap-10">
        <p className="text-xs text-muted-foreground whitespace-nowrap shrink-0 font-medium hidden sm:block">
          Teams of all sizes trust SlotAI
        </p>
        <div
          className="flex-1 overflow-hidden relative"
          style={{
            maskImage: "linear-gradient(90deg, transparent 0%, black 10%, black 90%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(90deg, transparent 0%, black 10%, black 90%, transparent 100%)",
          }}
        >
          <div className="flex gap-12 animate-marquee w-max">
            {[...logos, ...logos].map((name, i) => (
              <span
                key={`${name}-${i}`}
                className="text-sm font-semibold text-foreground/20 hover:text-foreground/40 transition-colors whitespace-nowrap select-none"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
