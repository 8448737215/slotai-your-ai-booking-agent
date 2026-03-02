import { useScrollFadeIn } from "@/hooks/use-scroll-fade";

const logos = [
  { name: "Glamour Studio", emoji: "💇" },
  { name: "MedCare Clinic", emoji: "🏥" },
  { name: "Zen Spa", emoji: "🧖" },
  { name: "Bistro 24", emoji: "🍽️" },
  { name: "FitLife Gym", emoji: "💪" },
  { name: "Peak Coaching", emoji: "🎯" },
  { name: "Urban Salon", emoji: "✂️" },
  { name: "Dr. Patel's", emoji: "⚕️" },
  { name: "The Yoga Room", emoji: "🧘" },
  { name: "Fresh Bites", emoji: "🥗" },
];

export default function LogoStrip() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-10 bg-white border-y border-gray-100">
      <p className="text-center text-xs uppercase tracking-widest text-gray-400 mb-6 font-medium">
        Trusted by businesses everywhere
      </p>
      <div className="overflow-hidden">
        <div className="flex animate-marquee whitespace-nowrap">
          {[...logos, ...logos].map((item, i) => (
            <div
              key={i}
              className="inline-flex items-center gap-2 mx-8 opacity-50 hover:opacity-90 transition-opacity"
            >
              <span className="text-lg">{item.emoji}</span>
              <span className="font-medium text-sm text-gray-500">{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
