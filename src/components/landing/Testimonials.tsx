import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Star } from "lucide-react";

const testimonials = [
  {
    quote: "We used to miss at least 5-6 booking calls every night. SlotAI handles them all now. Revenue went up 30% in month 1.",
    name: "Priya Sharma",
    role: "Owner, Glam Studio Delhi",
    avatar: "PS",
    rating: 5,
  },
  {
    quote: "The voice agent is insane. Patients call, the AI books their appointment, and we get a notification. Zero effort on our end.",
    name: "Dr. Rajesh Patel",
    role: "Founder, MedCare Clinic Mumbai",
    avatar: "RP",
    rating: 5,
    featured: true,
  },
  {
    quote: "Setup took 5 minutes. Literally pasted a script tag and our website started booking appointments on its own. Game changer.",
    name: "Ananya Verma",
    role: "Manager, The Yoga Room Bangalore",
    avatar: "AV",
    rating: 5,
  },
];

const stats = [
  { value: "500+", label: "Businesses" },
  { value: "50K+", label: "Bookings Made" },
  { value: "99.9%", label: "Uptime" },
  { value: "< 2s", label: "Response Time" },
];

export default function Testimonials() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-20 md:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        {/* Stats bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20 p-8 bg-gradient-to-r from-orange-50 via-rose-50 to-amber-50 rounded-2xl border border-orange-100/50">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-3xl md:text-4xl font-heading font-bold bg-gradient-to-r from-orange-500 to-rose-500 bg-clip-text text-transparent">
                {s.value}
              </div>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-600 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            ⭐ Testimonials
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Businesses love SlotAI.
          </h2>
          <p className="text-gray-500 text-lg">Real results from real business owners.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className={`rounded-2xl p-7 transition-all duration-300 hover:-translate-y-1 ${t.featured
                  ? "bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-xl shadow-orange-500/20 scale-[1.02]"
                  : "border border-gray-100 bg-white hover:shadow-xl hover:shadow-gray-100/50"
                }`}
            >
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${t.featured ? "fill-yellow-300 text-yellow-300" : "fill-yellow-400 text-yellow-400"}`} />
                ))}
              </div>
              <p className={`text-sm leading-relaxed mb-6 ${t.featured ? "text-white/90" : "text-gray-600"}`}>
                "{t.quote}"
              </p>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold ${t.featured ? "bg-white/20 text-white" : "bg-orange-50 text-orange-600"
                  }`}>
                  {t.avatar}
                </div>
                <div>
                  <p className={`text-sm font-semibold ${t.featured ? "text-white" : "text-gray-900"}`}>{t.name}</p>
                  <p className={`text-xs ${t.featured ? "text-white/70" : "text-gray-400"}`}>{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
