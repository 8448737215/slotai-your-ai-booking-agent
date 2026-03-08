import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    quote: "We used to miss at least 5-6 booking calls every night. SlotAI handles them all now. Revenue went up 30% in month 1.",
    name: "Priya Sharma",
    role: "Owner, Glam Studio Delhi",
    initials: "PS",
  },
  {
    quote: "The voice agent is insane. Patients call, the AI books their appointment, and we get a notification. Zero effort on our end.",
    name: "Dr. Rajesh Patel",
    role: "Founder, MedCare Clinic Mumbai",
    initials: "RP",
    featured: true,
  },
  {
    quote: "Setup took 5 minutes. Literally pasted a script tag and our website started booking appointments on its own. Game changer.",
    name: "Ananya Verma",
    role: "Manager, The Yoga Room Bangalore",
    initials: "AV",
  },
];

export default function Testimonials() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
          <p className="text-sm uppercase tracking-widest text-muted-foreground mb-3 font-medium">Testimonials</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl">
            Businesses <span className="italic">love</span> SlotAI.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className={`rounded-2xl border p-7 relative ${
                t.featured
                  ? "border-primary bg-card shadow-lg scale-[1.02]"
                  : "border-border bg-card hover:shadow-md transition-shadow"
              }`}
            >
              <Quote className="w-8 h-8 text-muted-foreground/10 absolute top-6 right-6" />
              <div className="flex gap-0.5 mb-5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber text-amber" />
                ))}
              </div>
              <p className="text-sm leading-relaxed mb-6">"{t.quote}"</p>
              <div className="flex items-center gap-3 pt-4 border-t border-border">
                <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                  {t.initials}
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
