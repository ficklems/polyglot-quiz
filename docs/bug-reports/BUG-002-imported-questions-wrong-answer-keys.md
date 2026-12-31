# BUG-002: Imported questions with wrong answer keys or wrong facts

| Field       | Value                                                                                                                                                                             |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Severity    | High (a player who knows the answer is marked wrong)                                                                                                                              |
| Priority    | P2                                                                                                                                                                                |
| Status      | Fixed (records quarantined; corrected versions not written yet)                                                                                                                   |
| Component   | Content (`content/questions/music.jsonl.gz`, imported OpenTriviaQA records)                                                                                                       |
| Environment | Content as of 2026-12-31, all languages                                                                                                                                           |
| Found by    | Translators, independent reviews and fact checks of the Ukrainian translations (`content/review/translations/music-001.json`) and of the titles (`content/titles/decisions.json`) |

## Steps to reproduce

1. Start a Music round in English or Polish until one of the records below comes up (or look
   them up by id in `content/questions/music.jsonl.gz`).
2. Answer with the historically correct option.

## Expected result

The correct option is accepted, and the prompt states only true facts.

## Actual result

| Record                      | Problem                                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------------------- |
| `OPEN-20a34e92d3bbe62c716f` | Keyed "Ritchie Valens"; Waylon Jennings gave his seat to The Big Bopper (o2 and o4 are the same person) |
| `OPEN-27048a16a368e95b7adc` | "… is not a song by Green Day" keyed True; it is a Green Day song                                       |
| `OPEN-00a6c98e374d079b59e7` | "Dishonorably discharged" keyed True; Jerry Garcia is reported to have had a general discharge          |
| `OPEN-01a1f369f1d60e383f2b` | Prompt says Axl Rose was born William Bailey; he was born William Bruce Rose Jr.                        |
| `OPEN-0d9e7e3c5824226e9cbc` | Prompt calls Pilot a U.S. group; the band was Scottish                                                  |
| `OPEN-51380e3359db0103e94b` | Says "Man Beast" is from 1951 (it is from 1956) and keys "No" although Rock Madison starred in it       |
| `OPEN-2c81ef9c96e0c77614a0` | Says Orhan Pamuk won the Nobel Prize for "Snow"; it was for his work as a whole                         |

### Found in the music-002 batch (2026-12-31)

Flagged by a translator or reviewer and confirmed by an independent fact check with sources
(`/content/review/project_quarantine.jsonl` keeps each piece of evidence):

| Record                      | Problem                                                                                           |
| --------------------------- | ------------------------------------------------------------------------------------------------- |
| `OPEN-07704d5c4c93fa935c1e` | Two right answers: What movie features a hit song by Bryan Adams?…                                |
| `OPEN-2b58277b821177ffb52f` | False fact in the prompt: The song "Gypsies, Tramps and Thieves" was the first ever #1 U.S. hit … |
| `OPEN-009ebb1ff1cd4cb41edb` | Wrong answer key: Who wrote the libretto for the opera "Aida"?…                                   |
| `OPEN-04311dff1ff901ecece8` | Two right answers: What made Wilbur Sweatman, a New York-based jazz musician, famous in j…        |
| `OPEN-066aa3c708083ea42370` | False fact in the prompt: Which famous American wrote the song "A Hard Rain's A-Gonna Fall" at t… |
| `OPEN-06d0f04a1c96c42632dc` | Wrong answer key: Who was the first woman to rule a nation in recorded history?…                  |
| `OPEN-0e5f25607797f1901c73` | False fact in the prompt: Which band's single "Heart and Soul" reached number four on the U.S. c… |
| `OPEN-27bc97e35bffa4b52fa1` | Wrong answer key: Which country singer originally recorded the song "Picture" with Kid R…         |
| `OPEN-28f00ac1bb5e33d374e1` | False fact in the prompt: Which song was ranked number one in the December 9, 2004, Rolling Ston… |
| `OPEN-2cfc5f605cb79e82a8cd` | False fact in the prompt: Which country artist made his debut in 1981 with the album "Unwound" a… |
| `OPEN-2d05141e7dd2267a976f` | Wrong answer key: Was "Headquarters" the first album released by The Monkees in which th…         |
| `OPEN-2d644dde491f9588cc56` | False fact in the prompt: Which band released "Whatcha Gonna Do?" in 1976, a single from their a… |
| `OPEN-2fea0f41cf9463711b7b` | Two right answers: At the end of the 1980s, what title was bestowed upon Michael Jackson?…        |
| `OPEN-394fe7d4a9375eeae872` | False fact in the prompt: In the early 1960s, John Hammond signed a Canadian-born baritone singe… |
| `OPEN-39e262a3536fea6810c0` | False fact in the prompt: He is often cited as the ideal rock drummer and was known as "Bonzo." … |

