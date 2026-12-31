# Translating imported questions into Ukrainian

Instructions for whoever translates a batch (phase 7b). The result is reviewed independently
(`TRANSLATION_REVIEW_CHECKLIST.md`), spellchecked, and the owner checks a random sample.

## What to translate

Each input row has the English prompt and options (the source) and the Polish (a reviewed
translation, to confirm the meaning). Write the Ukrainian prompt and every option, keeping the
option ids. The answer must stay exactly the same.

## Rules

1. **Meaning first.** Same facts, nothing added or lost, still exactly one right answer.
2. **People's names in Ukrainian Cyrillic** (owner's decision, 2026-12-31): singers, actors,
   directors, writers, scientists, athletes, politicians, any real person, spelled as in Ukrainian
   Wikipedia (Майкл Джексон, Тейлор Свіфт, Мадонна) and declined to fit the sentence («альбом
   Майкла Джексона»); keep Latin only if Ukrainian Wikipedia does (50 Cent). Options stand alone:
   nominative. **Rappers and DJs are the exception:** their stage and real names stay exactly as in
   the original (Eminem, DJ Screw, Jay-Z), not declined (owner's decision of 2026-12-31).
3. **Original names stay as they are:** bands and groups (also duos named after people), songs,
   albums, singles, brands, companies. Song and album titles go in «…». Fix an obvious spelling
   error of the English archive (Creedance → Creedence) when the Polish has it right.
4. **Films, series, cartoons and books are always in Ukrainian** (owner's decision of 2026-12-31):
   use the Ukrainian title given in the row's `titles` (approved titles). If a work has no title
   there, use its official Ukrainian title (Ukrainian Wikipedia, kino-teatr.ua, publishers) or,
   when it has none, translate the title faithfully, and say so in a note. Keep the original only
   where Ukrainian would break the question (it asks about the spelling, or the options differ
   only in English wording), with a note.
5. **Place names and generic words are translated** (Ліверпуль, капоейра, «Греммі» за найкращий
   новий виконавець). Foreign [g] is «г» (Греммі, Гренландія, Чикаго: Правопис 2019, § 122);
   «ґ» is allowed only in people's names, and there we follow Ukrainian Wikipedia.
6. **Fixed options:** True/False → «Правда» / «Неправда»; Yes/No → «Так» / «Ні», with the prompt
   phrased as a question.
7. **No hints.** Don't let grammar reveal the answer: no feminine «співачка» when options include
   men, no case ending that fits one option only; use «Хто…?», «Кого…?», «зірка», «виконавець».
8. **Natural modern Ukrainian:** no russisms or calques («брати участь», «протягом», «є», not
   «приймати участь», «на протязі», «являється»), Ukrainian quotes «…», apostrophe ’.
9. **Skip** a row built on lyrics or film quotes, one that needs audio or a picture, and one whose
   English is factually wrong (say "SOURCE FACT" and why).

## Output

JSONL, one line per input row, in input order:
`{"id": "...", "prompt": "...", "options": [{"id": "o1", "text": "..."}, ...]}` or
`{"id": "...", "skip": "reason"}`.
