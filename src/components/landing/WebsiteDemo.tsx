import { useState, useEffect } from "react";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { MessageSquare, Send, CalendarCheck, Check, Globe, Menu, Phone, Mail, MapPin } from "lucide-react";

const CHAT_FLOW = [
  { role: "assistant", text: "Hi! 👋 Welcome to Glamour Salon. How can I help you today?", delay: 800 },
  { role: "user", text: "I'd like to book a haircut appointment", delay: 2500 },
  { role: "assistant", text: "Sure! I can help you book a haircut. What's your name?", delay: 4200 },
  { role: "user", text: "My name is Priya Sharma", delay: 6000 },
  { role: "assistant", text: "Thanks Priya! What's your phone number so we can send you a confirmation?", delay: 7800 },
  { role: "user", text: "9876543210", delay: 9500 },
  { role: "assistant", text: "When would you like to come in? We have slots available tomorrow.", delay: 11200 },
  { role: "user", text: "Tomorrow at 3 PM please", delay: 13000 },
  { role: "booking", text: "", delay: 15000 },
];

const BOOKING_CARD = {
  name: "Priya Sharma",
  service: "Haircut & Styling",
  date: "Tomorrow",
  time: "3:00 PM",
  phone: "9876543210",
};

export default function WebsiteDemo() {
  const ref = useScrollFadeIn();
  const [visibleMessages, setVisibleMessages] = useState<number>(0);
  const [chatOpen, setChatOpen] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          // Open chat after a brief delay
          setTimeout(() => setChatOpen(true), 1200);
        }
      },
      { threshold: 0.3 }
    );

    const el = document.getElementById("website-demo-section");
    if (el) observer.observe(el);
    return () => observer.disconnect();
  }, [hasAnimated]);

  useEffect(() => {
    if (!chatOpen) return;
    const timers: NodeJS.Timeout[] = [];
    CHAT_FLOW.forEach((msg, i) => {
      timers.push(setTimeout(() => setVisibleMessages(i + 1), msg.delay));
    });
    return () => timers.forEach(clearTimeout);
  }, [chatOpen]);

  return (
    <section ref={ref} id="website-demo-section" className="fade-in-section py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
          <p className="text-sm uppercase tracking-widest text-muted-foreground mb-3 font-medium">How It Looks</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Your website. <span className="italic">Our AI agent.</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            See how SlotAI integrates seamlessly on any website and handles bookings automatically.
          </p>
        </div>

        {/* Browser Mockup */}
        <div className="rounded-2xl border border-border shadow-2xl overflow-hidden bg-card max-w-5xl mx-auto">
          {/* Chrome Bar */}
          <div className="flex items-center gap-2 px-4 py-3 bg-muted/60 border-b border-border">
            <div className="flex gap-1.5">
              <span className="w-3 h-3 rounded-full bg-red-400/50" />
              <span className="w-3 h-3 rounded-full bg-amber-400/50" />
              <span className="w-3 h-3 rounded-full bg-emerald-400/50" />
            </div>
            <div className="flex-1 flex justify-center">
              <div className="flex items-center gap-2 bg-background rounded-lg px-4 py-1.5 text-xs text-muted-foreground border border-border font-mono">
                <Globe className="h-3 w-3" />
                glamoursalon.com
              </div>
            </div>
          </div>

          {/* Fake Website Content */}
          <div className="relative min-h-[520px] bg-background overflow-hidden">
            {/* Navbar */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border/40">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <span className="text-primary font-bold text-sm">G</span>
                </div>
                <span className="font-semibold text-sm">Glamour Salon</span>
              </div>
              <div className="hidden md:flex items-center gap-6 text-xs text-muted-foreground">
                <span className="hover:text-foreground cursor-default">Services</span>
                <span className="hover:text-foreground cursor-default">Gallery</span>
                <span className="hover:text-foreground cursor-default">Pricing</span>
                <span className="hover:text-foreground cursor-default">Contact</span>
                <span className="bg-primary text-primary-foreground px-3 py-1.5 rounded-full font-medium cursor-default">Book Now</span>
              </div>
              <Menu className="h-4 w-4 md:hidden text-muted-foreground" />
            </div>

            {/* Hero */}
            <div className="px-6 py-10 md:py-14 max-w-xl">
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3">Premium Hair & Beauty</p>
              <h2 className="font-heading text-2xl md:text-4xl mb-3 leading-tight">
                Look Your Best,<br />
                <span className="italic text-primary">Feel Amazing.</span>
              </h2>
              <p className="text-sm text-muted-foreground mb-6 max-w-md">
                Expert stylists, premium products, and a relaxing experience. Book your appointment today.
              </p>
              <div className="flex flex-wrap gap-3">
                <span className="bg-primary text-primary-foreground px-5 py-2 rounded-full text-sm font-medium cursor-default">Book Appointment</span>
                <span className="border border-border px-5 py-2 rounded-full text-sm cursor-default">View Services</span>
              </div>

              {/* Service pills */}
              <div className="flex flex-wrap gap-2 mt-8">
                {["Haircut ₹500", "Hair Color ₹1,200", "Facial ₹800", "Manicure ₹400"].map((s) => (
                  <span key={s} className="text-xs px-3 py-1.5 rounded-full bg-muted text-muted-foreground">{s}</span>
                ))}
              </div>
            </div>

            {/* Contact bar */}
            <div className="absolute bottom-0 left-0 right-0 px-6 py-3 bg-muted/40 border-t border-border/40 flex items-center gap-6 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><Phone className="h-3 w-3" /> +91 98765 43210</span>
              <span className="flex items-center gap-1.5"><Mail className="h-3 w-3" /> hello@glamoursalon.com</span>
              <span className="flex items-center gap-1.5"><MapPin className="h-3 w-3" /> Connaught Place, Delhi</span>
            </div>

            {/* Chat Widget */}
            {!chatOpen && (
              <button
                onClick={() => setChatOpen(true)}
                className="absolute bottom-16 right-6 w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg animate-bounce cursor-pointer z-10"
              >
                <MessageSquare className="h-6 w-6" />
              </button>
            )}

            {chatOpen && (
              <div
                className="absolute bottom-14 right-4 w-[320px] rounded-2xl overflow-hidden shadow-2xl z-10 border border-border"
                style={{ background: "hsl(var(--card))" }}
              >
                {/* Widget Header */}
                <div className="bg-primary px-4 py-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                    <MessageSquare className="h-4 w-4 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-primary-foreground">Glamour AI</p>
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span className="text-[10px] text-primary-foreground/70">Online</span>
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <div className="h-[320px] overflow-y-auto p-3 space-y-2" style={{ scrollbarWidth: "thin" }}>
                  {CHAT_FLOW.slice(0, visibleMessages).map((msg, i) => {
                    if (msg.role === "booking") {
                      return (
                        <div key={i} className="my-3 animate-in fade-in slide-in-from-bottom-2 duration-500">
                          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3">
                            <div className="flex items-center gap-2 mb-2">
                              <CalendarCheck className="h-4 w-4 text-emerald-500" />
                              <span className="text-xs font-semibold text-emerald-600">Booking Confirmed!</span>
                            </div>
                            <div className="space-y-1.5 text-xs">
                              {Object.entries(BOOKING_CARD).map(([k, v]) => (
                                <div key={k} className="flex justify-between">
                                  <span className="text-muted-foreground capitalize">{k}</span>
                                  <span className="font-medium">{v}</span>
                                </div>
                              ))}
                            </div>
                            <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-emerald-500/20 text-[10px] text-emerald-600">
                              <Check className="h-3 w-3" /> Confirmation sent via SMS
                            </div>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={i}
                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-2 duration-300`}
                      >
                        <div
                          className={`max-w-[80%] px-3 py-2 text-xs leading-relaxed ${
                            msg.role === "user"
                              ? "bg-primary text-primary-foreground rounded-2xl rounded-br-sm"
                              : "bg-muted text-foreground rounded-2xl rounded-bl-sm"
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    );
                  })}

                  {/* Typing indicator */}
                  {visibleMessages > 0 && visibleMessages < CHAT_FLOW.length && CHAT_FLOW[visibleMessages]?.role === "assistant" && (
                    <div className="flex justify-start">
                      <div className="bg-muted rounded-2xl rounded-bl-sm px-3 py-2.5 flex gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: "0ms" }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: "150ms" }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: "300ms" }} />
                      </div>
                    </div>
                  )}
                </div>

                {/* Input */}
                <div className="px-3 pb-3 pt-2 border-t border-border/40">
                  <div className="flex items-center gap-2 bg-muted rounded-full px-3 py-2">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      className="flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
                      readOnly
                    />
                    <Send className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                </div>

                {/* Powered by */}
                <div className="text-center py-1.5 border-t border-border/30">
                  <span className="text-[9px] text-muted-foreground">Powered by <span className="font-semibold">SlotAI</span></span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Caption */}
        <p className="text-center text-sm text-muted-foreground mt-6">
          ↑ This is how your AI agent looks on your website — fully automated, 24/7 booking.
        </p>
      </div>
    </section>
  );
}
