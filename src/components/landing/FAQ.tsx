import { useState } from "react";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Plus, Minus } from "lucide-react";

const faqs = [
  { q: "Do I need a developer to set this up?", a: "Not at all. Just enter your website URL, customize your agent, and paste a single script tag on your site. The whole process takes under 5 minutes." },
  { q: "How does the AI learn about my business?", a: "SlotAI automatically crawls your website and all subdomains. It reads your services, pricing, hours, location, and FAQs — then uses that to answer customer questions accurately." },
  { q: "What websites is this compatible with?", a: "Any website! WordPress, Shopify, Wix, Squarespace, custom HTML — if you can paste a script tag, you can use SlotAI." },
  { q: "How does the voice agent work?", a: "Simply forward your business phone number to SlotAI. When customers call, our AI picks up, answers questions, and books appointments — handling unlimited concurrent calls." },
  { q: "Can I customize how the AI responds?", a: "Yes! You can set the tone, personality, and specific responses. You can also add custom instructions and override answers for specific questions." },
  { q: "What happens when the AI can't answer?", a: "The AI gracefully lets the customer know and offers to connect them with a human. You get notified immediately so you can follow up." },
  { q: "Is my customer data safe?", a: "Absolutely. We use bank-level encryption, never share data with third parties, and are fully GDPR compliant. Your data is yours." },
  { q: "Can I cancel anytime?", a: "Yes, no contracts. Cancel anytime from your dashboard. Your free plan stays active forever even if you downgrade." },
];

export default function FAQ() {
  const ref = useScrollFadeIn();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32">
      <div className="max-w-2xl mx-auto px-6">
        <div className="text-center mb-14">
          <p className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground/60 mb-4 font-medium">FAQ</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl">
            Questions?
            <br />
            <span className="italic">We're glad you asked.</span>
          </h2>
        </div>

        <div className="space-y-1.5">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className={`rounded-xl border transition-all duration-300 ${
                openIndex === i ? "border-foreground/8 bg-card shadow-sm" : "border-border/50 bg-transparent hover:bg-card/50"
              }`}
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between px-5 py-4 text-left"
              >
                <span className="text-sm font-medium pr-4">{faq.q}</span>
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all duration-300 ${
                  openIndex === i ? "bg-foreground border-foreground rotate-0" : "border-border/60 rotate-0"
                }`}>
                  {openIndex === i ? (
                    <Minus className="w-2.5 h-2.5 text-background" />
                  ) : (
                    <Plus className="w-2.5 h-2.5 text-muted-foreground/50" />
                  )}
                </div>
              </button>
              <div className={`overflow-hidden transition-all duration-300 ${openIndex === i ? "max-h-40 pb-4 px-5" : "max-h-0"}`}>
                <p className="text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
