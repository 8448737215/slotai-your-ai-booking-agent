import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Star } from "lucide-react";

const testimonials = [
  {
    quote: "We used to miss at least 5-6 booking calls every night. SlotAI handles them all now. Revenue up 30% in month one.",
    name: "Priya Sharma",
    role: "Owner, Tandoor Tales, Mumbai",
    avatar: "PS",
  },
  {
    quote: "The AI knows our entire menu and packages. Customers love chatting with it. Setup took literally 5 minutes.",
    name: "Dr. Meera Reddy",
    role: "Founder, Serenity Spa, Bangalore",
    avatar: "MR",
  },
  {
    quote: "My salon bookings went from chaos to fully automated. The dashboard lets me see every conversation at a glance.",
    name: "Ananya Verma",
    role: "Manager, Urban Cuts, Delhi",
    avatar: "AV",
  },
  {
    quote: "Patients book appointments directly from our website now. No more back-and-forth phone calls. Brilliant product.",
    name: "Dr. Vikram Joshi",
    role: "Director, SmileDent Clinic, Hyderabad",
    avatar: "VJ",
  },
  {
    quote: "We embedded the widget on our yoga studio site. It handles class bookings, answers FAQs, and even suggests packages.",
    name: "Kavya Nair",
    role: "Founder, The Zen Room, Pune",
    avatar: "KN",
  },
];

export default function Testimonials() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-20 md:py-28 landing-bg">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
          <h2 className="landing-heading font-bold text-3xl sm:text-4xl md:text-5xl mb-4 text-[#e2e8f0]">
            Loved by <span className="gradient-text">businesses</span>
          </h2>
        </div>

        {/* Horizontal scroll */}
        <div className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 scrollbar-hide" style={{ scrollbarWidth: 'none' }}>
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="glass-card p-6 min-w-[300px] max-w-[300px] snap-center shrink-0"
            >
              <div className="flex gap-0.5 mb-4">
                {[1, 2, 3, 4, 5].map(i => (
                  <Star key={i} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-sm text-[#e2e8f0]/80 leading-relaxed mb-6 italic">
                "{t.quote}"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6ee7b7] to-[#818cf8] flex items-center justify-center text-xs font-bold text-[#0a0a0f]">
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#e2e8f0]">{t.name}</p>
                  <p className="text-[11px] text-[#4a5568]">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
