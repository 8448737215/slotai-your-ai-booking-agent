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
    <section ref={ref} className="fade-in-section py-12 border-y border-border bg-muted/30">
      <p className="text-center text-xs uppercase tracking-widest text-muted-foreground mb-8 font-medium">
        Built for every industry
      </p>
      <div className="overflow-hidden">
        <div className="flex animate-marquee whitespace-nowrap">
          {[...industries, ...industries].map((item, i) => (
            <div
              key={i}
              className="inline-flex items-center gap-2.5 mx-8 opacity-40 hover:opacity-80 transition-opacity duration-300"
            >
              <div className="w-8 h-8 rounded-lg bg-card border border-border flex items-center justify-center">
                <item.icon className="w-4 h-4 text-foreground" />
              </div>
              <span className="text-sm font-medium text-foreground tracking-wide">{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
