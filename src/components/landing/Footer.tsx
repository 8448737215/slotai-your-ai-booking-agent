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
    <footer className="border-t border-border py-16 bg-card">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-10 mb-14">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-1 mb-4">
              <Zap className="w-4 h-4" />
              <span className="font-heading text-lg">Slot</span>
              <span className="font-mono font-medium text-lg">AI</span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-[240px] leading-relaxed mb-6">
              AI Agent for your website. Chat, voice & bookings — all on autopilot, 24/7.
            </p>
            <div className="flex gap-3">
              {["Twitter", "LinkedIn", "GitHub"].map((s) => (
                <a
                  key={s}
                  href="#"
                  className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-xs text-muted-foreground hover:text-foreground hover:border-foreground/20 transition-colors"
                >
                  {s[0]}
                </a>
              ))}
            </div>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <p className="text-sm font-semibold mb-5">{title}</p>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-border">
          <p className="text-xs text-muted-foreground">© 2026 SlotAI. All rights reserved.</p>
          <p className="text-xs text-muted-foreground">Made with ♥ in India</p>
        </div>
      </div>
    </footer>
  );
}
