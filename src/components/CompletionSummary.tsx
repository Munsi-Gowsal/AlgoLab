import { Award, CheckCircle2, Info } from 'lucide-react';
import type { RevealedSolution, TutorSummaryView } from '../../shared/types.js';

interface CompletionSummaryProps {
  summary: TutorSummaryView;
  solution: RevealedSolution | null;
  onStartNewRun: () => void;
}

export function CompletionSummary({
  summary,
  solution,
  onStartNewRun,
}: CompletionSummaryProps) {
  const { understandingLabel, evidenceNote, dna } = summary;

  return (
    <section
      aria-label="Run completion summary and Learning DNA"
      className="mt-4 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] p-4 transition-colors duration-150"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
              Understanding Label
            </p>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              {understandingLabel}
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={onStartNewRun}
          className="rounded-md bg-[var(--accent-primary)] px-3.5 py-2 text-sm font-medium text-[var(--text-on-accent)] transition-colors duration-150 hover:bg-[var(--accent-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] focus:ring-offset-2 focus:ring-offset-[var(--bg-card)]"
        >
          Start New Run
        </button>
      </div>

      <p className="mt-3 text-sm text-[var(--text-secondary)]">{evidenceNote}</p>
      <a
        href="#visual-walkthrough"
        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-text)] hover:underline focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
      >
        View animated decision-tree walkthrough ↓
      </a>

      <div className="mt-4 space-y-3 rounded-md border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3 transition-colors duration-150">
        <h4 className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
          Learning DNA (Evidence-Based)
        </h4>

        {dna.understands.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">Understands</p>
            <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
              {dna.understands.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <p className="text-xs font-semibold text-[var(--text-primary)]">Demonstrated</p>
          {dna.demonstrated.length === 0 ? (
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              No trace facts were verified during this run.
            </p>
          ) : (
            <ul className="mt-1 space-y-1">
              {dna.demonstrated.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-1.5 text-xs text-[var(--text-primary)]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-success-icon)]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {dna.needsImprovement.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              Needs improvement
            </p>
            <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
              {dna.needsImprovement.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="border-t border-[var(--border-color)] pt-2">
          <p className="text-xs font-semibold text-[var(--text-primary)]">Next step</p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">{dna.nextStep}</p>
        </div>
      </div>

      {solution && (
        <div className="mt-4 rounded-md border border-[var(--border-color)] bg-[var(--bg-card)] p-3 transition-colors duration-150">
          {solution.fallbackNotice && (
            <p className="mb-2 flex items-center gap-1.5 rounded border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] px-2.5 py-1.5 text-xs text-[var(--status-warning-text)]">
              <Info className="h-3.5 w-3.5 shrink-0 text-[var(--status-warning-icon)]" aria-hidden="true" />
              <span>{solution.fallbackNotice}</span>
            </p>
          )}
          <h4 className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
            Reference Solution
          </h4>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-primary)]">
            {solution.summary}
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-color)] text-[var(--text-secondary)]">
                  <th className="py-1.5 pr-3 font-semibold">Step</th>
                  <th className="py-1.5 pr-3 font-semibold">low</th>
                  <th className="py-1.5 pr-3 font-semibold">high</th>
                  <th className="py-1.5 pr-3 font-semibold">mid</th>
                  <th className="py-1.5 pr-3 font-semibold">arr[mid]</th>
                  <th className="py-1.5 font-semibold">Decision</th>
                </tr>
              </thead>
              <tbody className="text-[var(--text-primary)]">
                {solution.steps.map((step) => (
                  <tr key={step.step} className="border-b border-[var(--border-subtle)]">
                    <td className="py-1.5 pr-3 font-mono">{step.step}</td>
                    <td className="py-1.5 pr-3 font-mono">{step.low}</td>
                    <td className="py-1.5 pr-3 font-mono">{step.high}</td>
                    <td className="py-1.5 pr-3 font-mono">{step.mid}</td>
                    <td className="py-1.5 pr-3 font-mono">{step.value}</td>
                    <td className="py-1.5">{step.decision}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
