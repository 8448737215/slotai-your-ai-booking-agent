import { Link } from "react-router-dom";
import { Zap } from "lucide-react";

const footerLinks = {
  Product: ["Features", "Pricing", "Demo", "Embed Widget"],
  Company: ["About", "Blog", "Contact"],
  Legal: ["Privacy Policy", "Terms of Service"],
};

export default function Footer() {
  return (
    <footer className="landing-bg border-t border-[#1e1e2e] pt-14 pb-8">
      {/* Top gradient line */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-[#6ee7b7]/20 to-transparent -mt-14 mb-14" />

      <div className="max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-10 mb-12">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6ee7b7] to-[#818cf8] flex items-center justify-center">
                <Zap className="w-4 h-4 text-[#0a0a0f]" />
              </div>
              <span className="landing-heading font-bold text-lg text-[#e2e8f0]">Slot</span>
              <span className="landing-mono font-semibold text-lg text-[#e2e8f0]">AI</span>
            </Link>
            <p className="text-sm text-[#4a5568] max-w-[240px] leading-relaxed">
              The AI booking agent for any business. Automate customer conversations 24/7.
            </p>
            <div className="flex gap-3 mt-5">
              {["𝕏", "in", "GH"].map((s) => (
                <a
                  key={s}
                  href="#"
                  className="w-8 h-8 rounded-lg glass-card flex items-center justify-center text-[#4a5568] hover:text-[#6ee7b7] transition-colors text-xs font-bold"
                >
                  {s}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <p className="text-sm font-semibold text-[#e2e8f0] mb-4 landing-mono uppercase tracking-wider text-[11px]">{title}</p>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-sm text-[#4a5568] hover:text-[#6ee7b7] transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-[#1e1e2e]">
          <p className="text-xs text-[#4a5568] landing-mono">© 2025 SlotAI. All rights reserved.</p>
          <p className="text-xs text-[#4a5568]">Built in India 🇮🇳</p>
        </div>
      </div>
    </footer>
  );
}
