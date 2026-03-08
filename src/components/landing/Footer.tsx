import { Zap } from "lucide-react";
import { Link } from "react-router-dom";

const footerLinks = {
  Product: [
    { label: "Features", href: "#features" },
    { label: "Voice AI", href: "#voice" },
    { label: "Pricing", href: "#pricing" },
    { label: "Demo", href: "#demo" },
  ],
  Solutions: [
    { label: "Salons & Spas", href: "#" },
    { label: "Healthcare", href: "#" },
    { label: "Restaurants", href: "#" },
    { label: "E-commerce", href: "#" },
  ],
  Company: [
    { label: "Privacy Policy", href: "#" },
    { label: "Terms of Service", href: "#" },
    { label: "Contact", href: "#" },
  ],
};

export default function Footer() {
  return (
    <footer className="border-t border-border/30 py-16 bg-card/30">
      <div className="max-w-5xl mx-auto px-6">
        <div className="grid md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-10 mb-14">
          <div>
            <Link to="/" className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-xl bg-foreground flex items-center justify-center">
                <Zap className="w-4 h-4 text-background" />
              </div>
              <span className="font-heading text-xl">Slot</span>
              <span className="font-mono font-semibold text-lg">AI</span>
            </Link>
            <p className="text-xs text-muted-foreground/50 max-w-[220px] leading-relaxed mb-6">
              AI Agent for your website. Chat, voice & bookings — all on autopilot, 24/7.
            </p>
            <div className="flex gap-2">
              {["X", "Li", "GH"].map((s) => (
                <a
                  key={s}
                  href="#"
                  className="w-9 h-9 rounded-xl border border-border/40 flex items-center justify-center text-[10px] text-muted-foreground/35 hover:text-foreground hover:border-foreground/15 hover:bg-muted/30 transition-all"
                >
                  {s}
                </a>
              ))}
            </div>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <p className="text-xs font-semibold mb-5 uppercase tracking-wider text-foreground/30">{title}</p>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className="text-sm text-muted-foreground/45 hover:text-foreground transition-colors">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t border-border/20">
          <p className="text-xs text-muted-foreground/25">© 2026 SlotAI. All rights reserved.</p>
          <p className="text-xs text-muted-foreground/25">Made with ♥ in India</p>
        </div>
      </div>
    </footer>
  );
}
