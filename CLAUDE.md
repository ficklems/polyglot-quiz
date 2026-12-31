# Quiz Game: project conventions

This file is the source of truth for how the project is structured and written.
Read it before changing code. Update it when a convention changes.

**Work log rule:** after every working session, add an entry at the top of
[`docs/DEVLOG.md`](docs/DEVLOG.md): what was done, decisions and why, how it was verified,
what is next. Read the latest entry before starting new work.

## 1. What the project is

A multilingual quiz game (UA / EN / PL), built as a QA portfolio project.
The game is the system under test; **the test suite is the main deliverable**.

**v1 scope:** language and topic selection, 10-question rounds, 4 answer options,
a 20 s timer per question, score screen, top-10 leaderboard by nickname (no accounts),
light and dark themes, responsive (mobile-first) layout, deployment on free hosting.
v1 topics: music by decade, history and events of the region, general knowledge.

**Expansion (in progress):** the content dataset of 24k trilingual questions, 31 categories,
21 themed quizzes (20 from the archive + Taylor Swift), 8 formats, 5 game modes, regions and difficulty. Plan, phases and decisions:
[`docs/EXPANSION_PLAN.md`](docs/EXPANSION_PLAN.md). The full brief is in `content/AGENT_PROMPT.md`
and `content/ORIGINAL_DESIGN_SPEC.md`; owner decisions in the plan override them (e.g. the
per-topic leaderboard is kept).

**Later (v2+):** admin API for adding questions, a puns topic (per-language questions,
not translated), accounts, difficulty levels, Allure reports, Docker, Android app via
Capacitor (Google Play: needs a closed test with 12+ testers for 14 days first).

## 2. Stack

| Layer            | Choice                                                                                         |
| ---------------- | ---------------------------------------------------------------------------------------------- |
| Runtime          | Node.js 22 (`.nvmrc`)                                                                          |
| Language         | TypeScript 6 everywhere, `strict: true` (pinned to ~6.0 until typescript-eslint supports TS 7) |
| Frontend         | React 19 + Vite 8                                                                              |
| i18n             | i18next + react-i18next, JSON resources per language (`uk`, `en`, `pl`)                        |
| Backend          | Node.js + Fastify 5, run with `tsx`; request input validated with Zod                          |
| Database         | Built-in `node:sqlite` for rounds; leaderboard in Neon Postgres in production (`DATABASE_URL`) |
| Content          | `content/` (CC BY-SA 4.0): gzip JSONL per category, loaded and validated on API start          |
| Shared contracts | Zod schemas + inferred types in `packages/shared` (`@pq/shared`)                               |
| Unit tests       | Vitest                                                                                         |
| E2E + API tests  | Playwright Test                                                                                |
| CI               | GitHub Actions                                                                                 |
| Lint / format    | ESLint + Prettier                                                                              |

## 3. Repository layout (npm workspaces monorepo)

