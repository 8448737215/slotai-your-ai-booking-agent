import ChatWidget from "./ChatWidget";
import { Check } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative pt-28 pb-20 md:pt-36 md:pb-28 dot-grid overflow-hidden" id="hero">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-[1.4fr_1fr] gap-12 md:gap-16 items-center">
          {/* Left */}
          <div>
            {/* Pill badge */}
            <div className="inline-flex items-center gap-2 border border-border rounded-full px-4 py-1.5 mb-8">
              <span className="w-2 h-2 rounded-full bg-green animate-pulse-dot" />
              <span className="text-sm text-muted-foreground">
                Trusted by 500+ businesses across India
              </span>
            </div>

            <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl leading-[1.05] tracking-tight mb-6">
              Your Website's
              <br />
              <span className="italic">AI Booking Agent.</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-lg mb-8 leading-relaxed">
              Train once on your website. Your AI agent answers questions, books
              appointments, and handles calls — 24/7. No code needed.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <a
                href="#pricing"
                className="inline-flex items-center gap-1 font-medium bg-primary text-primary-foreground rounded-full px-7 py-3 text-base hover:scale-[1.02] transition-transform"
              >
                Start for Free →
              </a>
              <a
                href="#demo"
                className="inline-flex items-center gap-1 font-medium text-foreground rounded-full px-7 py-3 text-base border border-border hover:bg-muted transition-colors"
              >
                Watch Demo ↓
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              {["Free forever plan", "Setup in 5 minutes", "No credit card"].map((t) => (
                <span key={t} className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-green" />
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Right — Chat Widget */}
          <div className="flex flex-col items-center">
            <ChatWidget />
            <p className="text-xs text-muted-foreground mt-4">
              ↑ This is a live demo — try asking something!
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
