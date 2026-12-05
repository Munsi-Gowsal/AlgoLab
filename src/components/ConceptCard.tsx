import { BookOpen } from 'lucide-react';
import { CONCEPT_CARD } from '../../shared/constants.js';
import type { RevealedSolution } from '../../shared/types.js';

interface ConceptCardProps {
  solution: RevealedSolution | null;
}

export function ConceptCard({ solution }: ConceptCardProps) {
  return (
    <aside
      aria-label="Binary Search Concept Card"
      className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] p-4 transition-colors duration-150"
    >
      <div className="mb-3 flex items-center gap-2 border-b border-[var(--border-subtle)] pb-2.5">
        <BookOpen className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          {CONCEPT_CARD.title}
        </h2>
      </div>

      <div className="space-y-3 text-sm text-[var(--text-secondary)]">
        <div className="rounded-md border border-[var(--border-color)] bg-[var(--bg-secondary)] p-2.5 transition-colors duration-150">
          <p className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
            Prerequisite
          </p>
          <p className="mt-1 text-[var(--text-primary)]">{CONCEPT_CARD.prerequisite}</p>
        </div>

        <div>
          <p className="mb-1.5 text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
            Core Rules
          </p>
          <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-[var(--text-primary)]">
            {CONCEPT_CARD.algorithmRules.map((rule, index) => (
              <li key={index}>{rule}</li>
            ))}
          </ol>
        </div>

        <div className="rounded-md border border-[var(--border-color)] bg-[var(--bg-secondary)] p-2.5 text-xs transition-colors duration-150">
          <p className="font-semibold text-[var(--text-primary)]">Complexity</p>
          <p className="mt-1 text-[var(--text-secondary)]">Time: {CONCEPT_CARD.complexity.time}</p>
          <p className="text-[var(--text-secondary)]">Space: {CONCEPT_CARD.complexity.space}</p>
        </div>

        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--text-primary)]">Extension: </span>
          {CONCEPT_CARD.absentExtension}
        </p>

        {solution && (
          <div className="border-t border-[var(--border-color)] pt-3">
            <h3 className="mb-2 text-xs font-semibold tracking-wide text-[var(--text-primary)] uppercase">
              Reference Trace (Revealed)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-color)] text-[var(--text-secondary)]">
                    <th className="py-1 pr-2 font-semibold">#</th>
                    <th className="py-1 pr-2 font-semibold">low</th>
                    <th className="py-1 pr-2 font-semibold">high</th>
                    <th className="py-1 pr-2 font-semibold">mid</th>
                    <th className="py-1 font-semibold">val</th>
                  </tr>
                </thead>
                <tbody className="font-mono text-[var(--text-primary)]">
                  {solution.steps.map((step) => (
                    <tr key={step.step} className="border-b border-[var(--border-subtle)]">
                      <td className="py-1 pr-2">{step.step}</td>
                      <td className="py-1 pr-2">{step.low}</td>
                      <td className="py-1 pr-2">{step.high}</td>
                      <td className="py-1 pr-2">{step.mid}</td>
                      <td className="py-1">{step.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              Returned index: <span className="font-mono font-semibold text-[var(--text-primary)]">{solution.finalIndex}</span> ·
              Inspected: <span className="font-mono font-semibold text-[var(--text-primary)]">{solution.inspectedCount}</span>
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