```
quiz-game/
├── apps/
│   ├── web/                      # React frontend
│   │   ├── src/
│   │   │   ├── app/              # App shell, routing, providers
│   │   │   ├── features/         # One folder per feature
│   │   │   │   ├── quiz/         #   components/, hooks/, api/, quiz.utils.ts, *.test.ts
│   │   │   │   ├── topics/
│   │   │   │   ├── leaderboard/
│   │   │   │   └── settings/     #   language + theme
│   │   │   ├── shared/           # Reusable UI, hooks, utils used by 2+ features
│   │   │   ├── i18n/             # i18next setup + locales/{uk,en,pl}.json
│   │   │   └── styles/           # theme tokens (CSS variables), global styles
│   │   └── vite.config.ts
│   └── api/                      # Fastify backend
│       ├── src/
│       │   ├── app.ts            # Builds the Fastify instance (no listen) – used by tests
│       │   ├── server.ts         # Entry point: app + listen
│       │   ├── plugins/          # db, cors, env config, error handler
│       │   ├── routes/           # One folder per resource
│       │   │   ├── topics/       #   index.ts (routes), schemas.ts, service.ts
│       │   │   ├── quiz/
│       │   │   └── leaderboard/
│       │   └── db/               # migrations/, seed/ (questions per topic + language)
│       └── test/                 # Unit/integration tests via app.inject()
├── packages/
│   └── shared/                   # Zod schemas + types shared by web, api and tests
├── tests/                        # Playwright workspace @pq/tests (black-box, against running app)
│   ├── e2e/                      # UI specs by feature: home.spec.ts, quiz.spec.ts …
│   ├── api/                      # API specs: topics.api.spec.ts …
│   ├── pages/                    # Page Objects: HomePage.ts, QuizPage.ts …
│   ├── fixtures/                 # Custom fixtures (page objects, uiLang/uiTheme options)
│   ├── data/                     # Test data + i18n helper that reads the app's locale files
│   └── playwright.config.ts      # Starts API (in-memory DB) + built web app automatically
├── content/                      # Question dataset, CC BY-SA 4.0 (see content/LICENSE.md)
│   ├── questions/*.jsonl.gz      # 31 category files; the aggregate file is NOT imported
│   ├── legacy/questions.jsonl    # The 45 questions of milestones 0–2, dataset schema
│   ├── migrations/               # legacy-duplicate-map.json (retired id → kept id)
│   ├── titles/                   # Film/series/book titles: candidates.json, titles.json (Wikidata)
│   ├── translations/uk/, edits/<lang>/   # Reviewed Ukrainian translations and text edits
│   ├── review/                   # Audit findings used to decide what is served
│   ├── categories.json, collections.json, sampling_policy.json, original_name_policy.json, …
│   └── DATA_SOURCES.md, RESEARCH_SOURCES.md, licenses/   # Sources: repo docs only, never in the UI
├── docs/
│   ├── DEVLOG.md                 # Work log, newest entry first
│   ├── EXPANSION_PLAN.md         # Phases and decisions for the expansion
│   ├── CONTENT_REPORT.md         # Generated by `npm run content:report`
│   ├── test-plan.md
│   ├── content-review/           # Review sheets for new or translated questions
│   ├── test-cases/               # Manual test cases (Markdown tables)
│   └── bug-reports/              # BUG-001-short-title.md …
├── .github/workflows/ci.yml
├── CLAUDE.md                     # This file
└── README.md
```

Rules:

- **Feature-first** on the frontend: code lives in the feature that owns it. Move it to
  `shared/` only when a second feature needs it.
- Backend routes are Fastify plugins; each resource folder holds its routes, schemas and
  business logic (`service.ts`). Handlers stay thin.
- `app.ts` builds the app without listening, so tests can use `app.inject()`.
- Anything both the frontend and backend use (request/response shapes, enums) goes in
  `packages/shared`. Never duplicate a type.

## 4. Code conventions

- Files: `kebab-case.ts`; React components `PascalCase.tsx`; tests `*.test.ts` (Vitest),
  `*.spec.ts` (Playwright UI), `*.api.spec.ts` (Playwright API); page objects `XxxPage.ts`.
- Names: `camelCase` for variables/functions, `PascalCase` for types/components,
  `UPPER_SNAKE_CASE` for constants. No `I` prefix on interfaces.
- No `any`. Validate input at the boundaries (Fastify schemas / Zod), trust types inside.
- Pure game logic (scoring, shuffling, timer math) lives in plain functions with unit tests,
  separate from React components.
- Randomness is injectable (seeded RNG or a parameter), so tests are deterministic.
- **Correct answers never reach the browser** before the player answers; the server checks.
- No user-facing text in code: every string goes through i18n keys (`quiz.next`, `quiz.timeLeft`).
  Plurals use i18next plural rules (UA and PL have several forms).
- Theme: colors, fonts, radii are CSS variables in `styles/`; components never hardcode colors.
- Accessibility: real `<button>`/`<a>`/`<label>`, visible focus, keyboard playable,
  correct answer shown by icon + text, not by color alone.
- Comments explain _why_, not _what_.

## 5. Testing conventions

