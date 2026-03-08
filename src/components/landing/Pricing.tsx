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
    <section ref={ref} id="pricing" className="fade-in-section py-24 md:py-32 bg-muted/50">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-14">
          <p className="text-sm uppercase tracking-widest text-muted-foreground mb-3 font-medium">Pricing</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Simple pricing.
            <br className="hidden sm:block" />
            <span className="italic">Serious results.</span>
          </h2>
          {/* Toggle */}
          <div className="inline-flex items-center gap-1 text-sm mt-6 bg-card border border-border rounded-full px-1 py-1 shadow-sm">
            <button
              onClick={() => setYearly(false)}
              className={`rounded-full px-5 py-2 text-sm font-medium transition-all duration-300 ${
                !yearly ? "bg-foreground text-background shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setYearly(true)}
              className={`rounded-full px-5 py-2 text-sm font-medium transition-all duration-300 ${
                yearly ? "bg-foreground text-background shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Yearly <span className="text-green text-xs font-medium ml-1">Save 17%</span>
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl p-7 relative flex flex-col transition-all duration-300 ${
                plan.variant === "featured"
                  ? "bg-foreground text-background shadow-2xl shadow-foreground/20 md:scale-[1.03] border-2 border-foreground"
                  : "bg-card border border-border hover:shadow-lg hover:-translate-y-1"
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 text-xs bg-green text-green-foreground rounded-full px-3 py-1 font-medium shadow-md">
                    <Sparkles className="w-3 h-3" />
                    {plan.badge}
                  </span>
                </div>
              )}
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <p className={`text-sm mt-1 mb-5 ${plan.variant === "featured" ? "text-background/60" : "text-muted-foreground"}`}>
                {plan.desc}
              </p>
              <div className="mb-7">
                <span className="text-4xl font-heading">
                  ₹{yearly ? plan.yearly.toLocaleString() : plan.monthly.toLocaleString()}
                </span>
                <span className={`text-sm ml-1 ${plan.variant === "featured" ? "text-background/50" : "text-muted-foreground"}`}>/mo</span>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                      plan.variant === "featured" ? "bg-background/10" : "bg-green/8"
                    }`}>
                      <Check className={`w-3 h-3 ${plan.variant === "featured" ? "text-green-foreground" : "text-green"}`} />
                    </div>
                    {f}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className={`w-full rounded-full py-3.5 text-sm font-medium transition-all duration-300 flex items-center justify-center gap-2 ${
                  plan.variant === "featured"
                    ? "bg-background text-foreground hover:shadow-lg"
                    : "bg-foreground text-background hover:shadow-lg"
                }`}
              >
                {plan.cta}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
