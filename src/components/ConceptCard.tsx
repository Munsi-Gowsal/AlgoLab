import { BookOpen, FolderOpen } from 'lucide-react';
import { CONCEPT_CARD } from '../../shared/constants.js';
import type { RevealedSolution } from '../../shared/types.js';

interface ConceptCardProps {
  solution: RevealedSolution | null;
}

export function ConceptCard({ solution }: ConceptCardProps) {
  return (
    <aside
      aria-label="Binary Search Concept Card"
      className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] transition-colors duration-150"
    >
      {/* Sidebar header matching Course panel rhythm */}
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            {CONCEPT_CARD.title}
          </h2>
        </div>
        <span className="text-[11px] font-medium text-[var(--text-secondary)]">
          {CONCEPT_CARD.algorithmRules.length} rules
        </span>
      </div>

      <div className="space-y-3 p-4 text-sm text-[var(--text-secondary)]">
        {/* Highlighted prerequisite pill */}
        <div className="rounded-md border border-[var(--accent-border)] bg-[var(--accent-bg)] p-2.5 transition-colors duration-150">
          <div className="flex items-center gap-1.5">
            <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
            <p className="text-[11px] font-semibold tracking-wide text-[var(--accent-text)] uppercase">
              Prerequisite
            </p>
          </div>
          <p className="mt-1 text-xs font-medium text-[var(--text-primary)]">
            {CONCEPT_CARD.prerequisite}
          </p>
        </div>

        {/* Structured rule list */}
        <div>
          <p className="mb-2 text-[11px] font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
            Core Rules
          </p>
          <ol className="space-y-1.5">
            {CONCEPT_CARD.algorithmRules.map((rule, index) => (
              <li
                key={index}
                className="flex items-start gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55 px-2.5 py-1.5 text-xs leading-relaxed text-[var(--text-primary)] transition-colors duration-150"
              >
                <span className="mt-0.5 shrink-0 font-mono text-[11px] font-semibold text-[var(--accent-text)]">
                  0{index + 1}
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-[var(--text-secondary)]">Time</span>
            <span className="font-mono text-[11px] font-semibold text-[var(--text-primary)]">
              {CONCEPT_CARD.complexity.time}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-[var(--text-secondary)]">Space</span>
            <span className="font-mono text-[11px] font-semibold text-[var(--text-primary)]">
              {CONCEPT_CARD.complexity.space}
            </span>
          </div>
        </div>

        <p className="border-t border-[var(--border-subtle)] pt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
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
