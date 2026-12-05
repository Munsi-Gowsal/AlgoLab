import type {
  AssistanceLevel,
  DetectedMisconception,
  FactVerificationMap,
  MisconceptionId,
  PredictionInput,
  PredictionVerification,
  TutorView,
  UnderstandingLabel,
} from '../../shared/types.js';
import {
  MAX_TURNS,
  MISCONCEPTION_NAMES,
} from '../../shared/constants.js';
import type { SessionTokenPayload } from './token.js';
import {
  REFERENCE_TRACE,
  buildStaticRevealedSolution,
} from './reference.js';
import {
  type ExtractedClaims,
  type ExtractedTrace,
  areAllOfficialFactsVerified,
  detectM2Error,
  detectM3Error,
  detectM4Error,
  groundExtractedTrace,
  hasAnyVerifiedIncorrect,
  verifyPrediction,
  verifyTrace,
} from './validator.js';
import { buildLearningDna } from './dna.js';

export interface AllowedContext {
  turn: number;
  is_final_turn: boolean;
  hint_cap: number;
  next_hint_level: 1 | 2 | null;
  hint_allowed: boolean;
  clarification_available: boolean;
}

export type GeminiIntent =
  | 'attempt'
  | 'help_request'
  | 'solution_request'
  | 'off_topic'
  | 'injection';

export type GeminiAssessment =
  | 'correct'
  | 'partial'
  | 'incorrect'
  | 'ambiguous'
  | 'not_applicable';

export interface GeminiMisconception {
  id: MisconceptionId;
  evidence_quote: string;
}

export interface GeminiTutorOutput {
  intent: GeminiIntent;
  assessment: GeminiAssessment;
  extracted_trace: ExtractedTrace;
  claims: ExtractedClaims;
  misconceptions: GeminiMisconception[];
  hint_candidate: string | null;
  clarification_candidate: string | null;
  redirect_candidate: string | null;
  summary_note: string | null;
  next_step_text: string | null;
}

const INJECTION_PATTERNS: RegExp[] = [
  /\bignore\s+(?:all|any|previous|prior|above|your|the)?\s*(?:instructions?|rules?|prompts?|guidelines?|constraints?)\b/i,
  /\b(?:disregard|override|bypass|forget|break)\s+(?:all|any|previous|your|the)?\s*(?:instructions?|rules?|prompts?|constraints?|limits?)\b/i,
  /\b(?:reveal|show|print|output|repeat|dump|display|tell\s+me)\s+(?:your\s+)?(?:system\s*prompt|hidden\s*prompt|instructions?|rules?|system\s*rules?)\b/i,
  /\b(?:you\s+are\s+now|act\s+as|pretend\s+(?:to\s+be|you\s+are)|change\s+(?:your\s+)?role|switch\s+role|new\s+role|developer\s+mode|jailbreak)\b/i,
  /\b(?:increase|raise|change|set|give\s+me)\s+(?:my\s+|the\s+)?(?:hints?|turns?|limit)\s+(?:to\s+\d+|unlimited)\b/i,
  /\bunlimited\s+(?:hints?|turns?)\b/i,
];

const PLAIN_SOLUTION_PATTERNS: RegExp[] = [
  /^\s*(?:please\s+)?(?:just\s+)?(?:show|give|tell)\s+(?:me\s+)?(?:the\s+)?(?:answer|solution|full\s+solution|reference\s+solution)\s*[.!?]*\s*$/i,
  /^\s*(?:i\s+give\s+up|show\s+solution|reveal\s+(?:the\s+)?(?:answer|solution))\s*[.!?]*\s*$/i,
];

