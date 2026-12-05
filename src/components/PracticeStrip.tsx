import { PRACTICE_ARRAY, PRACTICE_TARGET } from '../../shared/constants.js';

export function PracticeStrip() {
  return (
    <section
      aria-label="Practice problem array and target"
      className="sticky top-0 z-20 border-b border-[var(--border-color)] bg-[var(--bg-card)] py-3 shadow-xs transition-colors duration-150"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
            Array
          </span>
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="list"
            aria-label="Sorted practice array elements with indices"
          >
            {PRACTICE_ARRAY.map((value, index) => (
              <div
                key={index}
                role="listitem"
                className="flex flex-col items-center rounded border border-[var(--border-color)] bg-[var(--bg-secondary)] px-2 py-1 transition-colors duration-150"
              >
                <span className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                  {value}
                </span>
                <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                  idx {index}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-[var(--accent-border)] bg-[var(--accent-bg)] px-3 py-1.5 transition-colors duration-150">
          <span className="text-xs font-semibold tracking-wide text-[var(--accent-text)] uppercase">
            Target
          </span>
          <span className="font-mono text-base font-bold text-[var(--accent-text)]">
            {PRACTICE_TARGET}
          </span>
        </div>
      </div>
    </section>
  );
}
