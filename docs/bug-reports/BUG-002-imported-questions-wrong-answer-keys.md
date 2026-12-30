# BUG-002: Imported questions with wrong answer keys or wrong facts

| Field       | Value                                                                                                                                                |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Severity    | High (a player who knows the answer is marked wrong)                                                                                                 |
| Priority    | P2                                                                                                                                                   |
| Status      | Fixed (records quarantined; corrected versions not written yet)                                                                                      |
| Component   | Content (`content/questions/music.jsonl.gz`, imported OpenTriviaQA records)                                                                          |
| Environment | Content as of 2026-12-31, all languages                                                                                                              |
| Found by    | Independent reviews of the Ukrainian translations (`content/review/translations/music-001.json`) and of the titles (`content/titles/decisions.json`) |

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

## Evidence

Reviewer findings with the reasoning: `content/review/translations/music-001.json`
(`verdict: source_defect`) and `content/review/project_quarantine.jsonl`.

## Notes

The Ukrainian translation reproduced the English faithfully, so no wording could fix these: the
records are quarantined in every language through `content/review/project_quarantine.jsonl`
(read by the content loader, reason `quarantined`). Translation reviews also check the source
facts from now on; more such records are likely in the 24k imported ones. A fix means a new
record written for the project with sources (phase 7c style), not an edit of the archive.
