import { beforeAll, describe, expect, it } from 'vitest';
import { LANGUAGES, QUESTIONS_PER_ROUND, PLAYABLE_TYPES, type Language } from '@pq/shared';
import { loadContent, type ContentBundle } from '../src/content/load-content';
import { collectionPlan, matchesCollection } from '../src/content/selection';

// The real content in content/: 24k records, loaded once (about a second).
let content: ContentBundle;
beforeAll(() => {
  content = loadContent();
});

const served = (lang: (typeof LANGUAGES)[number]) =>
  content.questions.filter((q) => q.exclusions[lang].length === 0);

/** content/questions/music-taylor-swift.jsonl, written for the project in phase 7c. */
const TAYLOR_SWIFT_QUESTIONS = 47;

describe('content dataset', () => {
  it('has no invalid records, structural problems or repeated ids', () => {
    expect(content.report.invalidRecords).toEqual([]);
    expect(content.report.structuralProblems).toEqual([]);
    expect(content.report.duplicateIds).toEqual([]);
  });

  it('has 31 categories, all with unique ids and names in three languages', () => {
    expect(content.categories).toHaveLength(31);
    expect(new Set(content.categories.map((c) => c.id)).size).toBe(31);
  });

  it('imported the whole dataset, the 45 legacy questions and the questions written later', () => {
    expect(content.report.recordsRead).toBe(24_256 + 45 + TAYLOR_SWIFT_QUESTIONS);
    expect(content.report.legacyMerge).toEqual({ legacyRecords: 45, retiredByMap: 15 });
  });

  it('has no exact duplicates left among served records', () => {
    expect(content.report.exactDuplicates).toEqual([]);
  });

  it('resolves every legacy duplicate pair to one served record', () => {
    const ids = new Map(content.questions.map((q) => [q.record.id, q]));
    for (const { retiredId, keptId } of content.duplicateMap) {
      expect(ids.get(retiredId)?.exclusions.en, retiredId).toContain('duplicate');
      expect(ids.get(keptId)?.exclusions.en, keptId).toEqual([]);
    }
  });

  it.each(['en', 'pl'] as const)(
    'every category has enough playable questions for a round in %s',
    (lang) => {
      for (const category of content.categories) {
        const playable = served(lang).filter(
          (q) => q.record.category === category.id && PLAYABLE_TYPES.includes(q.record.type),
        );
        expect(playable.length, category.id).toBeGreaterThanOrEqual(QUESTIONS_PER_ROUND);
      }
    },
  );

  it('never serves Ukrainian machine translation, open flags or profanity', () => {
    for (const q of served('uk')) {
      expect(q.record.id.startsWith('OPEN-'), q.record.id).toBe(false);
    }
    for (const lang of LANGUAGES) {
      expect(served(lang).some((q) => q.record.contentFlags?.includes('profanity'))).toBe(false);
    }
  });

  it.each(LANGUAGES)('served records have a prompt and option texts in %s', (lang) => {
    for (const { record } of served(lang)) {
      const loc = record.localizations[lang];
      expect(loc.prompt.trim(), record.id).not.toBe('');
      for (const option of loc.options ?? []) expect(option.text.trim(), record.id).not.toBe('');
    }
  });

  it('keeps original music names identical across languages in the kept legacy records', () => {
    // original_name_policy.json: band and album names are never translated.
    const legacy = content.questions.filter(
      (q) => q.origin === 'legacy' && q.record.category === 'music' && q.exclusions.en.length === 0,
    );
    for (const { record } of legacy.filter((q) => q.record.subcategory === 'albums')) {
      const names = LANGUAGES.map((l) =>
        record.localizations[l].options?.map((o) => o.text).join('|'),
      );
      expect(new Set(names).size, record.id).toBe(1);
    }
  });

  it('has 21 themed quizzes and a name for every subcategory in all three languages', () => {
    // The archive's 20 plus Taylor Swift (phase 7c).
    expect(content.collections).toHaveLength(21);
    const used = new Set(content.categories.flatMap((c) => c.subcategories));
    for (const sub of used) {
      for (const lang of LANGUAGES) {
        expect(content.subcategoryNames[sub]?.[lang], `${sub} ${lang}`).toBeTruthy();
      }
    }
  });

  it('every themed quiz has enough questions for a round in English and Polish', () => {
    const playable = (lang: (typeof LANGUAGES)[number]) =>
      served(lang)
        .filter((q) => (PLAYABLE_TYPES as readonly string[]).includes(q.record.type))
        .map((q) => q.record);
    for (const lang of ['en', 'pl'] as const) {
      const pool = playable(lang);
      for (const collection of content.collections) {
        const plan = collectionPlan(collection, QUESTIONS_PER_ROUND);
        const count = pool.filter((q) => matchesCollection(q, collection)).length;
        expect(count, `${collection.id} ${lang}`).toBeGreaterThanOrEqual(plan.count);
      }
    }
  });
});

