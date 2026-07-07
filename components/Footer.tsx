import { meta } from "@/lib/data";

/**
 * Required disclaimer footer (PROJECT_BRIEF §4 Phase 3). Text traces to
 * mock.json meta.disclaimer — no real brand names anywhere.
 */
export function Footer() {
  return (
    <footer className="mt-12 border-t border-line pt-4">
      <p className="text-xs text-muted">
        Concept demo inspired by the restaurant pricing-intelligence space. Not
        affiliated with or endorsed by any company. {meta.disclaimer}
      </p>
    </footer>
  );
}
