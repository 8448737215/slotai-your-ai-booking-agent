import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Phone, Bot, CalendarCheck, Mic, Volume2 } from "lucide-react";

export default function VoiceAgent() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
          <p className="text-sm uppercase tracking-widest text-muted-foreground mb-3 font-medium">Voice AI</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl">
            Not just chat. Your AI
            <br className="hidden sm:block" />
            <span className="italic">picks up the phone too.</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-10 items-center">
          {/* Phone mockup */}
          <div className="flex justify-center">
            <div className="w-80 rounded-3xl border border-border bg-card overflow-hidden shadow-lg">
              {/* Phone header */}
              <div className="bg-green/10 px-6 py-5 text-center border-b border-border">
                <div className="w-14 h-14 rounded-full bg-green/20 flex items-center justify-center mx-auto mb-3">
                  <Phone className="w-6 h-6 text-green" />
                </div>
                <p className="text-sm font-medium">Incoming Call</p>
                <p className="text-xs text-muted-foreground mt-1">+91 98765 43210</p>
              </div>

              {/* Conversation */}
              <div className="p-5 space-y-4">
                {/* Customer */}
                <div className="flex gap-3">
                  <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                    <Mic className="w-3.5 h-3.5 text-muted-foreground" />
                  </div>
                  <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-2.5">
                    <p className="text-xs text-muted-foreground mb-0.5">Customer</p>
                    <p className="text-sm">"Hi, I'd like to book a haircut for tomorrow"</p>
                  </div>
                </div>

                {/* AI */}
                <div className="flex gap-3">
                  <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center shrink-0 mt-0.5">
                    <Volume2 className="w-3.5 h-3.5 text-primary-foreground" />
                  </div>
                  <div className="bg-primary/5 rounded-2xl rounded-bl-md px-4 py-2.5 border border-primary/10">
                    <p className="text-xs text-muted-foreground mb-0.5">AI Agent</p>
                    <p className="text-sm">"Sure! We have 2pm and 4pm free. Which works for you?"</p>
                  </div>
                </div>

                {/* Customer reply */}
                <div className="flex gap-3">
                  <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                    <Mic className="w-3.5 h-3.5 text-muted-foreground" />
                  </div>
                  <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-2.5">
                    <p className="text-xs text-muted-foreground mb-0.5">Customer</p>
                    <p className="text-sm">"2 PM, please!"</p>
                  </div>
                </div>

                {/* Booked */}
                <div className="flex items-center justify-center gap-2 text-green font-medium text-sm py-2">
                  <CalendarCheck className="w-4 h-4" />
                  <span>Booked for Tomorrow, 2:00 PM ✓</span>
                </div>
              </div>
            </div>
          </div>

          {/* Info */}
          <div>
            <h3 className="text-2xl font-heading mb-3">
              Forward your existing number. That's the entire setup.
            </h3>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Your customers call their usual number. SlotAI's voice AI picks up, understands their request, 
              checks real-time availability, and books appointments — all in a natural conversation.
            </p>

            {/* Flow */}
            <div className="flex flex-wrap items-center gap-3 mb-8">
              {[
                { icon: Phone, label: "Customer calls" },
                { icon: Bot, label: "AI answers" },
                { icon: CalendarCheck, label: "Booked!" },
              ].map((step, i) => (
                <div key={step.label} className="flex items-center gap-2">
                  <span className="flex items-center gap-1.5 border border-border rounded-full px-4 py-2 text-sm bg-card">
                    <step.icon className="w-3.5 h-3.5" />
                    {step.label}
                  </span>
                  {i < 2 && <span className="text-muted-foreground">→</span>}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                "Unlimited concurrent calls",
                "Full transcript saved",
                "Outbound reminders",
                "English & Hindi support",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="w-1.5 h-1.5 rounded-full bg-green shrink-0" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
