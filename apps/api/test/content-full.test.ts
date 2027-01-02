import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  LANGUAGES,
  QUESTIONS_PER_ROUND,
  PLAYABLE_TYPES,
  type Language,
  type QuestionRecord,
  type TranslationOverride,
  textEditSchema,
  translationOverrideSchema,
} from '@pq/shared';
import { DEFAULT_CONTENT_DIR, loadContent, type ContentBundle } from '../src/content/load-content';
import { collectionPlan, matchesCollection } from '../src/content/selection';
import { titleCandidates, type TitleCandidate, type TitleEntry } from '../src/content/titles';
import { translationReviewSchema, type TranslationReview } from '../src/content/translations';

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
    // An imported record (OPEN-*) is served in Ukrainian only with an approved translation.
    const approved = new Set(
      translationRows()
        .filter((r) => r.status === 'approved')
        .map((r) => r.id),
    );
    for (const q of served('uk')) {
      if (q.record.id.startsWith('OPEN-'))
        expect(approved.has(q.record.id), q.record.id).toBe(true);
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
    expect(content.report.explanations.written).toBeGreaterThanOrEqual(515);
  });

  it('leave no answer-only explanation to hide', () => {
    expect(content.report.explanations.hiddenAnswerOnly).toEqual({ uk: 0, en: 0, pl: 0 });
  });

  // Imported OpenTriviaQA records (OPEN-*) came without explanations; everything else has one.
  it.each(LANGUAGES)('give every served question outside the imported trivia one in %s', (lang) => {
    const missing = served(lang).filter(
      (q) => !q.record.id.startsWith('OPEN-') && !q.record.localizations[lang].explanation?.trim(),
    );
    expect(missing.map((q) => q.record.id)).toEqual([]);
  });

  it.each(LANGUAGES)(
    'never name the answer of another question of the same subcategory in %s',
    (lang) => {
      const leaks = giveaways(content, lang, writtenIds());
      expect(leaks).toEqual([]);
    },
  );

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

