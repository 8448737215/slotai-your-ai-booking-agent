import { useScrollFadeIn } from "@/hooks/use-scroll-fade";

export default function DashboardPreview() {
  const ref = useScrollFadeIn();
  return (
    <section ref={ref} className="fade-in-section py-0 landing-bg">
      {/* Removed — stats handled by VoiceAgent, features by ProblemSolution */}
    </section>
  );
}
