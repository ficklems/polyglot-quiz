import type { QuestionRecord } from '@pq/shared';
import { describe, expect, it } from 'vitest';
import {
  approveTitles,
  chooseMatch,
  parseResults,
  titleCandidates,
  titlesQuery,
  titlesSheet,
  type TitleCandidate,
  type WikidataRow,
} from '../src/content/titles';

function question(
  id: string,
  prompt: string,
  options: string[] = ['A', 'B'],
  category = 'film_tv',
): QuestionRecord {
  const loc = { prompt, options: options.map((text, i) => ({ id: `o${i + 1}`, text })) };
  return {
    id,
    factKey: id,
    category,
    subcategory: 'misc',
    region: 'global',
    difficulty: 'medium',
    type: 'multiple_choice',
    tags: [],
    localizations: { uk: loc, en: loc, pl: loc },
    answer: { correctOptionId: 'o1' },
    reviewStatus: 'draft',
    sources: [],
  } as QuestionRecord;
}

describe('titleCandidates', () => {
  it('finds quoted titles, with the kind and year the question gives', () => {
    const [c] = titleCandidates([
      question(
        'Q1',
        'What real-life detective did Tom Hanks portray in the 2002 film "Catch Me If You Can"?',
      ),
    ]);

    expect(c).toEqual({
      title: 'Catch Me If You Can',
      kinds: ['film'],
      years: [2002],
      questionIds: ['Q1'],
    });
  });

  it('collects every question that mentions the same title', () => {
    const found = titleCandidates([
      question('Q1', 'On the TV show "Friends", who is Ross?'),
      question('Q2', 'In which city is the sitcom "Friends" set?'),
    ]);

    expect(found).toEqual([
      { title: 'Friends', kinds: ['series'], years: [], questionIds: ['Q1', 'Q2'] },
    ]);
  });

  it('skips songs, games and quoted lines', () => {
    const found = titleCandidates([
      question('Q1', 'Who sang the song "Hey Jude"?'),
      question('Q2', 'Which character said "I am your father, and you know it."?'),
      question('Q3', 'In the video game "Tetris", what falls?'),
    ]);

    expect(found).toEqual([]);
  });

  it('takes the options when the question asks for a film', () => {
    const found = titleCandidates([
      question('Q1', 'Which film won Best Picture?', ['Titanic', 'Up', '1997']),
    ]);

    expect(found.map((c) => [c.title, c.kinds])).toEqual([
      ['Titanic', ['film']],
      ['Up', ['film']],
    ]);
  });

  it('only reads film, literature and pop culture categories', () => {
    expect(titleCandidates([question('Q1', 'The film "Up"?', ['A'], 'science')])).toEqual([]);
  });
});

describe('titlesQuery', () => {
  it('asks for every title in one query, in English and the shared label, escaping quotes', () => {
    const q = titlesQuery(['Up', 'The "Best" Film']);

    expect(q).toContain(
      'VALUES ?label { "Up"@en "Up"@mul "The \\"Best\\" Film"@en "The \\"Best\\" Film"@mul }',
    );
    expect(q).toContain('rdfs:label ?label');
    expect(q).toContain('wd:Q11424');
  });

  it('matches alternative names when asked', () => {
    expect(titlesQuery(['1984'], true)).toContain('skos:altLabel ?label');
  });
});

describe('parseResults', () => {
  it('turns SPARQL bindings into rows with plain ids', () => {
    const rows = parseResults({
      results: {
        bindings: [
          {
            label: { value: 'Up' },
            item: { value: 'http://www.wikidata.org/entity/Q174811' },
            class: { value: 'http://www.wikidata.org/entity/Q29168811' },
            year: { value: '2009' },
            links: { value: '80' },
            uk: { value: 'Вперед і вгору' },
          },
        ],
      },
    });

    expect(rows).toEqual([
      {
        label: 'Up',
        item: 'Q174811',
        class: 'Q29168811',
        year: 2009,
        links: 80,
        uk: 'Вперед і вгору',
      },
    ]);
  });
});

const candidate = (overrides: Partial<TitleCandidate> = {}): TitleCandidate => ({
  title: 'Titanic',
  kinds: ['film'],
  years: [],
  questionIds: ['Q1'],
  ...overrides,
});
const film = (overrides: Partial<WikidataRow>): WikidataRow => ({
  label: 'Titanic',
  item: 'Q44578',
  class: 'Q11424',
  links: 100,
  ...overrides,
});

