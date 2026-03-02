import Navbar from "@/components/landing/Navbar";
import HeroSection from "@/components/landing/HeroSection";
import LogoStrip from "@/components/landing/LogoStrip";
import ProblemSolution from "@/components/landing/ProblemSolution";
import HowItWorks from "@/components/landing/HowItWorks";
import LiveDemo from "@/components/landing/LiveDemo";
import VoiceAgent from "@/components/landing/VoiceAgent";
import Testimonials from "@/components/landing/Testimonials";
import Pricing from "@/components/landing/Pricing";
import FAQ from "@/components/landing/FAQ";
import FinalCTA from "@/components/landing/FinalCTA";
import Footer from "@/components/landing/Footer";

const Index = () => {
  return (
    <main className="min-h-screen landing-bg landing-text">
      <Navbar />
      {/* HERO */}
      <HeroSection />
      {/* MARQUEE */}
      <LogoStrip />
      {/* FEATURES */}
      <ProblemSolution />
      {/* HOW IT WORKS */}
      <HowItWorks />
      {/* LIVE DEMO */}
      <LiveDemo />
      {/* STATS */}
      <VoiceAgent />
      {/* PRICING */}
      <Pricing />
      {/* TESTIMONIALS */}
      <Testimonials />
      {/* FAQ */}
      <FAQ />
      {/* FINAL CTA */}
      <FinalCTA />
      {/* FOOTER */}
      <Footer />
    </main>
  );
};

export default Index;
