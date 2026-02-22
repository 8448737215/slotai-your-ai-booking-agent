import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Star } from "lucide-react";

const testimonials = [
  {
    quote:
      "We used to miss at least 5-6 booking calls every night. SlotAI handles them all now. Revenue went up 30% in month 1.",
    name: "Priya Sharma",
    role: "Owner, Glam Studio Delhi",
  },
  {
    quote:
      "The voice agent is insane. Patients call, the AI books their appointment, and we get a notification. Zero effort on our end.",
    name: "Dr. Rajesh Patel",
    role: "Founder, MedCare Clinic Mumbai",
    featured: true,
  },
  {
    quote:
      "Setup took 5 minutes. Literally pasted a script tag and our website started booking appointments on its own. Game changer.",
    name: "Ananya Verma",
    role: "Manager, The Yoga Room Bangalore",
  },
];

export default function Testimonials() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl text-center mb-14">
          Businesses love SlotAI.
        </h2>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className={`rounded-xl border p-7 ${
                t.featured
                  ? "border-primary bg-card shadow-md -translate-y-2"
                  : "border-border bg-card"
              }`}
            >
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-sm leading-relaxed mb-6">"{t.quote}"</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
                  {t.name[0]}
                </div>
                <div>
                  <p className="text-sm font-medium">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
