import { useScrollFadeIn } from "@/hooks/use-scroll-fade";

const features = [
  { icon: "🌐", title: "Reads Your Website", desc: "Crawls every page, service, and FAQ automatically." },
  { icon: "🤖", title: "Custom AI Personality", desc: "Tone, style, and responses tailored to your brand." },
  { icon: "📅", title: "Full Booking Flow", desc: "Collects service, date, time, name, contact — done." },
  { icon: "💬", title: "Any Language", desc: "Auto-detects and responds in 12+ languages." },
  { icon: "⚡", title: "Live in 5 Minutes", desc: "Paste your URL, copy the embed code, go live." },
  { icon: "🎯", title: "Keeps Users Engaged", desc: "Quick prompts, smart follow-ups, never drops off." },
  { icon: "📊", title: "Analytics Dashboard", desc: "Every chat, booking, and insight at a glance." },
  { icon: "🔒", title: "Private & Encrypted", desc: "Bank-level security. GDPR compliant. Your data stays yours." },
];

export default function ProblemSolution() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} id="features" className="fade-in-section py-20 md:py-28 landing-bg relative">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="landing-heading font-bold text-3xl sm:text-4xl md:text-5xl mb-4 text-[#e2e8f0]">
            Everything your <span className="gradient-text">agent</span> knows
          </h2>
          <p className="text-[#4a5568] text-lg max-w-xl mx-auto">
            One AI agent that handles it all — from answering FAQs to booking appointments.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="glass-card p-6 hover:-translate-y-1 transition-all duration-300 line-expand cursor-default group"
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#6ee7b7]/10 to-[#818cf8]/10 flex items-center justify-center mb-5 text-2xl">
                {f.icon}
              </div>
              <h3 className="text-base font-semibold text-[#e2e8f0] mb-2">{f.title}</h3>
              <p className="text-sm text-[#4a5568] leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
