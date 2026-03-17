import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { supabase } from "@/integrations/supabase/client";
import { Check, Sparkles, Zap, Rocket, Building2 } from "lucide-react";

const plans = [
  {
    name: "Free",
    monthly: 0,
    yearly: 0,
    desc: "Try SlotAI forever — no card needed",
    icon: Zap,
    features: [
      "1 AI agent",
      "100 messages / month",
      "20 messages / day",
      "Widget branding",
      "Basic dashboard",
      "Community support",
    ],
    cta: "Get Started Free",
    variant: "default" as const,
  },
  {
    name: "Starter",
    monthly: 19,
    yearly: 16,
    desc: "For small businesses getting started",
    icon: Zap,
    trial: true,
    features: [
      "1 AI agent",
      "4,000 messages / month",
      "Widget branding",
      "Full analytics dashboard",
      "Email support",
    ],
    cta: "Start 7-Day Free Trial",
    variant: "default" as const,
  },
  {
    name: "Growth",
    monthly: 49,
    yearly: 41,
    desc: "For growing businesses",
    badge: "Most Popular",
    icon: Rocket,
    trial: true,
    features: [
      "2 AI agents",
      "10,000 messages / month",
      "2 hrs voice calling / month",
      "WhatsApp notifications",
      "Shopify integration",
      "Widget branding",
      "Priority support",
    ],
    cta: "Start 7-Day Free Trial",
    variant: "featured" as const,
  },
  {
    name: "Scale",
    monthly: 99,
    yearly: 83,
    desc: "For agencies & enterprises",
    icon: Building2,
    trial: true,
    features: [
      "3 AI agents",
      "20,000 messages / month",
      "10 hrs voice calling / month",
      "WhatsApp notifications",
      "Shopify integration",
      "Widget branding",
      "White-label option",
      "Dedicated account manager",
      "API access",
    ],
    cta: "Start 7-Day Free Trial",
    variant: "default" as const,
  },
];

export default function Pricing() {
  const ref = useScrollFadeIn();
  const [yearly, setYearly] = useState(false);
  const navigate = useNavigate();

  return (
    <section ref={ref} id="pricing" className="fade-in-section py-20 md:py-28 bg-muted">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-12">
          <p className="text-sm uppercase tracking-widest text-muted-foreground mb-3 font-medium">Pricing</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Simple pricing. <span className="italic">Serious results.</span>
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto text-sm">
            Every paid plan includes a 7-day free trial. No credit card required to start.
          </p>
          {/* Toggle */}
          <div className="inline-flex items-center gap-3 text-sm mt-6 bg-card border border-border rounded-full px-1 py-1">
            <button
              onClick={() => setYearly(false)}
              className={`rounded-full px-4 py-1.5 text-sm transition-all ${!yearly ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              Monthly
            </button>
            <button
              onClick={() => setYearly(true)}
              className={`rounded-full px-4 py-1.5 text-sm transition-all ${yearly ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              Yearly <span className="text-green text-xs font-medium ml-1">Save 17%</span>
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl p-6 relative flex flex-col ${
                plan.variant === "featured"
                  ? "bg-primary text-primary-foreground shadow-xl scale-[1.02] border-2 border-primary"
                  : "bg-card border border-border"
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 text-xs bg-green text-green-foreground rounded-full px-3 py-1 font-medium shadow-sm">
                    <Sparkles className="w-3 h-3" />
                    {plan.badge}
                  </span>
                </div>
              )}
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <p className={`text-xs mt-1 mb-4 ${plan.variant === "featured" ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                {plan.desc}
              </p>
              <div className="mb-1">
                <span className="text-4xl font-heading">
                  ${yearly ? plan.yearly : plan.monthly}
                </span>
                <span className={`text-sm ${plan.variant === "featured" ? "text-primary-foreground/60" : "text-muted-foreground"}`}>/mo</span>
              </div>
              {plan.trial && (
                <p className={`text-xs mb-4 ${plan.variant === "featured" ? "text-primary-foreground/60" : "text-muted-foreground"}`}>
                  7-day free trial included
                </p>
              )}
              {!plan.trial && <p className="text-xs mb-4 text-muted-foreground">Free forever</p>}
              <ul className="space-y-2.5 mb-6 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check className={`w-4 h-4 shrink-0 mt-0.5 ${plan.variant === "featured" ? "text-green-foreground" : "text-green"}`} />
                    {f}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => navigate("/signup")}
                className={`w-full rounded-full py-2.5 text-sm font-medium transition-all hover:scale-[1.02] ${
                  plan.variant === "featured"
                    ? "bg-primary-foreground text-primary"
                    : "bg-primary text-primary-foreground"
                }`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
