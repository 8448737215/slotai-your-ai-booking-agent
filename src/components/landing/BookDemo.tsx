import { MessageCircle, CalendarCheck2 } from "lucide-react";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Button } from "@/components/ui/button";

const DEMO_MESSAGE = encodeURIComponent("Hi SlotAI team, I want to book a live demo for my business. Please share available time slots.");
const DEMO_WHATSAPP = `https://wa.me/919310022939?text=${DEMO_MESSAGE}`;

export default function BookDemo() {
  const ref = useScrollFadeIn();

  return (
    <section id="demo" ref={ref} className="fade-in-section py-20 md:py-28 bg-muted">
      <div className="max-w-6xl mx-auto px-6">
        <div className="rounded-3xl border border-border bg-card p-8 md:p-12">
          <div className="max-w-2xl space-y-4">
            <p className="text-sm uppercase tracking-widest text-muted-foreground font-medium">Book a Demo</p>
            <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl leading-tight">
              Want a guided walkthrough?
              <br />
              <span className="italic">Let’s connect on WhatsApp.</span>
            </h2>
            <p className="text-muted-foreground text-lg">
              Click below and send a pre-filled demo request. We’ll help with setup, widget checks, and onboarding flow.
            </p>
            <Button asChild size="lg" className="rounded-full px-8">
              <a href={DEMO_WHATSAPP} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2">
                <MessageCircle className="h-4 w-4" /> Request Demo on WhatsApp
              </a>
            </Button>
          </div>

          <div className="mt-8 rounded-2xl border border-border bg-background p-4 inline-flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarCheck2 className="h-4 w-4 text-primary" />
            Fast response for onboarding + bug help.
          </div>
        </div>
      </div>
    </section>
  );
}
