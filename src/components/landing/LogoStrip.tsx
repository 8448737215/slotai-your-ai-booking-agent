import { useScrollFadeIn } from "@/hooks/use-scroll-fade";

const logos = [
  "Glamour Studio", "MedCare Clinic", "Zen Spa", "Bistro 24",
  "FitLife Gym", "Peak Coaching", "Urban Salon", "Dr. Patel's",
  "The Yoga Room", "Fresh Bites",
];

export default function LogoStrip() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-12 bg-muted border-y border-border">
      <p className="text-center text-sm text-muted-foreground mb-8">
        Trusted by businesses across every industry
      </p>
      <div className="overflow-hidden">
        <div className="flex animate-marquee whitespace-nowrap">
          {[...logos, ...logos].map((name, i) => (
            <div
              key={i}
              className="inline-flex items-center justify-center mx-8 opacity-40 hover:opacity-80 transition-opacity"
            >
              <span className="font-mono text-sm tracking-wide text-muted-foreground">{name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
