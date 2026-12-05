import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Eye, Send } from 'lucide-react';
import { MAX_MESSAGE_LENGTH } from '../../shared/constants.js';
import type {
  HistoryMessage,
  PredictionInput,
  TutorView,
} from '../../shared/types.js';
import { PredictionPanel } from './PredictionPanel.js';
import { CompletionSummary } from './CompletionSummary.js';
import { IsometricTreeDiagram } from './IsometricTreeDiagram.js';
import { getConceptualHintDiagram } from './visualDiagrams.js';

interface TutorPanelProps {
  view: TutorView;
  history: HistoryMessage[];
  isLoading: boolean;
  errorMessage: string | null;
  responseVersion: number;
  onSubmit: (message: string, prediction?: PredictionInput) => Promise<boolean>;
  onShowSolution: () => Promise<void>;
  onStartNewRun: () => Promise<void>;
}

export function TutorPanel({
  view,
  history,
  isLoading,
  errorMessage,
  responseVersion,
  onSubmit,
  onShowSolution,
  onStartNewRun,
}: TutorPanelProps) {
  const [message, setMessage] = useState('');
  const [predictionExpanded, setPredictionExpanded] = useState(false);
  const [prediction, setPrediction] = useState<PredictionInput>({});
  const [showInlineDiagram, setShowInlineDiagram] = useState(true);
  const latestTutorRef = useRef<HTMLDivElement | null>(null);

  const isCompleted = view.runStatus === 'COMPLETED';
  const hintDiagram = getConceptualHintDiagram(view.misconceptions);

  // Move focus to the newest tutor message after each response (PRD §11 a11y).
  useEffect(() => {
    if (responseVersion > 0 && latestTutorRef.current) {
      latestTutorRef.current.focus();
      setShowInlineDiagram(true);
    }
  }, [responseVersion]);

  // Clear draft and optional prediction when a brand-new run starts.
  useEffect(() => {
    if (view.turnCount === 0 && history.length === 0) {
      setMessage('');
      setPrediction({});
    }
  }, [view.turnCount, history.length]);

  const handleSubmit = async () => {
    if (isLoading || isCompleted) return;
    const submitted = await onSubmit(message, prediction);
    if (submitted) {
      setMessage('');
      setPrediction({});
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      void handleSubmit();
    }
  };

  const tutorMessages = history.filter((m) => m.role === 'tutor');
  const lastTutorIdx =
    tutorMessages.length > 0 ? history.lastIndexOf(tutorMessages[tutorMessages.length - 1]) : -1;

  return (
    <section
      aria-label="Binary Search Socratic Tutor"
      className="flex flex-col rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] p-4 transition-colors duration-150"
    >
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Binary Search Tutor
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Step-by-step Socratic trace · Explain your reasoning
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="text-right">
            <span className="inline-block rounded bg-[var(--bg-secondary)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-primary)]">
              TURN {view.turnCount}/{view.maxTurns}
            </span>
            <p className="mt-0.5 text-[10px] font-medium tracking-wide text-[var(--text-secondary)] uppercase">
              {view.hintsRemaining} {view.hintsRemaining === 1 ? 'hint' : 'hints'} left
            </p>
          </div>
          <svg
            viewBox="0 0 36 32"
            aria-hidden="true"
            className="hidden h-7 w-8 shrink-0 sm:block"
          >
            <polygon
              points="18,3 32,10 18,17 4,10"
              fill="var(--accent-bg)"
              stroke="var(--text-primary)"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <polygon
              points="4,10 18,17 18,29 4,22"
              fill="var(--bg-card)"
              stroke="var(--text-primary)"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <polygon
              points="18,17 32,10 32,22 18,29"
              fill="var(--accent-primary)"
              stroke="var(--text-primary)"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* Conversation thread with aria-live="polite" */}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="space-y-3"
      >
        {history.length === 0 ? (
          <div
            ref={latestTutorRef}
            tabIndex={-1}
            className="rounded-md border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3 text-sm text-[var(--text-primary)] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
          >
            <p className="mb-1 text-xs font-semibold tracking-wide text-[var(--accent-text)] uppercase">
              AlgoLAB
            </p>
            <p className="leading-relaxed whitespace-pre-wrap">{view.tutorMessage}</p>
          </div>
        ) : (
          history.map((entry, idx) => {
            const isNewestTutor = idx === lastTutorIdx;
            if (entry.role === 'learner') {
              return (
                <div
                  key={idx}
                  className="ml-6 rounded-md border border-[var(--accent-border)] bg-[var(--accent-bg)] p-3 text-sm text-[var(--text-primary)] transition-colors duration-150"
                >
                  <p className="mb-1 text-xs font-semibold tracking-wide text-[var(--accent-text)] uppercase">
                    You (Turn {entry.turn ?? ''})
                  </p>
                  <p className="leading-relaxed whitespace-pre-wrap">
                    {entry.text || '(Empty submission)'}
                  </p>
                  {entry.prediction && (
                    <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                      Prediction: mid index{' '}
                      <span className="font-mono">
                        {entry.prediction.firstMidIndex ?? '—'}
                      </span>
                      , value{' '}
                      <span className="font-mono">
                        {entry.prediction.firstMidValue ?? '—'}
                      </span>
                      , next{' '}
                      <span className="font-mono">
                        {entry.prediction.nextAction ?? '—'}
                      </span>
                    </p>
                  )}
                </div>
              );
            }
            return (
              <div
                key={idx}
                ref={isNewestTutor ? latestTutorRef : undefined}
                tabIndex={isNewestTutor ? -1 : undefined}
                className="mr-6 rounded-md border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3 text-sm text-[var(--text-primary)] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
              >
                <p className="mb-1 text-xs font-semibold tracking-wide text-[var(--accent-text)] uppercase">
                  AlgoLAB
                </p>
                <p className="leading-relaxed whitespace-pre-wrap">{entry.text}</p>
                {isNewestTutor && !isCompleted && (
                  <div className="mt-3 border-t border-[var(--border-color)] pt-2.5">
                    <button
                      type="button"
                      onClick={() => setShowInlineDiagram((prev) => !prev)}
                      aria-expanded={showInlineDiagram}
                      className="flex w-full items-center justify-between text-left text-xs font-semibold text-[var(--accent-text)] hover:underline focus:outline-none"
                    >
                      <span>Visual concept: {hintDiagram.title}</span>
                      {showInlineDiagram ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                    {showInlineDiagram && (
                      <div className="mt-2 space-y-1.5">
                        <IsometricTreeDiagram
                          nodes={hintDiagram.nodes}
                          edges={hintDiagram.edges}
                          callouts={hintDiagram.callouts}
                          animationKey={`hint-${view.turnCount}`}
                          compact
                          ariaLabel={hintDiagram.title}
                        />
                        <p className="text-xs text-[var(--text-secondary)]">
                          {hintDiagram.caption}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}

        {isLoading && (
          <p
            role="status"
            className="text-xs font-medium text-[var(--text-secondary)]"
          >
            Evaluating your trace...
          </p>
        )}
      </div>

      {errorMessage && (
        <div
          role="alert"
          aria-live="assertive"
          className="mt-3 flex items-start gap-2 rounded-md border border-[var(--status-error-border)] bg-[var(--status-error-bg)] p-3 text-sm text-[var(--status-error-text)] transition-colors duration-150"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-error-icon)]"
            aria-hidden="true"
          />
          <span>{errorMessage}</span>
        </div>
      )}

      {!isCompleted ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmit();
          }}
          className="mt-4 space-y-3 border-t border-[var(--border-subtle)] pt-4"
        >
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="learner-explanation"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                Your Binary Search explanation
              </label>
              <span className="text-xs text-[var(--text-muted)]">
                {message.length}/{MAX_MESSAGE_LENGTH}
              </span>
            </div>
            <textarea
              id="learner-explanation"
              rows={4}
              maxLength={MAX_MESSAGE_LENGTH}
              disabled={isLoading}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe low, high, middle index calculations, comparisons with 31, boundary updates, and when the search stops..."
              className="mt-1.5 w-full rounded-md border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-2 text-sm text-[var(--text-primary)] transition-colors duration-150 placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] disabled:bg-[var(--bg-secondary)]"
            />
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              An empty submission uses a turn. Press Ctrl+Enter or Cmd+Enter to submit.
            </p>
          </div>

          <PredictionPanel
            expanded={predictionExpanded}
            onToggle={() => setPredictionExpanded((prev) => !prev)}
            prediction={prediction}
            onChange={setPrediction}
            verification={view.predictionVerification}
            disabled={isLoading}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-[var(--text-on-accent)] transition-colors duration-150 hover:bg-[var(--accent-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] focus:ring-offset-2 focus:ring-offset-[var(--bg-card)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Submit Explanation
            </button>

            <button
              type="button"
              disabled={isLoading}
              onClick={() => void onShowSolution()}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-color)] bg-[var(--bg-card)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] focus:ring-offset-2 focus:ring-offset-[var(--bg-card)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              Show Solution
            </button>
          </div>

          <p className="text-[11px] text-[var(--text-muted)]">
            Privacy notice: Do not enter personal or sensitive information. Sessions are stateless with no accounts or saved learner profiles.
          </p>
        </form>
      ) : (
        view.summary && (
          <CompletionSummary
            summary={view.summary}
            solution={view.solution}
            onStartNewRun={() => void onStartNewRun()}
          />
        )
      )}
    </section>
  );
}
