import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Menu, X, ArrowRight } from "lucide-react";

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
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/80 backdrop-blur-md border-b border-black/5"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-6 h-20 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-7 h-7 bg-black rounded flex items-center justify-center group-hover:scale-105 transition-transform">
            <div className="w-2.5 h-2.5 bg-white rounded-sm" />
          </div>
          <span className="font-heading font-black text-2xl tracking-tighter text-black">
            SlotAI
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          {["Features", "How it Works", "Pricing", "Demo"].map((label) => (
            <a
              key={label}
              href={`#${label.toLowerCase().replace(/ /g, "-")}`}
              className="text-sm font-bold text-neutral-400 hover:text-black transition-colors"
            >
              {label}
            </a>
          ))}
        </div>

        {/* Desktop CTAs */}
        <div className="hidden md:flex items-center gap-4">
          <Link
            to="/login"
            className="text-sm font-bold text-neutral-500 hover:text-black transition-colors px-2"
          >
            Sign In
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm font-bold bg-black text-white rounded-full px-6 py-2.5 hover:bg-neutral-800 transition-colors shadow-lg shadow-black/10"
          >
            Start Free
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2 text-black"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-black/5 px-6 pb-8 pt-4 space-y-6 shadow-xl absolute top-20 left-0 right-0">
          <div className="flex flex-col gap-4">
            {["Features", "How it Works", "Pricing", "Demo"].map((label) => (
              <a
                key={label}
                href={`#${label.toLowerCase().replace(/ /g, "-")}`}
                className="text-xl font-bold text-neutral-600 hover:text-black"
                onClick={() => setMobileOpen(false)}
              >
                {label}
              </a>
            ))}
          </div>
          <div className="pt-6 flex flex-col gap-3">
            <Link
              to="/login"
              className="w-full text-center text-lg font-bold text-black hover:bg-neutral-50 border-2 border-neutral-200 rounded-xl py-3 transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              Sign In
            </Link>
            <Link
              to="/login"
              className="w-full flex items-center justify-center gap-2 text-lg font-bold bg-black text-white rounded-xl px-5 py-3 shadow-lg shadow-black/10"
              onClick={() => setMobileOpen(false)}
            >
              Start Free →
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
