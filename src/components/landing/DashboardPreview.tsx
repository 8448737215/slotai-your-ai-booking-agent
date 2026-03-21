import { useScrollFadeIn } from "@/hooks/use-scroll-fade";

export default function DashboardPreview() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32 bg-neutral-50 border-y border-neutral-100">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="text-center mb-20">
          <h2 className="font-heading font-black text-4xl sm:text-5xl md:text-[4rem] tracking-tighter text-black mb-6 leading-tight">
            A command center for
            <br className="hidden sm:block" />
            <span className="text-neutral-400">all your bookings.</span>
          </h2>
          <p className="text-xl text-neutral-500 font-medium max-w-2xl mx-auto">
            Track every chat, call, and appointment from one beautiful dashboard.
          </p>
        </div>

        {/* Browser mockup with real dashboard screenshot */}
        <div className="relative max-w-5xl mx-auto group">
          <div className="absolute -inset-1 bg-gradient-to-b from-neutral-200 to-transparent rounded-[2.5rem] blur-xl opacity-50 group-hover:opacity-75 transition-opacity duration-500" />

          <div className="relative rounded-[2rem] border-4 border-white shadow-2xl overflow-hidden bg-white">
            {/* Chrome bar */}
            <div className="flex items-center gap-2 px-6 py-4 border-b border-neutral-100 bg-neutral-50/50">
              <div className="flex gap-2">
                <span className="w-3.5 h-3.5 rounded-full bg-[#ff5f57]" />
                <span className="w-3.5 h-3.5 rounded-full bg-[#febc2e]" />
                <span className="w-3.5 h-3.5 rounded-full bg-[#28c840]" />
              </div>
              <div className="flex-1 flex justify-center">
                <div className="bg-white rounded-lg px-6 py-1.5 text-xs font-bold text-neutral-400 border border-neutral-200">
                  app.slotai.in/dashboard
                </div>
              </div>
            </div>

            {/* Real dashboard screenshot */}
            <div className="relative">
              <img
                src="/dashboard-preview.png"
                alt="SlotAI Dashboard - AI Agent management, website intelligence extraction, detected services, and real-time chat testing"
                className="w-full h-auto block"
                loading="lazy"
              />
              {/* Subtle fade at bottom */}
              <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent pointer-events-none" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