**Test pyramid:** most checks in unit tests (game logic), API tests for every endpoint
(happy path, validation errors, edge cases), a focused set of E2E user flows.

Playwright rules (from the official best practices):

- Locators: prefer user-facing ones, `getByRole`, `getByLabel`, `getByText`. Add
  `data-testid` only where no accessible locator exists. Never CSS/XPath tied to layout.
- UI text in tests comes from the app's locale files via `tests/data/i18n.ts` (`text(lang, key)`),
  never hardcoded, so the same test runs in every language.
- The starting language/theme is a fixture option: `test.use({ uiLang: 'pl', uiTheme: 'dark' })`.
- Web-first assertions only: `await expect(locator).toBeVisible()`; never `waitForTimeout`.
- Every test is independent: its own data and state; shared setup goes in fixtures or `beforeEach`.
- Page Objects hold locators and actions; **assertions stay in the spec**.
- Page objects and API clients are injected through custom fixtures (`tests/fixtures/`).
- API tests use the built-in `request` fixture with `baseURL` from config.
- Timer tests use Playwright's clock (`page.clock`), never real waiting.
- Projects in config: Chromium, Firefox, WebKit + mobile viewports (Pixel, iPhone).
- Traces `on-first-retry` in CI; HTML report uploaded as a CI artifact; Allure report published
  from `main` to GitHub Pages (`docs/ALLURE.md`). Page-object actions use `step()` from
  `tests/pages/step.ts`; Allure labels come from the auto fixture, so specs import `test` from
  `tests/fixtures` (API specs too).
- The test oracle for answers is `tests/data/questions.ts`: it loads `content/` with the same
  loader as the API and identifies a question by prompt **and** shown options (generic
  prompts like "Which came first?" repeat).
- Vitest API tests use the small fixture in `apps/api/test/fixtures/content/` (fast, one DB per
  test); `content-full.test.ts` checks the real dataset once.
- Never assume a fixed number of options (true/false has 2) or a fixed set of topics.
- Modes: the home mode is stored in `pq.gameMode` (fresh per test); choose it with
  `homePage.chooseMode()`. Learning rounds have no timer in the browser or on the server, so
  test "late" answers in Vitest with `FakeClock`; `quizApi.createRound({ mode: 'random_mix' })`
  needs no topic. Review Mistakes reads `pq.mistakes` (fresh per test): make a mistake through
  the UI when the list is what the test is about.
- Map pins have no visible names (by design): pick them with `quizPage.pinButton(optionId)`
  (`data-testid="pin-<id>"`), the id from the oracle (`correctMapOptionId`).
- Region matters for counts: the UI defaults to "by language" (`auto`), so oracle counts take a
  region (`questionCount(topic, lang, 'auto')`); Vitest helpers start rounds with `region: 'all'`.
- The home list is collapsed: reach a category with `homePage.selectCategory(name)` (search), not
  by assuming it is among the first 8.
- Playwright tests share one API server (and DB) across tests and workers: never assume an
  empty leaderboard. Use `uniqueNickname(testInfo)` and check invariants; test exact orderings
  in Vitest, where each test gets its own `:memory:` database.
- Set up state over HTTP with the `quizApi` fixture instead of clicking through the UI when the
  UI isn't what the test is about.
- Before merging a new or changed suite, run it with `--repeat-each=5` to catch flakiness.
- Test names describe behaviour: `shows time-out state when timer reaches zero`.
- Tags: `@smoke` for the critical path, `@i18n`, `@a11y`.

## 6. Commands

