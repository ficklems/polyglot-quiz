import {
  TIME_LIMIT_BY_KIND,
  type AnswerKey,
  type AnswerRequest,
  type Language,
  type Localization,
  type MatchPair,
  type QuestionKind,
  type QuestionType,
  type RoundQuestion,
} from '@pq/shared';
import { badRequest } from '../../lib/http-errors';
import { shuffle, type Rng } from '../../lib/random';

/*
 * Everything that depends on how a question is answered (pick one, put in order, match pairs)
 * lives here as plain functions, so it is unit tested without a database.
 */

export type Payload = {
  localizations: Record<Language, Localization>;
  answer: AnswerKey;
  geo?: unknown;
};

type Point = { optionId: string; lat: number; lon: number };

/** Pin coordinates by option id, when the question has a pin for every option. */
export function mapPoints(payload: Payload): Map<string, { lat: number; lon: number }> | null {
  const geo = payload.geo as { mode?: string; points?: Point[] } | undefined;
  if (geo?.mode !== 'map_pins' || !Array.isArray(geo.points)) return null;
  const points = new Map(geo.points.map((p) => [p.optionId, { lat: p.lat, lon: p.lon }]));
  const options = payload.localizations.en.options ?? [];
  const complete =
    options.length >= 2 &&
    options.every((o) => {
      const p = points.get(o.id);
      return p !== undefined && Number.isFinite(p.lat) && Number.isFinite(p.lon);
    });
  return complete ? points : null;
}

/** What the player was shown, stored with the round: option ids, or both matching columns. */
export type Shown = string[] | { left: string[]; right: string[] };

/** How a question is answered. "Where is it?" with pins becomes a map; text clues stay a choice. */
export function kindOf(type: string, payload?: Payload): QuestionKind {
  if (type === 'order') return 'order';
  if (type === 'matching') return 'matching';
  if (type === 'guess_location' && payload && mapPoints(payload)) return 'map';
  return 'choice';
}

export function timeLimitOf(type: string, payload?: Payload): number {
  return TIME_LIMIT_BY_KIND[kindOf(type, payload)];
}

const sameOrder = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((id, i) => id === b[i]);

/**
 * The order things are shown in. Options are shuffled, because in the content the correct one
 * is usually o1. True/false keeps True first: both are always shown, so nothing is given away.
 * An order question is never shown already solved; matching columns are shuffled separately.
 */
export function presentation(type: string, payload: Payload, rng: Rng): Shown {
  const en = payload.localizations.en;
  const kind = kindOf(type);
  if (kind === 'matching') {
    return {
      left: shuffle(
        (en.leftItems ?? []).map((i) => i.id),
        rng,
      ),
      right: shuffle(
        (en.rightItems ?? []).map((i) => i.id),
        rng,
      ),
    };
  }
  const ids = (en.options ?? []).map((o) => o.id);
  if (type === 'true_false') {
    return [...(en.options ?? [])]
      .sort((a, b) => (a.text === 'True' ? -1 : b.text === 'True' ? 1 : 0))
      .map((o) => o.id);
  }
  const shown = shuffle(ids, rng);
  if (kind === 'order' && 'orderedOptionIds' in payload.answer) {
    const solved = payload.answer.orderedOptionIds;
    // Rotating by one keeps it random-looking and is never the solved order (length ≥ 2).
    if (sameOrder(shown, solved)) return [...shown.slice(1), shown[0]!];
  }
  return shown;
}

/** The question as the player sees it. The answer key is deliberately left out. */
export function playerQuestion(
  questionId: string,
  type: string,
  payload: Payload,
  lang: Language,
  shown: Shown,
): RoundQuestion {
  const loc = payload.localizations[lang];
  const base = {
    id: questionId,
    format: type as QuestionType,
    text: loc.prompt,
    timeLimitSeconds: timeLimitOf(type, payload),
  };
  if (!Array.isArray(shown)) {
    const left = new Map((loc.leftItems ?? []).map((i) => [i.id, i.text]));
    const right = new Map((loc.rightItems ?? []).map((i) => [i.id, i.text]));
    return {
      ...base,
      kind: 'matching',
      left: shown.left.map((id) => ({ id, text: left.get(id) ?? '' })),
      right: shown.right.map((id) => ({ id, text: right.get(id) ?? '' })),
    };
  }
  const points = kindOf(type, payload) === 'map' ? mapPoints(payload) : null;
  if (points) {
    return {
      ...base,
      kind: 'map',
      pins: shown.map((id) => ({ id, lat: points.get(id)!.lat, lon: points.get(id)!.lon })),
    };
  }
  const textById = new Map((loc.options ?? []).map((o) => [o.id, o.text]));
  const options = shown.map((id) => ({ id, text: textById.get(id) ?? '' }));
  return { ...base, kind: kindOf(type) === 'order' ? 'order' : 'choice', options };
}

export type Grade = {
  /** Null when the player ran out of time (nothing to grade). */
  correct: boolean;
  correctOptionId: string | null;
  correctOrder: string[] | null;
  correctPairs: MatchPair[] | null;
  /** How the answer is stored with the round. */
  stored: string | null;
};

/**
 * Checks the answer against the key. Throws 400 when the answer doesn't fit what was shown
 * (wrong shape for the kind, unknown ids, an incomplete order or matching). `optionId: null`
 * is a time-out: always valid, never correct.
 */
export function grade(type: string, payload: Payload, shown: Shown, answer: AnswerRequest): Grade {
  // Without the payload a map question counts as a choice: both are answered with one id.
  const kind = kindOf(type);
  const key = payload.answer;
  const reveal = {
    correctOptionId: 'correctOptionId' in key ? key.correctOptionId : null,
    correctOrder: 'orderedOptionIds' in key ? key.orderedOptionIds : null,
    correctPairs: 'pairs' in key ? key.pairs : null,
  };
  if (answer.optionId === null) return { ...reveal, correct: false, stored: null };

  if (kind === 'choice') {
    if (answer.optionId === undefined) throw badRequest('This question is answered with optionId');
    if (!(shown as string[]).includes(answer.optionId)) {
      throw badRequest(`Option "${answer.optionId}" is not an option of this question`);
    }
    return {
      ...reveal,
      correct: answer.optionId === reveal.correctOptionId,
      stored: answer.optionId,
    };
  }

  if (kind === 'order') {
    if (!answer.order) throw badRequest('This question is answered with an order');
    const options = shown as string[];
    const isPermutation =
      answer.order.length === options.length &&
      new Set(answer.order).size === options.length &&
      answer.order.every((id) => options.includes(id));
    if (!isPermutation) throw badRequest('The order must contain every option exactly once');
    return {
      ...reveal,
      correct: sameOrder(answer.order, reveal.correctOrder ?? []),
      stored: JSON.stringify(answer.order),
    };
  }

  if (!answer.pairs) throw badRequest('This question is answered with pairs');
  const { left, right } = shown as { left: string[]; right: string[] };
  const lefts = answer.pairs.map((p) => p.leftId);
  const complete =
    answer.pairs.length === left.length &&
    new Set(lefts).size === left.length &&
    lefts.every((id) => left.includes(id)) &&
    answer.pairs.every((p) => right.includes(p.rightId));
  if (!complete) throw badRequest('Pair every left item exactly once with a shown right item');
  const expected = new Map((reveal.correctPairs ?? []).map((p) => [p.leftId, p.rightId]));
  return {
    ...reveal,
    correct: answer.pairs.every((p) => expected.get(p.leftId) === p.rightId),
    stored: JSON.stringify(answer.pairs),
  };
}
