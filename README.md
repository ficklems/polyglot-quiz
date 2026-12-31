# Polyglot Quiz

A quiz game in **Ukrainian, English and Polish**, built as a QA portfolio project.
The game is the system under test; **the test suite is the main deliverable**.

![CI](https://github.com/ficklems/polyglot-quiz/actions/workflows/ci.yml/badge.svg)
[![Allure report](https://img.shields.io/badge/Allure-test%20report-orange)](https://ficklems.github.io/polyglot-quiz/)

**▶ Play: <https://polyglot-quiz.onrender.com>** (free hosting: the first visit after a quiet
period can take up to a minute while the server wakes up)

| Home                                                                                   | Answer feedback                                                                              | Dark theme                                                                                       |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| <img src="docs/screenshots/home-light.png" width="240" alt="Home screen, light theme"> | <img src="docs/screenshots/quiz-feedback-light.png" width="240" alt="Wrong answer feedback"> | <img src="docs/screenshots/quiz-feedback-dark.png" width="240" alt="Correct answer, dark theme"> |

> **Status: expansion phase 4 of 10.** A dataset of 24k trilingual draft questions in 31
> categories is imported and validated. Players search and combine categories and
> subcategories or pick one of 21 themed quizzes; rounds, timer, server-side scoring and
> top-10 leaderboards per topic and per themed quiz work. Next: regions, difficulty, all
> eight question formats and five game modes ([plan](docs/EXPANSION_PLAN.md), [dev log](docs/DEVLOG.md)). Progress: [`docs/DEVLOG.md`](docs/DEVLOG.md).

## How the game works

1. Pick a language (UA / EN / PL) and a **mode**: **Classic** (timed, points, leaderboard),
   **Learning** (no timer, "show the answer", the right answer and why after every question)
   **Random mix** (every category in equal shares, one tap to start) or **Review mistakes**
   (questions you got wrong or skipped, kept in your browser; a right answer takes one off
   the list). For Classic and
   Learning, either build your own quiz (search the 31
   categories, select one or more, or open a category and pick subcategories) or start one
   of the **21 themed quizzes** (Back to the 80s, Millionaire Challenge, Pub Quiz, Taylor Swift, …).
2. Round settings (kept between visits): **region** (by language, worldwide, international
   only, Ukraine, Poland, Central Europe, English-speaking countries: a region means about a
   third of the questions are about it, the rest international), **difficulty** (Mixed,
   Easy, Medium, Hard), **10/20/30/50 questions** and optionally which **question formats** to
   play (multiple choice, true/false, guess the year, emoji puzzle, which came first, where is
   it, put in order, match pairs). Questions played recently are avoided.
3. A round has up to **4 options** per question and **20 seconds** each (40 s to put items
   in order or match pairs; "Where is it?" is a map with lettered pins and no place names)
   (Millionaire Challenge: always 15 questions, easy to hard). A mix of categories gives every
   selected category an equal share, however big it is.
4. The server checks every answer: 100 points for a correct one, 0 for wrong or late.
5. The result screen shows points, correct answers and a verdict.
6. Save the result under a nickname to get on the **top-10 leaderboard** of the topic or
   themed quiz. Only standard rounds are ranked (10 questions, mixed difficulty); custom
   mixes aren't (players could otherwise pick only easy corners).
   The score is taken from the finished round on the server, so it can't be faked by the client.

The browser never receives the correct answers in advance: they come back only after the
player answers. The time limit is enforced on the server too (the question's limit + 2 s grace).

## What's tested and how

**Test report:** [Allure, published from every run on `main`](https://ficklems.github.io/polyglot-quiz/)
(trends, steps, screenshots on failure, failure categories). Setup: [docs/ALLURE.md](docs/ALLURE.md).

| Level           | Tool                      | Examples                                                                                                       |
| --------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Unit            | Vitest                    | Countdown math, answer states, language/theme logic, **locale files** (same keys, correct UA/PL plurals)       |
| Test data       | Vitest                    | **Question bank quality**: unique ids, enough questions per topic, every language filled, no duplicate options |
| API integration | Vitest + Fastify `inject` | Scoring, answer order, duplicates, **time limit with a fake clock** (incl. the exact grace boundary)           |
| API black-box   | Playwright `request`      | Contracts with shared Zod schemas, no answer leak, seeded reproducibility, negative cases                      |
| UI end-to-end   | Playwright                | Full rounds, wrong answers, **timer with `page.clock`**, Polish round, keyboard-only play, mocked failures     |
| Cross-browser   | Playwright projects       | Chromium, Firefox, WebKit, Pixel 7, iPhone 15                                                                  |
| CI              | GitHub Actions            | Format, lint, typecheck, Vitest, then Playwright with an HTML report artifact                                  |

Highlights of the framework:

- **Page Object Model** (`HomePage`, `QuizPage`, `ResultPage`, `LeaderboardPage`) with custom
  **fixtures** (`uiLang`, `uiTheme` options, a `QuizApi` client to set up state over HTTP).
- **Security rule tested on two levels**: the leaderboard score comes only from the server
  (a request carrying its own score is rejected).
- **Shared-state-safe black-box tests**: unique nicknames per test and invariant checks
  (sorted, consecutive ranks), so parallel workers can share one server.
- **Language-independent tests**: UI text is read from the app's own locale files, so the same
  test runs in UA, EN and PL.
- **Test oracle**: tests know the correct answers from the seed data, so they can play like a
  player who knows (or doesn't know) the answer.
- **Deterministic randomness**: a `seed` reproduces a round exactly; the server clock is
  injectable for time-limit tests.
- **One contract** for app, API and tests: Zod schemas in `packages/shared`.
- **Data validation as tests**: the 24k-record dataset is checked on every CI run (schema,
  structure, duplicates, enough questions per category, nothing withheld leaks into a round).
- **Database migration test**: a database from the previous release is migrated without
  losing played rounds or leaderboard entries.
- QA docs: [test plan](docs/test-plan.md), [test cases](docs/test-cases/),
  [bug reports](docs/bug-reports/) (incl. a real flaky-locator bug found with `--repeat-each`).

## API

| Method & path                     | Purpose                                                                                                                                                                                                                      |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/health`                 | Liveness check                                                                                                                                                                                                               |
| `GET /api/topics?lang=uk\|en\|pl` | Topics with names, descriptions and question counts                                                                                                                                                                          |
| `GET /api/catalog?lang=…`         | Categories with subcategories, and themed quizzes, with counts                                                                                                                                                               |
| `POST /api/rounds`                | Start a round `{ lang, mode?, topicId \| selection \| collectionId, region?, difficulty?, questionCount?, formats?, avoidIds?, seed? }`; `mode: "random_mix"` takes no source, `mode: "review_mistakes"` takes `questionIds` |
| `GET /api/leaderboard`            | Top 10 `?topicId=` or `?collectionId=` (or all boards)                                                                                                                                                                       |
| `GET /api/leaderboard/overall`    | Top 10 players: sum of each player's best score per topic and themed quiz                                                                                                                                                    |
| `POST /api/leaderboard`           | Save a finished ranked round `{ roundId, nickname }`                                                                                                                                                                         |
| `POST /api/rounds/:id/answers`    | Answer `{ questionId, optionId \| null \| order \| pairs }` → result, correct answer and explanation                                                                                                                         |
| `POST /api/rounds/:id/next`       | Start the timer for the next question                                                                                                                                                                                        |
| `GET /api/rounds/:id`             | Round summary                                                                                                                                                                                                                |

Errors always have the shape `{ statusCode, error, message, details? }`.

## Content

|                            |                                                                                                                                                            |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Records                    | 24,256 imported + 92 written for this project (45 early ones, 15 retired as duplicates; 47 about Taylor Swift)                                             |
| Categories                 | 31 (e.g. Music, History & Events, Movies & TV, Geography, Memes)                                                                                           |
| Served in English / Polish | 23,960 each                                                                                                                                                |
| Served in Ukrainian        | 2,913 (records with reviewed Ukrainian text; the rest is unrevised machine translation)                                                                    |
| Verification               | **All drafts.** 499 answers externally confirmed, 22,571 still pending                                                                                     |
| Explanations ("Why")       | Every Ukrainian question (2,913); 2,981 in English/Polish (the imported OpenTriviaQA set has none); 515 written for the project in `content/explanations/` |
| Ukrainian translations     | 510 imported music questions translated for the project, independently reviewed and spellchecked; shown in Ukrainian once a random sample passes           |

Full counts per category and language, and why records are withheld:
[`docs/CONTENT_REPORT.md`](docs/CONTENT_REPORT.md) (generated with `npm run content:report`).

**How a record gets into the game:** `content/` is validated on API start (schema, answer
key ↔ options, same options in every language, exact duplicates); review files decide per
language what is served. Withheld records are reported, never silently shown.

**Adding or fixing questions:** edit the category file in `content/questions/` (gzip JSONL,
schema in `packages/shared/src/content.ts`), run `npm run content:report` and the tests. New
questions written for the project go in their own plain JSONL file there (readable in a pull
request, e.g. `music-taylor-swift.jsonl`), each with sources and a real explanation in all
three languages. `npm run content:review-sheet -- <file> <sheet.md>` turns a file into a
side-by-side review sheet with the right answers marked and a checklist per question
([example](docs/content-review/taylor-swift.md)). Explanations for existing questions go in
`content/explanations/*.jsonl` (id, text in three languages, sources) instead of the archive;
texts that only repeat the answer ("Correct answer: …") are not shown. Ukrainian translations of
imported questions (whose Ukrainian was machine-translated) go in `content/translations/uk/*.jsonl`
as drafts. They are checked automatically (structure, original names, titles, Hunspell
spelling in CI) and by an independent reviewer who checks every row against the English and
Polish ([checklist](docs/content-review/TRANSLATION_REVIEW_CHECKLIST.md)); the review is kept in
`content/review/translations/`. The owner then checks a random sample of 25 rows
(`npm run content:sample`), and with at most one error the batch is approved
(`npm run content:accept-sample`) and appears in the game. Defects the reviews find in the
imported questions themselves (wrong answer keys) are quarantined
([BUG-002](docs/bug-reports/BUG-002-imported-questions-wrong-answer-keys.md)). Film, series and book
titles use their official Ukrainian and Polish release titles, never literal translations: the
titles the questions quote are looked up on Wikidata and cross-checked with IMDb titles for
Ukraine and Poland and kino-teatr.ua by a GitHub Actions workflow (`content/titles/`); a title
two sources agree on is settled, an independent reviewer decides the rest, and batches are
approved from random samples like translations ([status of all titles](docs/content-review/titles.md)).

### Sources and licenses

- Code: [MIT](LICENSE).
- Content: [CC BY-SA 4.0](content/LICENSE.md) — most records are adapted from
  [OpenTriviaQA](https://github.com/uberspot/OpenTriviaQA) and
  [QuizBase](https://github.com/maciejdzierzek/quizbase-dumps-byasa) (both CC BY-SA 4.0);
  attribution is kept per record.
- All data sources and research references: [`content/DATA_SOURCES.md`](content/DATA_SOURCES.md),
  [`content/RESEARCH_SOURCES.md`](content/RESEARCH_SOURCES.md), license notices in
  [`content/licenses/`](content/licenses/). Sources are documentation for this repository
  only; the game itself has no sources screen.
- The brief for the expansion: [`content/AGENT_PROMPT.md`](content/AGENT_PROMPT.md),
  [`content/ORIGINAL_DESIGN_SPEC.md`](content/ORIGINAL_DESIGN_SPEC.md).

## Tech stack

TypeScript · React 19 · Vite · i18next · Node.js 22 · Fastify · SQLite (`node:sqlite`) · Zod ·
Vitest · Playwright · GitHub Actions

## Project structure

```
apps/web        React frontend (feature folders: quiz, topics, settings; i18n; theme tokens)
apps/api        Fastify REST API + SQLite; content importer in src/content/
content         Question dataset (CC BY-SA 4.0), policies, sources, licenses
packages/shared Zod schemas and types shared by everything
tests           Playwright: e2e/, api/, pages/, fixtures/, data/
docs            Test plan, test cases, bug reports, dev log, screenshots
```

Details and conventions: [`CLAUDE.md`](CLAUDE.md).

## Deployment

Free hosting: a static site and the API on **Render** (Frankfurt), the leaderboard in
**Neon** Postgres; described in [`render.yaml`](render.yaml). Setup, limits (the API sleeps
after 15 idle minutes) and architecture: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Run it locally

Requires Node.js 22.

```bash
npm install
npm run dev            # API on http://localhost:3000, web on http://localhost:5173
```

## Run the tests

```bash
npm test               # Vitest: unit + API integration
npx playwright install # once, downloads browsers
npm run test:e2e       # Playwright: starts the API and web app itself
npm run test:api       # Playwright API tests only
npx playwright show-report tests/playwright-report
```

## Credits

Fonts: [Nunito](https://fonts.google.com/specimen/Nunito) and
[Unbounded](https://fonts.google.com/specimen/Unbounded) (SIL Open Font License), via Google Fonts.
Icons are hand-drawn inline SVG. Questions are written for this project.
Map: country shapes from [Natural Earth](https://www.naturalearthdata.com/) (public domain) via
[world-atlas](https://github.com/topojson/world-atlas) (ISC), drawn with
[d3-geo](https://github.com/d3/d3-geo) and [topojson-client](https://github.com/topojson/topojson-client) (ISC).
