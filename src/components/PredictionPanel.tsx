import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MinusCircle,
  XCircle,
} from 'lucide-react';
import type {
  PredictionDirection,
  PredictionInput,
  PredictionVerification,
  PredictionVerificationStatus,
} from '../../shared/types.js';

interface PredictionPanelProps {
  expanded: boolean;
  onToggle: () => void;
  prediction: PredictionInput;
  onChange: (next: PredictionInput) => void;
  verification: PredictionVerification | null;
  disabled: boolean;
}

function PredictionBadge({ status }: { status: PredictionVerificationStatus }) {
  if (status === 'verified_correct') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--status-success-text)]">
        <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success-icon)]" aria-hidden="true" />
        Verified correct
      </span>
    );
  }
  if (status === 'not_correct') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--status-error-text)]">
        <XCircle className="h-3.5 w-3.5 text-[var(--status-error-icon)]" aria-hidden="true" />
        Not correct
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)]">
      <MinusCircle className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
      Not checked
    </span>
  );
}

export function PredictionPanel({
  expanded,
  onToggle,
  prediction,
  onChange,
  verification,
  disabled,
}: PredictionPanelProps) {
  const parseOptionalInt = (raw: string): number | null => {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const parsed = Number.parseInt(trimmed, 10);
    return Number.isFinite(parsed) ? parsed : null;
  };

  return (
    <div className="rounded-md border border-[var(--border-color)] bg-[var(--bg-secondary)] transition-colors duration-150">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls="prediction-panel-body"
        className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-semibold text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-card)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
      >
        <span>Add a prediction (optional)</span>
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
        )}
      </button>

      {expanded && (
        <div id="prediction-panel-body" className="border-t border-[var(--border-color)] p-3">
          <p className="mb-3 text-xs text-[var(--text-secondary)]">
            Predict the first middle check before submitting. Sent with your explanation as one turn.
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="pred-mid-index"
                className="block text-xs font-medium text-[var(--text-primary)]"
              >
                My first mid index
              </label>
              <input
                id="pred-mid-index"
                type="number"
                min={0}
                max={8}
                disabled={disabled}
                value={prediction.firstMidIndex ?? ''}
                onChange={(e) =>
                  onChange({
                    ...prediction,
                    firstMidIndex: parseOptionalInt(e.target.value),
                  })
                }
                placeholder="0 to 8"
                className="mt-1 w-full rounded border border-[var(--border-color)] bg-[var(--bg-card)] px-2.5 py-1.5 text-sm text-[var(--text-primary)] transition-colors duration-150 placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] disabled:bg-[var(--bg-secondary)]"
              />
            </div>

            <div>
              <label
                htmlFor="pred-mid-value"
                className="block text-xs font-medium text-[var(--text-primary)]"
              >
                Value at that index
              </label>
              <input
                id="pred-mid-value"
                type="number"
                disabled={disabled}
                value={prediction.firstMidValue ?? ''}
                onChange={(e) =>
                  onChange({
                    ...prediction,
                    firstMidValue: parseOptionalInt(e.target.value),
                  })
                }
                placeholder="Array value"
                className="mt-1 w-full rounded border border-[var(--border-color)] bg-[var(--bg-card)] px-2.5 py-1.5 text-sm text-[var(--text-primary)] transition-colors duration-150 placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] disabled:bg-[var(--bg-secondary)]"
              />
            </div>

            <div>
              <label
                htmlFor="pred-next-action"
                className="block text-xs font-medium text-[var(--text-primary)]"
              >
                What happens next
              </label>
              <select
                id="pred-next-action"
                disabled={disabled}
                value={prediction.nextAction ?? ''}
                onChange={(e) =>
                  onChange({
                    ...prediction,
                    nextAction: e.target.value
                      ? (e.target.value as PredictionDirection)
                      : null,
                  })
                }
                className="mt-1 w-full rounded border border-[var(--border-color)] bg-[var(--bg-card)] px-2.5 py-1.5 text-sm text-[var(--text-primary)] transition-colors duration-150 focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] disabled:bg-[var(--bg-secondary)]"
              >
                <option value="">Select...</option>
                <option value="left">Search left half</option>
                <option value="right">Search right half</option>
                <option value="found">Matches target (stop)</option>
                <option value="not_sure">Not sure</option>
              </select>
            </div>
          </div>

          {verification && (
            <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-[var(--border-color)] pt-2.5 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="text-[var(--text-secondary)]">Mid index:</span>
                <PredictionBadge status={verification.firstMidIndex} />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[var(--text-secondary)]">Value:</span>
                <PredictionBadge status={verification.firstMidValue} />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[var(--text-secondary)]">Next direction:</span>
                <PredictionBadge status={verification.nextAction} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
