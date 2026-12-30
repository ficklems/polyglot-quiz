import { z } from 'zod';
import { languageSchema } from './languages';
import { collectionIdSchema, selectionSchema } from './catalog';
import { gameModeSchema, MAX_REVIEW_IDS, needsSource } from './modes';
import {
  difficultySettingSchema,
  formatFilterSchema,
  MAX_AVOID_IDS,
  normalizeFormats,
  questionCountSchema,
  regionPreferenceSchema,
} from './settings';
import { questionTypeSchema } from './content';
import { topicIdSchema } from './topics';

export const QUESTIONS_PER_ROUND = 10;
export const MAX_QUESTIONS_PER_ROUND = 50;
export const TIME_LIMIT_SECONDS = 20;
export const POINTS_PER_CORRECT = 100;

/** Option ids as stored in the content: o1, o2, … (stable, independent of display order). */
export const optionIdSchema = z.string().regex(/^o[1-9]$/, 'Unknown option id');
export type OptionId = z.infer<typeof optionIdSchema>;

export const questionIdSchema = z
  .string()
  .regex(/^[A-Za-z0-9_-]{3,64}$/, 'Unknown question id format');

// ---------- POST /api/rounds ----------

/**
 * Classic and learning rounds take exactly one source of questions: a single topic (category),
 * the player's own selection of categories and subcategories, or a themed quiz (collection).
 * A random mix takes none: it draws from every category. A review takes `questionIds`.
 */
export const createRoundRequestSchema = z
  .object({
    lang: languageSchema,
    mode: gameModeSchema.default('classic'),
    topicId: topicIdSchema.optional(),
    selection: selectionSchema.optional(),
    collectionId: collectionIdSchema.optional(),
    region: regionPreferenceSchema.default('auto'),
    difficulty: difficultySettingSchema.default('mixed'),
    /** Ignored by themed quizzes with a fixed length (Millionaire Challenge). */
    questionCount: questionCountSchema.default(10),
    /** Only these formats; empty = all (then the round can be ranked). */
    formats: formatFilterSchema.default([]).transform(normalizeFormats),
    /**
     * Review Mistakes: the player's pending questions, oldest first. The round plays the first
     * `questionCount` that can be served in `lang`; region, difficulty and formats don't apply.
     */
    questionIds: z.array(questionIdSchema).min(1).max(MAX_REVIEW_IDS).optional(),
    /** Recently played ids: the server prefers other questions and reports any repeats. */
    avoidIds: z.array(z.string().max(64)).max(MAX_AVOID_IDS).default([]),
    /** Fixes question and option order. Meant for tests and for replaying a round. */
    seed: z
      .number()
      .int()
      .min(0)
      .max(2 ** 32 - 1)
      .optional(),
  })
  .superRefine((r, ctx) => {
    const sources = [r.topicId, r.selection, r.collectionId].filter((s) => s !== undefined);
    if (needsSource(r.mode) && sources.length !== 1) {
      ctx.addIssue({
        code: 'custom',
        message: 'Send exactly one of topicId, selection or collectionId',
      });
    }
    if (!needsSource(r.mode) && sources.length > 0) {
      ctx.addIssue({
        code: 'custom',
        message: `A ${r.mode} round chooses its own questions: send no topicId, selection or collectionId`,
      });
    }
    if (r.mode === 'review_mistakes' && r.questionIds === undefined) {
      ctx.addIssue({ code: 'custom', message: 'A review needs questionIds' });
    }
    if (r.mode !== 'review_mistakes' && r.questionIds !== undefined) {
      ctx.addIssue({ code: 'custom', message: 'questionIds are only for a review_mistakes round' });
    }
  });
export type CreateRoundRequest = z.infer<typeof createRoundRequestSchema>;
/** What a client sends (defaults not applied yet, e.g. `subcategories` may be left out). */
export type CreateRoundInput = z.input<typeof createRoundRequestSchema>;

/** How long a player has for a question of each kind (sorting and matching take longer). */
export const TIME_LIMIT_BY_KIND = {
  choice: TIME_LIMIT_SECONDS,
  map: TIME_LIMIT_SECONDS,
  order: 40,
  matching: 40,
} as const;
export type QuestionKind = keyof typeof TIME_LIMIT_BY_KIND;

export const matchItemIdSchema = z.string().regex(/^[lr][1-9]$/, 'Unknown item id');
const itemSchema = z.strictObject({ id: optionIdSchema, text: z.string().min(1) });
const matchItemSchema = z.strictObject({ id: matchItemIdSchema, text: z.string().min(1) });

/*
 * A question as the player sees it: no correct answer, items already shuffled. `kind` says how
 * it is answered; `format` (the content type, e.g. guess_year) only changes the presentation.
 */
const questionBase = {
  id: questionIdSchema,
  format: questionTypeSchema,
  text: z.string().min(1),
  timeLimitSeconds: z.number().int().positive(),
};

