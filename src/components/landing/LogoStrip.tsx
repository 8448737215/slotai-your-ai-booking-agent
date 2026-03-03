import { useScrollFadeIn } from "@/hooks/use-scroll-fade";

const logos = [
  "Glamour Studio", "MedCare Clinic", "Zen Spa", "Bistro 24",
  "FitLife Gym", "Peak Coaching", "Urban Salon", "Dr. Patel's",
  "The Yoga Room", "Fresh Bites",
];

export default function LogoStrip() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-10 border-y border-border">
      <p className="text-center text-xs uppercase tracking-widest text-muted-foreground mb-6 font-medium">
        Trusted by businesses across every industry
      </p>
      <div className="overflow-hidden">
        <div className="flex animate-marquee whitespace-nowrap">
          {[...logos, ...logos].map((name, i) => (
            <div
              key={i}
              className="inline-flex items-center justify-center mx-10 opacity-30 hover:opacity-70 transition-opacity"
            >
              <span className="font-mono text-sm tracking-wide text-foreground">{name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
