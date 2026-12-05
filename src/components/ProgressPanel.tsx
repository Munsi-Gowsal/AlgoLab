import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MinusCircle,
  XCircle,
} from 'lucide-react';
import { FACT_LABELS } from '../../shared/constants.js';
import type {
  DetectedMisconception,
  FactKey,
  FactStatus,
  FactVerificationMap,
} from '../../shared/types.js';

interface ProgressPanelProps {
  turnCount: number;
  maxTurns: number;
  hintsRemaining: number;
  clarificationUsed: boolean;
  misconceptions: DetectedMisconception[];
  factVerification: FactVerificationMap;
}

function FactBadge({ status }: { status: FactStatus }) {
  if (status === 'verified_correct') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--status-success-text)]">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--status-success-icon)]" aria-hidden="true" />
        Verified
      </span>
    );
  }
  if (status === 'verified_incorrect') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--status-error-text)]">
        <XCircle className="h-3.5 w-3.5 shrink-0 text-[var(--status-error-icon)]" aria-hidden="true" />
        Not correct
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)]">
      <MinusCircle className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
      Not established
    </span>
  );
}

export function ProgressPanel({
  turnCount,
  maxTurns,
  hintsRemaining,
  clarificationUsed,
  misconceptions,
  factVerification,
}: ProgressPanelProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const factEntries = Object.entries(factVerification) as Array<[FactKey, FactStatus]>;

  return (
    <aside
      aria-label="Learning Progress"
      className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] p-4 transition-colors duration-150"
    >
      {/* Mobile compact summary bar */}
      <div className="flex items-center justify-between lg:hidden">
        <p className="text-sm font-semibold text-[var(--text-primary)]">
          Turn {turnCount} of {maxTurns} · {hintsRemaining}{' '}
          {hintsRemaining === 1 ? 'hint' : 'hints'} left
        </p>
        <button
          type="button"
          onClick={() => setMobileExpanded((prev) => !prev)}
          aria-expanded={mobileExpanded}
          className="inline-flex items-center gap-1 rounded border border-[var(--border-color)] bg-[var(--bg-card)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
        >
          Details
          {mobileExpanded ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className={`${mobileExpanded ? 'mt-4 block' : 'hidden'} lg:block`}>
        <h2 className="hidden border-b border-[var(--border-subtle)] pb-2.5 text-sm font-semibold text-[var(--text-primary)] lg:block">
          Learning Progress
        </h2>

        <dl className="mt-3 grid grid-cols-2 gap-2 text-xs lg:grid-cols-1">
          <div className="flex items-center justify-between rounded border border-[var(--border-color)] bg-[var(--bg-secondary)] px-2.5 py-2 transition-colors duration-150">
            <dt className="text-[var(--text-secondary)]">Turns</dt>
            <dd className="font-semibold text-[var(--text-primary)]">
              {turnCount} of {maxTurns}
            </dd>
          </div>
          <div className="flex items-center justify-between rounded border border-[var(--border-color)] bg-[var(--bg-secondary)] px-2.5 py-2 transition-colors duration-150">
            <dt className="text-[var(--text-secondary)]">Hints left</dt>
            <dd className="font-semibold text-[var(--text-primary)]">{hintsRemaining}</dd>
          </div>
          <div className="col-span-2 flex items-center justify-between rounded border border-[var(--border-color)] bg-[var(--bg-secondary)] px-2.5 py-2 transition-colors duration-150 lg:col-span-1">
            <dt className="text-[var(--text-secondary)]">Clarification (Turn 1)</dt>
            <dd className="font-semibold text-[var(--text-primary)]">
              {clarificationUsed ? 'Used' : turnCount === 0 ? 'Available' : 'Not used'}
            </dd>
          </div>
        </dl>

        <div className="mt-4">
          <h3 className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
            Detected Misconceptions
          </h3>
          {misconceptions.length === 0 ? (
            <p className="mt-1.5 text-xs text-[var(--text-secondary)]">None detected yet.</p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {misconceptions.map((item) => (
                <li
                  key={item.id}
                  className={`flex items-start gap-1.5 rounded border px-2.5 py-1.5 text-xs transition-colors duration-150 ${
                    item.resolved
                      ? 'border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-text)]'
                      : 'border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning-text)]'
                  }`}
                >
                  {item.resolved ? (
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-success-icon)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertCircle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-warning-icon)]"
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    <span className="font-semibold">{item.id}:</span> {item.name}
                    {item.resolved ? ' (corrected)' : ''}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-4">
          <h3 className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
            Fact Verification
          </h3>
          <ul className="mt-2 space-y-1.5">
            {factEntries.map(([key, status]) => (
              <li
                key={key}
                className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5 text-xs last:border-b-0"
              >
                <span className="text-[var(--text-primary)]">{FACT_LABELS[key]}</span>
                <FactBadge status={status} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