### Found in the film-001 batch (2026-12-31)

Flagged by a translator and confirmed by an independent fact check (web search) or by the
independent reviewer:

| Record                      | Problem                                                                                                                                      |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `OPEN-065e8271143763b529a4` | Wrong answer key: Bud Fowler played professionally from 1878 (SABR Games Project 'May 17, 1878: Bud Fowler becomes the first Black player in |
| `OPEN-13482d07d3c008cbac21` | Wrong answer key: 'The Artist' (2011), a silent film, won Best Picture at the 84th Academy Awards in 2012 (Wikipedia 'The Artist (film)'; NP |
| `OPEN-16c480519aa7f8553565` | False fact in the prompt: Downey's Palm Springs arrest (Merv Griffin's hotel, cocaine) was over Thanksgiving weekend in November 2000 (Salon |
| `OPEN-1d6bd4bd245e814d9393` | Options do not answer the question: Roth's 'nothing to do with business' speech is about the killing of Moe Greene (Wikipedia 'Hyman Roth',  |
| `OPEN-28941509ddfc1defabbe` | Options do not answer the question: The character is Travis Bickle (Wikipedia 'Travis Bickle'; IMDb tt0075314). The options are all film tit |
| `OPEN-2d3a3d9bebfc1ba4f023` | False fact in the prompt: At the 1980 (52nd) Academy Awards, Duvall was only nominated for Best Supporting Actor for 'Apocalypse Now'. Melvy |
| `OPEN-2de37979bb34b10f9cb0` | False fact in the prompt: 'David and Bathsheba' was a box-office success, listed as the top-grossing film of 1951 with about $7 million in U |
| `OPEN-349d380a741562f64548` | False fact in the prompt: Sarandon and Robbins met on 'Bull Durham' and became a couple in 1988. Their 2009 split was reported as the end of |
| `OPEN-3677db4932099a065cb5` | False fact in the prompt: Orin Scrivello comes from the 1982 stage musical and its 1986 film adaptation, in which Steve Martin played him (W |
| `OPEN-3d1035b3331c4ddac6b7` | Wrong answer key: World Series games ended in ties in 1907, 1912 and 1922. The last was Game 2 of 1922, Giants v Yankees, 3–3, called after  |
| `OPEN-3fa0dc7dfe089016bdb4` | Wrong answer key: Stella Adler was born in New York City in 1901 and died on 21 December 1992 in Los Angeles (Wikipedia 'Stella Adler'; IMDb |
| `OPEN-413fe645f9a55037960c` | False fact in the prompt: Burton (born in Pontrhydyfen, Wales; O'Brien in 'Nineteen Eighty-Four'; married Elizabeth Taylor twice) received s |
| `OPEN-06cb8be42eaa00ae4345` | SOURCE FACT: the prompt says Chaplin signed the $1,000,000 contract shortly after arriving in the US in 1910; he signed it with First Nation |
| `OPEN-146cfe99cd30032df2b9` | SOURCE FACT: Moses Malone played 21 professional seasons, only 19 of them in the NBA (2 in the ABA). The '21 seasons in the NBA' clue actual |
| `OPEN-1b78e9981d2281021716` | SOURCE FACT: the English places the decommissioning in the "Star Trek" television series, but the Enterprise NCC-1701 is decommissioned (and |
| `OPEN-257aefaa4f92804aeb95` | SOURCE FACT: the English names no show or film, so «Frank» is undefined and the question cannot be answered or checked (the translator noted |

### Found in the film-001 title update (2026-12-31)

| Record                      | Problem                                                                                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `OPEN-3646b0ee08ee43003648` | The correct option is "The Gunfighter", the film's own title, not a character (Gregory Peck plays Jimmy Ringo); the other options mix titles and names. |

### Found in the traditions-001 batch (2026-12-31)

Flagged by translators and confirmed by an independent fact check with web search, or by the
independent reviewer:

| Record                      | Problem                                                                                                                                                  |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `OPEN-0e221e14aca504ea6bb0` | Two right answers: France-Germany truces also happened in Dec 1914 (and Belgian-German): en.wikipedia 'Christmas truce' says French, German and Britis   |
| `OPEN-0f307361dd5853142e6e` | Two right answers: German bedroom pranks are real (Culture Trip 'Unusual Wedding Traditions From Germany'; The Local DE), but Chinese nao dongfang (闹洞 |
| `OPEN-34450e77914d90cf7d74` | the key 'Egypt' rests on the 1908 Catholic Encyclopedia (Clement of Alexandria, c. 200, reports Egyptian speculation about the date of Christ's birth,   |
| `OPEN-39fe0b970392f6cbcf08` | Two right answers: No single 'Native American tradition'. Black = West = death in Cherokee formulas (Mooney, 'The Sacred Formulas of the Cherokees', 1   |
| `OPEN-5932f251cec51a6fc010` | Wrong answer key: Statement is false as a US-wide tradition: Santa's arrival that ushers in the season ends the Macy's Thanksgiving Day Parade on Than   |
| `OPEN-5a4d20f5785f6c420209` | False fact in the prompt: 'Holiday for Strings' (1943) is by David Rose (en.wikipedia 'Holiday for Strings (song)', 'David Rose (songwriter)'). Leroy    |
| `OPEN-79af430c1fcad6f37480` | Wrong answer key: K2 was first climbed on 31 July 1954 by Compagnoni and Lacedelli (en.wikipedia '1954 Italian expedition to K2'; Guinness World Recor   |
| `OPEN-7b1a3c238f3dc5ce4bfd` | False fact in the prompt: At Innsbruck 1976 Piet Kleine won the 10,000 m in 14:50.59, an Olympic record but slower than Sten Stensen's world record 14   |
| `OPEN-80486336df427bf7ac46` | Wrong answer key: Pierce's tree is an unsubstantiated story; credible sources give Benjamin Harrison, 1889, as the first White House Christmas tree (e   |
| `OPEN-8e4603783e9e6737b7cf` | False fact in the prompt: Andersen's 'The Little Match Girl' is set on 'the last evening of the year', New Year's Eve, not Christmas Eve (story text a   |
| `OPEN-be2bd8c0d6314fa8e68b` | False fact in the prompt: Modugno won Sanremo four times (1958, 1959, 1962, 1966), a record shared with Claudio Villa (Guinness World Records 'Most wi   |
| `OPEN-eb04fcadfa11ae2729e8` | Two right answers: Czech Jezisek is right, but in Costa Rica el Nino Dios brings the presents on Christmas Eve (Tico Times 20 Dec 2015 'Holidays in Co   |

## Evidence

Reviewer findings with the reasoning: `content/review/translations/music-001.json`
(`verdict: source_defect`) and `content/review/project_quarantine.jsonl`.

## Notes

The Ukrainian translation reproduced the English faithfully, so no wording could fix these: the
records are quarantined in every language through `content/review/project_quarantine.jsonl`
(read by the content loader, reason `quarantined`). Translation reviews also check the source
facts from now on; more such records are likely in the 24k imported ones. A fix means a new
record written for the project with sources (phase 7c style), not an edit of the archive.
