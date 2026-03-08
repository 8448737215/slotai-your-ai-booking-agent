import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { ShoppingBag, Calendar, MessageSquare, Globe, ArrowRight } from "lucide-react";

const integrations = [
  {
    icon: ShoppingBag,
    name: "Shopify",
    desc: "Track orders, answer product queries, and handle returns via AI chat & voice.",
    status: "Coming Soon",
    features: ["Order tracking", "Product Q&A", "Return handling"],
  },
  {
    icon: MessageSquare,
    name: "WhatsApp",
    desc: "Extend your AI agent to WhatsApp. Same intelligence, customers' favorite channel.",
    status: "Coming Soon",
    features: ["Auto replies", "Appointment booking", "Broadcast reminders"],
  },
  {
    icon: Calendar,
    name: "Google Calendar",
    desc: "Two-way sync with Google Calendar. Real-time availability, zero conflicts.",
    status: "Available",
    features: ["2-way sync", "Real-time slots", "Team calendars"],
  },
  {
    icon: Globe,
    name: "Any Website",
    desc: "One script tag to embed on WordPress, Wix, Squarespace, Shopify, or custom sites.",
    status: "Available",
    features: ["1-line embed", "All platforms", "Auto-theming"],
  },
];

export default function Integrations() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6 bg-card border border-border/60 text-xs text-muted-foreground font-medium">
            Integrations
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Connects with tools
            <br className="hidden sm:block" />
            <span className="italic">you already use.</span>
          </h2>
          <p className="text-muted-foreground text-base max-w-lg mx-auto">
            SlotAI plugs into your existing workflow. More integrations shipping every month.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {integrations.map((item) => (
            <div
              key={item.name}
              className="group rounded-3xl border border-border/50 bg-card p-6 hover:shadow-[0_12px_40px_-8px_hsl(var(--foreground)/0.06)] hover:border-border transition-all duration-500"
            >
              <div className="flex items-start justify-between mb-5">
                <div className="w-11 h-11 rounded-2xl bg-muted/60 border border-border/40 flex items-center justify-center group-hover:bg-foreground group-hover:border-foreground transition-all duration-500">
                  <item.icon className="w-5 h-5 text-foreground/50 group-hover:text-background transition-colors duration-500" />
                </div>
                <span
                  className={`text-[10px] font-medium px-3 py-1.5 rounded-full uppercase tracking-wider ${
                    item.status === "Available"
                      ? "bg-green/8 text-green border border-green/15"
                      : "bg-amber/8 text-amber border border-amber/15"
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <h3 className="text-[15px] font-semibold mb-1.5">{item.name}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-5">{item.desc}</p>

              <div className="flex flex-wrap gap-2">
                {item.features.map((f) => (
                  <span
                    key={f}
                    className="text-[11px] text-muted-foreground/60 bg-muted/40 rounded-xl px-3 py-1.5 border border-border/30"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Voice AI for e-commerce */}
        <div className="mt-5 rounded-3xl border border-border/50 bg-card p-8 hover:shadow-[0_12px_40px_-8px_hsl(var(--foreground)/0.06)] hover:border-border transition-all duration-500">
          <div className="grid md:grid-cols-[1fr_auto] gap-6 items-center">
            <div>
              <span className="inline-flex text-[10px] uppercase tracking-widest text-amber bg-amber/8 border border-amber/15 rounded-full px-3 py-1.5 font-medium mb-4">Coming Soon</span>
              <h3 className="text-xl font-heading mb-2">Voice AI for E-commerce</h3>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-md">
                Customers call and say <span className="italic">"Track my order"</span> — the AI pulls their order status from Shopify instantly. Handle returns, product questions, and shipping queries through natural voice conversation.
              </p>
            </div>
            <a
              href="/login"
              className="inline-flex items-center gap-2 font-medium bg-foreground text-background rounded-2xl px-7 py-3.5 text-sm shadow-[0_4px_16px_hsl(var(--foreground)/0.1)] hover:shadow-[0_8px_24px_hsl(var(--foreground)/0.15)] transition-all whitespace-nowrap"
            >
              Join Waitlist
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
