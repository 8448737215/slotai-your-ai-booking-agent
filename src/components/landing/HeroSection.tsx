import { Link } from "react-router-dom";
import { ArrowRight, Check, Star } from "lucide-react";
import HeroChatDemo from "./HeroChatDemo";

export default function HeroSection() {
  return (
    <section className="relative pt-36 pb-20 md:pt-44 md:pb-28 overflow-hidden" id="hero">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Large soft radial */}
        <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[900px] h-[900px] rounded-full bg-muted/60 blur-[120px]" />
        {/* Subtle grid */}
        <div className="absolute inset-0 opacity-[0.4]" style={{
          backgroundImage: "linear-gradient(hsl(var(--border)/0.3) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--border)/0.3) 1px, transparent 1px)",
          backgroundSize: "80px 80px"
        }} />
      </div>

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        {/* Center-aligned hero */}
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
          {/* Rating badge */}
          <div className="inline-flex items-center gap-2.5 rounded-full px-5 py-2 mb-8 bg-card border border-border/60 shadow-[0_2px_8px_hsl(var(--foreground)/0.04)]">
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3 h-3 fill-amber text-amber" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground font-medium">
              4.9 rating <span className="text-muted-foreground/40">·</span> 500+ reviews
            </span>
          </div>

          <h1 className="font-heading text-5xl sm:text-6xl lg:text-[4.5rem] leading-[1.05] tracking-tight mb-6">
            AI Agent for
            <br />
            <span className="italic">your website.</span>
          </h1>

          <p className="text-base md:text-lg text-muted-foreground max-w-xl mx-auto mb-10 leading-relaxed">
            Train on your website in minutes. Answer queries, book appointments,
            and handle voice calls — 24/7 with zero effort.
          </p>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
            <Link
              to="/login"
              className="group inline-flex items-center gap-2 font-medium bg-foreground text-background rounded-2xl px-8 py-4 text-sm shadow-[0_8px_30px_hsl(var(--foreground)/0.12)] hover:shadow-[0_12px_40px_hsl(var(--foreground)/0.2)] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
            >
              Get Started Now
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <a
              href="#demo"
              className="inline-flex items-center gap-2 font-medium text-foreground rounded-2xl px-8 py-4 text-sm border border-border/60 bg-card hover:bg-muted/50 hover:border-foreground/10 transition-all duration-300"
            >
              Try Live Demo
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
            {["Free forever plan", "5-min setup", "No credit card"].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-green" />
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Dashboard preview card */}
        <div className="relative max-w-5xl mx-auto">
          {/* Ambient glow behind card */}
          <div className="absolute -inset-4 md:-inset-8 bg-muted/40 rounded-[2rem] blur-2xl pointer-events-none" />

          {/* Main card */}
          <div className="relative rounded-3xl border border-border/60 bg-card overflow-hidden shadow-[0_32px_80px_-16px_hsl(var(--foreground)/0.1),0_0_0_1px_hsl(var(--foreground)/0.02)]">
            {/* Browser chrome */}
            <div className="flex items-center gap-2 px-5 py-3.5 bg-muted/30 border-b border-border/40">
              <div className="flex gap-2">
                <span className="w-3 h-3 rounded-full bg-destructive/20" />
                <span className="w-3 h-3 rounded-full bg-amber/20" />
                <span className="w-3 h-3 rounded-full bg-green/20" />
              </div>
              <div className="flex-1 flex justify-center">
                <div className="bg-background rounded-lg px-5 py-1.5 text-[11px] text-muted-foreground/60 border border-border/40 font-mono flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green/20 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-green" />
                  </div>
                  yourwebsite.com
                </div>
              </div>
              <div className="w-16" />
            </div>

            <HeroChatDemo />
          </div>
        </div>
      </div>
    </section>
  );
}
