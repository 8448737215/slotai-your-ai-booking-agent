import { Link } from "react-router-dom";
import { Check, ArrowRight, Sparkles } from "lucide-react";
import HeroChatDemo from "./HeroChatDemo";

export default function HeroSection() {
  return (
    <section className="relative pt-28 pb-20 md:pt-36 md:pb-28 overflow-hidden" id="hero">
      {/* Gradient mesh background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue/[0.04] rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-green/[0.03] rounded-full blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-amber/[0.02] rounded-full blur-[150px]" />
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Center-aligned hero */}
        <div className="text-center max-w-4xl mx-auto mb-20">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 border border-border rounded-full px-4 py-1.5 mb-8 bg-card/80 backdrop-blur-sm shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber" />
            <span className="text-sm text-muted-foreground">
              AI-powered customer engagement platform
            </span>
          </div>

          <h1 className="font-heading text-5xl sm:text-6xl lg:text-[5.5rem] leading-[1.02] tracking-tight mb-6">
            Your AI Agent that
            <br />
            <span className="italic">never sleeps.</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Train on your website in minutes. Answer queries, book appointments, and handle voice calls — 24/7 with zero effort.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
            <Link
              to="/login"
              className="group inline-flex items-center gap-2 font-medium bg-foreground text-background rounded-full px-8 py-4 text-base hover:shadow-xl hover:shadow-foreground/10 transition-all duration-300"
            >
              Start for Free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <a
              href="#demo"
              className="inline-flex items-center gap-2 font-medium text-foreground rounded-full px-8 py-4 text-base border border-border hover:bg-muted/80 transition-all duration-300"
            >
              Try live demo
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {["Free forever plan", "Setup in 5 minutes", "No credit card"].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-green" />
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Interactive chat demo below hero */}
        <div className="relative max-w-5xl mx-auto">
          {/* Glow behind the card */}
          <div className="absolute -inset-4 bg-gradient-to-b from-foreground/[0.02] via-foreground/[0.04] to-transparent rounded-3xl blur-xl pointer-events-none" />

          {/* Main demo card */}
          <div className="relative rounded-2xl border border-border bg-card shadow-2xl shadow-foreground/[0.06] overflow-hidden">
            {/* Browser chrome bar */}
            <div className="flex items-center gap-2 px-4 py-3 bg-muted/60 border-b border-border">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-destructive/40" />
                <span className="w-3 h-3 rounded-full bg-amber/40" />
                <span className="w-3 h-3 rounded-full bg-green/40" />
              </div>
              <div className="flex-1 flex justify-center">
                <div className="bg-background rounded-md px-4 py-1 text-xs text-muted-foreground border border-border font-mono">
                  yourwebsite.com
                </div>
              </div>
            </div>

            {/* Website mockup with embedded chat */}
            <HeroChatDemo />
          </div>

          {/* Stats below demo */}
          <div className="grid grid-cols-3 gap-4 mt-8 max-w-xl mx-auto">
            {[
              { value: "500+", label: "Businesses" },
              { value: "24/7", label: "Availability" },
              { value: "95%", label: "Resolution Rate" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl font-heading">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
