import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Zap,
} from 'lucide-react';
import type { RevealedSolution, UnderstandingLabel } from '../../shared/types.js';
import { IsometricTreeDiagram } from './IsometricTreeDiagram.js';
import {
  CONCEPTUAL_WALKTHROUGH_STEPS,
  buildSolutionWalkthroughSteps,
} from './visualDiagrams.js';

interface VisualWalkthroughProps {
  solution: RevealedSolution | null;
  understandingLabel: UnderstandingLabel | null;
}

export function VisualWalkthrough({
  solution,
  understandingLabel,
}: VisualWalkthroughProps) {
  const steps = solution
    ? buildSolutionWalkthroughSteps(solution)
    : CONCEPTUAL_WALKTHROUGH_STEPS;

  const [stepIndex, setStepIndex] = useState(0);

  // Reset to step 1 whenever a new solution/run completion arrives.
  useEffect(() => {
    setStepIndex(0);
  }, [solution, understandingLabel]);

  const current = steps[stepIndex] ?? steps[0];
  const nextStep = steps[stepIndex + 1];
  const total = steps.length;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setStepIndex((prev) => Math.max(0, prev - 1));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setStepIndex((prev) => Math.min(total - 1, prev + 1));
    }
  };

  return (
    <section
      id="visual-walkthrough"
      aria-label="Animated binary tree visual walkthrough"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="animate-walkthrough-enter mt-5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] p-4 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Visual Decision-Tree Walkthrough
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            {solution
              ? 'Step through how Binary Search branches across the revealed trace.'
              : 'Explore how halving turns Binary Search into a binary decision tree.'}
          </p>
        </div>
        <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-bg)] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[var(--accent-text)] uppercase">
          {solution ? 'Trace Breakdown' : 'Concept Breakdown'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left 7 cols: Isometric Diagram Stage + IN THIS LESSON stepper */}
        <div className="flex flex-col gap-3 lg:col-span-7">
          <IsometricTreeDiagram
            nodes={current.nodes}
            edges={current.edges}
            callouts={current.callouts}
            animationKey={`${solution ? 'sol' : 'con'}-${current.id}`}
            ariaLabel={`${current.title} animated tree diagram`}
          />

          <div className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] p-3 transition-colors duration-150">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold tracking-wide text-[var(--text-primary)] uppercase">
                In This Lesson
              </span>
              <span className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                <kbd className="rounded border border-[var(--border-color)] bg-[var(--bg-secondary)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-primary)]">
                  ←
                </kbd>
                <kbd className="rounded border border-[var(--border-color)] bg-[var(--bg-secondary)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-primary)]">
                  →
                </kbd>
                <span>to step</span>
                <span className="ml-1 font-medium text-[var(--text-primary)]">
                  Step {stepIndex + 1} of {total}
                </span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={stepIndex === 0}
                onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                aria-label="Previous walkthrough step"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-card)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="grid flex-1 grid-cols-6 gap-1">
                {steps.map((step, idx) => {
                  const isCurrent = idx === stepIndex;
                  const isVisited = idx < stepIndex;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => setStepIndex(idx)}
                      aria-current={isCurrent ? 'step' : undefined}
                      className="group flex flex-col items-center gap-1 text-center focus:outline-none"
                    >
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold transition-colors duration-150 ${
                          isCurrent
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-on-accent)] ring-4 ring-[var(--accent-bg)]'
                            : isVisited
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                              : 'border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] group-hover:border-[var(--accent-border)]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span
                        className={`hidden truncate text-[11px] sm:block sm:max-w-[92px] ${
                          isCurrent
                            ? 'font-semibold text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {step.shortTitle}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={stepIndex === total - 1}
                onClick={() => setStepIndex((prev) => Math.min(total - 1, prev + 1))}
                aria-label="Next walkthrough step"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-card)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Right 5 cols: Paired Step Explanation Card */}
        <div className="flex flex-col justify-between rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] p-4 transition-colors duration-150 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
                Step {stepIndex + 1} / {total}
              </span>
              <span className="rounded bg-[var(--accent-bg)] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[var(--accent-text)] uppercase">
                {current.badge}
              </span>
            </div>

            <h3 className="mt-2 text-lg font-bold text-[var(--text-primary)]">
              {current.title}
            </h3>

            <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {current.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {current.calloutBox && (
              <div className="mt-4 flex items-start gap-3 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-bg)] p-3 transition-colors duration-150">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--bg-card)] text-[var(--accent-text)]">
                  {current.calloutBox.kind === 'picture' ? (
                    <Lightbulb className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Zap className="h-4 w-4" aria-hidden="true" />
                  )}
                </span>
                <div>
                  <p className="text-[11px] font-bold tracking-wide text-[var(--accent-text)] uppercase">
                    {current.calloutBox.label}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-primary)]">
                    {current.calloutBox.text}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 flex items-center gap-2.5 pt-2">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-card)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] disabled:opacity-45"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back
            </button>

            <button
              type="button"
              disabled={!nextStep}
              onClick={() => setStepIndex((prev) => Math.min(total - 1, prev + 1))}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--text-on-accent)] transition-colors duration-150 hover:bg-[var(--accent-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] disabled:opacity-50"
            >
              <span>
                {nextStep ? `Next: ${nextStep.shortTitle}` : 'Walkthrough Complete'}
              </span>
              {nextStep && <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
