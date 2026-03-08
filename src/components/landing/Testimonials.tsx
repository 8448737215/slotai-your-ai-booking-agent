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
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6 bg-card border border-border/60 text-xs text-muted-foreground font-medium">
            Testimonials
          </div>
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
              className={`rounded-3xl border p-7 relative flex flex-col hover:shadow-[0_12px_40px_-8px_hsl(var(--foreground)/0.06)] transition-all duration-500 ${
                t.featured
                  ? "border-foreground/8 bg-card shadow-[0_16px_50px_-12px_hsl(var(--foreground)/0.06)] md:-mt-3 md:mb-3"
                  : "border-border/50 bg-card hover:border-border"
              }`}
            >
              <Quote className="w-8 h-8 text-foreground/[0.03] absolute top-6 right-6" />

              <div className="inline-flex self-start items-center gap-1 bg-green/8 border border-green/15 text-green text-[10px] font-medium rounded-full px-3 py-1.5 mb-5 uppercase tracking-wider">
                {t.metric}
              </div>

              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber text-amber" />
                ))}
              </div>

              <p className="text-sm leading-relaxed mb-7 flex-1 text-foreground/75">"{t.quote}"</p>

              <div className="flex items-center gap-3 pt-5 border-t border-border/30">
                <div className="w-10 h-10 rounded-2xl bg-foreground text-background flex items-center justify-center text-xs font-semibold">
                  {t.initials}
                </div>
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-[11px] text-muted-foreground/50">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