describe('chooseMatch', () => {
  it('picks the best-known work and its Ukrainian and Polish titles, without qualifiers', () => {
    const entry = chooseMatch(candidate(), [
      film({
        year: 1997,
        uk: 'Титанік',
        ukwiki: 'Титанік (фільм, 1997)',
        pl: 'Titanic (film 1997)',
        plwiki: 'Titanic (film 1997)',
      }),
      film({ item: 'Q3', year: 1953, links: 20 }),
    ]);

    expect(entry).toMatchObject({
      status: 'found',
      wikidata: 'Q44578',
      year: 1997,
      uk: { title: 'Титанік', label: 'Титанік', article: 'Титанік' },
      pl: { title: 'Titanic', label: 'Titanic', article: 'Titanic' },
      notes: [],
      review: 'draft',
    });
    expect(entry.alternatives).toEqual([{ wikidata: 'Q3', year: 1953, links: 20 }]);
  });

  it('lets the year in the question decide between works with the same title', () => {
    const entry = chooseMatch(candidate({ years: [1953] }), [
      film({ year: 1997 }),
      film({ item: 'Q3', year: 1953, links: 20, uk: 'Титанік' }),
    ]);

    expect(entry.wikidata).toBe('Q3');
  });

  it('ignores works of another kind', () => {
    const entry = chooseMatch(candidate({ kinds: ['book'] }), [film({})]);
    expect(entry.status).toBe('not_found');
  });

  it('marks near-equal works with other titles as ambiguous for the owner', () => {
    const entry = chooseMatch(candidate(), [
      film({ links: 50, uk: 'Титанік' }),
      film({ item: 'Q3', year: 1953, links: 40, uk: 'Титанік 1953' }),
    ]);

    expect(entry.status).toBe('ambiguous');
    expect(entry.notes[0]).toMatch(/Several works/);
    expect(entry.alternatives).toEqual([
      { wikidata: 'Q3', year: 1953, links: 40, uk: 'Титанік 1953' },
    ]);
  });

  it('does not ask which work when the namesakes share their titles', () => {
    const entry = chooseMatch(candidate({ kinds: [] }), [
      film({ links: 50, uk: 'Грона гніву', pl: 'Grona gniewu' }),
      film({ item: 'Q3', class: 'Q8261', links: 45, uk: 'Грона гніву', pl: 'Grona gniewu' }),
    ]);

    expect(entry.status).toBe('found');
    expect(entry.notes).toEqual([]);
  });

  it('notes a missing title and a label that differs from the article', () => {
    const entry = chooseMatch(candidate(), [film({ uk: 'Титанік', ukwiki: 'Титанік 2' })]);

    expect(entry.uk!.title).toBe('Титанік 2');
    expect(entry.notes).toEqual([
      'UA label «Титанік» and Wikipedia article «Титанік 2» differ',
      'No PL title on Wikidata: keep the original or find the release title',
    ]);
  });

  it('notes a Ukrainian title written in Latin letters', () => {
    const entry = chooseMatch(candidate(), [film({ uk: 'Titanic', pl: 'Titanic' })]);
    expect(entry.notes).toEqual(['UA title is in Latin letters: check the release title']);
  });

  it('accepts a Ukrainian title made of digits', () => {
    const entry = chooseMatch(candidate({ title: '1984', kinds: ['book'] }), [
      film({ label: '1984', class: 'Q8261', uk: '1984', pl: 'Rok 1984' }),
    ]);
    expect(entry.notes).toEqual([]);
  });
});

describe('approveTitles', () => {
  const entries = [
    candidate({ title: 'A' }),
    candidate({ title: 'B' }),
    candidate({ title: 'C' }),
  ].map((c) => chooseMatch(c, []));

  it('approves every title except the numbers given', () => {
    const result = approveTitles(entries, [2]);

    expect(result.entries.map((e) => e.review)).toEqual(['approved', 'draft', 'approved']);
    expect(result).toMatchObject({ approved: 2, drafts: 1, unknownNumbers: [] });
  });

  it('reports numbers that are not in the sheet', () => {
    expect(approveTitles(entries, [0, 4]).unknownNumbers).toEqual([0, 4]);
  });
});

describe('titlesSheet', () => {
  it('groups the titles by what the owner has to do, numbered by their place in the file', () => {
    const consistent = chooseMatch(candidate(), [film({ uk: 'Титанік', pl: 'Titanic' })]);
    const partial = chooseMatch(candidate({ title: 'Up' }), [
      film({ label: 'Up', uk: 'Вперед і вгору' }),
    ]);
    const which = chooseMatch(candidate({ title: 'Scarface', questionIds: ['Q9'] }), [
      film({ label: 'Scarface', links: 50, uk: 'Обличчя зі шрамом' }),
      film({ label: 'Scarface', item: 'Q5', year: 1932, links: 40 }),
    ]);
    const missing = chooseMatch(candidate({ title: 'Obscure' }), []);

    const sheet = titlesSheet(
      [consistent, partial, which, missing],
      'Titles',
      new Map([['Q9', 'Who directed the 1983 film "Scarface"?']]),
    );

    expect(sheet).toContain('4 titles from the questions: 0 approved, 4 awaiting review.');
    const order = [
      '## 1. Which work',
      '## 2. Titles to compare',
      '## 3. UA or PL',
      '## 4. Consistent',
      '## 5. Not found',
    ];
    expect(order.map((h) => sheet.indexOf(h))).toEqual(
      order.map((h) => sheet.indexOf(h)).sort((a, b) => a - b),
    );
    expect(sheet).toContain('| 2 | Up | — | Вперед і вгору | — |');
    expect(sheet).toContain('Also: [Q5](https://www.wikidata.org/wiki/Q5) 1932 — / —');
    expect(sheet).toContain('Q: Who directed the 1983 film "Scarface"?');
    expect(sheet).toContain('- #4 Obscure (1)');
  });

  it('leaves approved titles out', () => {
    const { entries } = approveTitles([chooseMatch(candidate(), [])], []);
    expect(titlesSheet(entries, 'Titles')).toContain(
      '1 titles from the questions: 1 approved, 0 awaiting review.',
    );
  });
});
