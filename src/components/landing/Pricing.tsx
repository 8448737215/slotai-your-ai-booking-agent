import { useState } from "react";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Check, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const plans = [
  {
    name: "FREE",
    price: { monthly: 0, yearly: 0 },
    desc: "Perfect for getting started",
    popular: false,
    features: ["1 AI Agent", "50 chats/month", "Website scanning", "Basic analytics", "Email support"],
    cta: "Start Free",
  },
  {
    name: "PRO",
    price: { monthly: 49, yearly: 39 },
    desc: "For growing businesses",
    popular: true,
    features: ["3 AI Agents", "Unlimited chats", "Voice AI calling", "Advanced analytics", "Priority support", "Custom branding", "API access"],
    cta: "Get Pro",
  },
  {
    name: "AGENCY",
    price: { monthly: 149, yearly: 119 },
    desc: "For agencies & enterprises",
    popular: false,
    features: ["Unlimited AI Agents", "White-label solution", "Voice AI + reminders", "Team management", "Custom integrations", "Dedicated account manager", "SLA guarantee"],
    cta: "Contact Sales",
  },
];

export default function Pricing() {
  const ref = useScrollFadeIn();
  const [yearly, setYearly] = useState(false);

  return (
    <section ref={ref} id="pricing" className="fade-in-section py-24 md:py-32 relative">
      <div className="absolute inset-0 dot-grid" />
      <div className="max-w-5xl mx-auto px-6 relative z-10">
        <div className="text-center mb-14">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-semibold mb-4">PRICING</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl text-foreground leading-[1.1] tracking-[-0.02em] mb-4">
            Flexible pricing for
            <br className="hidden sm:block" />
            growing businesses
          </h2>
          <p className="text-muted-foreground text-base mb-8">Start free, scale as you grow.</p>
          <div className="inline-flex items-center rounded-full p-1 bg-muted border border-foreground/[0.06]">
            <button onClick={() => setYearly(false)} className={`text-sm font-medium px-5 py-2 rounded-full transition-all ${!yearly ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}>Monthly</button>
            <button onClick={() => setYearly(true)} className={`text-sm font-medium px-5 py-2 rounded-full transition-all ${yearly ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}>Yearly — Save 20%</button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {plans.map((plan) => (
            <div key={plan.name} className={`rounded-[20px] border p-7 relative lift-card bg-card ${plan.popular ? "border-foreground/30" : "border-foreground/[0.08]"}`}>
              {plan.popular && <div className="absolute -top-3 right-6 bg-foreground text-background text-[11px] font-semibold px-4 py-1 rounded-full">Popular</div>}
              <p className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground font-semibold mb-2">{plan.name}</p>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-5xl font-heading text-foreground">${yearly ? plan.price.yearly : plan.price.monthly}</span>
                <span className="text-sm text-muted-foreground">/month</span>
              </div>
              <p className="text-sm text-muted-foreground mb-6">{plan.desc}</p>
              <Link to="/login" className={`w-full inline-flex items-center justify-center gap-2 font-semibold rounded-full py-3.5 text-sm transition-all ${plan.popular ? "bg-foreground text-background hover:bg-foreground/90 hover:-translate-y-[1px]" : "bg-transparent border border-foreground/15 text-foreground hover:bg-foreground/[0.03]"}`}>
                {plan.cta}<ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <div className="mt-6 pt-6 border-t border-foreground/[0.06]">
                <p className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground font-semibold mb-3">Features</p>
                <div className="space-y-2.5">
                  {plan.features.map((f) => (
                    <div key={f} className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-foreground shrink-0" />
                      <span className="text-sm text-foreground/60">{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
