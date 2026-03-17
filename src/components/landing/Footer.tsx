import { Link } from "react-router-dom";
import { Zap } from "lucide-react";

const footerLinks = {
  Sections: [
    { label: "Features", href: "#features" },
    { label: "How it Works", href: "#how-it-works" },
    { label: "Demo", href: "#demo" },
    { label: "Pricing", href: "#pricing" },
  ],
  Features: [
    { label: "Chat Widget", href: "#features" },
    { label: "Voice Agent", href: "#features" },
    { label: "Smart Booking", href: "#features" },
    { label: "Analytics", href: "#features" },
  ],
  Information: [
    { label: "Privacy Policy", href: "/privacy", isRoute: true },
    { label: "Terms of Service", href: "/terms", isRoute: true },
    { label: "Contact", href: "https://www.instagram.com/pritam_patel_01/", isExternal: true },
  ],
};

const socials = [
  { label: "Instagram", href: "https://www.instagram.com/pritam_patel_01/" },
];

export default function Footer() {
  return (
    <footer className="border-t border-border py-14 bg-card">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-10 mb-12">
          <div>
            <Link to="/" className="flex items-center gap-1 mb-3">
              <Zap className="w-4 h-4" />
              <span className="font-heading text-lg">Slot</span>
              <span className="font-mono font-medium text-lg">AI</span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-[220px] leading-relaxed">
              AI Agent for your website. Chat + Voice. Book appointments on autopilot.
            </p>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <p className="text-sm font-medium mb-4">{title}</p>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    {link.isRoute ? (
                      <Link to={link.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.isExternal ? link.href : link.href}
                        target={link.isExternal ? "_blank" : undefined}
                        rel={link.isExternal ? "noopener noreferrer" : undefined}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-border">
          <p className="text-xs text-muted-foreground">© 2026 SlotAI. All rights reserved.</p>
          <div className="flex gap-4">
            {socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