describe('Ukrainian translations (content/translations/uk)', () => {
  const rows = translationRows();
  const recordOf = (id: string) => content.questions.find((q) => q.record.id === id)!.record;
  // A quarantined record is never served, so its translation is not checked for titles.
  const quarantined = (id: string) =>
    content.questions.find((q) => q.record.id === id)!.exclusions.uk.includes('quarantined');
  // Apostrophes and quotes differ between the English source and Ukrainian typography.
  const norm = (s: string) => s.replace(/[’‘`]/g, "'");

  it('apply every row, with no unknown ids or invalid rows', () => {
    expect(content.report.translations.unknownIds).toEqual([]);
    expect(content.report.translations.invalidRows).toEqual([]);
    expect(content.report.translations.written).toBe(rows.length);
    expect(rows.length).toBeGreaterThanOrEqual(500);
  });

  it('translate only imported records whose Ukrainian was machine-translated', () => {
    expect(rows.filter((r) => !r.id.startsWith('OPEN-')).map((r) => r.id)).toEqual([]);
  });

  it('serve only approved rows in Ukrainian', () => {
    for (const row of rows) {
      const reasons = content.questions.find((q) => q.record.id === row.id)!.exclusions.uk;
      expect(reasons.includes('translation_awaiting_review'), row.id).toBe(
        row.status !== 'approved',
      );
      expect(reasons, row.id).not.toContain('machine_translation_unreviewed');
    }
  });

  it('are checked or approved only with an independent review of every row', () => {
    const reviewed = new Map(reviews().flatMap((r) => r.rows.map((row) => [row.id, row.verdict])));
    const unreviewed = rows.filter((r) => r.status !== 'draft' && !reviewed.has(r.id));
    expect(unreviewed.map((r) => r.id)).toEqual([]);
  });

  it('are written in Ukrainian, with distinct options', () => {
    const problems = rows.flatMap((row) => {
      const record = recordOf(row.id);
      const texts = record.localizations.uk.options!.map((o) => o.text);
      return [
        ...(/[а-щьюяєіїґ]/i.test(record.localizations.uk.prompt)
          ? []
          : [`${row.id}: no Ukrainian`]),
        ...(new Set(texts).size === texts.length ? [] : [`${row.id}: repeated option`]),
      ];
    });
    expect(problems).toEqual([]);
  });

  // A name misspelled in the English archive may be corrected (the review records it), but only
  // by a spelling fix, never by a different text.
  const fixedByReview = new Set(
    reviews()
      .flatMap((r) => r.rows)
      .filter((r) => r.verdict === 'fixed')
      .map((r) => r.id),
  );

  // content/original_name_policy.json: names of bands, songs, albums and artists stay as they are.
  it('keep original names: an option the English and Polish share stays as it is or is translated into Ukrainian', () => {
    const changed = rows.flatMap((row) => {
      const record = recordOf(row.id);
      const { en, pl, uk } = record.localizations;
      return en.options!.flatMap((o) => {
        const polish = pl.options!.find((p) => p.id === o.id)!.text;
        const ukrainian = uk.options!.find((u) => u.id === o.id)!.text;
        const kept =
          ukrainian === o.text ||
          /[а-щьюяєіїґ]/i.test(ukrainian) ||
          sameLetters(o.text, ukrainian) ||
          (fixedByReview.has(row.id) && spellingFix(o.text, ukrainian));
        return polish === o.text && !kept ? [`${row.id}: ${o.text} → ${ukrainian}`] : [];
      });
    });
    expect(changed).toEqual([]);
  });

  it('keep the titles the English and Polish both quote unchanged', () => {
    const missing = rows.flatMap((row) => {
      if (TITLE_LEFT_OUT.has(row.id) || quarantined(row.id)) return [];
      const { en, pl, uk } = recordOf(row.id).localizations;
      return [...en.prompt.matchAll(/"([^"]{2,60})"/g)]
        .map((m) => m[1]!.replace(/[,.?!]+$/, ''))
        .filter((title) => norm(pl.prompt).includes(norm(title)))
        .filter((title) => !norm(uk.prompt).includes(norm(title)))
        .filter((title) => !uk.prompt.includes(LOCALIZED_TITLES[title] ?? '\u0000'))
        .filter((title) => !titleIn(uk.prompt, approvedTitles.get(title)))
        .map((title) => `${row.id}: ${title}`);
    });
    expect(missing).toEqual([]);
  });
});

/** The rows of content/translations/uk/*.jsonl. */
describe('film, series and book titles (content/titles)', () => {
  const read = <T>(file: string) =>
    JSON.parse(readFileSync(join(DEFAULT_CONTENT_DIR, 'titles', file), 'utf8')) as T;
  const candidates = read<TitleCandidate[]>('candidates.json');
  const entries = read<TitleEntry[]>('titles.json');

  it('list every title the questions mention (rerun content:titles-extract after content changes)', () => {
    expect(candidates).toEqual(titleCandidates(content.questions.map((q) => q.record)));
  });

  it('have a Wikidata lookup for every title, with the same questions', () => {
    expect(entries.map((e) => [e.title, e.questionIds])).toEqual(
      candidates.map((c) => [c.title, c.questionIds]),
    );
  });

  it('name a work exactly when one was found', () => {
    for (const e of entries) {
      expect(e.wikidata === undefined, e.title).toBe(e.status === 'not_found');
    }
  });

  it('give a reason for every title still awaiting a decision', () => {
    for (const e of entries.filter((e) => e.review === 'draft')) {
      expect(e.notes.length, e.title).toBeGreaterThan(0);
    }
  });

  it('write Ukrainian titles in Cyrillic (or digits), or flag them for the owner', () => {
    const latin = entries.filter(
      (e) =>
        e.review === 'draft' &&
        e.uk?.title &&
        /\p{Script=Latin}/u.test(e.uk.title) &&
        !/\p{Script=Cyrillic}/u.test(e.uk.title) &&
        !e.notes.some((n) => n.includes('Latin letters')),
    );
    expect(latin.map((e) => e.title)).toEqual([]);
  });
});

describe('text edits (content/edits)', () => {
  const dir = join(DEFAULT_CONTENT_DIR, 'edits');
  const files = readdirSync(dir).flatMap((lang) =>
    readdirSync(join(dir, lang)).map((f) => ({ lang, path: join(dir, lang, f) })),
  );
  const rows = files.flatMap(({ lang, path }) =>
    readFileSync(path, 'utf8')
      .split('\n')
      .filter((line) => line.trim() !== '')
      .map((line) => ({ lang, row: textEditSchema.parse(JSON.parse(line)) })),
  );

  it('apply to known records, with no invalid rows', () => {
    expect(content.report.edits.unknownIds).toEqual([]);
    expect(content.report.edits.invalidRows).toEqual([]);
    expect(content.report.edits.written).toBe(rows.length);
  });

  it('are checked or approved only with an independent review of every row', () => {
    const reviewDir = join(DEFAULT_CONTENT_DIR, 'review', 'edits');
    const reviewed = new Set(
      existsSync(reviewDir)
        ? readdirSync(reviewDir).flatMap((f) =>
            translationReviewSchema
              .parse(JSON.parse(readFileSync(join(reviewDir, f), 'utf8')))
              .rows.map((r) => r.id),
          )
        : [],
    );
    const unreviewed = rows.filter(({ row }) => row.status !== 'draft' && !reviewed.has(row.id));
    expect(unreviewed.map(({ row }) => row.id)).toEqual([]);
  });

  it('keep song and album titles the English quotes in names edits', () => {
    const lost = rows.flatMap(({ lang, row }) => {
      if (row.reason !== 'names' || !row.prompt) return [];
      const record = content.questions.find((q) => q.record.id === row.id)!.record;
      const before = record.localizations[lang as 'uk'].prompt;
      // A «quoted» Latin title of two or more words is still there after the edit; in
      // «Title — Author» only the title part counts (the author becomes Cyrillic).
      return [...before.matchAll(/«([^»]{2,80})»/g)]
        .map((m) => m[1]!.split(' — ')[0]!)
        .filter((title) => !/\p{Script=Cyrillic}/u.test(title) && title.includes(' '))
        .filter((title) => !row.prompt!.includes(title))
        .map((title) => `${row.id}: ${title}`);
    });
    expect(lost).toEqual([]);
  });
});

/**
 * Quoted names with an established Ukrainian form, used instead of the original: classical
 * works, events, music terms, and people's nicknames (people's names are Cyrillic).
 */
/** Rows whose Ukrainian prompt leaves the title out on purpose: it would give the answer away. */
const TITLE_LEFT_OUT = new Set([
  'OPEN-407a11ea718f581c7f0e', // Public Enemies is «Джонні Д.» in Ukrainian; the answer is Johnny Depp
]);

const LOCALIZED_TITLES: Record<string, string> = {
  Aida: 'Аїда',
  'Monterey Pop Festival': 'Монтерейському поп-фестивалі',
  andante: 'анданте',
  Mike: 'Майк',
  // Not works: a law, a nickname, characters, and Homer's poem with its classical title.
  'Keene Act': 'закон Кіна',
  'Salem Strangler': 'Салемський душитель',
  'El Gallo': 'Ель Гальо',
  Rosie: 'Розі',
  'Mr. Bean': 'містера Біна',
  Iliad: 'Іліада',
  // Festivals and customs, not works.
  'Sundance Film Festival': 'Санденс',
  'La Tomatina': 'Томатіна',
  'Urn of Fate': 'урна долі',
  // The second part of an episode title quoted on its own.
  'Part 2': 'частина 2',
  // Nicknames, a duo, a pageant and a theatre (not works).
  'The Rock': 'Скеля',
  'Laurel and Hardy': 'Лорел і Гарді',
  Duke: 'Дюк',
  'Hulk Hogan': 'Галк Гоган',
  Clown: 'Клоун',
  'Miss America': 'Міс Америка',
  'Apollo Theater': 'Аполло',
  // Works pop-001 translated that the title list does not hold yet (the Polish does not quote
  // them the same way, so the extraction misses them).
  'Survivor: Pearl Islands': 'Вцілілий: Перлинні острови',
  'City of Angels': 'Місто янголів',
  'Me, Myself & Irene': 'Я, знову я та Ірен',
  Boomerang: 'Бумеранг',
  Catwoman: 'Жінка-кішка',
  "America's Most Talented Kid": 'Найталановитіша дитина Америки',
  'Over the Edge': 'За межею',
  Glitter: 'Блиск',
  "Freddy's Nightmares: A Nightmare on Elm Street": 'Кошмари Фредді: Жах на вулиці В’язів',
  'Modern Times': 'Нові часи',
  'Survivor: Cook Islands': 'Вцілілий: Острови Кука',
  'The Long Hot Summer': 'Довге спекотне літо',
  Selena: 'Селена',
  'The Two Coreys': 'Двоє Корі',
  'I, Clowns': 'Клоуни',
  // pop-002: names and a theme week (not works), and the archive's misspelling of "Shatnerian".
  'Monty Python': 'Монті Пайтон',
  'Olive Oyl': 'Олів Ойл',
  Bluto: 'Блуто',
  Astaire: 'Астер',
  'Best Friends': 'Найкращі друзі',
  Shaternian: 'Shatnerian',
  // film-002: quotes and nicknames (not works), a title the list writes with two dots, and titles
  // the list lacks, translated faithfully (no Ukrainian release found).
  "All television is children's television": 'Усе телебачення — дитяче телебачення',
  "When things are perfect, that's when you need to worry most":
    'Коли все ідеально, саме тоді й варто хвилюватися найбільше',
  Gopher: 'Гофер',
  Bear: 'Ведмедя',
  'Married... with Children': 'Одружені... та з дітьми',
  'Dog the Bounty Hunter': 'Дог — мисливець за головами',
  'L.I.E': 'Лонг-Айлендська автострада',
  'L.A. Story': 'Лос-Анджелеська історія',
  'Nurses on the Line: The Crash of Flight 7': 'Медсестри на передовій: катастрофа рейсу 7',
  'Schoolhouse Rock': 'Шкільний рок',
  'American Bandstand': 'Американська естрада',
  'Press Your Luck': 'Випробуй удачу',
  // film-003: characters, nicknames and words in quotes (not works), the full title of a film the
  // list has only in short, and a foreign release title.
  'Bunny Rabbit': 'Кролика Банні',
  'Mr. Moose': 'Містера Лося',
  'Mr. Green Jeans': 'Містера Грін Джинса',
  Sylar: 'Сайлара',
  Woody: 'Вуді',
  Trapper: 'Траппера',
  'Pepe Le Pew': 'Пепе Ле П’ю',
  'Man with No Name': 'Людину без імені',
  'Church Lady': 'Церковна леді',
  'White Bread': 'Білий хліб',
  Nautilus: 'Наутілус',
  'bottle caps': 'кришечками від пляшок',
  'Star Wars: Episode VI - Return of the Jedi': 'Зоряні війни: Епізод VI — Повернення джедая',
  '17-Year Old Girl’s Medical Chart': 'Медична карта 17-річної дівчини',
  // film-004: a tagline and a nickname (not works), a show known by its Ukrainian name, and MASH kept
  // as «M*A*S*H» (as Ukrainian Wikipedia names the film) because «Польовий шпиталь» gives the answer away.
  'Godzilla Dies': 'Годзілла помирає',
  'The Sarge': 'Сержант',
  'Wheel of Fortune': 'Колесо фортуни',
  MASH: 'M*A*S*H',
  // history-001: nicknames, slogans, a programme, a ship and a poster (not works), and books, films
  // and shows the list lacks (Ukrainian Wikipedia titles or faithful translations).
  'Crazy Bet': 'Божевільна Бет',
  Longshanks: 'Довгоногим',
  Beauclerc: 'Боклерк',
  'His Accidency': 'Його Випадковість',
  'He kept us out of war': 'Він уберіг нас від війни',
  "America's Most Patriotic Town": 'Найпатріотичніше місто Америки',
  'The Great Society': 'Велике суспільство',
  Mayflower: 'Мейфлавер',
  'Rosie the Riveter': 'Клепальниця Розі',
  'Love Boat': 'Корабля кохання',
  "America's Most Wanted": 'Найбільш розшукувані в Америці',
  'Too Funny to Be President': 'Занадто смішний, щоб бути президентом',
  'The Looming Tower': 'Вежа, що нависає',
  Waterworld: 'Водний світ',
  'The Postman': 'Листоноша',
};

/**
 * Reviewed Ukrainian titles of films, series and books (content/titles), by English title:
 * approved, or checked and waiting for the owner's sample like the translations that use them.
 */
const approvedTitles = new Map(
  (
    JSON.parse(
      readFileSync(join(DEFAULT_CONTENT_DIR, 'titles', 'titles.json'), 'utf8'),
    ) as TitleEntry[]
  )
    .filter((e) => (e.review === 'approved' || e.review === 'checked') && e.uk?.title)
    .map((e) => [e.title, e.uk!.title!]),
);

/**
 * The Ukrainian title is in the text, also declined without a generic noun before it
 * («у «Вулиці Сезам»», «фанатом «Зоряного шляху»»): every word of four letters or more
 * appears with its ending changed at most.
 */
function titleIn(text: string, title: string | undefined): boolean {
  if (!title) return false;
  if (loose(text).includes(loose(title))) return true;
  const words = loose(text).split(/[^\p{L}\p{N}']+/u);
  const stems = loose(title)
    .split(/[^\p{L}\p{N}']+/u)
    .filter((w) => w.length >= 4)
    .map((w) => w.slice(0, Math.max(3, w.length - 2)));
  return stems.length > 0 && stems.every((stem) => words.some((w) => w.startsWith(stem)));
}

/** Apostrophes and nested quotes vary with typography («Клуб „Сніданок“», П’ятниця). */
function loose(s: string): string {
  return s
    .replace(/[’ʼ`‘]/g, "'")
    .replace(/[«»„“”"]/g, '')
    .toLowerCase();
}

/** Only punctuation differs (apostrophes restored, "&" for "and"): not a translation. */
function sameLetters(original: string, fixed: string): boolean {
  const letters = (s: string) =>
    s
      .replace(/&/g, 'and')
      .normalize('NFD')
      .replace(/[^\p{L}\p{N}]/gu, '')
      .toLowerCase();
  return letters(original) === letters(fixed);
}

/** Letters-only edit distance small enough to be a spelling fix ("Creedance" → "Creedence"). */
function spellingFix(original: string, fixed: string): boolean {
  const letters = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[^\p{L}\p{N}]/gu, '')
      .toLowerCase();
  const a = letters(original);
  const b = letters(fixed);
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i]![j] = Math.min(
        d[i - 1]![j]! + 1,
        d[i]![j - 1]! + 1,
        d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return d[a.length]![b.length]! <= Math.max(2, Math.floor(a.length / 5));
}

/** The independent reviews in content/review/translations/. */
function reviews(): TranslationReview[] {
  const dir = join(DEFAULT_CONTENT_DIR, 'review', 'translations');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => translationReviewSchema.parse(JSON.parse(readFileSync(join(dir, f), 'utf8'))));
}

function translationRows(): TranslationOverride[] {
  const dir = join(DEFAULT_CONTENT_DIR, 'translations', 'uk');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.jsonl'))
    .flatMap((f) => readFileSync(join(dir, f), 'utf8').split('\n'))
    .filter((line) => line.trim() !== '')
    .map((line) => translationOverrideSchema.parse(JSON.parse(line)));
}

/** Ids of the rows in content/explanations/*.jsonl (the explanations written for the project). */
function writtenIds(): Set<string> {
  const dir = join(DEFAULT_CONTENT_DIR, 'explanations');
  const ids = readdirSync(dir)
    .filter((f) => f.endsWith('.jsonl'))
    .flatMap((f) => readFileSync(join(dir, f), 'utf8').split('\n'))
    .filter((line) => line.trim() !== '')
    .map((line) => (JSON.parse(line) as { id: string }).id);
  return new Set(ids);
}

function correctText(record: QuestionRecord, lang: Language): string | undefined {
  const answer = record.answer as { correctOptionId?: string };
  if (record.type === 'true_false' || !answer.correctOptionId) return undefined;
  return record.localizations[lang].options?.find((o) => o.id === answer.correctOptionId)?.text;
}

/** Everything the player already sees with the question: its prompt, options and items. */
function shownText(record: QuestionRecord, lang: Language): string {
  const loc = record.localizations[lang];
  return [
    loc.prompt,
    ...(loc.options ?? []).map((o) => o.text),
    ...(loc.leftItems ?? []).map((i) => i.text),
    ...(loc.rightItems ?? []).map((i) => i.text),
  ]
    .join(' ')
    .toLowerCase();
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Written explanations that contain the correct answer of another served question of the same
 * subcategory: both can appear in one round, so the explanation would give the other one away.
 * Short answers (under 4 characters) and numbers below 1000 are too common to check, and so are
 * the answers of the imported trivia (OPEN-*: “June”, “France”, “piano”); those collisions were
 * reviewed by hand.
 */
function giveaways(bundle: ContentBundle, lang: Language, written: Set<string>): string[] {
  const groups = new Map<string, QuestionRecord[]>();
  for (const q of bundle.questions) {
    if (q.exclusions[lang].length > 0) continue;
    const key = `${q.record.category}/${q.record.subcategory}`;
    groups.set(key, [...(groups.get(key) ?? []), q.record]);
  }
  const leaks: string[] = [];
  for (const records of groups.values()) {
    for (const record of records.filter((r) => written.has(r.id))) {
      const explanation = record.localizations[lang].explanation ?? '';
      const shown = shownText(record, lang);
      for (const other of records) {
        if (other.id === record.id || other.id.startsWith('OPEN-')) continue;
        const answer = correctText(other, lang)?.trim().toLowerCase();
        if (!answer || answer.length < 4 || /^\d{1,3}$/.test(answer) || shown.includes(answer))
          continue;
        const pattern = new RegExp(
          `(?<![\\p{L}\\p{N}])${escapeRegExp(answer)}(?![\\p{L}\\p{N}])`,
          'iu',
        );
        if (pattern.test(explanation)) leaks.push(`${record.id} names “${answer}” (${other.id})`);
      }
    }
  }
  return leaks;
}
