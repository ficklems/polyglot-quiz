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

## Evidence

Reviewer findings with the reasoning: `content/review/translations/music-001.json`
(`verdict: source_defect`) and `content/review/project_quarantine.jsonl`.

## Notes

The Ukrainian translation reproduced the English faithfully, so no wording could fix these: the
records are quarantined in every language through `content/review/project_quarantine.jsonl`
(read by the content loader, reason `quarantined`). Translation reviews also check the source
facts from now on; more such records are likely in the 24k imported ones. A fix means a new
record written for the project with sources (phase 7c style), not an edit of the archive.
