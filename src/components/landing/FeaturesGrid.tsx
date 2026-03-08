import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Globe, Phone, Brain, CalendarDays, BarChart3, Bot, ArrowRight } from "lucide-react";

const features = [
  {
    icon: Globe,
    title: "Scans Your Website Automatically",
    desc: "Our crawler reads every page, extracts services, pricing, and FAQs — building your AI agent in minutes.",
    span: "md:col-span-2 md:row-span-2",
    visual: (
      <div className="mt-5 rounded-[16px] bg-[#0d0d0d] border border-[rgba(255,255,255,0.06)] p-4">
        <div className="flex gap-2 mb-3">
          <div className="flex-1 space-y-2">
            <div className="rounded-xl bg-[#1a1a1a] px-3 py-2 text-[11px] text-[#888] w-fit">Hi! How can I help? 👋</div>
            <div className="rounded-xl bg-brand/10 px-3 py-2 text-[11px] text-brand/80 w-fit ml-auto">Book a haircut</div>
            <div className="rounded-xl bg-[#1a1a1a] px-3 py-2 text-[11px] text-[#888] w-fit">Sure! Tomorrow at 2 PM ✅</div>
          </div>
        </div>
      </div>
    ),
  },
  {
    icon: Phone,
    title: "AI That Actually Books",
    desc: "Handles complete booking flow — availability, confirmation, and reminders via chat or voice.",
    span: "",
    visual: (
      <div className="mt-4 flex items-center justify-center">
        <div className="w-14 h-14 rounded-2xl bg-brand/10 border border-brand/20 flex items-center justify-center relative">
          <Phone className="w-6 h-6 text-brand" />
          <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-brand animate-pulse-dot" />
        </div>
      </div>
    ),
  },
  {
    icon: Brain,
    title: "Works With Your Tools",
    desc: "Integrates with Calendly, Google Calendar, Shopify, and more.",
    span: "",
    visual: (
      <div className="mt-4 flex flex-wrap gap-2">
        {["Calendly", "Shopify", "Google"].map((t) => (
          <span key={t} className="text-[10px] text-[#555] bg-[#1a1a1a] border border-[rgba(255,255,255,0.06)] rounded-full px-3 py-1.5 font-medium">{t}</span>
        ))}
      </div>
    ),
  },
  {
    icon: CalendarDays,
    title: "Smart Scheduling",
    desc: "Real-time availability. No double bookings. Auto-confirms instantly.",
    span: "md:col-span-2",
    visual: (
      <div className="mt-4 flex gap-2">
        {["10:00", "14:00", "16:30"].map((t) => (
          <div key={t} className="flex-1 rounded-xl border border-[rgba(255,255,255,0.06)] bg-[#1a1a1a] py-2 text-center text-[11px] text-[#666] font-mono">{t}</div>
        ))}
      </div>
    ),
  },
  {
    icon: BarChart3,
    title: "Real-Time Analytics",
    desc: "Track every conversation, booking, and customer interaction.",
    span: "",
    visual: (
      <div className="mt-4 flex items-end gap-1.5 h-12">
        {[40, 65, 45, 80, 60, 90, 75].map((h, i) => (
          <div key={i} className="flex-1 bg-brand/15 rounded-sm hover:bg-brand/25 transition-colors" style={{ height: `${h}%` }} />
        ))}
      </div>
    ),
  },
];

export default function FeaturesGrid() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} id="features" className="fade-in-section py-24 md:py-32 bg-[#0a0a0a]">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <p className="text-xs uppercase tracking-[0.2em] text-[#555] font-semibold mb-4">FEATURES</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl text-white leading-[1.1] tracking-[-0.02em]">
            Everything your AI agent needs
            <br className="hidden sm:block" />
            <span className="text-brand">to handle bookings automatically.</span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          {features.map((f) => (
            <div
              key={f.title}
              className={`group rounded-[20px] border border-[rgba(255,255,255,0.07)] bg-[#111] p-6 relative overflow-hidden lift-card ${f.span}`}
            >
              <div className="relative">
                <div className="w-11 h-11 rounded-2xl bg-[#1a1a1a] border border-[rgba(255,255,255,0.06)] flex items-center justify-center mb-4 group-hover:bg-brand group-hover:border-brand transition-all duration-500">
                  <f.icon className="w-5 h-5 text-[#555] group-hover:text-white transition-colors duration-500" />
                </div>
                <h3 className="text-[15px] font-semibold mb-1.5 text-white">{f.title}</h3>
                <p className="text-sm text-[#888] leading-relaxed">{f.desc}</p>
                {f.visual}
                <a href="#" className="inline-flex items-center gap-1 text-[13px] text-brand font-semibold mt-4 hover:gap-2 transition-all">
                  Learn More <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
