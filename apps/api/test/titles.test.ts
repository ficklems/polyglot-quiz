import type { QuestionRecord } from '@pq/shared';
import { describe, expect, it } from 'vitest';
import {
  chooseMatch,
  parseResults,
  titleCandidates,
  titlesQuery,
  titlesSheet,
  type TitleCandidate,
  type WikidataRow,
  workLinks,
} from '../src/content/titles';
import { checkEntry } from '../src/content/titles-verify';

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

  it.each([
    ['In what movie did Tom Cruise play Brian Flanagan?', ['film']],
    ['Which 1977 sci-fi classic did Spielberg write and direct?', []],
    ['Harrison Ford was cast for a role in which film, though his scene was cut?', ['film']],
    ['From which Disney movie are these lines?', ['film']],
  ])('takes the options when the question asks for a work later on: %s', (prompt, kinds) => {
    const found = titleCandidates([question('Q1', prompt, ['Cocktail', 'Top Gun'])]);

    expect(found.map((c) => [c.title, c.kinds])).toEqual([
      ['Cocktail', kinds],
      ['Top Gun', kinds],
    ]);
  });

  it('keeps options that would not pass as quoted titles', () => {
    const found = titleCandidates([
      question('Q1', 'Which film features a boy and an alien?', [
        'E.T. the Extra-Terrestrial',
        'The King and I',
      ]),
    ]);

    expect(found.map((c) => c.title)).toEqual(['E.T. the Extra-Terrestrial', 'The King and I']);
  });

  it.each([
    'In the film "Walk the Line", what instrument did Reese Witherspoon play?',
    'In "Saved by the Bell", which movie star shows up at Bayside High?',
    'Which action film character used a car to destroy a helicopter?',
    'William Daniels portrayed which President in the film version of "1776"?',
    'Who wrote the novel, which was first published in book form in 1915?',
    'What classic line does Fudge say?',
  ])('does not take the options when the answer is not a work: %s', (prompt) => {
    const found = titleCandidates([question('Q1', prompt, ['Guitar', 'Tom Cruise'])]);

    expect(found.map((c) => c.title)).not.toContain('Guitar');
    expect(found.map((c) => c.title)).not.toContain('Tom Cruise');
  });

  it('takes the options of generic comparisons only in film and animation', () => {
    const film = titleCandidates([question('Q1', 'Which came first?', ['Jaws', 'Up'])]);
    const books = titleCandidates([
      question('Q2', 'Which came first?', ['Dickens', 'Austen'], 'literature'),
    ]);

    expect(film.map((c) => c.title)).toEqual(['Jaws', 'Up']);
    expect(books).toEqual([]);
  });

  it('takes a pop-culture quote with no word like "film" only when the Polish keeps it', () => {
    const show = question('Q1', 'Who hosted "The Red Skelton Show"?', ['A', 'B'], 'pop_culture');
    const phrase = question('Q2', 'Who said "You talkin\' to me?"', ['A', 'B'], 'pop_culture');
    phrase.localizations.pl = {
      ...phrase.localizations.pl,
      prompt: 'Kto powiedział „Do mnie mówisz?”',
    };

    expect(titleCandidates([show, phrase]).map((c) => c.title)).toEqual(['The Red Skelton Show']);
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
  it('turns SPARQL bindings into rows with plain ids, including the ids on film sites', () => {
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
            imdb: { value: 'tt1049413' },
            kinoteatr: { value: '1234' },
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
        imdb: 'tt1049413',
        kinoteatr: '1234',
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
  it('picks the best-known work, its titles without qualifiers and its ids on film sites', () => {
    const entry = chooseMatch(candidate(), [
      film({
        year: 1997,
        uk: 'Титанік',
        ukwiki: 'Титанік (фільм, 1997)',
        pl: 'Titanic (film 1997)',
        plwiki: 'Titanic (film 1997)',
        imdb: 'tt0120338',
      }),
      film({ item: 'Q3', year: 1953, links: 20 }),
    ]);

    expect(entry).toMatchObject({
      status: 'found',
      wikidata: 'Q44578',
      year: 1997,
      ids: { imdb: 'tt0120338' },
      uk: { label: 'Титанік', article: 'Титанік' },
      pl: { label: 'Titanic', article: 'Titanic' },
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

  it('marks near-equal works with other titles as ambiguous', () => {
    const entry = chooseMatch(candidate(), [
      film({ links: 50, uk: 'Титанік' }),
      film({ item: 'Q3', year: 1953, links: 40, uk: 'Титанік 1953' }),
    ]);

    expect(entry.status).toBe('ambiguous');
    expect(entry.alternatives).toEqual([
      { wikidata: 'Q3', year: 1953, links: 40, uk: 'Титанік 1953' },
    ]);
  });

  it('does not treat namesakes that share their titles as ambiguous', () => {
    const entry = chooseMatch(candidate({ kinds: [] }), [
      film({ links: 50, uk: 'Грона гніву', pl: 'Grona gniewu' }),
      film({ item: 'Q3', class: 'Q8261', links: 45, uk: 'Грона гніву', pl: 'Grona gniewu' }),
    ]);

    expect(entry.status).toBe('found');
  });
});

describe('workLinks', () => {
  it('links the work on Wikidata, IMDb, kino-teatr.ua and Filmweb', () => {
    const links = workLinks(
      {
        wikidata: 'Q44578',
        ids: { imdb: 'tt0120338', kinoteatr: '42', filmweb: 'film/Titanic-1997-1116' },
      },
      'https://www.filmweb.pl/$1',
    );

    expect(links).toEqual({
      wikidata: 'https://www.wikidata.org/wiki/Q44578',
      imdb: 'https://www.imdb.com/title/tt0120338/',
      kinoteatr: 'https://kino-teatr.ua/uk/main/film/film_id/42.phtml',
      filmweb: 'https://www.filmweb.pl/film/Titanic-1997-1116',
    });
  });
});

describe('titlesSheet', () => {
  it('lists drafts with the reason, settled titles with how, and titles kept in the original', () => {
    const settled = checkEntry(
      chooseMatch(candidate(), [
        film({ uk: 'Титанік', ukwiki: 'Титанік', pl: 'Titanic', plwiki: 'Titanic' }),
      ]),
    );
    const draft = checkEntry(
      chooseMatch(candidate({ title: 'Up' }), [film({ label: 'Up', uk: 'Вгору' })]),
    );
    const missing = checkEntry(chooseMatch(candidate({ title: 'Obscure' }), []));

    const sheet = titlesSheet([settled, draft, missing], 'Titles');

    expect(sheet).toContain(
      '3 titles from the questions: 0 approved, 2 checked, 1 awaiting a decision.',
    );
    expect(sheet).toContain(
      '| 2 | Up | — | Вгору | — | [Q44578](https://www.wikidata.org/wiki/Q44578) | 1 | UA: only Wikipedia gives a title |',
    );
    expect(sheet).toContain('| 1 | Titanic | — | Титанік | Titanic |');
    expect(sheet).toContain('UA: Wikipedia; PL: Wikipedia');
    expect(sheet).toContain('- #3 Obscure (1)');
  });
});
