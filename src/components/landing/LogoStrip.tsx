import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Scissors, Stethoscope, Dumbbell, UtensilsCrossed, Hotel, GraduationCap, Car, Palette } from "lucide-react";

const industries = [
  { icon: Scissors, name: "Salons & Spas" },
  { icon: Stethoscope, name: "Healthcare" },
  { icon: Dumbbell, name: "Fitness" },
  { icon: UtensilsCrossed, name: "Restaurants" },
  { icon: Hotel, name: "Hotels" },
  { icon: GraduationCap, name: "Education" },
  { icon: Car, name: "Auto Services" },
  { icon: Palette, name: "Creative Studios" },
];

export default function LogoStrip() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-12">
      <div className="max-w-5xl mx-auto px-6">
        <p className="text-center text-xs text-muted-foreground/50 mb-8 font-medium tracking-wide">
          Trusted by 500+ businesses across every industry
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {industries.map((item) => (
            <div
              key={item.name}
              className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-2xl bg-card border border-border/40 hover:border-foreground/10 hover:shadow-[0_4px_16px_hsl(var(--foreground)/0.04)] transition-all duration-300 group"
            >
              <item.icon className="w-4 h-4 text-muted-foreground/40 group-hover:text-foreground/60 transition-colors" />
              <span className="text-sm text-muted-foreground/60 group-hover:text-foreground/80 transition-colors">{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
