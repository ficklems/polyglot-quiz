# Independent review: people's names in Ukrainian Cyrillic

The instructions each independent reviewer gets for name edits (owner's decision of
2026-12-31: in Ukrainian, names of real people are written in Cyrillic, as Ukrainian Wikipedia
writes them; rappers and DJs keep their names as in the original; bands, songs, albums, brands
stay in the original). The result is
stored in `content/review/edits/<file>.json`.

## Input

JSONL, one edited record per line: `{id, category, changes: [{field, before, after, en}]}`:
each changed field as it is served now (`before`), as edited (`after`) and in English (`en`).

## Check every row

1. **Only names changed.** Apart from people's names (and the grammar a Cyrillic name needs,
   e.g. «з» → «із», a declined ending) the text is identical. Nothing else reworded, no fact,
   number or answer changed.
2. **Real people only.** Singers, actors, writers, scientists, athletes, politicians, any real
   person, including stage names of solo performers (Мадонна, Прінс). Bands and groups — also
   duos named after people (Simon & Garfunkel, Peter & Gordon) — songs, albums, films, books,
   brands, companies, fictional characters stay as they were.
3. **Spelling.** As Ukrainian Wikipedia writes the person (Майкл Джексон, Тейлор Свіфт, Фредді
   Мерк'юрі, Леді Гага); Latin only where Ukrainian Wikipedia keeps it (50 Cent, The Weeknd,
   Jay-Z). Otherwise standard Ukrainian transliteration. The same person spelled the same way.
4. **Grammar.** Masculine names declined to fit the sentence («альбом Майкла Джексона»);
   feminine names in a consonant not declined («пісня Тейлор Свіфт»); options in the nominative.
5. **No hint at the answer.** The options of a question must not mix Latin and Cyrillic people's
   names so that one option stands out (e.g. only the correct answer converted), and a real name
   among invented ones must not stand out by its script.
6. **Nothing broken.** No two identical options, no stray Latin letters inside Cyrillic words.

## Output

JSONL at the path given, one line per input row, in input order:
`{"id": "...", "verdict": "ok"}` or
`{"id": "...", "verdict": "fix", "severity": "error" | "minor", "problems": ["…"],
  "suggestion": {"<field>": "full corrected text", ...}}` where `<field>` is exactly the `field`
value of the change (e.g. "prompt", "options o2", "explanation"). Problems in English. When done,
reply with counts (ok, error, minor) and up to five patterns.
