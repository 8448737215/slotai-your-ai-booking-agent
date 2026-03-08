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
    <section ref={ref} className="fade-in-section py-10 border-y border-border/60">
      <p className="text-center text-[11px] uppercase tracking-[0.15em] text-muted-foreground/60 mb-6 font-medium">
        Built for every appointment-based business
      </p>
      <div className="overflow-hidden">
        <div className="flex animate-marquee whitespace-nowrap">
          {[...industries, ...industries].map((item, i) => (
            <div
              key={i}
              className="inline-flex items-center gap-2 mx-8 opacity-30 hover:opacity-70 transition-opacity duration-500"
            >
              <item.icon className="w-4 h-4 text-foreground" />
              <span className="text-sm text-foreground/80 tracking-wide">{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
