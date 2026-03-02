import { useScrollFadeIn } from "@/hooks/use-scroll-fade";

const integrations = [
  { name: "WordPress", emoji: "🔷" },
  { name: "Shopify", emoji: "🟢" },
  { name: "Wix", emoji: "🔵" },
  { name: "Squarespace", emoji: "⬛" },
  { name: "Webflow", emoji: "🟣" },
  { name: "React", emoji: "⚛️" },
  { name: "Next.js", emoji: "▲" },
  { name: "HTML", emoji: "📄" },
];

export default function VoiceAgent() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-20 md:py-28 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            🔌 Integrations
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Integrate with your
            <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-orange-500 to-rose-500 bg-clip-text text-transparent">favourite tools</span>
          </h2>
          <p className="text-gray-500 text-lg max-w-xl mx-auto">
            SlotAI works with every website platform. Just paste one line of code and you're live.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {integrations.map((item) => (
            <div
              key={item.name}
              className="flex items-center gap-3 bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-lg hover:shadow-gray-100/50 hover:-translate-y-0.5 transition-all duration-300 cursor-default"
            >
              <span className="text-2xl">{item.emoji}</span>
              <span className="font-medium text-sm text-gray-700">{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