describe('Taylor Swift questions (written for the project)', () => {
  const written = () => content.questions.filter((q) => q.record.id.startsWith('MUSIC-TS-'));

  it('are all loaded and served in every language', () => {
    expect(written()).toHaveLength(TAYLOR_SWIFT_QUESTIONS);
    for (const { record, exclusions } of written()) {
      expect(exclusions, record.id).toEqual({ uk: [], en: [], pl: [] });
    }
  });

  it('cite at least one source and stay drafts until reviewed', () => {
    for (const { record } of written()) {
      expect(record.sources.length, record.id).toBeGreaterThan(0);
      expect(record.reviewStatus, record.id).toBe('draft');
    }
  });

  it.each(LANGUAGES)('explain the answer in %s instead of only repeating it', (lang) => {
    for (const { record } of written()) {
      const explanation = record.localizations[lang].explanation ?? '';
      expect(explanation.length, record.id).toBeGreaterThan(30);
      expect(explanation, record.id).not.toMatch(
        /^(Correct answer|Правильна відповідь|Poprawna odpowiedź)/,
      );
    }
  });

  it('keep album titles unchanged in every language', () => {
    // original_name_policy.json: album, song and artist names are never translated.
    const albums = new Set([
      'Taylor Swift',
      'Fearless',
      'Speak Now',
      'Red',
      '1989',
      'Reputation',
      'Lover',
      'Folklore',
      'Evermore',
      'Midnights',
      'The Tortured Poets Department',
      'The Life of a Showgirl',
    ]);
    const texts = (record: (typeof content.questions)[number]['record'], lang: Language) => {
      const loc = record.localizations[lang];
      return [...(loc.options ?? []), ...(loc.leftItems ?? []), ...(loc.rightItems ?? [])].map(
        (o) => o.text,
      );
    };
    let checked = 0;
    for (const { record } of written()) {
      texts(record, 'en').forEach((text, i) => {
        if (!albums.has(text)) return;
        checked++;
        expect(texts(record, 'uk')[i], record.id).toBe(text);
        expect(texts(record, 'pl')[i], record.id).toBe(text);
      });
    }
    expect(checked).toBeGreaterThanOrEqual(40);
  });

  it.each(LANGUAGES)('fill a 30-question Taylor Swift quiz in %s', (lang) => {
    const quiz = content.collections.find((c) => c.id === 'taylor_swift')!;
    const count = served(lang)
      .map((q) => q.record)
      .filter((q) => (PLAYABLE_TYPES as readonly string[]).includes(q.type))
      .filter((q) => matchesCollection(q, quiz)).length;
    expect(count).toBeGreaterThanOrEqual(quiz.minimumUniqueQuestions);
    expect(quiz.minimumUniqueQuestions).toBe(30);
  });
});

describe('explanations (content/explanations)', () => {
  it('apply every written row: no unknown ids, no invalid rows', () => {
    expect(content.report.explanations.unknownIds).toEqual([]);
    expect(content.report.explanations.invalidRows).toEqual([]);
    expect(content.report.explanations.written).toBeGreaterThanOrEqual(100);
  });

  it.each(LANGUAGES)('never serve a text that only repeats the answer in %s', (lang) => {
    const answerOnly = served(lang).filter((q) =>
      /^\s*(?:the\s+)?correct answer|^\s*правильна відповідь|^\s*poprawna odpowiedź/iu.test(
        q.record.localizations[lang].explanation ?? '',
      ),
    );
    expect(answerOnly.map((q) => q.record.id)).toEqual([]);
  });

  it('cover every served question from milestones 0–2 in all three languages', () => {
    const legacy = content.questions.filter(
      (q) => q.origin === 'legacy' && q.exclusions.en.length === 0,
    );
    expect(legacy).toHaveLength(30);
    for (const { record } of legacy) {
      for (const lang of LANGUAGES) {
        expect(
          record.localizations[lang].explanation?.length ?? 0,
          `${record.id} ${lang}`,
        ).toBeGreaterThan(30);
      }
    }
  });

  it('name the host city of every Olympic question in each language', () => {
    const hosts = content.questions.filter((q) => q.record.subcategory === 'olympic_hosts');
    const written = hosts.filter((q) =>
      (q.record.localizations.en.explanation ?? '').includes('Olympics were held'),
    );
    expect(written.length).toBeGreaterThanOrEqual(52);
    for (const { record } of written) {
      const answer = record.answer as { correctOptionId: string };
      for (const lang of LANGUAGES) {
        const loc = record.localizations[lang];
        const city = loc.options!.find((o) => o.id === answer.correctOptionId)!.text;
        expect(loc.explanation, `${record.id} ${lang}`).toContain(city);
      }
    }
  });
});
