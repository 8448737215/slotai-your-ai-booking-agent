import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Zap, ArrowRight } from "lucide-react";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How it Works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
  { label: "Demo", href: "#demo" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <nav
      className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 transition-all duration-500 w-[calc(100%-2rem)] max-w-5xl ${
        scrolled
          ? "bg-card/80 backdrop-blur-2xl border border-border/60 shadow-[0_8px_32px_-8px_hsl(var(--foreground)/0.08)] rounded-2xl"
          : "bg-card/40 backdrop-blur-xl border border-border/30 rounded-2xl"
      }`}
    >
      <div className="px-5 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-xl bg-foreground flex items-center justify-center group-hover:scale-105 transition-transform">
            <Zap className="w-4 h-4 text-background" />
          </div>
          <span className="font-heading text-xl tracking-tight">Slot</span>
          <span className="font-mono font-semibold text-lg">AI</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[13px] text-muted-foreground hover:text-foreground transition-colors duration-200 px-4 py-2 rounded-xl hover:bg-muted/50"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Desktop CTAs */}
        <div className="hidden md:flex items-center gap-2">
          <Link
            to="/login"
            className="text-[13px] text-muted-foreground hover:text-foreground transition-colors px-4 py-2 rounded-xl hover:bg-muted/50"
          >
            Sign In
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium bg-foreground text-background rounded-xl px-5 py-2.5 hover:shadow-[0_4px_20px_hsl(var(--foreground)/0.2)] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
          >
            Get Started
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2 rounded-xl hover:bg-muted/50"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border/30 px-5 pb-5 pt-3 space-y-1">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="block text-sm text-muted-foreground hover:text-foreground py-2.5 px-3 rounded-xl hover:bg-muted/50"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-sm font-medium bg-foreground text-background rounded-xl px-5 py-2.5 mt-2"
            onClick={() => setMobileOpen(false)}
          >
            Get Started →
          </Link>
        </div>
      )}
    </nav>
  );
}
