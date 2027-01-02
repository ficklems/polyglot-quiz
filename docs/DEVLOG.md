# Development log

Newest entry first. Each entry: what was done, decisions and why, how it was verified, what is next.

---

## 2027-01-02 · History in Ukrainian, part 1 (branch `feat/history-001`)

### Done

- **596 history questions translated** (`content/translations/uk/history-001.jsonl`, `checked`).
  4 were skipped: an English pun, a verse to finish, a film quote, and options that differ only in
  English spelling.
- **Independent review** (three agents, owner's rules plus neutral history wording): 512 ok,
  42 fixed, 42 source defects quarantined (BUG-002).
  - 37 were confirmed by two independent fact checkers. Examples: the Declaration "signed on
    4 July" is a myth, the Dogger Bank incident was in 1904, and Cnut was also called "the Great".
  - 2 were flagged by both the translator and the reviewer.
  - 3 were found by the reviewer and confirmed by me.
- Place names, states and rulers follow Ukrainian Wikipedia: «Александр Македонський», «Російська
  імперія», «Річ Посполита». One film-002 row was aligned too.
- Nicknames, slogans and titles the list lacks are listed in content-full.
- Sample **S-014** waits for the owner. Notes: `docs/content-review/history-001-notes.md`.

### Next

- About 1,100 history questions remain (history-002, -003).

---

## 2027-01-02 · The rest of film and TV in Ukrainian (branch `feat/film-004`)

### Done

- **184 more film and TV questions translated** (`content/translations/uk/film-004.jsonl`,
  `checked`). Every film and TV question whose titles are settled now has a reviewed Ukrainian
  translation: 1,814 wait for the owner's samples. 8 were skipped (film quotes and a catchphrase).
- **Independent review** (three agents, owner's rules): 157 ok, 22 fixed, 5 source defects
  quarantined (BUG-002). 4 were confirmed by an independent fact check. 1 was found by the
  reviewer and confirmed by me: «Fathers' Day» came out in 1997, not 1996.
- **«M*A*S\*H» stays in the original** in one question. The approved title «Польовий шпиталь» would
  give the answer away, and Ukrainian Wikipedia names the film that way. «CHiPs» is kept the same
  way.
- **«Фібі Галлівел»** (Ukrainian Wikipedia) is used here and in one film-002 row.
- Sample **S-013** waits for the owner. Notes: `docs/content-review/film-004-notes.md`.

### Next

- History in Ukrainian (history-001 is being translated).

---

## 2027-01-02 · Film and TV in Ukrainian, part 3 (branch `feat/film-003`)

### Done

- **585 more film and TV questions translated** (`content/translations/uk/film-003.jsonl`,
  `checked`). 1,630 film and TV questions now wait for the owner's samples. 15 were skipped:
  film quotes, lyrics and audio.
- **Independent review** (three agents, owner's rules): 527 ok, 37 fixed (names as Ukrainian
  Wikipedia writes them, Russian spellings such as «Бифф», calques), 21 source defects
  quarantined (BUG-002). 18 were confirmed by an independent fact check, for example Josh Brolin,
  not James, played Bush in «W.». 2 were flagged by both the translator and the reviewer. 1 was
  found by the reviewer and confirmed by me: «Ragtime» had eight nominations without a Best
  Picture nod, later than 1973.
- **Six rows the translator reworded after assembly** were reviewed again by a separate reviewer.
- **«Годзілла» uses г**, as «Годзілла проти Руйнівника» already does.
- Sample **S-012** waits for the owner. Notes: `docs/content-review/film-003-notes.md`.

### Next

- About 200 film and TV questions remain; then the next category.

---

## 2027-01-01 · More film and TV in Ukrainian (branch `feat/film-002`)

### Done

- **563 more film and TV questions translated** (`content/translations/uk/film-002.jsonl`,
  `checked`), so 1,045 film and TV questions now wait for the owner's samples. 37 were skipped:
  lyrics, film quotes, audio, and options that only work in English.
- **Independent review** (three agents, owner's rules): 491 ok, 60 fixed, 12 source defects
  quarantined (BUG-002). 10 were confirmed by an independent fact check, for example
  DiCaprio's film debut was «Critters 3», and Johnny, not Ponyboy, kills Bob in «The Outsiders».
  The other 2 have two defensible answers, flagged by both the translator and the reviewer.
- **One rule for film quotes:** two translators translated seven rows built on film or TV lines;
  they were dropped, as TRANSLATION_GUIDE rule 9 and the owner's note say.
- **Names follow the article titles of Ukrainian Wikipedia.** I checked them through uk.wikipedia
  search results: «Аль Пачино», «Меттью Перрі», «Марвін Ґей», «Міт Лоф», «Ровен Аткінсон»,
  «Роберт Альтман», «Корі Хаїм», «Рассел». The same fix went into 24 rows of earlier checked
  files, and their review records say so. Sample S-004 was re-rendered because one of its rows
  changed.
- **Titles use г for a foreign g** (Правопис 2019 §122), as «Греммі» does: «Гленгаррі Глен Росс»,
  «Монті Пайтон і Священний Грааль».
- **Will Smith stays «Вілл Сміт».** In film questions he appears as an actor, and the rappers rule
  covers rap stage names.
- Titles missing from the list, nicknames and quotes are listed in content-full.
- Sample **S-011** waits for the owner. Notes: `docs/content-review/film-002-notes.md`.
- Local Hunspell needs a UTF-8 locale (`LANG=C.UTF-8`); without it, it silently accepts every word.

### Next

- The rest of film and TV, then the next category with Ukrainian machine translation.
- The owner's samples S-003…S-011.

---

## 2027-01-01 · The rest of Pop Culture in Ukrainian (branch `feat/pop-002`)

### Done

- **405 more Pop Culture questions translated** (`content/translations/uk/pop-002.jsonl`,
  `checked`). Together with pop-001 that is nearly the whole category. 7 skipped (lyric
  puzzles, spelling options), the same 7 as in pop-001.
- **Independent review** (three agents, owner's rules): 350 ok, 37 fixed, 18 source defects
  quarantined (BUG-002). 14 were confirmed by an independent fact check (e.g. Halle Berry was
  first runner-up at Miss USA 1986; Bernie Mac was born in 1957). The other 4 were flagged by
  both the translator and the reviewer: prompts with no subject ("Tom", "she") and the Arquettes
  as Lewis's descendants.
- Names follow Ukrainian Wikipedia: «СМ Панк», «Грехем Чепмен», «Террі Ґілліам» (ґ where
  Ukrainian Wikipedia writes it). Titles missing from the list that the translators found are
  listed in content-full.
- Sample **S-010** waits for the owner. Notes: `docs/content-review/pop-002-notes.md`.

### Next

- film-002: 600 more film and TV questions (translations in progress).

---

## 2026-12-31 · Pop Culture in Ukrainian (branch `feat/pop-001`)

### Done

- **593 Pop Culture questions translated** (`content/translations/uk/pop-001.jsonl`, `checked`).
  Ukrainian had only 4 playable questions in this category. 7 were skipped: lyric puzzles and
  options that differ only in English spelling.
- **Independent review** (three agents, owner's rules): 527 ok, 39 fixed (names, calques,
  titles), 27 source defects quarantined (BUG-002). 25 of them were confirmed by an independent
  fact check, for example the Joker first appeared in Batman #1. The other 2 were found by the
  reviewer and confirmed by the coordinator (Ric Flair wrestled after 2008; «Shot in the Heart»
  is from 1994).
- **Titles:** a pop-culture quote with no word like "film" counts as a title when the Polish
  keeps the same quote; catchphrases get translated. That added 84 entries. An agent decided
  them: 42 works got Ukrainian titles, 42 are not works (nicknames, awards, bands, games). Comic
  periodicals stay in the original, as their issues already do.
- **content-full:**
  - a declined Ukrainian title counts («фанатом «Зоряного шляху»»);
  - quarantined records are not checked for titles;
  - 15 names and works the title list does not hold yet are listed as exceptions.
- Sample **S-009** (25 rows) waits for the owner. Translator notes:
  `docs/content-review/pop-001-notes.md`.

### Next

- The rest of Pop Culture (~400 questions), then more film questions (film-002).

---

## 2026-12-31 · Film, series and book titles in Ukrainian (branch `feat/titles-ukrainian`)

### Done

- **1,236 titles got a Ukrainian title** (owner's rule: titles are always Ukrainian). Four
  agents found the official title (Ukrainian Wikipedia, kino-teatr.ua, Megogo, Apple TV,
  publishers) or translated faithfully. Four independent reviewers checked every one, with 48
  fixes: titles that would stand out among the options, Russian release titles, «ґ» outside
  names. The coordinator decided the 32 unsure ones, and each decision is noted. 143 entries are
  not works (people, characters, songs, albums, games) and stay as they are.
- **Extraction** now also keeps abbreviations, «iCarly» and title-case titles with «I»: 25 more
  titles (St. Elsewhere, I Love Lucy, Mrs. Dalloway).
- **film-001:** 169 questions now use the Ukrainian titles. An independent review found 4 fixes:
  - one question quarantined (BUG-002), because its correct option is the film's own title;
  - «Джонні Д.» (Public Enemies) would name the answer Johnny Depp, so that prompt leaves the
    title out.
- Titles approved earlier that had no Ukrainian title are `checked` again. The pending titles
  sample S-007 was redrawn from the new list (25 of 1,067). The S-005 sheet was re-rendered with
  the new text.
- content-full accepts checked titles (they reach the game only with the translations that use
  them, after the owner's sample).

### Next

- The same rule for traditions-001 (#32), then Pop Culture translations.

---

## 2026-12-31 · Names: leftovers in Cyrillic, rappers and DJs in the original (branch `feat/names-002`)

### Done

- **People's names left in Latin are now in Cyrillic** (26 questions: wrestlers «Галк Гоган»,
  «Родді Пайпер», «Залізний Шейх»; «Ферґі», «Бі Джей Томас», «Літл Річард», Spice Girls
  nicknames). They were found by two agents and checked by an independent reviewer (3 fixes).
  Rows already in `names-001` were updated there; 14 new rows are in `names-002`.
- **Rappers and DJs keep their original names (owner's decision):** stage and real names stay
  in Latin, not declined (Eminem, Snoop Dogg, Kanye West, Lauryn Hill, Mike Shinoda, Joe Hahn,
  DJ Screw, Moby, dancehall deejays). Ukrainian rappers keep their Ukrainian names. Agents found
  39 such names among option texts and fixed 35 questions (prompts, options and two
  explanations). Rule written into CLAUDE.md, the guide, both checklists and the name policy.
- **No hints:** where the correct answer would be the only option in its script, the question's
  other people's options are in Latin too (5 questions, e.g. Lauryn Hill among Diana Ross and
  Whitney Houston).
- Small fixes: city options of a Bow Wow question translated; «(First Lady of Song)» gloss
  removed; «Джо Ган» (h → г).

### Next

- Owner: S-003 (names) now includes these changes; the new `names-002` rows join the next sample.

---

## 2026-12-31 · «Греммі» and titles always in Ukrainian (branch `fix/titles-and-grammy`)

### Done

- **«Греммі», not «Ґреммі»**, everywhere: translations, name edits, explanations, guide. Правопис
  2019, § 122: foreign [g] is written «г» (Гренландія, Чикаго); «ґ» is allowed only in people's
  names. The award is not a person. Media use both spellings.
- **Four approved titles fixed** (the lookup had matched another work): Star Wars → «Зоряні війни»
  / «Gwiezdne wojny»; Stand By Me (1986) → «Залишся зі мною» / «Stań przy mnie»; The Scarlet
  Letter → «Червона літера»; The Selfish Giant → «Хлопчик і Велетень» / «Samolubny olbrzym».
  The three film-001 rows that quote them now use them.
- **New rule (owner's decision):** film, series, cartoon and book titles are always Ukrainian:
  the official title, or a faithful translation when there is none. Only band, song and album
  titles stay original. Written into CLAUDE.md, the translation guide, the title checklist and
  `original_name_policy.json`.

### Next

- 1,340 listed titles have no Ukrainian title yet: find the official one or translate, review,
  then update film-001 (before the owner checks S-005).

---

## 2026-12-31 · Holidays and world records in Ukrainian (branch `feat/traditions-001`)

### Done

- **413 questions translated** (`content/translations/uk/traditions-001.jsonl`, now `checked`):
  every untranslated Holidays & Traditions and World Records question with options. Before this,
  Ukrainian had only 6 and 5 playable questions in these categories. 1 skipped (English
  wordplay).
- **Independent review with the owner's new rules** (titles in Ukrainian, rappers and DJs in
  Latin): 347 ok, 54 fixed (mostly film and book titles the translators had kept in English),
  12 source defects. 11 were confirmed by an independent fact check with web search, 1 by the
  reviewer (e.g. Modugno won Sanremo four times, not twice). All 12 quarantined (BUG-002).
- **Titles:** extraction now also reads Holidays and Records (94 new). An agent decided them:
  30 works got Ukrainian titles («Різдво Чарлі Брауна», «Книга рекордів Гіннеса»), and 64 are
  not works (songs, greetings, festivals).
- Hunspell allowlist (зарубіжних, новолуння, заручальна…). Sample **S-008** (25 of 401) waits
  for the owner. Translator notes and the fact-check table: `docs/content-review/traditions-001-notes.md`.

### Overnight session summary (2026-12-31)

- Merged: #25 report a mistake, #26 names in Cyrillic, #27 music-002 + 15 quarantined,
  #28 giveaway check in rounds, #29 film-001 + 16 quarantined, #30 English spelling fixes,
  #31 titles from answer options.
- Samples waiting for the owner: S-003 (names), S-004 (music-002), S-005 (film-001),
  S-006 (English spelling), S-007 (titles).

---

## 2026-12-31 · Titles from answer options (branch `feat/titles-options`)

### Done

- **Title extraction reads more options.** The first rule took options only when a prompt
  started with "Which film…". The film-001 translators kept meeting titles it had missed (Mary
  Poppins, Top Gun, E.T. the Extra-Terrestrial, Munich). Options now count whenever the prompt
  asks for a work anywhere: "In what movie did…", "…a role in which film", "Which 1977 sci-fi
  classic". Only describing words may stand between "which" and the work, so "which movie star"
  and "what instrument did she play" don't count. Generic comparisons in film and animation
  count too ("Which came first?"). The first rule stays, so no listed title drops out.
  **852 new titles** (2,815 in all).
- **Lookup** (`titles.yml` on the branch): sources settled 668 of the new titles (390 found and
  agreeing, 278 not on Wikidata, which keep the original). 207 were undecided (184 new + 23 old).
- **Independent review** of the 207 by three agents with a fresh context
  (`TITLE_REVIEW_CHECKLIST.md`, WebSearch on Filmweb, kino-teatr.ua, Wikipedia): 189 decided
  (`decisions.json`, `by: reviewer`, 17 from the reviewer's own knowledge, each noted). 18 are
  unsure and stay drafts, so their original title stays until someone decides.
- Sample **S-007** (25 of 579 checked titles) waits for the owner.

### Decisions and why

- **A distractor that is not a real work keeps its original title** (`uk/pl: null`, note "not a
  real work"): no Ukrainian release exists to use.
- **Wrong matches are fixed through decisions.** The lookup often matched a distractor to the
  best-known work with that title (Roma → Cuarón instead of Fellini, Passion → De Palma
  instead of the Buffy episode). The reviewers chose the work the question means and its titles.
  The decision note names that work.

### Verified

- `titles.test.ts`: 27 passed (new cases for prompts that do and don't ask for a work); content-full,
  titles-verify: passed.

### Next

- Owner: S-007 and the 18 undecided titles (`docs/content-review/titles.md`, drafts first).
- Approved titles with a wrong work found by the film-001 reviewers ("Star Wars" matched to
  another item, so «Зоряні війни» is missing; "Stand By Me" → 2019; "The Scarlet Letter" → 1926
  film). They need the owner's decision, because she approved them in a sample.

---

## 2026-12-31 · Spelling fixes of the English archive (branch `feat/en-spelling`)

### Done

- **30 English questions get spelling fixes** (`content/edits/en/spelling-001.jsonl`,
  `reason: spelling`, status `checked`): names of artists, bands, songs and albums the archive
  misspelled ("Jimmie Rogers" → "Jimmie Rodgers", "Mind, Body Soul" → "Mind, Body & Soul",
  "Isnt it a Pity" → "Isn't It a Pity"). The reviewers of the music-001 translations found them.
- **Second independent check** of every fix (`content/review/edits/spelling-en-001.json`): 24
  ok, 6 incomplete. In those 6, another option of the same question was still misspelled. One
  fix would have left the correct option as the only clean title, which is a giveaway. The
  fuller fixes were applied ("The O'Jays", "Guns N' Roses", "Buckner & Garcia", "Napoleon XIV").
- Sample **S-006** (25 of 30) waits for the owner. Until she accepts it, players see the old
  text.

### Decisions and why

- **Fix every misspelled option of a question, not just one.** A single clean option among
  misspelled ones gives the answer away.

### Next

- Owner: S-006. More fixes can come from the next translation batches; they go into a new file.

---

## 2026-12-31 · First film and TV questions in Ukrainian (branch `feat/film-001`)

### Done

- **482 film/TV questions translated** (`content/translations/uk/film-001.jsonl`) by three
  translator agents, using only approved titles from `content/titles` (or the original where
  the approved title belongs to another work or would give the answer away; each case noted).
  28 rows skipped (film quotes, audio, suspected source errors).
- **Independent review:** 440 ok, 38 fixed (nested quotes «Клуб „Сніданок“», calques, «й/і»,
  name spellings, a wrong plural), 4 source errors that the translator had also noted.
- **Fact check:** the 12 questions translators called wrong were confirmed by an independent
  check with web search (4 wrong keys, 6 false statements, 2 whose options don't answer the
  question). All 16 quarantined (BUG-002). Sample S-005 (25 of 478) waits for the owner.

### Decisions and why

- **Approved titles only.** «Зоряні війни» was reverted to «Star Wars»: the title list matched
  another work for "Star Wars", so no Ukrainian title is approved yet.

### Next

- Titles: reviewers found titles the extraction missed (titles in options: Mary Poppins, Munich,
  The Pianist; E.T., Top Gun, The King and I) and a few wrong matches (Star Wars, Stand By Me):
  extract titles from all options of film questions and re-run the lookup.

---

## 2026-12-31 · Rounds without giveaways (branch `feat/round-giveaways`)

### Done

- **Problem:** in one round, a question could name the answer of another ("…voiced by Eddie
  Murphy in Shrek" next to "Who voiced Donkey?"). Across the archive there are about 14,000
  such pairs inside the same subcategory: too many to rewrite, so the round avoids them.
- **Fix:** after the balanced pick, `avoidGiveaways` swaps a question whose prompt names the
  answer of a question already in the round (or the reverse) for another one from the same pool,
  same category first; order and length stay. Short or trivial answers (years, true/false,
  yes/no) don't count. Prompts and answers per language come from the loaded content.
- **Measured:** 400 rounds (film, music, animation, literature, EN, seeds 1–100): 31 had a
  giveaway pair before, 0 after.

### Verified

- Vitest: 7 unit tests (detection, both directions, word boundaries, trivial answers,
  replacement order and category, no replacement); all API tests (388) pass.

### Next

- The same check for review-mistakes rounds (they take the player's own list).

---

## 2026-12-31 · 449 more music questions in Ukrainian (branch `feat/music-002`)

### Done

- **Translation by agents, review by others.** Three translator agents followed
  `TRANSLATION_GUIDE.md` (people's names in Cyrillic, bands/songs/albums in the original,
  approved titles) for 510 music questions: 449 translated, 61 skipped (lyrics, audio, missing
  context, suspected source errors). Three independent reviewers: 413 ok, 33 fixed, 5
  «Ґреммі» findings dismissed (kept for consistency with music-001), 3 suspected source errors.
  Hunspell found 13 unknown words, all real (allowlisted). Sample S-004 waits for the owner.
- **Fact check.** The 16 questions a translator or reviewer called factually wrong went to an
  independent fact checker with web search: 15 confirmed (4 wrong keys, 3 with two right answers,
  8 false statements in the prompt) and quarantined (BUG-002); one was fine.

### Decisions and why

- **Two agents must agree before quarantine:** a flag alone is a suspicion; the fact checker
  confirms with sources, and the evidence is stored with the quarantine entry.

### Verified

- content-full checks now accept approved film titles and punctuation-only fixes of shared
  options; Spelling workflow green; Vitest, lint, typecheck, Prettier.

### Next

- Owner: S-004. Film questions (film-001) are translated and go through the same review next.

---

## 2026-12-31 · People's names in Ukrainian Cyrillic (branch `feat/names-cyrillic`)

### Done

- **Owner's decisions:** samples S-001 (music translations) and S-002 (titles) had no errors:
  the 510 music rows and 1,940 titles are approved. People's names are now written in Ukrainian
  Cyrillic, as Ukrainian Wikipedia writes them, everywhere in the game; bands, songs, albums and
  brands stay in the original (`original_name_policy.json`, translation guide, checklists).
- **Text edits overlay** `content/edits/<lang>/*.jsonl` (`textEditSchema`): reviewed changes to
  the text of served records, same draft → checked → approved flow as translations; until a row
  is approved the record keeps its current text, so pending edits take nothing away.
- **579 records edited** (`content/edits/uk/names-001.jsonl`): ten editor agents read the 2,109
  Ukrainian questions with Latin text; four independent reviewers checked every edit
  (`NAMES_REVIEW_CHECKLIST.md`): 546 ok, 33 fixed (a genitive in an option, «з Мераєю Кері»,
  names left in Latin that made the answer stand out by its script, spellings such as
  «Льюїс Керрол», «Пауло Коельйо»), and one spelling per person across batches. Sample S-003
  (25 of 538 served) waits for the owner.

### Decisions and why

- **An overlay instead of editing the archive:** the gzip archive stays the source; the edit
  is reviewable in a pull request and reversible.
- **Script mixing as a hint:** a Cyrillic answer among Latin people's names (or the reverse)
  gives it away, so reviewers checked the options as a set. A solo artist among bands still
  differs in script, as it already does in kind; that stays.

### Verified

- Vitest (API 387 + edits tests, web 80), content-full checks for edits (known ids, review of
  every checked row, Latin titles kept), lint, typecheck, Prettier.

### Next

- Owner: sample S-003. Some names stay in Latin where reviewers were unsure (sanah in a few
  questions, DJ names, wrestlers' ring names); film and series titles come from `content/titles`.

---

## 2026-12-31 · Report a mistake (branch `feat/report-mistake`)

### Done

- **Owner's decision:** players can report a question they think is wrong. After an answer,
  "Report a mistake" opens a dialog: reason (wrong answer, translation, typo, other), optional
  comment (500 characters), Send. The button then reads "Reported ✓" for that question.
- **API** `POST /api/reports` (shared Zod schema `createReportSchema`): 201 with an id; 400 for
  invalid input, 404 for a question not in the content, 429 after 10 reports per client in 10
  minutes (`REPORTS_PER_WINDOW`; the Playwright server raises it since all its browsers share one
  address). Stored in Postgres in production next to the leaderboard, SQLite locally;
  `npm run reports:list` prints them with the question text. The API now trusts the host's
  proxy, so the limit keys on the player's address.

### Decisions and why

- **No admin screen and no secret in the app:** the owner reads reports with `reports:list`
  against the production database URL on her own machine.
- **A small limiter instead of a plugin:** no new dependency; the fake clock tests the window.

### Verified

- Vitest: 12 report tests (both stores, validation, 404, rate limit with a fake clock), config
  test. Playwright: `report.spec.ts` (6 tests) and `reports.api.spec.ts` (3) with
  `--repeat-each=5` on Chromium: 40 passed. Test cases TC-RP-01…13.

### Next

- Feed reports into the content review (a report sheet per batch).

---

## 2026-12-31 · Review without reading everything: independent review and sampling (branch `feat/auto-review`)

### Done

- **Owner's decision** (asked first): she will not read every translation and title. Rows pass
  automated checks and an independent reviewer (`checked`); she checks a random sample of 25 per
  batch, and the batch is approved with at most one error. A "report a mistake" button comes next.
- **Translations.** Status `checked` between `draft` and `approved`. Three reviewer agents with a
  fresh context checked all 510 music rows against the English and Polish
  (`docs/content-review/TRANSLATION_REVIEW_CHECKLIST.md`): 374 ok, 134 fixed (21 errors: feminine
  wording that ruled out male options, names written in Cyrillic, place names left in Latin, a
  wrong case, a mistranslated true/false statement; 113 minor: names misspelled in the English
  archive, calques, word order). One verdict per row is kept in
  `content/review/translations/music-001.json`; `content:mark-checked` needs it to cover the file.
- **Hunspell** (uk_UA) in a new workflow over every Ukrainian row: it found «ворогуючих»
  (a Russian-style participle), «маріхуани», «свінґову»; 25 real words it lacks are allowlisted.
- **Defects in the imported questions** found by the review: two wrong answer keys and three
  false facts in the English: quarantined through `content/review/project_quarantine.jsonl`
  (BUG-002).
- **Titles cross-checked.** The workflow now also reads IMDb titles for Ukraine and Poland (IMDb
  non-commercial dataset) and kino-teatr.ua pages (ids from Wikidata). A language is settled when
  two sources agree (Ukrainian у/в, і/та variants count as one title) or only a Wikipedia article
  gives one; no local title keeps the original. 1,527 titles were settled that way; reviewer
  agents decided 413 of the rest (`content/titles/decisions.json`), and titles whose year differs
  from the question went to a reviewer too. The workflow no longer runs on main.
- **Sampling.** `content:sample` draws a seeded sample and writes its sheet
  (`docs/content-review/samples/`); `content:accept-sample` records the verdict in
  `content/review/samples.json` and approves the batch or rejects it. S-001 (translations) and
  S-002 (titles) wait for the owner.

### Decisions and why

- **Acceptance sampling instead of full review** (n = 25, Ac = 1): a QA technique that makes the
  owner's time predictable and still measures quality; a rejected batch goes back for fixes.
- **Independent reviewers, not self-review.** The translator does not grade its own work: each
  reviewer starts with a fresh context and only the checklist and the data.
- **Sources before judgment for titles.** Two independent sources agreeing is evidence; the
  reviewer only decides what the sources leave open. Reviewers noted that agreeing sources prove
  the titles of the matched work, not that it is the work the question means (remakes,
  characters, episodes), which is why the year check was added and why the sample matters.

### Verified

- Vitest: new tests for sampling, review records, the project quarantine, checked rows held back,
  Hunspell word extraction, title cross-checks; content-full checks that checked or approved
  translations have a review of every row and that names change only by a recorded spelling
  fix. Spelling workflow green. Lint, typecheck, Prettier clean.

### Next

- Owner: samples S-001 and S-002; then `content:accept-sample`.
- "Report a mistake" button (owner's decision).
- When film questions are translated, check each title against the question's work: one English
  title can mean different works in different questions (per-question exceptions).
- Delete the leftover branch `debug/wikidata` on GitHub.

---

## 2026-12-30 · Phase 7a: official film, series and book titles (branch `feat/titles`)

### Done

- **Titles found in the questions.** `content:titles-extract` lists the works the English
  prompts of film/TV, animation, literature and pop culture questions quote (skipping songs,
  albums, games and quoted lines), plus the options of "Which film/series/novel …" questions,
  with the kind and year the question gives: 1,963 titles in 3,572 mentions
  (`content/titles/candidates.json`).
- **Lookup on Wikidata, in GitHub Actions.** This sandbox can't reach Wikidata, the runner can:
  `.github/workflows/titles.yml` runs `content:titles-lookup` when the list or the lookup code
  changes and commits `content/titles/titles.json` and the sheet to the branch. For each title it
  takes the works of the right kind (film, series or book classes), prefers the year the question
  gives, then the best-known work (most Wikipedia articles), and records the Ukrainian and Polish
  labels and Wikipedia article titles.
- **Review sheet** `docs/content-review/titles.md`, numbered rows in five groups: which work is
  meant (75), titles to compare (165), UA or PL title missing (534), consistent (777), not found
  (412). `content:approve-titles -- --except <numbers>` approves the rest after the owner's fixes;
  approved titles survive later lookups.

### Decisions and why

- **Wikidata as the source, the owner as the judge.** Owner's request: check the real Ukrainian
  and Polish titles instead of translating. Wikidata labels and Wikipedia article titles usually
  follow the release title and can be fetched for all titles at once; the owner checks doubtful
  ones on Filmweb, IMDb or kino-teatr.ua. Nothing is used before she approves it, and a title
  with no Ukrainian or Polish release keeps the original.
- **Shared labels.** Wikidata keeps a name used by many languages under `mul` and drops the
  identical English label, so the first run missed the best-known works (Titanic, Top Gun) and
  picked namesakes. The query matches both now; found with a throwaway diagnostic run.
- **Namesakes only when they matter.** Several works with one title are flagged only if they
  have different Ukrainian or Polish titles (a novel and its film usually share theirs).

### Verified

- Vitest: 20 unit tests for extraction, query, matching, approval and the sheet; 5 content-full
  checks on the real files (the list is up to date with the content, every title looked up with
  the same questions, statuses consistent, Ukrainian titles in Cyrillic or flagged). Spot checks
  of the result (Titanic, Top Gun, Up, American Beauty, Gone with the Wind …). Lint, typecheck,
  Prettier clean.

### Next

- Owner review of `docs/content-review/titles.md`; then fixes and `content:approve-titles`.
- Phase 7b continues: translations of film, series and book questions use the approved titles,
  and the content-full title check accepts an approved Ukrainian title instead of the original.
  The debug branch `debug/wikidata` can be deleted.

---

## 2026-12-30 · Phase 7b, part 1: Ukrainian translations (branch `feat/uk-translations`)

### Done

- **Owner's decisions** (asked before starting): she reviews every translation herself and
  only approved ones appear in Ukrainian; biggest categories first; about 500 questions per
  pull request; questions with film, series or book titles wait for phase 7a.
- **Translations overlay.** `content/translations/uk/*.jsonl` rows (`translationOverrideSchema`:
  id, prompt, options by id, `draft` | `approved`) replace the machine-translated Ukrainian of
  an imported record. The loader checks that the options match the record (otherwise the row is
  reported and not applied); a draft is withheld as the new reason
  `translation_awaiting_review`, an approved row lifts `machine_translation_unreviewed`. The
  content report has a "Ukrainian translations" section per category.
- **Review and approval.** `content:review-sheet` takes a translations file (UA next to EN and
  PL, one "UA approved" box, no empty "Why" row for imported questions);
  `npm run content:approve-translations -- <file> --except <ids>` marks a reviewed file
  approved, keeping the listed ids as drafts and stopping on an id that is not in the file.
- **510 music questions translated** (`music-001.jsonl`, all drafts) with their review sheet.
  Names of bands, songs, albums and artists stay as in the original; true/false statements use
  «Правда / Неправда», yes/no questions «Так / Ні». Skipped: questions built on lyrics (opening
  lines, rhymes), ones that need a clip, and ones with film titles.

### Decisions and why

- **Drafts by default, approval in a command.** The owner chose to review everything; checkboxes
  in a Markdown file can't be clicked on GitHub, so she sends the ids that need fixes and the
  command approves the rest. The JSONL is written in the command's own format, so an approval
  diff shows only the status changes.
- **Checks that guard the name policy.** An option the English and Polish share (a name) must stay
  as it is or be truly translated into Cyrillic; a title both quote must appear unchanged in the
  Ukrainian prompt. They caught nicknames and a car brand translated by mistake.

### Verified

- Vitest: API 305 passed / 10 skipped (13 new translation tests, 6 new content-full checks), web
  80 passed. Playwright: new API spec `--repeat-each=5` (10 passed; the approved-row test skips
  until a row is approved and passed with five rows approved temporarily); full chromium + api
  run (176 passed, 1 skipped). Approval command tried on a copy. Lint, typecheck, Prettier clean.

### Next

- Owner review of `docs/content-review/translations-uk-music-001.md`; then the approval
  command. Next batch: ~500 more from music, then history and science.

---

## 2026-12-30 · Phase 7c, part 3: explanations everywhere (branch `feat/explanations-2`)

### Done

- **All 415 remaining answer-only explanations replaced** with written ones in UA, EN and PL,
  in five new files in `content/explanations/`: science and technology (59), history and
  geography (60), culture, food and sport (106), film and animation (64), music (126).
  Every row has sources. Every served question outside the imported OpenTriviaQA set
  (OPEN-\*, EN/PL only, no explanations) now has a "Why" line: 2,913 in UA, 2,981 in EN and PL.
- **Give-away check.** A first draft named answers of other questions: the archive asks the
  release year of dozens of albums, films, animated films and books, so "Nevermind (1991)"
  or "Shrek (2001)" would answer another question in the same round. Other examples: Cerberus,
  Thomas Jefferson, Hiram Bingham, Bernie Taupin, Max Martin, the Thames, the Seine. All were
  rewritten. The same check found seven rows of the first batch (part 2) that did the same
  (e.g. Jamala's explanation named Ruslana's winning year); fixed.
- **Tests** (content-full): no answer-only text left; every served question outside OPEN-\* has
  an explanation in each language; no written explanation names the correct answer of another
  served question of the same subcategory. API spec: five subcategories (UA/EN/PL) where every
  archive question carries its written explanation. E2E: an emoji question in Polish.
- Review sheets for the five new files; the two first-batch sheets regenerated.

### Decisions and why

- **Facts kept to what could be backed.** Well-known facts (units, organs, dates of events)
  link to a reference article. For Polish and Ukrainian songs, where years and albums are hard to
  confirm, the explanation describes the artist (city, founding year, frontperson) and gives the
  song's year or album only where a source confirmed it. All rows stay drafts until the owner's
  review; the sheets list the links.
- **The automatic check stops at the subcategory and skips OPEN-\* answers** ("June",
  "France", "piano" are too common to match on). Collisions with the rest of the category were
  checked with a script and fixed by hand; what is left is reviewed and harmless (e.g. an Olympic
  explanation naming the host country, which the city already implies).

### Verified

- Vitest: API 286 passed / 10 skipped, web 80 passed. Playwright: new and changed specs
  `--repeat-each=5` on chromium, mobile-chrome and api (60 passed); full chromium + api run
  (174 passed). `content:report`: 515 written, 0 answer-only, 0 unknown ids, 0 invalid rows.
  Lint, typecheck and Prettier clean.

### Next

- Owner review of the seven explanation sheets (facts, UA, PL). Then 7c "guess the film from its
  plot" or phase 7a/7b.

---

## 2026-12-30 · Phase 7c, part 2: explanations (branch `feat/explanations`)

### Done

- **The real picture first** (the count in the previous entry was wrong): of the 24,256
  archive records, 485 had an explanation that only repeats the answer ("Correct answer: …",
  in all three languages), 21,347 have none at all (almost all imported OpenTriviaQA records,
  served in English and Polish only), the rest have real ones. In Ukrainian 483 of 2,913
  served questions showed "Why: Correct answer: …".
- **Answer-only texts are no longer served.** The loader drops an explanation that starts
  with "Correct answer" / "Правильна відповідь" / "Poprawna odpowiedź" (the feedback line
  already names the answer), so the "Why" line simply doesn't appear. Counted in the content
  report.
- **Written explanations without touching the archive:** `content/explanations/*.jsonl`
  (id, text in UA/EN/PL, sources) replace a record's explanation when loaded. Plain text, so
  pull requests show them; unknown ids and invalid or repeated rows are reported.
- **100 written explanations:** all 30 served questions of milestones 0–2 (music, history of
  Ukraine and Poland, general knowledge), the 52 Olympic host-city questions (host city,
  country, and a "first" where there is one: first modern Games, first in Asia, first
  Winter Games …), 6 capitals, 6 map questions and 6 Eurovision questions.
- **Review sheets for explanation files:** `content:review-sheet` now also takes a
  `content/explanations` file and shows each question with its new explanation
  (`docs/content-review/explanations-*.md`).

### Decisions

- An overlay instead of editing the gzip archive: reviewable diffs, archive stays as
  supplied, one place to see what was written for the project.
- Hide rather than keep answer-only texts: "Why: Correct answer: Paris" under "Wrong. The
  correct answer is: Paris" only adds noise.
- No explanation gives away another question of the same subcategory: e.g. the Olympic ones
  don't mention a city's other Games ("London hosted again in 1948 and 2012" would answer two
  other questions), the Eurovision ones don't name songs asked about in the music category.
- The 21,347 imported records without explanations stay as they are for now (nothing is
  shown); writing them is out of scope for one pass.

### Verified

- `content:report`: 100 written explanations applied, 0 unknown ids, 0 invalid rows;
  Ukrainian questions with an explanation 2,400 → 2,500; answer-only texts not served: 415
  (the 485 minus the 70 rewritten).
- Vitest: answer-only detection in three languages, overlay applied/trimmed/precedence,
  loader reports unknown/invalid/repeated rows, API sends the written text and nothing for an
  answer-only one (via a review round of exactly those questions); full content: no served
  answer-only text in any language, all 30 milestone questions explained, every Olympic
  explanation names the host city as shown in that language.
- Playwright: UA round of Olympic hosts shows the written explanation (3 questions, @i18n);
  API in UA/EN/PL returns the content's explanation, and never an answer-only text in Polish
  music, Ukrainian music and national dishes. `--repeat-each=5` (40 passed); full Chromium +
  API run 171 passed.

### Next

- Owner: review the three explanation sheets. More explanations in batches (385 answer-only
  questions left, now hidden), then "guess the film from its plot".

---

## 2026-12-30 · Phase 7c, part 1: Taylor Swift themed quiz (branch `feat/taylor-swift-quiz`)

### Done

- **47 new questions** about Taylor Swift's career, in Ukrainian, English and Polish:
  albums and release order, singles and chart records, Grammys, the Eras Tour (including the
  three Warsaw shows, a Poland-region question), Folklore/Evermore, re-recordings and the
  masters, The Life of a Showgirl. Facts only, no lyrics. Seven formats: multiple choice
  (23), true/false (8, three of them false), guess the year (4), order (3), matching (3),
  which came first (3), emoji puzzles (3); 11 easy, 26 medium, 10 hard.
- Every fact was checked against sources found for this task (Wikipedia, Grammy.com,
  Billboard, Guinness, NPR, CBC, Rolling Stone, Official Charts …), linked in each record.
  Every question has a real explanation in all three languages (not "Correct answer: …").
  Ukrainian and Polish were written directly, not machine-translated. Records stay drafts.
- Stored as plain JSONL (`content/questions/music-taylor-swift.jsonl`), so the pull request
  shows every question; the loader already reads any `.jsonl` there.
- New subcategory **Music → Taylor Swift** and themed quiz **Taylor Swift** (rule: tag
  `taylor_swift`, at least 30 questions, so rounds of 10, 20 and 30 work in every language).
- **Review sheet tool**: `npm run content:review-sheet -- <file> <sheet.md> "<title>"` writes a
  side-by-side sheet (UA / EN / PL, right answer marked, sources, checklist per question).
  `docs/content-review/taylor-swift.md` is the first one, for the owner's review. Reusable for
  7b (reviewing translations).

### Decisions

- Questions avoid facts that keep changing ("latest album", Grammy totals, records that may be
  beaten); records are anchored in time ("when it ended in December 2024 …").
- Personal life is left out (relationships); career, music and public records only.
- Birthplace (Reading vs West Reading) and the age she moved to Tennessee (13 or 14) differ
  between sources, so no question depends on them.
- Explanations were checked so that none names the answer of another Taylor Swift question
  that could come later in the same round (rule added to CLAUDE.md §8).
- Album, song and artist names stay in English everywhere (original name policy); city names
  are localised (Варшава / Warszawa).

### Found

- Records whose explanation only repeats the answer ("Correct answer: John Lennon."), shown as
  "Why: Correct answer: …". _Corrected in the next entry: the first count (21,832) wrongly
  included records with no explanation at all; 485 records repeat the answer._

### Verified

- `content:report`: 47 records read, 0 invalid, 0 structural problems, 0 exact duplicates,
  served in UA, EN and PL (UA 2,866 → 2,913).
- Vitest: content tests (all 47 loaded and served, sources, drafts, real explanations in 3
  languages, album titles unchanged, 30-question quiz in every language), review sheet units.
- Playwright: full round of right answers (1000 points, ranked), UA and PL rounds with the
  oracle's answers (@i18n), the Music subcategory; API: catalog count ≥ 30 per language, a
  round has only Taylor Swift questions. `--repeat-each=5` on Chromium, Pixel, API (120 passed);
  full Chromium + API run 164 passed.
- Screenshots (phone, UA): the long-song question with its explanation, the emoji puzzle.

### Next

- Owner: review the sheet (facts, UA, PL). Part 2: "guess the film from its plot" (needs
  official UA/PL film titles: found by search here, or from Wikidata once allowed).
  Part 3: explanations where missing.

---

## 2026-12-30 · Phase 6a, part 2: Review Mistakes (branch `feat/review-mistakes`)

### Done

- **Review mistakes**, the fourth mode on the home screen. Every wrong answer, time-out and
  "Show the answer" is kept in the browser (`pq.mistakes`, per language, at most 200, oldest
  dropped first), in every mode. A right answer, in any mode, takes the question off the
  list; missing it again moves it to the end.
- The review card says how many questions wait (wrong / skipped) and how many this round
  plays (the round length setting). Empty state when there is nothing to review.
- A review round is untimed like learning, not ranked, and plays the oldest mistakes first
  (shown in random order). Region, difficulty and formats don't apply to it.
- **"Retry N missed questions"** on every result screen starts a review of exactly that
  round's misses (spec: "allow retry of missed questions from session results"). After a
  review it replaces "Play again".
- API: `mode: "review_mistakes"` with `questionIds` (1–300; required for a review, refused
  otherwise). The round reports `unavailableIds` (unknown, or no longer served in the
  language) and the browser drops them; 422 when none can be played.
- Fixed on the way: the random-mix card had a gap under its first line on phones (a flex
  basis turned into a height in the column layout).

### Decisions

- Per language, not per question id across languages: a mistake is reviewed in the language
  it was made in, and the count on the home screen is exactly what a review will play.
- Untimed: the point of a review is to fix the mistake, not to race the clock.
- The order sent is the priority (oldest first), so a long list is worked through instead of
  the same random few coming back.

### Verified

- Vitest: 11 API tests (exact questions, order and length, settings ignored, unavailable ids,
  duplicates, 422, untimed, 400s), 11 web units for the mistake list (record, resolve,
  re-miss, per language, cap, forgetting, tolerant parsing, counts).
- Playwright: empty state; a wrong answer lands on the list and a right one in the review
  takes it off (@smoke); a time-out counts as skipped; a wrong answer in the review keeps it;
  the list survives a reload and stays in its language; "Retry missed" replays exactly the
  missed 10, untimed. API: plays sent ids and reports unknown ones, 422, 400.
- Chromium + API full run 156 passed; mode specs `--repeat-each=5` on Chromium, Pixel and API
  (230 passed). The first full run caught a race in the new time-out test (clock moved before
  the question was shown); fixed by waiting for the question, as the timer tests do.
- Screenshots (phone, UA light, PL dark): 2×2 mode grid, review card, result with "Retry".

### Next

- Phase 6a is done. Next per plan: 7a (official UA/PL titles from Wikidata; needs Wikidata
  access allowed in the account settings) or 7b/7c, as the owner prefers.

---

## 2026-12-30 · Phase 6a, part 1: game modes, Learning and Random Mix (branch `feat/game-modes`)

### Done

- **Mode picker** on the home screen (spec §6 main menu): Classic, Learning, Random mix, with
  a line explaining the chosen mode. Remembered between visits (`pq.gameMode`), like the
  round settings, so "Back to topics" returns to the same mode.
- **Learning**: no timer (an "∞ no timer" block instead), and the server never counts an
  answer as late. "Show the answer" reveals the right answer (and the explanation, when the
  question has one) without points; it is shown in neutral colour, not red, since asking
  isn't a mistake. Works with categories, own selections and themed quizzes; never ranked.
- **Random mix**: one button. Every category in equal shares, region, difficulty, length and
  formats still apply; the card counts the matching questions and offers "all regions" when
  there are too few. Timed, not ranked.
- API: `mode` on `POST /api/rounds` (`classic` default, `learning`, `random_mix`); the round
  and its summary say `mode` and `timed`. A random mix takes no topic, selection or themed
  quiz (400); classic and learning need exactly one (400). Database v4: `rounds.mode`, added
  to existing databases with every old round counted as classic.
- The result screen says why a learning or random-mix round has nothing to save.

### Decisions

- Learning is untimed on the server too, not only hidden in the browser: otherwise a slow
  answer would still be marked late.
- Random mix has no leaderboard of its own: its rounds differ too much to compare.
- "Show the answer" sends the same `optionId: null` as a time-out, so part 2 (Review
  Mistakes) can treat both as "skipped" without a new answer shape.

### Verified

- Vitest: 16 API tests (random mix spread and settings, 400/422 cases, learning accepts an
  answer after 10 minutes, skip reveals the answer, classic still times out, summary mode),
  2 migration tests (v3 → v4, idempotent), web units for the stored mode.
- Playwright: mode picker (default, remembered after reload, panels switch), learning (no
  timer after 60 s of clock time, "Show the answer", not ranked, "Play again" stays in
  learning), random mix (count matches the oracle, one-tap start, too-few blocks the start,
  not ranked); API: spread over ≥ 6 categories in every language, 400s.
- Spread of 900 random mixes (300 seeds × 3 languages): 7–10 categories per 10 questions.
- Chromium + API full run 147 passed; mode specs `--repeat-each=5` on Chromium, Pixel and API
  (155 passed). Screenshots (phone, UA light, PL dark): picker, random mix card, learning.

### Next

- Part 2: Review Mistakes (wrong and skipped questions kept in the browser per language,
  resolved when answered right, "retry the ones I missed" on the result screen).

---

## 2026-12-30 · Phase 5, part 3: map questions (branch `feat/map-questions`)

### Done

- **"Where is it?" on a map.** The 84 questions of Geography → "On the map" are a new
  question kind, `map`: the API sends only the pins (option id + latitude/longitude), never
  the place names, and the player picks pin A–D. With names on the buttons the question would
  answer itself ("Find Paris": Paris, Berlin, Rome, Madrid). The 3 "location clues" questions
  have no coordinates and stay ordinary choice questions.
- Map: Natural Earth country shapes (public domain, `world-atlas` 50m) drawn as SVG with
  `d3-geo` (Mercator fitted to the pins, at least ~12° wide, padded so the right pin is
  never at the edge). No tile server, no API key. The map component is a lazy chunk (27 kB)
  and the shapes are a fingerprinted JSON asset (243 kB gzip), fetched only when a map
  question appears; if they fail to load, the pins still show and the question is playable.
- Accessible: lettered buttons under the map ("Pin A" …) in a "Pins on the map" group are
  the real controls (keyboard, screen readers); a click on a pin is a shortcut. After the
  answer the right pin turns green and a wrong pick red, on the map and on the buttons, with
  text marks; feedback says "the right place is marked green on the map".
- Tests pick pins by `data-testid="pin-<optionId>"` (the pins have no visible name by design);
  the oracle finds the right option id by the prompt (map prompts are unique).

### Decisions

- Pins without names rather than a free click on the map: the dataset has 4 candidate points
  per question, not polygons or distances, so "nearest pin" grading would be guesswork.
- 50m shapes (not 110m): 110m drops small countries (Malta, Luxembourg), which some pins sit in.

### Verified

- Vitest: map questions carry pins and no names, grade by option id, time-out reveals the
  pin; web units for the map bounds and projection (every pin inside the box).
- Playwright: map layout (badge, map image, lettered pins), right pin scores, wrong pin
  marks the right one; API spec checks map questions have no `options`. Chromium, Pixel and
  API full run 128 passed; map tests `--repeat-each=5` on Chromium + Pixel (30 passed).
- Screenshots (phone, light and dark): Europe for Paris, the Americas for Washington.

### Found

- Some prompts end with a doubled full stop ("Washington D.C.."): the template adds "." after
  a name that already ends with one. Content issue, for the phase 8 bug reports.

### Next

- Phase 5 is done. Next: phase 6a (Learning mode, Random Mix, Review Mistakes).

---

## 2026-12-30 · Phase 5, part 2: format presentation and filter (branch `feat/format-presentation`)

### Done

- Every question shows its format as a badge ("True or false", "Guess the year", "Emoji
  puzzle", …). Two-option formats (true/false, "which came first") sit side by side; years
  are a 2×2 grid in the display font; an emoji clue is shown large, kept in one piece.
- **Format filter** in round settings (multi-select chips, "All formats" resets; a click from
  "all" narrows to one format). Sent as `formats` to `POST /api/rounds` and
  `GET /api/catalog?formats=a,b` (counts follow it). Normalized: selecting every format means
  no filter. A filtered round is not ranked.

### Verified

- Vitest: format filter over the API (only those formats, unranked, all formats = ranked,
  catalog counts, 422 message names the formats, unknown format 400); web units for the
  emoji splitter, layouts and stored/toggled formats.
- Playwright: true/false-only round shows the badge and 2 options on every question; counts
  follow the filter; formats survive a reload; catalog API counts per format match the oracle.
  Chromium, Pixel and API: 195 passed; settings spec `--repeat-each=5` (100 passed).
- Screenshots (PL, phone): true/false pair, year grid, emoji clue. The first version put the
  "?" after the emoji on its own line; fixed.

---

## 2026-12-29 · Phase 5, part 1: order and matching questions (branch `feat/order-matching`)

### Done

- **225 more questions playable** (122 order, 103 matching), so far withheld for lack of UI.
- Contract: a round question is a discriminated union by `kind` (`choice`, `order`,
  `matching`) with `format` (content type) and its own `timeLimitSeconds` (20 s, 40 s for
  order and matching). Answers: `optionId`, `order` or `pairs` (exactly one; `optionId: null`
  is a time-out for every kind). Results reveal `correctOptionId`, `correctOrder` or
  `correctPairs`.
- API: format logic in a pure module (`routes/rounds/formats.ts`): presentation (order never
  shown solved, matching columns shuffled separately), player question, grading with 400 for
  answers that don't fit what was shown.
- Web: `OrderAnswer` (up/down buttons, marks per position, correct order shown) and
  `MatchingAnswer` (a select per item, verdict per row); the timer uses the question's limit.

### Testing notes

- Playwright: the page object answers any kind (oracle gives the right order/pairs); a new
  `formats.spec.ts`. "Countries and capitals" holds only matching questions; for order, a
  route asks the real API with seeds until a round starts with an order question.
- `quiz.spec.ts` asserts choice-question details on General Knowledge, which has no order or
  matching questions: a `beforeAll` guard fails loudly if that ever changes.
- Vitest: 14 unit tests for the format module, 6 API tests (shapes, grading, 40 s limit, wrong
  shape rejected); a matching question added to the fixture.
- Chromium, Pixel and API: 187 passed; changed specs `--repeat-each=5` (310 passed).

### Found

- Content: in Ukrainian "Countries and capitals", many capitals are left in English
  ("Kinshasa", "San José") next to translated ones ("Загреб"). Goes to phase 7b.

---

## 2026-12-29 · Allure report on GitHub Pages (branch `feat/allure-report`)

Moved ahead of phase 5 at the owner's request (recruiters ask about Allure integration).

### Done

- `allure-playwright` reporter next to the HTML report; environment info and four failure
  categories (product defect, test defect, broken, flaky).
- Auto fixture `allureLabels`: epic (UI/API), feature (spec file), story (describe), severity
  `critical` for `@smoke`, owner, project. API specs now import `test` from `tests/fixtures`.
- Page-object actions wrapped in boxed `test.step`s (`tests/pages/step.ts`), so reports show
  readable steps and failures point at the calling test line.
- CI: history downloaded from the published report before generating, `executor.json` with the
  run link, report uploaded as an artifact on every run and published from `main` by a new
  `allure-pages` job (`deploy-pages`). The owner set Pages → Source: GitHub Actions.
- `npm run test:report` locally; `docs/ALLURE.md`; README badge and link.

### Verified

- Chromium, Pixel and API locally: 171 passed, report generated with Behaviors (UI/API →
  features → stories), steps per test, environment. A deliberately failing test landed in
  "Product defects" with a screenshot and error context attached (test removed afterwards).

---

## 2026-11-29 · Owner feedback: confirm before leaving, explanations (branch `feat/quit-confirm-explanations`)

### Done

- **Leaving a round asks first:** the back button opens a modal `<dialog>` ("Leave this round?
  … its points will be lost") with "Keep playing" (focused, also Escape) and "Leave the round".
  Closing or reloading the tab mid-round triggers the browser's own `beforeunload` prompt.
- **Explanation after each answer:** `POST /api/rounds/:id/answers` now returns `explanation`
  (the question's explanation in the round language, or null) only with the result, never
  before. 2,909 questions have one; the quiz shows it as "Why: …" under the feedback.
- Plan revised with the owner (phases 7a–7c, film quotes dropped, test restructuring in 8).
- BUG-002 (web deployed before the API, `/overall` 404 for a few minutes) resolved itself once
  the API deploy finished; noted for phase 8's bug reports.

### Verified

- Vitest: explanation in the round language after a wrong answer, null without one, never in
  the round payload (fixture "general" questions got per-language explanations).
- Playwright API: every answer of a Polish round carries the oracle's explanation or null.
  E2E: dialog leave/keep/Escape, explanation shown and absent (answer response mocked, since
  which questions have explanations depends on the dataset). `--repeat-each=5`, Chromium,
  Pixel and API: 205 + 40 passed.

### Next

Phase 5: question formats.

---

## 2026-11-28 · Owner feedback: "All boards" ranks players (branch `feat/overall-leaderboard`)

### Done

- "All boards" listed every saved round, so a player who played 50 topics appeared 50 times.
  It now ranks **players**: one row per nickname (case-insensitive) with the **sum of their
  best score on each topic and themed quiz** and the number of topics played.
- New endpoint `GET /api/leaderboard/overall`; one SQL query (CTEs + window functions) shared
  by the SQLite and Postgres stores. `GET /api/leaderboard` without a filter is unchanged.

### Decision

- Best score per board, not every round: otherwise replaying the same easy topic would pile up
  points. Ties: more topics played first, then the nickname (stable order).

### Verified

- Store contract tests (both stores): summing best scores, case-insensitive grouping, latest
  spelling shown, limit, empty board. API test via `app.inject`.
- Playwright API: each nickname once, ranks 1..n, totals descending. E2E: three rounds of one
  player (one weaker replay) show as one row with best music + best general. Chromium, Pixel
  and API with `--repeat-each=5` (230 passed).

---

## 2026-11-28 · Owner feedback: play from the leaderboard (branch `feat/leaderboard-play`)

### Done

- The leaderboard screen always ends with a play button: "Play: <board>" starts a round of
  that topic or themed quiz (with the player's current settings); on "All boards" it leads
  home to pick a quiz. An empty board ("Be the first to play!") now has a way to actually play.

### Verified

- Playwright: empty topic board, themed-quiz board and "All boards"; Chromium + Pixel with
  `--repeat-each=5`.

### Next

Phase 5 (formats). Film titles in UA/PL as official release titles: planned as a content step
(see EXPANSION_PLAN, phase 7), sourced from Wikidata, not translated by guesswork.

---

## 2026-11-28 · Expansion phase 4½: deployment (branch `feat/deployment`)

### Done

- **Leaderboard store** (`apps/api/src/leaderboard-store/`): an interface with a SQLite
  implementation (local, tests) and a Postgres one (production, `DATABASE_URL`). Duplicate
  rounds are refused with `ON CONFLICT DO NOTHING`; ranks come from `ROW_NUMBER()` in both.
  The leaderboard service is async now; rounds stay in SQLite.
- **Render Blueprint** (`render.yaml`): free static site for the web app, free web service for
  the API in Frankfurt, health check, heap cap, CORS and API URL wired by name.
- **Web:** `VITE_API_URL` for an API on another host; after 4 s of loading the home screen
  explains that the free server is waking up.
- **CI:** a Postgres 16 service, so the Postgres store is tested on every push.
- `docs/DEPLOYMENT.md`: architecture, free-plan limits, and the owner's one-time steps.

### Decisions

- Render + Neon: both free without a card, Frankfurt for both (close to Wrocław, close to
  each other). Render's own free Postgres expires after 30 days, Neon's doesn't.
- Only the leaderboard moves to Postgres. The rest is rebuilt from the repository on start.

### Verified

- One contract suite for both stores (`leaderboard-store.test.ts`): 6 tests × 2 stores plus a
  restart test (entry survives a new API with an empty SQLite). Ran against a local
  Postgres 16; CI runs it against its service.
- The API started like production (Postgres, `/tmp` SQLite, heap cap): ~324 MB RSS, under
  the 512 MB limit; the table was created on start.
- Playwright: Chromium + API 101 passed; the new "waking up" test uses `page.clock` and a
  held route, `--repeat-each=5`.

### Next

Phase 5: question formats, order and matching first.

### Update: live

The owner created the Neon project (Frankfurt) and the Render Blueprint from `main`; both
services went live, a round was played and saved on the deployed site. Live link added to the
README: https://polyglot-quiz.onrender.com

---

## 2026-11-28 · Expansion phase 4: regions, difficulty, round length (branch `feat/regions-difficulty`)

### Done

- **Shared settings** (`packages/shared/src/settings.ts`): region preference (`auto`, `all`,
  `global`, `UA`, `PL`, `CE`, `EN`; auto follows the language), difficulty (`mixed`, `easy`,
  `medium`, `hard`), length 10/20/30/50, the 35% regional and 40/40/20 targets.
- **Selection:** a named region keeps its own and global questions and aims for 35/65
  (`quotaPick`, largest remainder, shortfall filled from the rest); Mixed orders each
  category's questions so every prefix follows 40/40/20 (`weightedInterleave`), so the
  difficulty mix never upsets equal category shares. Only Locals is strictly regional.
  Millionaire keeps its own sequence and ignores the difficulty setting.
- **API:** `/api/rounds` takes `region`, `difficulty`, `questionCount`, `avoidIds`; returns
  `repeatedCount`. `/api/catalog` counts under `region` and `difficulty` (cached per
  combination). A too-small pool is `422` naming the settings. Only standard rounds are
  ranked (mixed, default length).
- **Web:** collapsible "Round settings" panel with a one-line summary; region select with an
  explanation of what the region means; difficulty and length chips; all kept in
  localStorage. The selection bar offers "use questions from all regions" when the pool is
  too small, and says when a round won't be ranked. The browser remembers the last 500
  played questions; repeats are disclosed on the first question. The progress bar fits any
  length on one row.

### Findings

- Regional questions are thin (EN 2,022, UA 148, PL 172, CE 142 of 23,726 in English), so
  under "by language" most rounds are global with a regional third where it exists.
- Difficulty is 96% medium; Easy has 505 questions in EN/PL, Hard 402. Counts are shown
  honestly; calibration belongs to phase 7.
- First version applied the difficulty mix before the category balance and broke equal
  shares (a Vitest test caught it: history 6 / general 4); fixed by mixing inside categories.
- The first screenshot showed the open settings panel filling a phone screen before the
  categories; it is collapsed by default now, with a summary line.

### Verified

- Vitest: 170 API tests (+29: settings selection units, region/difficulty/length/repeats
  over the API) and 50 web unit tests (stored settings, recent ids).
- Playwright: new `round-settings.spec.ts`; oracle counts are region-aware
  (`questionCount(topic, lang, region = 'auto')`). Chromium, Pixel and API: 152 passed;
  new and changed suites with `--repeat-each=5`.

### Next

Phase 4½: deployment (hosted Postgres, free hosting, live link).

---

## 2026-11-27 · Expansion phase 3: categories, subcategories, themed quizzes (branch `feat/categories-collections`)

### Done

- **API:** `GET /api/catalog?lang=` lists the 31 categories with their subcategories (only
  those with playable questions in that language, with counts) and the 20 themed quizzes
  (count, round size, playable). Built once per language from an in-memory pool of question
  metadata (`QuestionPool`), so a round request no longer scans 24k JSON rows.
- **Rounds from three sources:** `topicId`, `selection` (`{ categories, subcategories }`,
  union) or `collectionId`; exactly one. Selection logic is pure and unit tested
  (`apps/api/src/content/selection.ts`): equal share per category (or per decade for
  Generations), redistributed only after a group runs out; Millionaire Challenge = 15
  questions with equal shares of easy/medium/hard, filled from the rest when a level is short,
  ordered easy → hard. Too small a pool is `422` with the available count.
- **Leaderboard:** a board per themed quiz (`?collectionId=`); a selection of exactly one
  whole category counts as that topic; any other mix is unranked and `POST /api/leaderboard`
  answers `422 Custom mixes are not ranked`.
- **DB v3:** rounds and entries can belong to a topic or a themed quiz (CHECK: exactly one
  board per entry). Migration v2 → v3 rebuilds the two tables and keeps all rows; v1 goes
  straight to v3.
- **Web:** new home: search (case- and accent-insensitive, also finds subcategories and opens
  their category), category toggles, expandable subcategory chips, collapsed list of 8 with
  "Show all (31)", a sticky selection bar (question count, ranked or not, Start), and the 20
  themed quizzes, which start at once. Quiz/result titles for mixes and quizzes; the result
  of a mix shows a note instead of the save form. The leaderboard screen uses one `<select>`
  with option groups (all / categories / themed quizzes) instead of 31 chips.
- **Content:** `content/subcategory_names.json`, 269 subcategory names in three languages,
  written for this phase (drafts, to proofread in phase 7).

### Decisions

- Thin categories are no longer disabled: they can be part of a mix. Start is disabled while
  the selection has fewer than 10 questions, with the real count.
- Custom mixes are unranked (see above); otherwise a player could pick the easiest
  subcategories and top a board.
- "Only Locals" has `requireRegionalSelection`; it plays from all regions until phase 4 adds
  the region setting.

### Verified

- Vitest: 141 API tests (new: catalog, selection/collection rounds, collection boards,
  v2 → v3 migration, every themed quiz playable in EN/PL on the real dataset) + 44 web unit
  tests (search normalization, selection toggling, board helpers).
- Playwright: home, leaderboard and catalog specs rewritten/added; chromium and Pixel run
  green, new suites run with `--repeat-each=5` (205/205). Screenshots checked in light and
  dark on a phone viewport; the first one showed the search field 180 px tall (a flex-basis
  meant for the nickname row) and the selection bar too tall, both fixed.
- Firefox/WebKit browsers can't be downloaded in this environment; CI runs them.

### Plan revised with the owner

New phase order in `EXPANSION_PLAN.md`: 4 → 4½ deployment → 5 formats (order/matching first,
map last) → 6a modes without Multiplayer → 7 Ukrainian proofreading (first batch early) →
8 QA showcase (Allure, axe, visual regression, bug reports) → 9 → 10 → 6b Multiplayer
(optional). Reasons are written next to the table.

### Next

Phase 4: language and region as separate settings, difficulty (Easy/Medium/Hard/Mixed),
sampling policy for regions. Then deployment.

---

## 2026-11-27 · Expansion phases 1–2: analysis and content import (branch `feat/content-import`)

Plan, findings and decisions: [`EXPANSION_PLAN.md`](EXPANSION_PLAN.md). Counts:
[`CONTENT_REPORT.md`](CONTENT_REPORT.md).

### Done

- **Phase 1 (analysis):** read the archive (spec, data, policies, audit, review files) and
  profiled the data. Owner decisions taken on three conflicts/choices (leaderboard kept,
  drafts without known problems served, MIT + CC BY-SA 4.0).
- **Content in the repo:** `content/` holds the archive (per-category JSONL, gzip, 7.7 MB;
  the aggregate `questions_main.jsonl` deliberately not imported, as instructed), review
  files, policies, sources and license notices, plus `legacy/questions.jsonl` (the 45
  questions of milestones 0–2 converted to the dataset schema) and
  `migrations/legacy-duplicate-map.json`.
- **Importer** (`apps/api/src/content/`): reads and validates every record against a shared
  Zod schema (`packages/shared/src/content.ts`), checks structure the schema can't (answer
  key ↔ options, same option ids in every language, order/matching shape), detects exact
  duplicates, applies review flags and decides **per language** whether a record is served.
  1 second for 24,301 records. `npm run content:report` writes `docs/CONTENT_REPORT.md`.
- **Database v2:** categories and questions of any format (payload as JSON); content synced
  on startup when its hash changes, upserting so played rounds keep working; questions that
  leave the content are marked unserved, never deleted. **Migration from v1** keeps rounds
  and leaderboard entries: topic ids → category ids, retired question ids → kept ids,
  option letters → content option ids.
- **API:** topics are now the 31 categories, with the number of questions playable in the
  requested language; rounds use the six single-answer formats; an option id that isn't one
  of the question's options is `400`; true/false shows True first.
- **Web:** 31 topic cards with icons; a topic that can't fill a round in the current
  language is disabled and says how many questions it has.
- **Licenses:** `LICENSE` (MIT, code), `content/LICENSE.md` (CC BY-SA 4.0, attribution and
  change notice).

### Decisions

See the decision table in `EXPANSION_PLAN.md`. The important one made under the owner's
rule: Ukrainian machine translation of the `OPEN-*` records is a known problem, so those
21,416 records are served in English and Polish but not in Ukrainian (2,866 served in UK).

### Bugs and surprises found while testing

- **False duplicates (fixed):** the first duplicate key (prompt + correct answer) reported
  285 duplicates, the archive's audit said 0. All 285 were order/higher-lower/matching
  questions sharing a generic prompt ("Which came first?") with different options. The key
  now includes the option set; a regression test covers it. Result: 0, matching the audit.
- **Oracle ambiguity (fixed):** the same generic prompts made the Playwright oracle unable
  to identify a question by its text; it now matches prompt + shown options.
- **Hidden assumptions in tests (fixed), found with `--repeat-each=5`:** tests assumed four
  options; true/false and higher/lower have two, so they failed only when such a question
  was drawn. Same lesson as BUG-001: random content needs repeated runs.
- **Leak check (fixed):** "no correct answer in the payload" was checked with `/correct/i`,
  which real question texts can contain; it now checks for answer-key fields.
- **Translation quality in the dataset:** some unflagged imported Ukrainian is broken (see
  finding 1). For 8 duplicate pairs this decided which record to keep.

### Verified

- `format:check`, `lint`, `typecheck`: clean.
- Vitest: 136 passed (104 API incl. full-content checks and the v1→v2 migration, 32 web).
- Playwright locally (`api`, `chromium`, `mobile-chrome`) against the full content: all
  passed; UI suites repeated 5× in parallel: 330/330.

### Next

Phase 3: category browser (search, multi-select, subcategories) and the 20 themed quizzes
from `content/collections.json`.

---

## 2026-11-27 · Milestone 2: leaderboard (branch `feat/leaderboard`)

### Done

- **API:**
  - `POST /api/leaderboard` `{ roundId, nickname }` → `201 { entry }` with the entry's rank in
    its topic (also when it's outside the top 10). **Score, correct answers and topic are read
    from the finished round on the server**; the request is a strict contract, so a client
    that sends its own `score` gets `400`.
  - `GET /api/leaderboard?topicId=&limit=` → top 10 (or `limit` ≤ 10) for a topic, or across
    all topics without `topicId`. Order: score ↓, then earlier submission, then id.
  - Rules: unknown round `404`, unfinished round `409`, one entry per round `409` (also a
    `UNIQUE` constraint in the DB), unknown topic `404`, bad `limit` `400`.
  - Nickname: 2–20 characters after trimming; letters of any script (Ukrainian and Polish
    work), digits, space, `_ - .`; markup and emoji are rejected. One shared Zod schema for
    API and UI.
- **Web:**
  - Result screen: "Save your result" form (label, hint, inline validation with a reason in
    the player's language, `aria-invalid`), then "Saved! Your rank: N" and the topic's top 10
    with the player's row highlighted (`aria-current`, "(you)"). If the player isn't in the
    top 10, their row is added below a dashed separator.
  - Nickname remembered for the next round (localStorage).
  - Leaderboard screen from home: "All topics" + per-topic filters, empty and error states.
- **Tests:**
  - Vitest API (+27): saving, strict contract (no client score), unfinished/duplicate/unknown
    rounds, 6 invalid nicknames, 6 valid ones incl. Cyrillic and Polish letters, ordering
    incl. a tie broken by submission time (fake clock), topic separation, top-10 cut with the
    real rank of the 11th, limits, empty board.
  - Vitest web: nickname error reasons.
  - Playwright API: save + server score, rank ↔ board position, client score rejected,
    409s, 4 bad nicknames, **order and rank invariants on every board**, limit, bad queries.
  - Playwright UI: save and see own highlighted row, validation and fix, nickname
    remembered, own entry outside the top 10 (mocked API), save failure, leaderboard screen
    (open, filter, back), empty and error states, Polish labels.
  - New: `LeaderboardPage` page object, `QuizApi` fixture to set up state over HTTP,
    `uniqueNickname()`.

### Decisions

- **Score comes from the server, never from the client.** The only things the player
  sends are the round id and a nickname. This is the main security rule of the feature and
  has tests on both levels.
- **Shared server in black-box tests:** all Playwright tests and workers talk to one API
  process, so the leaderboard fills up during a run. Tests therefore use unique nicknames
  and check invariants (sorted, consecutive ranks, rank = position) instead of exact
  contents. Exact orderings are tested where the DB is private: Vitest with `:memory:`.
- **Ties** go to whoever submitted first: simple to explain and deterministic.
- No profanity filter in v1 (would need a word list per language); noted for v2.

### Verified

- `format:check`, `lint`, `typecheck`: clean.
- Vitest: 114 passed (82 API, 32 web).
- Playwright locally (`api`, `chromium`, `mobile-chrome`): 102 passed; new suites repeated 5×
  in parallel: 160/160.
- Screenshot: `docs/screenshots/result-leaderboard.png`.

### Next

1. Merge PR #1 and this PR into `main`.
2. Deployment: Postgres + free hosting, live link in the README.
3. Accessibility checks with `@axe-core/playwright` (`@a11y`).
4. More questions (target 30 per topic).

---

## 2026-11-27 · Milestone 1: questions and playable rounds (branch `feat/quiz-rounds`)

### Done

- **Question bank:** 45 questions (15 per topic) in UA, EN and PL, in
  `apps/api/src/db/seed/questions.ts`. Facts only, neutral wording, no lyrics. Stored in SQLite
  (`questions`, `question_texts`, `question_options`) and seeded when the table is empty.
  Topics now report `questionCount`.
- **Rounds API:**
  - `POST /api/rounds` `{ topicId, lang, seed? }` → `201`: 10 random questions from the topic,
    options shuffled, **no correct answers** in the payload (`strictObject` contract).
  - `POST /api/rounds/:id/answers` `{ questionId, optionId | null }` → correct/timed-out,
    the correct option id, points, running score, `finished`. `null` = timer ran out.
  - `POST /api/rounds/:id/next` → `204`: starts the timer for the next question.
  - `GET /api/rounds/:id` → summary (score, correct count, progress, finished).
  - Rules: answers in order; one answer per question (`409`); question outside the round
    (`400`); unknown round (`404`); finished round (`409`); `next` only once per question
    (`409`), so it can't reset a running timer.
  - **Server-side time limit:** 20 s + 2 s grace for network delay; a late answer counts as a
    time-out even if correct. The clock is injectable (`buildApp({ now })`).
  - **Seeded RNG** (Mulberry32 + Fisher–Yates) so a seed reproduces the round exactly.
- **Web:** quiz screen (A + C design): progress "levels", score, 20 s timer that turns red in
  the last 5 s, question card, 4 answers, feedback (correct / wrong + correct answer /
  time's up), Next / See result. Result screen with points (plural forms in UA/PL), correct
  count, verdict, Play again, Back to topics. Language switcher hidden during a round. Error
  states for failed round start and failed answer submit.
- **Tests:**
  - Vitest API: rounds (creation, seeds, language, validation, scoring, full round, order and
    duplicate rules, time limit with a fake clock incl. the exact grace boundary, `next` rules,
    summary, finished round), question-bank quality (unique ids, ≥10 per topic, texts in all
    languages, no duplicate options, correct answers spread over a–d), RNG/shuffle.
  - Vitest web: countdown math, option states after an answer.
  - Playwright API: round contract per language, no answer leak, seed reproducibility,
    4 invalid inputs, full perfect round, time-out, 409s, 404.
  - Playwright UI: perfect round → 1000 points, wrong answer marked + correct revealed, next
    question resets state, zero-point round + Play again, quit, **timer with `page.clock`**
    (countdown, time-out, pauses on feedback, restarts per question), Polish round,
    keyboard-only play, start failure and answer failure (mocked with `page.route`).
  - New page objects `QuizPage`, `ResultPage`; `tests/data/questions.ts` is the test oracle
    (correct answers from the seed data).

### Decisions

- **Explicit `next` endpoint** instead of measuring from the previous answer: otherwise
  time spent reading the feedback would count against the next question.
- **2 s grace** on the server limit: the browser's timer and the server's clock never agree
  exactly; without grace an answer clicked at 19.9 s could be rejected.
- **Optional `seed` in the request** makes API and E2E tests deterministic. Known trade-off:
  a player could replay a known seed. Acceptable for a portfolio game; candidate for v2
  (only allow it in a test environment).
- **Scoring:** 100 points per correct answer, no speed bonus yet (keeps the server rules
  simple and the expected values obvious in tests).

### Bugs found while testing

- **Test race (fixed):** `QuizPage.questionText()` used `textContent()`, which doesn't
  auto-wait, so it sometimes read the home heading or the previous question mid-transition.
  Now it waits for an enabled answer button first.
- **Flaky locator (fixed), found with `--repeat-each=5`:** answers were located with
  `hasText`, a case-insensitive substring match over the whole button. The letter badge is
  part of the button text, so "A" + "Go" = "AGo" matched the answer "Ag" (strict-mode
  violation in ~10% of runs, depending on shuffle). Fix: match the answer text exactly.
  Logged as [BUG-001](bug-reports/BUG-001-answer-locator-substring-match.md).
- **UI (fixed):** the letter badge on a wrong answer kept its neutral color.

### Verified

- `format:check`, `lint`, `typecheck`: clean.
- Vitest: 80 passed (55 API, 25 web).
- Playwright locally (`api`, `chromium`, `mobile-chrome`): 70 passed; UI suite repeated 5× in
  parallel (4 workers): 230/230.
- Screenshots of the quiz screen in light and dark themes: `docs/screenshots/`.

### Next

1. Leaderboard: `POST /api/leaderboard` (nickname + finished round id, score taken from the
   server, not the client), `GET /api/leaderboard?topicId=`, screen after the result.
2. More questions (target 30 per topic) and an admin API in v2.
3. Accessibility checks with `@axe-core/playwright` (`@a11y` tag).
4. Deployment (Postgres + free hosting) and a live link in the README.

---

## 2026-11-27 · Milestone 0: project skeleton

### Done

- **Monorepo** with npm workspaces: `packages/shared`, `apps/api`, `apps/web`, `tests`.
  Shared tooling at the root: TypeScript (strict), ESLint (flat config, typescript-eslint,
  react-hooks), Prettier, `.nvmrc` (Node 22), `.env.example`.
- **Shared contracts** (`@pq/shared`): supported languages (`uk`, `en`, `pl`), topic schemas,
  the API error format and the health response, all as Zod schemas with inferred types.
- **API** (`@pq/api`, Fastify 5):
  - `GET /api/health` → `{ status: "ok" }`
  - `GET /api/topics?lang=uk|en|pl` → the three v1 topics translated; `400` with a `details`
    entry for `lang` when the language is missing or unsupported; JSON `404` for unknown routes.
  - SQLite via built-in `node:sqlite`; schema + seed applied on startup; `:memory:` in tests.
  - `buildApp()` builds the app without listening, so tests use `app.inject()`.
- **Web** (`@pq/web`, React 19 + Vite 8): home screen in the chosen "A + C" design:
  language switcher (UA/EN/PL), dark/light toggle, topic cards loaded from the API,
  Start button enabled after a topic is picked (gameplay comes next, so it shows a notice).
  Language and theme are remembered in localStorage; the language falls back to the browser's,
  the theme to the OS setting. Loading and error-with-retry states.
- **Tests**
  - Vitest, web: language detection, theme resolution, and locale-file checks (same keys in
    every language, every plural form each language needs, no empty strings).
  - Vitest, API: topics in every language, validation errors, 404 format, config parsing.
  - Playwright API project: health, topics contract per language, same ids across languages,
    4 invalid-query cases, 404 format.
  - Playwright UI: home screen, topic selection, Start, every starting language, switching
    language + persistence after reload, selection kept across language switch, dark mode +
    persistence, error + retry using a mocked failing response (`page.route`).
  - Page Object `HomePage`, custom fixtures with `uiLang` / `uiTheme` options, and a `text()`
    helper that reads UI copy from the app's own locale files.
- **CI** (GitHub Actions): job 1: format check, lint, typecheck, Vitest; job 2: Playwright on
  Chromium, Firefox, WebKit, Pixel 7 and iPhone 15 viewports, HTML report uploaded as an artifact.

### Decisions

- **TypeScript pinned to ~6.0**: TS 7 is out, but typescript-eslint supports `<6.1`.
- **`node:sqlite` instead of better-sqlite3**: no native build step locally or in CI.
  It prints an experimental warning, silenced in the start scripts. Postgres comes with deployment.
- **Zod validation inside handlers** (instead of Fastify JSON Schemas) so the API and the tests
  share one source of truth; one error handler maps `ZodError` to `400`.
- **Locale-driven tests**: element names come from the locale JSON, so a translation change
  doesn't break tests and the same flow can run in every language.
- **Region topic** is scoped to Poland, Ukraine and Central Europe (assumption; easy to change
  in `apps/api/src/db/seed/topics.ts`).

### Verified

- `npm run format:check`, `npm run lint`, `npm run typecheck`: clean.
- `npm test`: 26 Vitest tests passed (9 web, 17 API).
- Playwright: 30 passed locally on projects `api`, `chromium`, `mobile-chrome` (installed Chrome).
  Firefox, WebKit and mobile Safari run in CI only.
- Screenshots of the home screen (light/dark, Pixel 7): `docs/screenshots/`.

### Incident (fixed)

The first CI run failed at typecheck. `.gitignore` had `data/` (meant for the SQLite folder),
which also ignored `tests/data/` (the i18n helper), so that file never reached GitHub. Locally
everything passed because the file existed on disk. Fix: scope the rule to `/data/` and
`apps/api/data/` (same in the ESLint and Prettier ignores), then verify on a clean clone with
`npm ci`. Lesson: CI on a clean checkout catches what local runs hide.

### Next

1. Questions: DB tables + seed (~15 per topic per language), `POST /api/rounds` (start a round:
   10 shuffled questions **without** correct answers), `POST /api/rounds/:id/answers`
   (server-side check), seeded RNG for deterministic tests.
2. Quiz screen: question card, 4 answers, 20 s timer (tested with `page.clock`), feedback,
   result screen.
3. Leaderboard API + screen.
4. QA docs: fill in the test plan, first manual test cases, first bug reports.
