import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Check, Sparkles, ArrowRight } from "lucide-react";

const plans = [
  {
    name: "Free",
    monthly: 0,
    yearly: 0,
    desc: "Get started with AI",
    features: ["1 chatbot", "100 chats/mo", "50 bookings", "Basic dashboard", "Community support"],
    cta: "Get Started",
    variant: "default" as const,
  },
  {
    name: "Pro",
    monthly: 1499,
    yearly: 1249,
    desc: "For growing businesses",
    badge: "Most Popular",
    features: ["2 chatbots", "Unlimited chats", "Unlimited bookings", "Voice agent", "Full analytics", "Remove branding", "Priority support"],
    cta: "Start Free Trial",
    variant: "featured" as const,
  },
  {
    name: "Agency",
    monthly: 4999,
    yearly: 4166,
    desc: "For agencies & enterprises",
    features: ["10 chatbots", "Unlimited everything", "Voice agent", "White-label", "Custom integrations", "Dedicated support", "API access"],
    cta: "Contact Sales",
    variant: "default" as const,
  },
];

export default function Pricing() {
  const ref = useScrollFadeIn();
  const [yearly, setYearly] = useState(false);
  const navigate = useNavigate();

  return (
    <section ref={ref} id="pricing" className="fade-in-section py-24 md:py-32 bg-muted/30 relative">
      <div className="absolute inset-0 dot-grid opacity-15 pointer-events-none" />

      <div className="max-w-4xl mx-auto px-6 relative">
        <div className="text-center mb-14">
          <p className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground/60 mb-4 font-medium">Pricing</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Simple pricing.
            <br className="hidden sm:block" />
            <span className="italic">Serious results.</span>
          </h2>
          {/* Toggle */}
          <div className="inline-flex items-center gap-0.5 text-sm mt-6 bg-card border border-border/60 rounded-full px-1 py-1">
            <button
              onClick={() => setYearly(false)}
              className={`rounded-full px-5 py-2 text-xs font-medium transition-all duration-300 ${
                !yearly ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setYearly(true)}
              className={`rounded-full px-5 py-2 text-xs font-medium transition-all duration-300 ${
                yearly ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Yearly <span className="text-green text-[10px] font-medium ml-1">-17%</span>
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl p-6 relative flex flex-col ${
                plan.variant === "featured"
                  ? "bg-foreground text-background shadow-[0_24px_80px_-12px_hsl(var(--foreground)/0.2)] md:scale-[1.02] border border-foreground"
                  : "bg-card border border-border/60 lift-card"
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 text-[10px] bg-green text-green-foreground rounded-full px-2.5 py-0.5 font-medium uppercase tracking-wider">
                    <Sparkles className="w-2.5 h-2.5" />
                    {plan.badge}
                  </span>
                </div>
              )}
              <h3 className="text-base font-semibold">{plan.name}</h3>
              <p className={`text-xs mt-1 mb-5 ${plan.variant === "featured" ? "text-background/50" : "text-muted-foreground"}`}>
                {plan.desc}
              </p>
              <div className="mb-6">
                <span className="text-3xl font-heading">
                  ₹{yearly ? plan.yearly.toLocaleString() : plan.monthly.toLocaleString()}
                </span>
                <span className={`text-xs ml-1 ${plan.variant === "featured" ? "text-background/40" : "text-muted-foreground/60"}`}>/mo</span>
              </div>
              <ul className="space-y-2.5 mb-7 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-xs">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                      plan.variant === "featured" ? "bg-background/8" : "bg-green/6"
                    }`}>
                      <Check className={`w-2.5 h-2.5 ${plan.variant === "featured" ? "text-background/70" : "text-green"}`} />
                    </div>
                    <span className={plan.variant === "featured" ? "text-background/70" : ""}>{f}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className={`w-full rounded-full py-3 text-sm font-medium transition-all duration-300 flex items-center justify-center gap-2 ${
                  plan.variant === "featured"
                    ? "bg-background text-foreground hover:shadow-lg"
                    : "bg-foreground text-background hover:shadow-[0_4px_16px_hsl(var(--foreground)/0.15)]"
                }`}
              >
                {plan.cta}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
