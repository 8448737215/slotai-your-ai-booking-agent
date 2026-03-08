import { useScrollFadeIn } from "@/hooks/use-scroll-fade";

const integrations = [
  "Calendly", "Google Calendar", "Shopify", "Squarespace",
  "Wix", "WordPress", "Stripe", "Square",
  "Webflow", "WhatsApp", "Zapier", "Notion",
];

export default function Integrations() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-14">
          <p className="text-xs uppercase tracking-[0.2em] text-[#555] font-semibold mb-4">INTEGRATIONS</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl text-white leading-[1.1] tracking-[-0.02em] mb-4">
            Works with your
            <br className="hidden sm:block" />
            <span className="text-brand">existing tools.</span>
          </h2>
          <p className="text-[#888] text-base max-w-lg mx-auto">
            Connect SlotAI to the platforms you already use. No migration needed.
          </p>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {integrations.map((name) => (
            <div
              key={name}
              className="rounded-[16px] border border-[rgba(255,255,255,0.07)] bg-[#111] p-5 flex flex-col items-center justify-center gap-3 lift-card hover:border-brand/30 transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-[#1a1a1a] border border-[rgba(255,255,255,0.06)] flex items-center justify-center">
                <span className="text-xs font-bold text-[#444]">{name.slice(0, 2)}</span>
              </div>
              <span className="text-[11px] text-[#888] font-medium text-center">{name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
