import { Link } from "react-router-dom";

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
    <footer className="border-t border-neutral-100 py-20 bg-white">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid md:grid-cols-[2fr_1fr_1fr_1fr] gap-12 mb-16">
          <div>
            <Link to="/" className="flex items-center gap-2 mb-6 group">
              <div className="w-8 h-8 bg-black rounded flex items-center justify-center group-hover:scale-105 transition-transform">
                <div className="w-3 h-3 bg-white rounded-sm" />
              </div>
              <span className="font-heading font-black text-2xl tracking-tighter text-black">
                SlotAI
              </span>
            </Link>
            <p className="text-base font-medium text-neutral-500 max-w-[260px] leading-relaxed">
              AI Agent for your website. Chat + Voice. Book appointments on autopilot.
            </p>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <p className="text-base font-bold text-black mb-6 tracking-tight">{title}</p>
              <ul className="space-y-4">
                {links.map((link) => (
                  <li key={link.label}>
                    {link.isRoute ? (
                      <Link to={link.href} className="text-sm font-medium text-neutral-500 hover:text-black transition-colors">
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        target={link.isExternal ? "_blank" : undefined}
                        rel={link.isExternal ? "noopener noreferrer" : undefined}
                        className="text-sm font-medium text-neutral-500 hover:text-black transition-colors"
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

        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-8 border-t border-neutral-100">
          <p className="text-sm font-medium text-neutral-400">© 2026 SlotAI. All rights reserved.</p>
          <div className="flex gap-6">
            {socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-neutral-400 hover:text-black transition-colors">
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