| Command                                                         | What it does                                                         |
| --------------------------------------------------------------- | -------------------------------------------------------------------- |
| `npm install`                                                   | Install all workspaces                                               |
| `npm run dev`                                                   | API on :3000 + web on :5173 (proxy `/api`)                           |
| `npm run lint` / `npm run format`                               | ESLint / Prettier                                                    |
| `npm run typecheck`                                             | `tsc --noEmit` in every workspace                                    |
| `npm test`                                                      | Vitest: unit tests (web) + API integration tests via `app.inject()`  |
| `npm run test:e2e`                                              | All Playwright projects (starts servers itself)                      |
| `npm run test:api`                                              | Playwright API project only                                          |
| `npm run test:report`                                           | Generate and open the Allure report from the last runs (needs Java)  |
| `npm run content:report`                                        | Validate `content/` and write `docs/CONTENT_REPORT.md`               |
| `npm run content:review-sheet -- <in.jsonl> <out.md> [t]`       | Side-by-side review sheet (3 languages, answers, sources, checklist) |
| `npm run content:approve-translations -- <file> [--except ids]` | Mark a reviewed translations file approved, except the listed ids    |
| `npm run content:mark-checked -- <file> <review.json>`          | Mark a translations file checked after its independent review        |
| `npm run content:sample -- <file>`                              | Random sample of 25 checked rows (translations or titles) for owner  |
| `npm run content:accept-sample -- S-001 [--errors n,n]`         | Record the owner's verdict; approve the batch with ≤1 error          |
| `npm run content:spellcheck [-- --strict]`                      | Hunspell (uk_UA) over the Ukrainian translations                     |
| `npm run content:titles-extract`                                | List the film, series and book titles the questions quote            |
| `npm run content:titles-check`                                  | Settle titles offline from the sources and `decisions.json`          |
| `npm run content:titles-sheet`                                  | Status sheet for `content/titles/titles.json`                        |
| `TEST_DATABASE_URL=postgres://… npm test`                       | Also run the Postgres leaderboard-store tests (CI does)              |
| `PW_CHANNEL=chrome npm run test:e2e -- --project=chromium`      | Use an installed Chrome instead of downloading browsers              |

## 7. Git and CI

- Branches: `main` is always green; work in `feat/…`, `fix/…`, `test/…`, `docs/…`.
- Commits follow Conventional Commits: `feat(quiz): add 20s timer`, `test(api): cover leaderboard validation`.
- Tests go in their own `test(...)` commits, authored by the owner (she reviews and edits them):
  `git commit --author="Mariia Shevtsova <110844363+ficklems@users.noreply.github.com>"`,
  keeping the `Co-Authored-By` trailer. Code and docs commits keep the default author.
- CI on every push and PR: lint → typecheck → unit → API → E2E.
- No secrets in the repo; config comes from env vars, documented in `.env.example`.
- Deployment: Render Blueprint `render.yaml` + Neon; see `docs/DEPLOYMENT.md`. Merging to `main`
  redeploys.

## 8. Content rules (questions)

- Questions are data in `content/`, one record per question with all three localizations,
  validated by `questionRecordSchema` (`packages/shared/src/content.ts`).
- The importer (`apps/api/src/content/`) decides per language whether a record is served;
  every withheld record has a reason (`EXCLUSION_REASONS`). Never serve: quarantined,
  duplicates, open flags, pending music-name review, profanity (until an opt-in exists),
  and Ukrainian machine translation of `OPEN-*` records (until proofread).
- Never mark a record verified because it passed structural checks or was machine
  translated. All records are drafts until a separate fact, rights and language review.
- Sources and licenses live in the repository only (`content/DATA_SOURCES.md` …). No
  sources screen, credits menu or per-question source links in the game.
- Original names (bands, songs, albums, brands, meme phrases) are never translated; people's
  names are Cyrillic in Ukrainian: `content/original_name_policy.json`.
- After changing content, run `npm run content:report` and commit `docs/CONTENT_REPORT.md`.
- New questions written for the project: a plain JSONL file in `content/questions/` (not gzip,
  so pull requests show them), ids with their own prefix (`MUSIC-TS-001`), `reviewStatus:
draft`, sources per record, a real explanation (not "Correct answer: …") in all three
  languages, Ukrainian and Polish written directly, never machine-translated. Check every fact
  against the sources first. Generate a review sheet for the owner with
  `npm run content:review-sheet -- <file> docs/content-review/<name>.md "<title>"`.
