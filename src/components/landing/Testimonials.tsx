import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    quote: "We used to miss 5-6 booking calls every night. SlotAI handles them all now. Revenue went up 30% in month one.",
    name: "Priya Sharma",
    role: "Owner, Glam Studio",
    initials: "PS",
    metric: "+30% revenue",
  },
  {
    quote: "The voice agent is incredible. Patients call, the AI books their appointment, and we get a notification. Zero effort.",
    name: "Dr. Rajesh Patel",
    role: "Founder, MedCare Clinic",
    initials: "RP",
    metric: "0 missed calls",
    featured: true,
  },
  {
    quote: "Setup took 5 minutes. Pasted a script tag and our website started booking appointments on its own. Game changer.",
    name: "Ananya Verma",
    role: "Manager, The Yoga Room",
    initials: "AV",
    metric: "5 min setup",
  },
];

export default function Testimonials() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <p className="text-sm uppercase tracking-widest text-muted-foreground mb-3 font-medium">Testimonials</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl">
            Loved by businesses
            <br />
            <span className="italic">across India.</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className={`rounded-2xl border p-7 relative flex flex-col ${
                t.featured
                  ? "border-foreground/15 bg-card shadow-xl shadow-foreground/[0.04] md:-mt-3 md:mb-3"
                  : "border-border bg-card hover:shadow-lg transition-shadow"
              }`}
            >
              <Quote className="w-8 h-8 text-foreground/[0.05] absolute top-6 right-6" />

              {/* Metric badge */}
              <div className="inline-flex self-start items-center gap-1.5 bg-green/8 border border-green/15 text-green text-xs font-medium rounded-full px-3 py-1 mb-5">
                {t.metric}
              </div>

              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber text-amber" />
                ))}
              </div>

              <p className="text-sm leading-relaxed mb-6 flex-1">"{t.quote}"</p>

              <div className="flex items-center gap-3 pt-5 border-t border-border">
                <div className="w-10 h-10 rounded-full bg-foreground text-background flex items-center justify-center text-sm font-medium">
                  {t.initials}
                </div>
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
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
