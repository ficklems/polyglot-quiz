# Independent review: Ukrainian translations of quiz questions

The instructions each independent reviewer gets (phase 7b, owner's decision of 2026-12-31). The
result of a review is stored in `content/review/translations/<file>.json`.

You are an independent reviewer. Someone else translated these quiz questions into Ukrainian;
you did not see how. Check every row and report what is wrong. Do not edit any repository file.

## Input

A JSONL file, one question per line:
`{id, type, correctOptionId, en: {prompt, options}, pl: {prompt, options}, uk: {prompt, options}}`.
`options` maps option ids (o1, o2 …) to texts. English is the source; Polish is a reviewed
translation you can use to confirm the meaning. `uk` is what you review.

## Checklist (every row)

1. **Meaning.** The Ukrainian prompt and every option say the same as the English (and Polish):
   no fact changed (names, years, numbers, places), nothing lost or added, the question still has
   exactly one right answer (`correctOptionId`) and does not become ambiguous.
2. **Options match by id.** `uk.options.oN` is the translation of `en.options.oN`.
3. **Names.** Real people's names (singers, actors, writers, any real person, also stage names
   of solo performers) are in **Ukrainian Cyrillic**, as Ukrainian Wikipedia writes them, and
   declined to fit the sentence («альбом Майкла Джексона», «пісня Тейлор Свіфт»); Latin only
   where Ukrainian Wikipedia keeps it (50 Cent). Rappers and DJs keep their names exactly as in
   English (stage and real names). Bands and groups (also duos named after people),
   songs, albums, singles and brands stay exactly as in English, in Latin letters; song and album
   titles are in «…». Generic words (rock, jazz, guitar, Grammy award) are translated. Options
   must not mix Latin and Cyrillic people's names so that one stands out.
4. **Fixed options.** True/False → «Правда» / «Неправда»; Yes/No → «Так» / «Ні», and a yes/no
   prompt is phrased as a question.
5. **Ukrainian language.** Correct spelling and grammar (cases, agreement, verb aspect), natural
   modern Ukrainian, no russisms or calques from Russian or English (e.g. «приймати участь» →
   «брати участь», «на протязі» → «протягом», «являється» → «є»), Ukrainian quotes «…»,
   apostrophe ʼ or ' used correctly, correct capitalization.
6. **No giveaway.** The Ukrainian wording must not reveal the answer more than the English does
   (e.g. a gender or case ending that only fits one option, an option repeated in the prompt).
7. **Terminology.** Music terms used as a Ukrainian speaker would (сингл, альбом, гурт for a band,
   платівка, хіт-парад, чарт …).

8. **Source facts.** If the English itself is wrong (a wrong answer key, a false statement in
   the prompt), report it as an `error` with a problem starting "SOURCE FACT" and an empty
   suggestion: no wording can fix it, and the record is quarantined
   (`content/review/project_quarantine.jsonl`).

## Output

Write a JSONL file (path given below), exactly ONE line per input row, in input order:

- clean row: `{"id": "...", "verdict": "ok"}`
- row with problems:
  `{"id": "...", "verdict": "fix", "severity": "error" | "minor", "problems": ["…"],
"suggestion": {"prompt": "…", "options": {"o2": "…"}}}`
  `error` = wrong meaning, wrong fact, translated name, ambiguity, giveaway, grammar mistake;
  `minor` = style or a more natural wording. In `suggestion` give only the fields you would
  change, with the full corrected text of each field.
  Write problems in English. Be strict but do not invent problems: if a row is fine, say ok.
  When done, reply with: rows reviewed, ok count, error count, minor count, and up to 5 patterns
  you saw repeatedly. No other output is needed.
