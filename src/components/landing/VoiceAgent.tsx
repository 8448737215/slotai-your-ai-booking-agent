import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Phone, Bot, CalendarCheck, Play } from "lucide-react";

export default function VoiceAgent() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl text-center mb-14">
          Not just chat. Your AI picks up the phone too.
        </h2>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Phone mockup */}
          <div className="flex justify-center">
            <div className="w-72 rounded-3xl border border-border bg-card p-6 shadow-sm">
              <div className="text-center mb-4">
                <Phone className="w-8 h-8 mx-auto text-green mb-2" />
                <p className="text-sm font-medium">Incoming Call</p>
              </div>
              <div className="space-y-4 text-sm">
                <div className="bg-muted rounded-xl p-3">
                  <p className="text-muted-foreground text-xs mb-1">Customer:</p>
                  <p>"Hi, I'd like to book a haircut for tomorrow"</p>
                </div>
                <div className="bg-primary/5 rounded-xl p-3 border border-primary/10">
                  <div className="flex items-center gap-1 mb-1">
                    <Bot className="w-3 h-3 text-primary" />
                    <p className="text-muted-foreground text-xs">AI Agent:</p>
                  </div>
                  <p>"Sure! We have 2pm and 4pm free. Which works for you?"</p>
                </div>
                <div className="flex items-center justify-center gap-2 text-green font-medium text-sm pt-2">
                  <CalendarCheck className="w-4 h-4" />
                  Booked!
                </div>
              </div>
            </div>
          </div>

          {/* Info */}
          <div>
            <h3 className="text-2xl font-heading mb-2">
              Forward your existing number.
            </h3>
            <p className="text-muted-foreground mb-8">That's the entire setup.</p>

            {/* Flow */}
            <div className="flex flex-wrap items-center gap-3 mb-8 text-sm">
              <span className="flex items-center gap-1.5 border border-border rounded-full px-3 py-1.5">
                <Phone className="w-3.5 h-3.5" /> Customer calls
              </span>
              <span className="text-muted-foreground">→</span>
              <span className="flex items-center gap-1.5 border border-border rounded-full px-3 py-1.5">
                <Bot className="w-3.5 h-3.5" /> AI answers
              </span>
              <span className="text-muted-foreground">→</span>
              <span className="flex items-center gap-1.5 border border-border rounded-full px-3 py-1.5">
                <CalendarCheck className="w-3.5 h-3.5" /> Appointment booked
              </span>
            </div>

            <ul className="space-y-3 text-sm text-muted-foreground mb-8">
              <li>• Handles unlimited concurrent calls</li>
              <li>• Full transcript saved to dashboard</li>
              <li>• Outbound reminders before appointments</li>
              <li>• Speaks naturally in English & Hindi</li>
            </ul>

            <button className="inline-flex items-center gap-2 text-sm font-medium border border-border rounded-full px-5 py-2.5 hover:bg-muted transition-colors">
              <Play className="w-4 h-4" />
              Play sample call
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
