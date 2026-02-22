import { Zap } from "lucide-react";

const footerLinks = {
  Product: ["Features", "Pricing", "Docs", "Changelog"],
  Company: ["About", "Blog", "Contact"],
  Legal: ["Privacy Policy", "Terms of Service"],
};

export default function Footer() {
  return (
    <footer className="border-t border-border py-14">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-10 mb-12">
          {/* Brand */}
          <div>
            <a href="#" className="flex items-center gap-1 mb-3">
              <Zap className="w-4 h-4" />
              <span className="font-heading text-lg">Slot</span>
              <span className="font-mono font-medium text-lg">AI</span>
            </a>
            <p className="text-sm text-muted-foreground max-w-[220px]">
              An AI booking agent for any business. Chat + voice.
            </p>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <p className="text-sm font-medium mb-3">{title}</p>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-border">
          <p className="text-xs text-muted-foreground">© 2026 SlotAI. All rights reserved.</p>
          <div className="flex gap-4">
            {["Twitter", "LinkedIn", "GitHub"].map((s) => (
              <a key={s} href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                {s}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
