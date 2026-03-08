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
    name: "Business plan",
    monthly: 1499,
    yearly: 1249,
    desc: "For growing businesses",
    badge: "Popular",
    features: ["2 chatbots", "Unlimited chats", "Unlimited bookings", "Voice agent", "Full analytics", "Remove branding", "Priority support"],
    cta: "Get Started",
    variant: "featured" as const,
  },
  {
    name: "Enterprise",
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
  const [yearly, setYearly] = useState(true);
  const navigate = useNavigate();

  return (
    <section ref={ref} id="pricing" className="fade-in-section py-24 md:py-32">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6 bg-card border border-border/60 text-xs text-muted-foreground font-medium">
            Pricing
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-3">
            Flexible pricing for
            <br className="hidden sm:block" />
            <span className="italic">flexible needs.</span>
          </h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-8">
            Every company is unique. Choose the combination of modules and add-ons that fit your workflow, adapting as your needs evolve.
          </p>

          {/* Toggle */}
          <div className="inline-flex items-center gap-0.5 bg-muted/60 border border-border/40 rounded-2xl p-1">
            <button
              onClick={() => setYearly(true)}
              className={`rounded-xl px-5 py-2.5 text-xs font-medium transition-all duration-300 flex items-center gap-2 ${
                yearly ? "bg-foreground text-background shadow-[0_2px_8px_hsl(var(--foreground)/0.15)]" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Bill Yearly
              <span className={`text-[10px] font-semibold rounded-full px-2 py-0.5 ${yearly ? "bg-green text-green-foreground" : "bg-green/10 text-green"}`}>Save 20%</span>
            </button>
            <button
              onClick={() => setYearly(false)}
              className={`rounded-xl px-5 py-2.5 text-xs font-medium transition-all duration-300 ${
                !yearly ? "bg-foreground text-background shadow-[0_2px_8px_hsl(var(--foreground)/0.15)]" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Bill monthly
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-3xl p-7 relative flex flex-col transition-all duration-500 ${
                plan.variant === "featured"
                  ? "bg-foreground text-background shadow-[0_32px_80px_-16px_hsl(var(--foreground)/0.25)] md:scale-[1.03] border-2 border-foreground"
                  : "bg-card border border-border/50 hover:shadow-[0_12px_40px_-8px_hsl(var(--foreground)/0.06)] hover:border-border"
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 text-[10px] bg-green text-green-foreground rounded-full px-3.5 py-1 font-semibold uppercase tracking-wider shadow-[0_4px_12px_hsl(var(--green)/0.3)]">
                    <Sparkles className="w-3 h-3" />
                    {plan.badge}
                  </span>
                </div>
              )}

              <h3 className="text-sm font-medium mb-1">{plan.name}</h3>

              <div className="mb-6 mt-2">
                <span className="text-4xl font-heading">
                  ₹{yearly ? plan.yearly.toLocaleString() : plan.monthly.toLocaleString()}
                </span>
                <span className={`text-xs ml-1.5 ${plan.variant === "featured" ? "text-background/35" : "text-muted-foreground/50"}`}>
                  /mo {yearly && plan.monthly > 0 && <span className="text-[10px]">billed yearly</span>}
                </span>
              </div>

              <p className={`text-xs mb-6 ${plan.variant === "featured" ? "text-background/40" : "text-muted-foreground/60"}`}>
                {plan.desc}
              </p>

              <button
                type="button"
                onClick={() => navigate("/login")}
                className={`w-full rounded-2xl py-3.5 text-sm font-medium transition-all duration-300 flex items-center justify-center gap-2 mb-7 ${
                  plan.variant === "featured"
                    ? "bg-background text-foreground hover:shadow-lg hover:scale-[1.01]"
                    : "bg-foreground text-background hover:shadow-[0_8px_24px_hsl(var(--foreground)/0.15)] hover:scale-[1.01]"
                }`}
              >
                {plan.cta}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <div className="space-y-3 flex-1">
                <p className={`text-[11px] font-semibold uppercase tracking-wider ${plan.variant === "featured" ? "text-background/30" : "text-muted-foreground/40"}`}>
                  Features
                </p>
                {plan.features.map((f) => (
                  <div key={f} className="flex items-center gap-2.5 text-sm">
                    <div className={`w-4.5 h-4.5 rounded-full flex items-center justify-center shrink-0 ${
                      plan.variant === "featured" ? "bg-background/10" : "bg-green/8"
                    }`}>
                      <Check className={`w-3 h-3 ${plan.variant === "featured" ? "text-background/60" : "text-green"}`} />
                    </div>
                    <span className={plan.variant === "featured" ? "text-background/65" : "text-muted-foreground/70"}>
                      {f}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
