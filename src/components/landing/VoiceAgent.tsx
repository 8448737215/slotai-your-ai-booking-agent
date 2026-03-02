import { useEffect, useRef, useState } from "react";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";

const stats = [
  { value: 500, suffix: "+", label: "Businesses" },
  { value: 50000, suffix: "+", label: "Conversations" },
  { value: 4.9, suffix: "★", label: "Rating", decimals: 1 },
  { value: 2, prefix: "<", suffix: "s", label: "Response" },
];

function CountUp({ target, suffix = "", prefix = "", decimals = 0 }: { target: number; suffix?: string; prefix?: string; decimals?: number }) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const counted = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !counted.current) {
          counted.current = true;
          const duration = 2000;
          const start = performance.now();
          const step = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(eased * target);
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  const display = decimals > 0 ? value.toFixed(decimals) : Math.floor(value).toLocaleString();

  return (
    <div ref={ref} className="text-center">
      <div className="text-4xl md:text-5xl font-extrabold landing-heading gradient-text">
        {prefix}{display}{suffix}
      </div>
      <p className="text-sm text-[#4a5568] mt-2 landing-mono">{stats.find(s => s.target === target || s.value === target)?.label}</p>
    </div>
  );
}

export default function VoiceAgent() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-16 md:py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-[#111118] via-[#0a0a0f] to-[#111118]" />
      <div className="relative max-w-5xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s) => (
            <CountUp key={s.label} target={s.value} suffix={s.suffix} prefix={s.prefix} decimals={s.decimals} />
          ))}
        </div>
      </div>
    </section>
  );
}