export const roundQuestionSchema = z.discriminatedUnion('kind', [
  z.strictObject({
    ...questionBase,
    kind: z.literal('choice'),
    options: z.array(itemSchema).min(2).max(4),
  }),
  /**
   * Pick the right pin on a map. Pins carry only coordinates: the place names would give the
   * answer away, so they are not sent.
   */
  z.strictObject({
    ...questionBase,
    kind: z.literal('map'),
    pins: z
      .array(
        z.strictObject({
          id: optionIdSchema,
          lat: z.number().min(-90).max(90),
          lon: z.number().min(-180).max(180),
        }),
      )
      .min(2)
      .max(4),
  }),
  /** Put `options` in the right order (shown shuffled, never already in order). */
  z.strictObject({
    ...questionBase,
    kind: z.literal('order'),
    options: z.array(itemSchema).min(2).max(9),
  }),
  /** Pair every left item with a right item (both columns shuffled). */
  z.strictObject({
    ...questionBase,
    kind: z.literal('matching'),
    left: z.array(matchItemSchema).min(2).max(9),
    right: z.array(matchItemSchema).min(2).max(9),
  }),
]);
export type RoundQuestion = z.infer<typeof roundQuestionSchema>;

export const roundSchema = z.strictObject({
  roundId: z.uuid(),
  /** Set for a single-topic round (also a selection of exactly one whole category). */
  topicId: topicIdSchema.nullable(),
  /** Set for a themed quiz. */
  collectionId: collectionIdSchema.nullable(),
  /**
   * Only standard rounds go on the leaderboard: a topic or a themed quiz, mixed difficulty and
   * the default length. Custom mixes and easier or longer rounds would not be comparable.
   */
  ranked: z.boolean(),
  mode: gameModeSchema,
  /** False in learning mode: no timer, and the server never counts an answer as late. */
  timed: z.boolean(),
  lang: languageSchema,
  /** Questions that were in avoidIds but had to be used because the pool ran out. */
  repeatedCount: z.number().int().min(0),
  /**
   * Review: sent ids that can't be played (no longer served in this language, or unknown).
   * The browser drops them from its list. Always empty in other modes.
   */
  unavailableIds: z.array(z.string()),
  timeLimitSeconds: z.number().int().positive(),
  questions: z.array(roundQuestionSchema).min(1).max(MAX_QUESTIONS_PER_ROUND),
});
export type Round = z.infer<typeof roundSchema>;

// ---------- POST /api/rounds/:roundId/answers ----------

export const roundParamsSchema = z.object({ roundId: z.uuid() });

export const matchPairSchema = z.strictObject({
  leftId: matchItemIdSchema,
  rightId: matchItemIdSchema,
});
export type MatchPair = z.infer<typeof matchPairSchema>;

/**
 * One answer shape per kind: `optionId` for a choice, `order` for sorting, `pairs` for matching.
 * `optionId: null` means the timer ran out (or, in an untimed round, "show me the answer"),
 * whatever the kind.
 */
export const answerRequestSchema = z
  .object({
    questionId: questionIdSchema,
    optionId: optionIdSchema.nullable().optional(),
    order: z.array(optionIdSchema).min(2).max(9).optional(),
    pairs: z.array(matchPairSchema).min(2).max(9).optional(),
  })
  .refine(
    (a) =>
      [a.optionId !== undefined, a.order !== undefined, a.pairs !== undefined].filter(Boolean)
        .length === 1,
    { message: 'Send exactly one of optionId, order or pairs' },
  );
export type AnswerRequest = z.infer<typeof answerRequestSchema>;
export type AnswerInput = z.input<typeof answerRequestSchema>;

export const answerResultSchema = z.strictObject({
  questionId: questionIdSchema,
  correct: z.boolean(),
  /** Late or skipped (`optionId: null`): no points, and the right answer is revealed. */
  timedOut: z.boolean(),
  /** The correct answer, revealed with the result: one of these is set, by kind. */
  correctOptionId: optionIdSchema.nullable(),
  correctOrder: z.array(optionIdSchema).nullable(),
  correctPairs: z.array(matchPairSchema).nullable(),
  /** Why the answer is right, in the round's language; null when the question has none. */
  explanation: z.string().nullable(),
  pointsAwarded: z.number().int().min(0),
  score: z.number().int().min(0),
  answeredCount: z.number().int().min(1),
  totalQuestions: z.number().int().positive(),
  finished: z.boolean(),
});
export type AnswerResult = z.infer<typeof answerResultSchema>;

// ---------- GET /api/rounds/:roundId ----------

export const roundSummarySchema = z.strictObject({
  roundId: z.uuid(),
  topicId: topicIdSchema.nullable(),
  collectionId: collectionIdSchema.nullable(),
  ranked: z.boolean(),
  mode: gameModeSchema,
  lang: languageSchema,
  score: z.number().int().min(0),
  correctCount: z.number().int().min(0),
  answeredCount: z.number().int().min(0),
  totalQuestions: z.number().int().positive(),
  finished: z.boolean(),
});
export type RoundSummary = z.infer<typeof roundSummarySchema>;