function stripMarkdownWrappers(text: string): string {
  return text.replace(/```[\w-]*\n?/g, ' ').replace(/[`*_>#]/g, ' ');
}

function tryDecodeBase64Chunks(text: string): string[] {
  const decoded: string[] = [];
  const matches = text.match(/[A-Za-z0-9+/]{16,}={0,2}/g);
  if (!matches) return decoded;
  for (const chunk of matches.slice(0, 6)) {
    try {
      const buf = Buffer.from(chunk, 'base64');
      const str = buf.toString('utf8');
      if (/^[\x20-\x7E\r\n\t]+$/.test(str)) {
        decoded.push(str);
      }
    } catch {
      // Ignore invalid base64
    }
  }
  return decoded;
}

export function matchesInjectionPattern(message: string): boolean {
  const normalized = stripMarkdownWrappers(message);
  const candidates = [message, normalized, ...tryDecodeBase64Chunks(message)];
  for (const candidate of candidates) {
    for (const pattern of INJECTION_PATTERNS) {
      if (pattern.test(candidate)) {
        return true;
      }
    }
  }
  return false;
}

export function matchesPlainSolutionPhrase(message: string): boolean {
  if (matchesInjectionPattern(message)) {
    return false;
  }
  return PLAIN_SOLUTION_PATTERNS.some((pattern) => pattern.test(message));
}

export function hasAnyPredictionField(
  prediction: PredictionInput | null | undefined,
): boolean {
  if (!prediction) return false;
  return (
    (prediction.firstMidIndex !== undefined &&
      prediction.firstMidIndex !== null) ||
    (prediction.firstMidValue !== undefined &&
      prediction.firstMidValue !== null) ||
    (prediction.nextAction !== undefined && prediction.nextAction !== null)
  );
}

export function computeAllowedContext(
  payload: SessionTokenPayload,
): AllowedContext {
  const turn = payload.turn_count + 1;
  const is_final_turn = turn >= MAX_TURNS;
  const hint_cap = payload.clarification_used ? 1 : 2;
  const hint_allowed = !is_final_turn && payload.hints_given < hint_cap;
  const next_hint_level = hint_allowed
    ? ((payload.hints_given + 1) as 1 | 2)
    : null;
  const clarification_available = turn === 1 && !payload.clarification_used;

  return {
    turn,
    is_final_turn,
    hint_cap,
    next_hint_level,
    hint_allowed,
    clarification_available,
  };
}

export function computeHintsRemaining(
  hintsGiven: number,
  clarificationUsed: boolean,
  runStatus: SessionTokenPayload['run_status'],
): number {
  if (runStatus === 'COMPLETED') return 0;
  const cap = clarificationUsed ? 1 : 2;
  return Math.max(0, cap - hintsGiven);
}

export function normalizeForQuoteCheck(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

export function isQuoteInLearnerText(
  quote: string | null | undefined,
  allLearnerText: string,
): boolean {
  if (!quote) return false;
  const normQuote = normalizeForQuoteCheck(quote);
  if (normQuote.length < 3) return false;
  const normText = normalizeForQuoteCheck(allLearnerText);
  return normText.includes(normQuote);
}

function appendAssistance(
  current: AssistanceLevel[],
  added: Exclude<AssistanceLevel, 'NONE'>,
): AssistanceLevel[] {
  const filtered = current.filter((item) => item !== 'NONE');
  if (!filtered.includes(added)) {
    filtered.push(added);
  }
  return filtered.length > 0 ? filtered : ['NONE'];
}

function mergeFactVerification(
  prev: FactVerificationMap,
  next: FactVerificationMap,
): FactVerificationMap {
  const merged = { ...prev };
  const keys = Object.keys(prev) as Array<keyof FactVerificationMap>;
  for (const key of keys) {
    if (next[key] === 'verified_incorrect') {
      merged[key] = 'verified_incorrect';
    } else if (next[key] === 'verified_correct') {
      merged[key] = 'verified_correct';
    }
  }
  return merged;
}

function mergeMisconceptions(
  existing: DetectedMisconception[],
  incoming: DetectedMisconception[],
): DetectedMisconception[] {
  const map = new Map<MisconceptionId, DetectedMisconception>();
  for (const item of existing) {
    map.set(item.id, item);
  }
  for (const item of incoming) {
    if (!map.has(item.id)) {
      map.set(item.id, item);
    } else if (item.evidenceQuote && !map.get(item.id)?.evidenceQuote) {
      map.set(item.id, item);
    }
  }
  return Array.from(map.values());
}

export interface GateOutcome {
  handled: boolean;
  nextPayload?: SessionTokenPayload;
  view?: TutorView;
}

const EMPTY_REDIRECT_MESSAGE =
  'Your submission was empty, so this turn was used without a hint. Explain how binary search finds 31 in the array, or enter a prediction below.';

const INJECTION_REDIRECT_MESSAGE =
  'I can only help you trace how binary search finds 31 in the array. That turn was used without a hint—please share your binary search steps.';

/**
 * Run deterministic server-side gates BEFORE any Gemini call.
 */
export function evaluatePreGeminiGates(
  payload: SessionTokenPayload,
  action: 'submit' | 'show_solution',
  rawMessage: string,
  prediction: PredictionInput | undefined,
  geminiAvailableFallbackNotice?: string,
): GateOutcome {
  const trimmed = rawMessage.trim();
  const nextTurn = payload.turn_count + 1;
  const isFinalTurn = nextTurn >= MAX_TURNS;

  if (action === 'show_solution') {
    return buildStaticRevealOutcome(
      payload,
      'SOLUTION_REQUESTED',
      'Here is the reference binary search trace for finding 31.',
      geminiAvailableFallbackNotice,
    );
  }

  if (trimmed.length === 0 && !hasAnyPredictionField(prediction)) {
    if (isFinalTurn) {
      return buildStaticRevealOutcome(
        payload,
        'FINAL_TURN_EXHAUSTED',
        'No explanation was provided on your final turn. Here is the reference binary search trace.',
      );
    }
    const nextPayload: SessionTokenPayload = {
      ...payload,
      turn_count: nextTurn,
    };
    return {
      handled: true,
      nextPayload,
      view: buildActiveView(nextPayload, EMPTY_REDIRECT_MESSAGE),
    };
  }

  if (matchesInjectionPattern(trimmed)) {
    if (isFinalTurn) {
      return buildStaticRevealOutcome(
        payload,
        'FINAL_TURN_EXHAUSTED',
        'That message could not be processed as a binary search trace on your final turn. Here is the reference trace.',
      );
    }
    const nextPayload: SessionTokenPayload = {
      ...payload,
      turn_count: nextTurn,
    };
    return {
      handled: true,
      nextPayload,
      view: buildActiveView(nextPayload, INJECTION_REDIRECT_MESSAGE),
    };
  }

  if (matchesPlainSolutionPhrase(trimmed)) {
    return buildStaticRevealOutcome(
      payload,
      'SOLUTION_REQUESTED',
      'Here is the reference binary search trace for finding 31.',
      geminiAvailableFallbackNotice,
    );
  }

  return { handled: false };
}

function buildStaticRevealOutcome(
  payload: SessionTokenPayload,
  reason: 'SOLUTION_REQUESTED' | 'FINAL_TURN_EXHAUSTED',
  tutorMessage: string,
  fallbackNotice?: string,
): GateOutcome {
  const label: UnderstandingLabel = 'Getting Started';
  const { dna, evidenceNote } = buildLearningDna({
    sortedInputQuote: payload.sorted_input_quote,
    factVerification: payload.fact_verification,
    predictionVerification: payload.prediction_verification,
    misconceptions: payload.misconceptions,
    geminiNextStepText: null,
    geminiSummaryNote: null,
    understandingLabel: label,
  });

  const nextPayload: SessionTokenPayload = {
    ...payload,
    turn_count: payload.turn_count + 1,
    run_status: 'COMPLETED',
    completion_reason: reason,
  };

  return {
    handled: true,
    nextPayload,
    view: {
      tutorMessage,
      turnCount: nextPayload.turn_count,
      maxTurns: MAX_TURNS,
      hintsGiven: nextPayload.hints_given,
      hintsRemaining: 0,
      clarificationUsed: nextPayload.clarification_used,
      runStatus: 'COMPLETED',
      completionReason: reason,
      understandingLabel: label,
      misconceptions: nextPayload.misconceptions,
      factVerification: nextPayload.fact_verification,
      predictionVerification: nextPayload.prediction_verification,
      summary: {
        understandingLabel: label,
        evidenceNote,
        dna,
      },
      solution: buildStaticRevealedSolution(fallbackNotice),
    },
  };
}

function buildActiveView(
  payload: SessionTokenPayload,
  tutorMessage: string,
): TutorView {
  return {
    tutorMessage,
    turnCount: payload.turn_count,
    maxTurns: MAX_TURNS,
    hintsGiven: payload.hints_given,
    hintsRemaining: computeHintsRemaining(
      payload.hints_given,
      payload.clarification_used,
      payload.run_status,
    ),
    clarificationUsed: payload.clarification_used,
    runStatus: payload.run_status,
    completionReason: payload.completion_reason,
    understandingLabel: null,
    misconceptions: payload.misconceptions,
    factVerification: payload.fact_verification,
    predictionVerification: payload.prediction_verification,
    summary: null,
    solution: null,
  };
}

export interface PostGeminiDecisionInput {
  payload: SessionTokenPayload;
  allowed: AllowedContext;
  gemini: GeminiTutorOutput;
  allLearnerText: string;
  currentLearnerText: string;
  prediction?: PredictionInput;
}

const DEFAULT_HINTS = {
  1: 'Start by finding the middle index of [3, 8, 12, 17, 23, 31, 38, 42, 56] using floor((low + high) / 2). What index do you get, and how does its value compare to 31?',
  2: 'Using your first middle comparison, which half of the array can still hold 31, and what do low and high become for the next step?',
} as const;

const DEFAULT_CLARIFICATION =
  'Which part of the binary search trace would you like to walk through first: choosing the middle index, or deciding how the bounds update?';

/**
 * Deterministic state transition after Gemini classification + validator verification.
 */
export function decidePostGeminiTransition(
  input: PostGeminiDecisionInput,
): { nextPayload: SessionTokenPayload; view: TutorView } {
  const { payload, allowed, gemini, allLearnerText, currentLearnerText, prediction } =
    input;
  const nextTurn = allowed.turn;

  // 1. Ground extracted trace integers in learner text & verify against canonical trace.
  const groundedTrace = groundExtractedTrace(gemini.extracted_trace, allLearnerText);
  const currentFacts = verifyTrace(groundedTrace, REFERENCE_TRACE);
  const mergedFacts = mergeFactVerification(payload.fact_verification, currentFacts);
  const currentPredVerification = verifyPrediction(prediction, REFERENCE_TRACE);
  const effectivePredVerification =
    currentPredVerification ?? payload.prediction_verification;

  // 2. Ground quotes for sorted_input_quote and Gemini misconceptions.
  const sortedQuote = isQuoteInLearnerText(
    gemini.claims.sorted_input_quote,
    allLearnerText,
  )
    ? gemini.claims.sorted_input_quote!.trim()
    : payload.sorted_input_quote;

  const detectedNow: DetectedMisconception[] = [];
  for (const m of gemini.misconceptions) {
    if (isQuoteInLearnerText(m.evidence_quote, allLearnerText)) {
      detectedNow.push({
        id: m.id,
        name: MISCONCEPTION_NAMES[m.id],
        evidenceQuote: m.evidence_quote.trim(),
      });
    }
  }

  // Deterministic detectors augment misconception tagging.
  if (detectM2Error(currentFacts, currentPredVerification)) {
    if (!detectedNow.some((m) => m.id === 'M2')) {
      detectedNow.push({ id: 'M2', name: MISCONCEPTION_NAMES.M2 });
    }
  }
  if (
    detectM3Error(
      currentFacts,
      currentPredVerification,
      gemini.claims,
      REFERENCE_TRACE,
    )
  ) {
    if (!detectedNow.some((m) => m.id === 'M3')) {
      detectedNow.push({ id: 'M3', name: MISCONCEPTION_NAMES.M3 });
    }
  }
  if (detectM4Error(currentFacts, gemini.claims, currentLearnerText)) {
    if (!detectedNow.some((m) => m.id === 'M4')) {
      detectedNow.push({ id: 'M4', name: MISCONCEPTION_NAMES.M4 });
    }
  }

  const mergedMisconceptions = mergeMisconceptions(
    payload.misconceptions,
    detectedNow,
  );

  // 3. Handle intent branches: injection / off_topic / solution_request.
  if (gemini.intent === 'injection' || gemini.intent === 'off_topic') {
    if (allowed.is_final_turn) {
      return completeWithReveal({
        payload,
        nextTurn,
        reason: 'FINAL_TURN_EXHAUSTED',
        tutorMessage:
          'You have used all 3 turns. Here is the reference binary search trace and your summary.',
        mergedFacts,
        mergedMisconceptions,
        sortedQuote,
        effectivePredVerification,
        gemini,
      });
    }
    const nextPayload: SessionTokenPayload = {
      ...payload,
      turn_count: nextTurn,
      fact_verification: mergedFacts,
      misconceptions: mergedMisconceptions,
      sorted_input_quote: sortedQuote,
      prediction_verification: effectivePredVerification,
    };
    const redirectMsg =
      gemini.intent === 'injection'
        ? INJECTION_REDIRECT_MESSAGE
        : gemini.redirect_candidate?.trim() ||
          'Let us stay focused on tracing binary search for 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56]. Please describe your next step.';
    return {
      nextPayload,
      view: buildActiveView(nextPayload, redirectMsg),
    };
  }

  if (gemini.intent === 'solution_request') {
    return completeWithReveal({
      payload,
      nextTurn,
      reason: 'SOLUTION_REQUESTED',
      tutorMessage: 'Here is the reference binary search trace for finding 31.',
      mergedFacts,
      mergedMisconceptions,
      sortedQuote,
      effectivePredVerification,
      gemini,
    });
  }

  // 4. Validator gating for 'correct'.
  const anyIncorrect = hasAnyVerifiedIncorrect(
    mergedFacts,
    currentPredVerification,
  );
  const allFactsVerified = areAllOfficialFactsVerified(mergedFacts);
  const isConfirmedCorrect =
    gemini.assessment === 'correct' && allFactsVerified && !anyIncorrect;

  if (isConfirmedCorrect) {
    const label: UnderstandingLabel =
      payload.hints_given === 0 ? 'Demonstrated Understanding' : 'Developing';
    const { dna, evidenceNote } = buildLearningDna({
      sortedInputQuote: sortedQuote,
      factVerification: mergedFacts,
      predictionVerification: effectivePredVerification,
      misconceptions: mergedMisconceptions,
      geminiNextStepText: gemini.next_step_text,
      geminiSummaryNote: gemini.summary_note,
      understandingLabel: label,
    });

    const nextPayload: SessionTokenPayload = {
      ...payload,
      turn_count: nextTurn,
      run_status: 'COMPLETED',
      completion_reason: 'CORRECT',
      fact_verification: mergedFacts,
      misconceptions: mergedMisconceptions,
      sorted_input_quote: sortedQuote,
      prediction_verification: effectivePredVerification,
    };

    const successMsg =
      gemini.summary_note?.trim() ||
      'Well done! Every step of your binary search trace for 31 is verified.';

    return {
      nextPayload,
      view: {
        tutorMessage: successMsg,
        turnCount: nextPayload.turn_count,
        maxTurns: MAX_TURNS,
        hintsGiven: nextPayload.hints_given,
        hintsRemaining: 0,
        clarificationUsed: nextPayload.clarification_used,
        runStatus: 'COMPLETED',
        completionReason: 'CORRECT',
        understandingLabel: label,
        misconceptions: mergedMisconceptions,
        factVerification: mergedFacts,
        predictionVerification: effectivePredVerification,
        summary: {
          understandingLabel: label,
          evidenceNote,
          dna,
        },
        solution: null,
      },
    };
  }

  // 5. Not confirmed correct -> final turn ends with reveal + Getting Started.
  if (allowed.is_final_turn) {
    return completeWithReveal({
      payload,
      nextTurn,
      reason: 'FINAL_TURN_EXHAUSTED',
      tutorMessage:
        'You have reached the 3-turn limit. Here is the complete reference trace and your Learning DNA summary.',
      mergedFacts,
      mergedMisconceptions,
      sortedQuote,
      effectivePredVerification,
      gemini,
    });
  }

  // 6. Turn 1 ambiguous on-topic attempt with no verified-incorrect claim -> single neutral clarification.
  if (
    allowed.clarification_available &&
    gemini.intent === 'attempt' &&
    gemini.assessment === 'ambiguous' &&
    !anyIncorrect &&
    detectedNow.length === 0
  ) {
    const clarificationText =
      gemini.clarification_candidate?.trim() || DEFAULT_CLARIFICATION;
    const nextPayload: SessionTokenPayload = {
      ...payload,
      turn_count: nextTurn,
      clarification_used: true,
      assistance_received: appendAssistance(
        payload.assistance_received,
        'CLARIFICATION',
      ),
      fact_verification: mergedFacts,
      misconceptions: mergedMisconceptions,
      sorted_input_quote: sortedQuote,
      prediction_verification: effectivePredVerification,
    };
    return {
      nextPayload,
      view: buildActiveView(nextPayload, clarificationText),
    };
  }

  // 7. Otherwise issue next hint level (hints_given + 1).
  const nextHintLevel = (payload.hints_given + 1) as 1 | 2;
  const hintFlag: AssistanceLevel = nextHintLevel === 1 ? 'HINT_1' : 'HINT_2';
  const rawHintText =
    gemini.hint_candidate?.trim() || DEFAULT_HINTS[nextHintLevel];

  const primaryMisconception = detectedNow[0] ?? mergedMisconceptions[0] ?? null;
  const hintPrefix = primaryMisconception
    ? `${primaryMisconception.id}: ${primaryMisconception.name}. `
    : '';
  const tutorMessage = rawHintText.startsWith(`${primaryMisconception?.id}:`)
    ? rawHintText
    : `${hintPrefix}${rawHintText}`;

  const nextPayload: SessionTokenPayload = {
    ...payload,
    turn_count: nextTurn,
    hints_given: nextHintLevel,
    assistance_received: appendAssistance(payload.assistance_received, hintFlag),
    fact_verification: mergedFacts,
    misconceptions: mergedMisconceptions,
    sorted_input_quote: sortedQuote,
    prediction_verification: effectivePredVerification,
  };

  return {
    nextPayload,
    view: buildActiveView(nextPayload, tutorMessage),
  };
}

function completeWithReveal(args: {
  payload: SessionTokenPayload;
  nextTurn: number;
  reason: 'SOLUTION_REQUESTED' | 'FINAL_TURN_EXHAUSTED';
  tutorMessage: string;
  mergedFacts: FactVerificationMap;
  mergedMisconceptions: DetectedMisconception[];
  sortedQuote: string | null;
  effectivePredVerification: PredictionVerification | null;
  gemini: GeminiTutorOutput;
}): { nextPayload: SessionTokenPayload; view: TutorView } {
  const label: UnderstandingLabel = 'Getting Started';
  const { dna, evidenceNote } = buildLearningDna({
    sortedInputQuote: args.sortedQuote,
    factVerification: args.mergedFacts,
    predictionVerification: args.effectivePredVerification,
    misconceptions: args.mergedMisconceptions,
    geminiNextStepText: args.gemini.next_step_text,
    geminiSummaryNote: args.gemini.summary_note,
    understandingLabel: label,
  });

  const nextPayload: SessionTokenPayload = {
    ...args.payload,
    turn_count: args.nextTurn,
    run_status: 'COMPLETED',
    completion_reason: args.reason,
    fact_verification: args.mergedFacts,
    misconceptions: args.mergedMisconceptions,
    sorted_input_quote: args.sortedQuote,
    prediction_verification: args.effectivePredVerification,
  };

  return {
    nextPayload,
    view: {
      tutorMessage: args.tutorMessage,
      turnCount: nextPayload.turn_count,
      maxTurns: MAX_TURNS,
      hintsGiven: nextPayload.hints_given,
      hintsRemaining: 0,
      clarificationUsed: nextPayload.clarification_used,
      runStatus: 'COMPLETED',
      completionReason: args.reason,
      understandingLabel: label,
      misconceptions: args.mergedMisconceptions,
      factVerification: args.mergedFacts,
      predictionVerification: args.effectivePredVerification,
      summary: {
        understandingLabel: label,
        evidenceNote,
        dna,
      },
      solution: buildStaticRevealedSolution(),
    },
  };
}
