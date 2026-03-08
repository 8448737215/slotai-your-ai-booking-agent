import { Zap } from "lucide-react";
import { Link } from "react-router-dom";

const footerLinks = {
  Product: [
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
    { label: "Integrations", href: "#" },
    { label: "Widget", href: "#" },
  ],
  Company: [
    { label: "About", href: "#" },
    { label: "Contact", href: "#" },
    { label: "Careers", href: "#" },
    { label: "Security", href: "#" },
  ],
  Resources: [
    { label: "Blog", href: "#" },
    { label: "Docs", href: "#" },
    { label: "Support", href: "#" },
    { label: "Help Centre", href: "#" },
  ],
  "Follow us": [
    { label: "Twitter / X", href: "#" },
    { label: "LinkedIn", href: "#" },
    { label: "Instagram", href: "#" },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-foreground border-t border-background/10">
      <div className="max-w-5xl mx-auto px-6 py-14">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-background flex items-center justify-center">
              <Zap className="w-4 h-4 text-foreground" />
            </div>
            <span className="font-heading text-lg text-background">SlotAI</span>
          </Link>
          <p className="text-xs text-background/40 italic">Start booking smarter today.</p>
        </div>

        <div className="border-t border-background/10 pt-10 pb-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
            {Object.entries(footerLinks).map(([title, links]) => (
              <div key={title}>
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-background/30 mb-4">{title}</p>
                <ul className="space-y-2.5">
                  {links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} className="text-sm text-background/40 hover:text-background transition-colors">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-background/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-4 text-[11px] text-background/25">
            <a href="#" className="hover:text-background/50 transition-colors">Privacy Policy</a>
            <span>|</span>
            <a href="#" className="hover:text-background/50 transition-colors">Terms of Service</a>
            <span>|</span>
            <a href="#" className="hover:text-background/50 transition-colors">Cookie Policy</a>
          </div>
          <p className="text-[11px] text-background/25">© 2026 SlotAI — Built in India 🇮🇳</p>
        </div>
      </div>
    </footer>
  );
}
