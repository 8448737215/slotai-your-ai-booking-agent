import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { MessageSquare, Calendar, BarChart3, ArrowRight } from "lucide-react";

const dashboardFeatures = [
  {
    icon: MessageSquare,
    title: "Live Chat History",
    desc: "See every conversation happening on your website in real-time. Filter by status, search messages, and review AI responses.",
    color: "text-orange-500",
    bg: "bg-orange-50",
  },
  {
    icon: Calendar,
    title: "Appointment Dashboard",
    desc: "All bookings organized in one place. View upcoming appointments, customer details, and manage your schedule effortlessly.",
    color: "text-blue-500",
    bg: "bg-blue-50",
  },
  {
    icon: BarChart3,
    title: "Detailed Analytics",
    desc: "Track chat volume, booking rates, popular services, peak hours, and AI performance — all with beautiful, actionable charts.",
    color: "text-green-500",
    bg: "bg-green-50",
  },
];

export default function DashboardPreview() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-20 md:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-green-50 text-green-600 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            📊 Dashboard
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Leads Found. Bookings Made.
            <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-orange-500 to-rose-500 bg-clip-text text-transparent">All in 5 Minutes.</span>
          </h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">
            A powerful dashboard where you can see every conversation, booking, and insight at a glance.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {dashboardFeatures.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-gray-100 bg-white p-7 hover:-translate-y-1 hover:shadow-xl hover:shadow-gray-100/50 transition-all duration-300"
            >
              <div className={`w-12 h-12 rounded-xl ${f.bg} flex items-center justify-center mb-5`}>
                <f.icon className={`w-6 h-6 ${f.color}`} />
              </div>
              <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center">
          <a
            href="/login"
            className="inline-flex items-center gap-2 text-sm font-semibold text-orange-500 hover:text-rose-500 transition-colors"
          >
            See the full dashboard <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
