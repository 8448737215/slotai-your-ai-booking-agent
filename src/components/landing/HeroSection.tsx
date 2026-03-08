import { Link } from "react-router-dom";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import HeroChatDemo from "./HeroChatDemo";

export default function HeroSection() {
  return (
    <section className="relative pt-32 pb-20 md:pt-40 md:pb-32 overflow-hidden" id="hero">
      {/* Background elements */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Radial gradient */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[800px] bg-[radial-gradient(ellipse_at_center,hsl(var(--foreground)/0.03)_0%,transparent_70%)]" />
        {/* Dot grid */}
        <div className="absolute inset-0 dot-grid opacity-30" />
        {/* Sparkle accents */}
        <div className="absolute top-32 left-[15%] w-1.5 h-1.5 rounded-full bg-foreground/10 animate-sparkle" />
        <div className="absolute top-48 right-[20%] w-1 h-1 rounded-full bg-foreground/10 animate-sparkle-delayed" />
        <div className="absolute top-64 left-[30%] w-1 h-1 rounded-full bg-foreground/8 animate-sparkle-slow" />
      </div>

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        {/* Center-aligned hero */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-8 glass-card shadow-sm">
            <div className="w-1.5 h-1.5 rounded-full bg-green animate-pulse-dot" />
            <span className="text-xs text-muted-foreground font-medium tracking-wide">
              AI-powered • 24/7 availability
            </span>
          </div>

          <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl leading-[1.05] tracking-tight mb-6">
            AI Agent for
            <br />
            <span className="italic">your website.</span>
          </h1>

          <p className="text-base md:text-lg text-muted-foreground max-w-lg mx-auto mb-10 leading-relaxed">
            Train on your website in minutes. Answer queries, book appointments,
            and handle voice calls — 24/7 with zero effort.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
            <Link
              to="/login"
              className="group inline-flex items-center gap-2 font-medium bg-foreground text-background rounded-full px-7 py-3.5 text-sm hover:shadow-[0_8px_30px_hsl(var(--foreground)/0.15)] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
            >
              Start for Free
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <a
              href="#demo"
              className="inline-flex items-center gap-2 font-medium text-foreground rounded-full px-7 py-3.5 text-sm border border-border hover:border-foreground/20 hover:bg-muted/50 transition-all duration-300"
            >
              Try live demo
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
            {["Free forever plan", "5-min setup", "No credit card"].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-green" />
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Interactive chat demo */}
        <div className="relative max-w-4xl mx-auto">
          {/* Ambient glow */}
          <div className="absolute -inset-8 bg-[radial-gradient(ellipse_at_center,hsl(var(--foreground)/0.04)_0%,transparent_70%)] rounded-3xl pointer-events-none" />

          {/* Main demo card */}
          <div className="relative rounded-2xl border border-border bg-card overflow-hidden shadow-[0_24px_80px_-12px_hsl(var(--foreground)/0.08),0_0_0_1px_hsl(var(--foreground)/0.02)]">
            {/* Browser chrome bar */}
            <div className="flex items-center gap-2 px-4 py-3 bg-muted/40 border-b border-border">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-foreground/10" />
                <span className="w-2.5 h-2.5 rounded-full bg-foreground/10" />
                <span className="w-2.5 h-2.5 rounded-full bg-foreground/10" />
              </div>
              <div className="flex-1 flex justify-center">
                <div className="bg-background/80 rounded-md px-4 py-1 text-[11px] text-muted-foreground border border-border/50 font-mono">
                  yourwebsite.com
                </div>
              </div>
            </div>

            {/* Website mockup with embedded chat */}
            <HeroChatDemo />
          </div>

          {/* Stats below demo */}
          <div className="grid grid-cols-3 gap-6 mt-10 max-w-md mx-auto">
            {[
              { value: "500+", label: "Businesses" },
              { value: "24/7", label: "Availability" },
              { value: "95%", label: "Resolution" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl font-heading tracking-tight">{stat.value}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5 tracking-wide uppercase">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
