import { Link } from "react-router-dom";
import { Check, ArrowRight, MessageSquare, CalendarCheck, Phone } from "lucide-react";
import HeroChatDemo from "./HeroChatDemo";

export default function HeroSection() {
  return (
    <section className="relative pt-28 pb-20 md:pt-40 md:pb-32 overflow-hidden" id="hero">
      {/* Subtle background orbs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-foreground/[0.02] rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-10 w-96 h-96 bg-foreground/[0.03] rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6">
        {/* Center-aligned hero */}
        <div className="text-center max-w-4xl mx-auto mb-16">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 border border-border rounded-full px-4 py-1.5 mb-8 bg-card shadow-sm">
            <span className="w-2 h-2 rounded-full bg-green animate-pulse-dot" />
            <span className="text-sm text-muted-foreground">
              Trusted by 500+ businesses across India
            </span>
          </div>

          <h1 className="font-heading text-5xl sm:text-6xl lg:text-[5rem] leading-[1.05] tracking-tight mb-6">
            AI Agent for
            <br />
            <span className="italic">your website.</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Train once on your website. Your AI agent answers questions, books
            appointments, and handles calls — 24/7. No code needed.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 font-medium bg-primary text-primary-foreground rounded-full px-8 py-3.5 text-base hover:scale-[1.02] transition-transform shadow-sm"
            >
              Start for Free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#demo"
              className="inline-flex items-center gap-2 font-medium text-foreground rounded-full px-8 py-3.5 text-base border border-border hover:bg-muted transition-colors"
            >
              See it in action ↓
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
          {/* Floating capability badges */}
          <div className="hidden lg:flex absolute -left-4 top-1/4 z-10">
            <div className="flex items-center gap-2 bg-card border border-border rounded-full px-4 py-2 shadow-sm animate-float">
              <MessageSquare className="w-4 h-4 text-foreground" />
              <span className="text-sm font-medium">Chat Widget</span>
            </div>
          </div>
          <div className="hidden lg:flex absolute -right-4 top-1/3 z-10">
            <div className="flex items-center gap-2 bg-card border border-border rounded-full px-4 py-2 shadow-sm animate-float-delayed">
              <Phone className="w-4 h-4 text-foreground" />
              <span className="text-sm font-medium">Voice Calls</span>
            </div>
          </div>
          <div className="hidden lg:flex absolute -left-2 bottom-1/4 z-10">
            <div className="flex items-center gap-2 bg-card border border-border rounded-full px-4 py-2 shadow-sm animate-float-slow">
              <CalendarCheck className="w-4 h-4 text-green" />
              <span className="text-sm font-medium">Auto Booking</span>
            </div>
          </div>

          {/* Main demo card */}
          <div className="rounded-2xl border border-border bg-card shadow-lg overflow-hidden">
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
        </div>
      </div>
    </section>
  );
}
