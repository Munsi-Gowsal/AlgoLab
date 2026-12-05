import { Moon, RotateCcw, Sun } from 'lucide-react';
import { useTutorSession } from './hooks/useTutorSession.js';
import { useTheme } from './hooks/useTheme.js';
import { PracticeStrip } from './components/PracticeStrip.js';
import { ConceptCard } from './components/ConceptCard.js';
import { TutorPanel } from './components/TutorPanel.js';
import { ProgressPanel } from './components/ProgressPanel.js';
import { VisualWalkthrough } from './components/VisualWalkthrough.js';

export function App() {
  const { theme, toggleTheme } = useTheme();
  const {
    view,
    history,
    isLoading,
    errorMessage,
    responseVersion,
    startNewRun,
    submitTurn,
    showSolution,
  } = useTutorSession();

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] transition-colors duration-150">
      <header className="border-b border-[var(--border-color)] bg-[var(--bg-card)] transition-colors duration-150">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[var(--accent-primary)] text-sm font-bold text-[var(--text-on-accent)] transition-colors duration-150">
              AL
            </span>
            <div>
              <h1 className="flex items-center gap-1 text-base font-bold text-[var(--text-primary)]">
                <span>Algo</span>
                <span className="rounded bg-[var(--accent-bg)] px-1.5 py-0.5 text-xs font-bold text-[var(--accent-text)]">
                  LAB
                </span>
              </h1>
              <p className="text-xs text-[var(--text-secondary)]">
                Binary Search · Teach, Don’t Tell
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors duration-150 ${
                view.runStatus === 'ACTIVE'
                  ? 'border-[var(--accent-border)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                  : 'border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)]'
              }`}
            >
              {view.runStatus === 'ACTIVE' ? 'Run Active' : 'Run Completed'}
            </span>

            <button
              type="button"
              disabled={isLoading}
              onClick={() => void startNewRun()}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] focus:ring-offset-2 focus:ring-offset-[var(--bg-card)] disabled:opacity-60"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Start New Run
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] focus:ring-offset-2 focus:ring-offset-[var(--bg-card)]"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <PracticeStrip />

      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="order-2 lg:order-1 lg:col-span-3">
            <ConceptCard solution={view.solution} />
          </div>

          <div className="order-1 lg:order-2 lg:col-span-6">
            <TutorPanel
              view={view}
              history={history}
              isLoading={isLoading}
              errorMessage={errorMessage}
              responseVersion={responseVersion}
              onSubmit={submitTurn}
              onShowSolution={showSolution}
              onStartNewRun={startNewRun}
            />
          </div>

          <div className="order-3 lg:col-span-3">
            <ProgressPanel
              turnCount={view.turnCount}
              maxTurns={view.maxTurns}
              hintsRemaining={view.hintsRemaining}
              clarificationUsed={view.clarificationUsed}
              misconceptions={view.misconceptions}
              factVerification={view.factVerification}
            />
          </div>
        </div>

        {view.runStatus === 'COMPLETED' && (
          <VisualWalkthrough
            solution={view.solution}
            understandingLabel={view.understandingLabel}
          />
        )}
      </main>
    </div>
  );
}

export default App;
