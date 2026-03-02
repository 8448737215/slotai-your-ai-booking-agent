export default function LogoStrip() {
  const items = [
    "🍽️ Restaurants", "💆 Spas", "✂️ Salons", "🏥 Clinics", "🏋️ Gyms",
    "🏨 Hotels", "📚 Coaching", "🛍️ Retail", "🦷 Dental", "🐾 Pet Care",
  ];

  return (
    <section className="py-6 landing-bg border-y border-[#1e1e2e] overflow-hidden marquee-mask">
      <div className="flex animate-marquee whitespace-nowrap">
        {[...items, ...items].map((item, i) => (
          <span
            key={i}
            className="inline-flex items-center mx-6 gap-1.5 text-sm text-[#4a5568] landing-mono"
          >
            {item}
          </span>
        ))}
      </div>
    </section>
  );
}
