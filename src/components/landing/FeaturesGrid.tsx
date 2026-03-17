import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Globe, Phone, Brain, CalendarDays, BarChart3, Bell } from "lucide-react";

const features = [
  {
    icon: Globe,
    title: "Web Chat Widget",
    desc: "Embed a chat widget on any website. AI answers & books appointments instantly.",
  },
  {
    icon: Phone,
    title: "Voice AI Agent",
    desc: "Customers call your number. AI answers, books appointments, handles FAQs 24/7.",
  },
  {
    icon: Brain,
    title: "Trained on YOUR Content",
    desc: "Scrapes your entire website + subdomains automatically. Knows your business inside out.",
  },
  {
    icon: CalendarDays,
    title: "Smart Scheduling",
    desc: "Shows real-time available slots. No double bookings. Auto-confirms instantly.",
  },
  {
    icon: BarChart3,
    title: "Full Analytics",
    desc: "See every chat, call, booking, and unanswered question in your dashboard.",
  },
  {
    icon: Bell,
    title: "Smart Reminders",
    desc: "Automatic appointment reminders via voice call. Reduce no-shows by 80%.",
  },
];

export default function FeaturesGrid() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} id="features" className="fade-in-section py-24 md:py-32 bg-white">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="text-center mb-20">
          <h2 className="font-heading font-black text-4xl sm:text-5xl md:text-[4rem] text-black tracking-tighter mb-6 leading-tight">
            Run your AI Agents 24/7.
            <br className="hidden sm:block" /> Find warm leads everyday.
          </h2>
          <p className="text-xl text-neutral-500 font-medium max-w-2xl mx-auto">
            Everything you need to automate your customer interactions and scale your business without hiring more staff.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 cursor-default">
          {features.map((f, i) => (
            <div
              key={f.title}
              className={`group rounded-[2rem] border-2 border-neutral-100 bg-white p-8 hover:border-black transition-all duration-300 relative overflow-hidden flex flex-col items-start ${
                i === 0 || i === 3 ? "lg:col-span-2" : ""
              }`}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-neutral-100/50 rounded-full blur-3xl group-hover:bg-neutral-200/50 transition-colors duration-500 pointer-events-none" />
              <div className="w-14 h-14 rounded-2xl bg-neutral-100 group-hover:bg-black text-black group-hover:text-white transition-colors duration-300 flex items-center justify-center mb-6 relative z-10">
                <f.icon className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-black tracking-tight mb-3 relative z-10">{f.title}</h3>
              <p className="text-neutral-500 font-medium leading-relaxed text-lg relative z-10">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