- Explanations for existing records: `content/explanations/*.jsonl` rows
  (`explanationOverrideSchema`: id, uk/en/pl text, sources), never edits of the gzip archive.
  Texts that only repeat the answer ("Correct answer: …") are dropped by the loader; don't
  write new ones. `content:review-sheet` takes these files too.
- Ukrainian translations of imported records (`OPEN-*`, machine-translated Ukrainian):
  `content/translations/uk/*.jsonl` rows (`translationOverrideSchema`: id, prompt, options by id,
  status). Review (owner's decision of 2026-12-31; she does not read every row):
  `draft` → `checked` → `approved`. A batch becomes `checked` only after the automated checks
  (content-full tests, Hunspell spelling workflow) and an **independent reviewer**: a separate
  agent with a fresh context, given `docs/content-review/TRANSLATION_REVIEW_CHECKLIST.md`, that
  writes one verdict per row; apply or dismiss each finding, store the result in
  `content/review/translations/<file>.json`, then `content:mark-checked`. Never mark rows
  checked without that review, and never approve them yourself: `content:sample` draws 25 rows
  for the owner and `content:accept-sample` records her verdict (approved with ≤1 error).
  Translators follow `docs/content-review/TRANSLATION_GUIDE.md`. People's names are written in
  Ukrainian Cyrillic as Ukrainian Wikipedia writes them and declined (owner's decision of
  2026-12-31), except rappers and DJs, whose stage and real names stay as in the original
  (owner's decision of 2026-12-31, 13:11); bands, songs, albums and brands stay in the original (spelling errors of the
  archive may be fixed); place names and generic words are translated; wording must not hint at
  the answer (e.g. a feminine noun when options include men).
- Text changes to served records (e.g. people's names in Cyrillic, spelling fixes in English):
  `content/edits/<lang>/*.jsonl` rows (`textEditSchema`), never edits of the gzip archive. Same
  flow as translations (independent review in `content/review/edits/`, `content:mark-checked`,
  sample, `content:accept-sample`); until approved the record keeps the text it is served with.
- Defects of the imported questions themselves (wrong answer key, false fact in the prompt):
  quarantine them in `content/review/project_quarantine.jsonl` with the problem and a bug report.
- Film, series and book titles: `content/titles/`. `content:titles-extract` lists them
  (`candidates.json`); pushing a changed list runs `.github/workflows/titles.yml` (never on
  main), which looks them up on Wikidata, adds IMDb titles for Ukraine/Poland and kino-teatr.ua
  (the sandbox can't reach them), settles what the sources agree on (`content:titles-check`) and
  commits `titles.json`, `sources.json` and `docs/content-review/titles.md` to the branch: pull
  before the next commit. Undecided titles go to an independent reviewer; decisions live in
  `decisions.json` and survive new lookups. Ukrainian translations always give film, series,
  cartoon and book titles in Ukrainian (owner's decision of 2026-12-31): the official Ukrainian
  title when one exists (Ukrainian Wikipedia, kino-teatr.ua, streaming services, publishers),
  otherwise a faithful translation of the title, marked in the decision note. Only band, song and
  album titles stay in the original. Translations use approved titles.
- No question may give away another one through its explanation when both can appear in one
  round (e.g. don't name an album's lead single in the explanation of a different question).
  `content-full.test.ts` checks the same subcategory automatically; across a category check by hand:
  the archive asks release years of many albums, films and books, so leave those years out.
- Music: facts only (year, artist, album); no lyrics or audio clips.
- History/politics: verifiable facts (dates, places, events), neutral wording.
- Assets: only CC0 / clearly licensed (e.g. Kenney.nl), credited in README → Credits.

## 9. Design

Chosen direction: **"A + C"**: playful violet/yellow palette (Nunito body text, Unbounded
headings), rounded shapes, segmented "level" progress, timer block, card with offset shadow.
Light and dark themes; tokens live in `apps/web/src/styles/tokens.css`.
Reference canvas (private to the owner): https://claude.ai/artifact/6rYCSPHkEWhnJU6b35QXFG
