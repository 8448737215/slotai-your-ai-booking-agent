import { useState, useEffect } from "react";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { MessageSquare, Send, CalendarCheck, Check, Globe, Phone, Mail, MapPin, X } from "lucide-react";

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
  const [chatStarted, setChatStarted] = useState(false);

  // Start chat flow only when chat is opened
  useEffect(() => {
    if (!chatOpen || chatStarted) return;
    setChatStarted(true);
    const timers: NodeJS.Timeout[] = [];
    CHAT_FLOW.forEach((msg, i) => {
      timers.push(setTimeout(() => setVisibleMessages(i + 1), msg.delay));
    });
    return () => timers.forEach(clearTimeout);
  }, [chatOpen, chatStarted]);

  return (
    <section ref={ref} id="website-demo-section" className="fade-in-section py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-10 md:mb-14">
          <p className="text-sm uppercase tracking-widest text-muted-foreground mb-3 font-medium">How It Looks</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Your website. <span className="italic">Our AI agent.</span>
          </h2>
          <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto">
            See how SlotAI integrates seamlessly on any website and handles bookings automatically.
          </p>
        </div>

        {/* Browser Mockup */}
        <div className="rounded-xl md:rounded-2xl border border-border shadow-2xl overflow-hidden bg-card max-w-5xl mx-auto">
          {/* Chrome Bar */}
          <div className="flex items-center gap-2 px-3 md:px-4 py-2 md:py-3 bg-muted/60 border-b border-border">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-red-400/50" />
              <span className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-amber-400/50" />
              <span className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-emerald-400/50" />
            </div>
            <div className="flex-1 flex justify-center">
              <div className="flex items-center gap-1.5 bg-background rounded-lg px-3 py-1 text-[10px] md:text-xs text-muted-foreground border border-border font-mono">
                <Globe className="h-2.5 w-2.5 md:h-3 md:w-3" />
                glamoursalon.com
              </div>
            </div>
          </div>

          {/* Website Content */}
          <div className="relative bg-background overflow-hidden">
            {/* Navbar */}
            <div className="flex items-center justify-between px-4 md:px-6 py-3 md:py-4 border-b border-border/40">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <span className="text-primary font-bold text-xs md:text-sm">G</span>
                </div>
                <span className="font-semibold text-xs md:text-sm">Glamour Salon</span>
              </div>
              <div className="hidden md:flex items-center gap-6 text-xs text-muted-foreground">
                <span>Services</span>
                <span>Gallery</span>
                <span>Pricing</span>
                <span>Contact</span>
                <span className="bg-primary text-primary-foreground px-3 py-1.5 rounded-full font-medium">Book Now</span>
              </div>
            </div>

            {/* Hero Area */}
            <div className="px-4 md:px-6 py-8 md:py-14">
              <p className="text-[10px] md:text-xs uppercase tracking-widest text-muted-foreground mb-2 md:mb-3">Premium Hair & Beauty</p>
              <h2 className="font-heading text-xl md:text-4xl mb-2 md:mb-3 leading-tight">
                Look Your Best,<br />
                <span className="italic text-primary">Feel Amazing.</span>
              </h2>
              <p className="text-xs md:text-sm text-muted-foreground mb-4 md:mb-6 max-w-md">
                Expert stylists, premium products, and a relaxing experience.
              </p>
              <div className="flex flex-wrap gap-2 md:gap-3">
                <span className="bg-primary text-primary-foreground px-4 py-1.5 md:px-5 md:py-2 rounded-full text-xs md:text-sm font-medium">Book Appointment</span>
                <span className="border border-border px-4 py-1.5 md:px-5 md:py-2 rounded-full text-xs md:text-sm">View Services</span>
              </div>

              {/* Service pills */}
              <div className="flex flex-wrap gap-1.5 md:gap-2 mt-6 md:mt-8">
                {["Haircut ₹500", "Hair Color ₹1,200", "Facial ₹800"].map((s) => (
                  <span key={s} className="text-[10px] md:text-xs px-2.5 py-1 md:px-3 md:py-1.5 rounded-full bg-muted text-muted-foreground">{s}</span>
                ))}
              </div>
            </div>

            {/* Contact bar */}
            <div className="px-4 md:px-6 py-2 md:py-3 bg-muted/40 border-t border-border/40 flex flex-wrap items-center gap-3 md:gap-6 text-[10px] md:text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Phone className="h-2.5 w-2.5 md:h-3 md:w-3" /> +91 98765 43210</span>
              <span className="flex items-center gap-1 hidden sm:flex"><Mail className="h-2.5 w-2.5 md:h-3 md:w-3" /> hello@glamoursalon.com</span>
              <span className="flex items-center gap-1"><MapPin className="h-2.5 w-2.5 md:h-3 md:w-3" /> Delhi</span>
            </div>

            {/* Chat FAB Button */}
            {!chatOpen && (
              <button
                onClick={() => setChatOpen(true)}
                className="absolute bottom-14 md:bottom-16 right-3 md:right-6 w-12 h-12 md:w-14 md:h-14 rounded-full bg-foreground text-background flex items-center justify-center shadow-lg hover:scale-105 transition-transform cursor-pointer z-10"
              >
                <MessageSquare className="h-5 w-5 md:h-6 md:w-6" />
              </button>
            )}

            {/* Chat Widget */}
            {chatOpen && (
              <div className="absolute bottom-2 right-2 md:bottom-14 md:right-4 w-[calc(100%-16px)] sm:w-[320px] rounded-2xl overflow-hidden shadow-2xl z-10 border border-border bg-card">
                {/* Header */}
                <div className="bg-foreground px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-background/20 flex items-center justify-center">
                      <MessageSquare className="h-4 w-4 text-background" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-background">Glamour AI</p>
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <span className="text-[10px] text-background/60">Online</span>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => setChatOpen(false)} className="text-background/60 hover:text-background transition-colors">
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Messages */}
                <div className="h-[260px] md:h-[300px] overflow-y-auto p-3 space-y-2" style={{ scrollbarWidth: "thin" }}>
                  {CHAT_FLOW.slice(0, visibleMessages).map((msg, i) => {
                    if (msg.role === "booking") {
                      return (
                        <div key={i} className="my-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
                          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3">
                            <div className="flex items-center gap-2 mb-2">
                              <CalendarCheck className="h-4 w-4 text-emerald-500" />
                              <span className="text-xs font-semibold text-emerald-600">Booking Confirmed!</span>
                            </div>
                            <div className="space-y-1 text-xs">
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
                              ? "bg-foreground text-background rounded-2xl rounded-br-sm"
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
        <p className="text-center text-xs md:text-sm text-muted-foreground mt-5 md:mt-6">
          ↑ Click the chat icon to see how your AI agent books appointments automatically.
        </p>
      </div>
    </section>
  );
}
