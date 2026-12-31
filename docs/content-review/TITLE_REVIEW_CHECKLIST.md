# Independent review: Ukrainian and Polish titles of films, series and books

The instructions each independent title reviewer gets (phase 7a, owner's decision of
2026-12-31). Decisions are stored in `content/titles/decisions.json` (`by: reviewer`).

Quiz questions name films, series and books by their English titles. In Ukrainian and Polish
translations a work must carry the title it was released or published under in Ukraine /
Poland, or keep the original when it has none there. Automatic sources settled most titles;
you decide the ones they could not. Do not edit any repository file.

## Input

JSONL, one title per line:

- `title`, `kinds` (what the questions call it), `yearsInQuestions`, `questions` (up to two English
  prompts that use the title), `why` (why it is undecided);
- `work`: the Wikidata item matched (best known with that English title), `matchedByAlternativeName`
  (true = found through another English name: check it is really the work meant);
- `uk`, `pl`: what the sources give for that work — `article` (Ukrainian/Polish Wikipedia article
  title), `label` (Wikidata label), `imdb` (IMDb titles for Ukraine/Poland), `kinoteatr`
  (kino-teatr.ua, Ukrainian), `settled` (already agreed by two sources; keep unless clearly wrong);
- `otherWorks`: other works with the same English title, with their Wikidata id, year and UA/PL titles.

## Decide, for each line

1. **Which work** the questions mean (use the prompts, years, kinds). If it is one of `otherWorks`,
   use that work's titles. If the matched work is clearly not the one meant and you can't tell
   the right one, answer `unsure`.
2. **The Ukrainian and the Polish title**, each one of:
   - a title the sources give: the release/publication title as you know it. When sources
     disagree, the Wikipedia article usually follows the official title; IMDb often lists
     alternative or TV titles, and older IMDb entries for Ukraine may be unofficial;
   - Polish `null` = keep the original English title (no Polish release title, or the work was
     released there under its original name, e.g. many Polish releases keep English titles);
   - Ukrainian: never `null` for a real film, series, cartoon or book (owner's decision of
     2026-12-31). With no official Ukrainian title, write a faithful Ukrainian translation of the
     title and start the note with "translated:". `null` only for something that is not a work;
   - a title no source gives, only if you are sure it is the official one (set `ownKnowledge: true`).
     A Ukrainian title must be Ukrainian (not Russian), in Cyrillic, unless the work kept its Latin
     name in Ukraine (then `null`). Write titles exactly as released (capitalization as in Ukrainian
     or Polish usage, no quotes, no year).
3. If you cannot decide with reasonable confidence: `"verdict": "unsure"` and say why.

## Output

A JSONL file (path below), exactly one line per input line, in input order:
`{"title": "...", "verdict": "decided" | "unsure", "work": "Q…" | null, "uk": "…" | null,
  "pl": "…" | null, "ownKnowledge": false, "note": "short reason"}`
Notes in English. When done, reply with counts (decided, unsure, ownKnowledge) and up to five
patterns you saw.
