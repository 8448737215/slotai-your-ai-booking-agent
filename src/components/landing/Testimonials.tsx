import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Star } from "lucide-react";

const testimonials = [
  {
    quote: "SlotAI replaced our receptionist and hasn't missed a single booking. Revenue is up 40% this quarter.",
    author: "Priya Sharma",
    role: "Owner, Glamour Studio",
    stars: 5,
  },
  {
    quote: "We went from 20% no-shows to less than 5%. The voice reminders are a game-changer for our clinic.",
    author: "Dr. Rahul Mehta",
    role: "Director, HealthFirst Clinic",
    stars: 5,
  },
  {
    quote: "Setup took 5 minutes. Our AI agent now handles 200+ chats a week. Couldn't imagine going back.",
    author: "Ankit Verma",
    role: "Founder, QuickBite",
    stars: 5,
  },
];

export default function Testimonials() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32 bg-muted">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-14">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-semibold mb-4">TESTIMONIALS</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl text-foreground leading-[1.1] tracking-[-0.02em]">
            What businesses say
            <br className="hidden sm:block" />
            about SlotAI
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {testimonials.map((t) => (
            <div
              key={t.author}
              className="rounded-[20px] border border-foreground/[0.08] bg-card p-7 lift-card"
            >
              <div className="flex gap-0.5 mb-4">
                {[...Array(t.stars)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-foreground text-foreground" />
                ))}
              </div>
              <p className="text-sm text-foreground/60 leading-relaxed mb-6 italic">
                "{t.quote}"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-muted border border-foreground/[0.06] flex items-center justify-center">
                  <span className="text-xs font-bold text-muted-foreground">{t.author[0]}</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{t.author}</p>
                  <p className="text-[11px] text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
