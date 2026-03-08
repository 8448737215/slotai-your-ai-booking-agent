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
    <section ref={ref} className="fade-in-section py-24 md:py-32 bg-muted/30 relative">
      <div className="absolute inset-0 dot-grid opacity-15 pointer-events-none" />

      <div className="max-w-5xl mx-auto px-6 relative">
        <div className="text-center mb-16">
          <p className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground/60 mb-4 font-medium">Integrations</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Connects with tools
            <br className="hidden sm:block" />
            <span className="italic">you already use.</span>
          </h2>
          <p className="text-muted-foreground text-base max-w-lg mx-auto">
            SlotAI plugs into your existing workflow. More integrations shipping every month.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {integrations.map((item) => (
            <div
              key={item.name}
              className="group rounded-2xl border border-border/60 bg-card p-6 lift-card relative overflow-hidden"
            >
              <div className="flex items-start justify-between mb-5">
                <div className="w-10 h-10 rounded-xl bg-muted/80 border border-border/50 flex items-center justify-center">
                  <item.icon className="w-4.5 h-4.5 text-foreground/60" />
                </div>
                <span
                  className={`text-[10px] font-medium px-2.5 py-1 rounded-full uppercase tracking-wider ${
                    item.status === "Available"
                      ? "bg-green/6 text-green border border-green/10"
                      : "bg-amber/6 text-amber border border-amber/10"
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <h3 className="text-base font-semibold mb-1.5">{item.name}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-5">{item.desc}</p>

              <div className="flex flex-wrap gap-1.5">
                {item.features.map((f) => (
                  <span
                    key={f}
                    className="text-[11px] text-muted-foreground/70 bg-muted/60 rounded-full px-2.5 py-1 border border-border/40"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Voice AI for e-commerce */}
        <div className="mt-6 rounded-2xl border border-border/60 bg-card p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-foreground/[0.01] rounded-full blur-3xl pointer-events-none" />
          <div className="relative grid md:grid-cols-[1fr_auto] gap-6 items-center">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground/50 font-medium mb-3">Coming Soon</p>
              <h3 className="text-xl font-heading mb-2">
                Voice AI for E-commerce
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-md">
                Customers call and say <span className="italic">"Track my order"</span> — 
                the AI pulls their order status from Shopify instantly. Handle returns, product questions, 
                and shipping queries through natural voice conversation.
              </p>
            </div>
            <a
              href="/login"
              className="inline-flex items-center gap-2 font-medium bg-foreground text-background rounded-full px-6 py-3 text-sm hover:shadow-lg transition-all whitespace-nowrap"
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
