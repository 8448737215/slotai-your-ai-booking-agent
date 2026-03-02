import { useScrollFadeIn } from "@/hooks/use-scroll-fade";

export default function FeaturesGrid() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-0 landing-bg">
      {/* This section's features are now handled by the ProblemSolution component */}
      {/* Keeping component to avoid import errors in Index.tsx */}
    </section>
  );
}
