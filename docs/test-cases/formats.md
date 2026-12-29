# Test cases: Order and matching questions

| ID        | Title                      | Preconditions                           | Steps                                    | Expected result                                                    | Automated                |
| --------- | -------------------------- | --------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------ | ------------------------ |
| TC-FMT-01 | Order question layout      | A round starting with an order question | 1. Look at the question                  | Numbered items with up/down buttons, 40 s timer, top "up" disabled | `formats.spec.ts`        |
| TC-FMT-02 | Never shown solved         | Any order question                      | 1. Start many rounds                     | The shown order is never the right one                             | Vitest `formats.test.ts` |
| TC-FMT-03 | Move an item               | Order question                          | 1. Click "down" on the first item        | It swaps with the second                                           | `formats.spec.ts`        |
| TC-FMT-04 | Right order                | Order question                          | 1. Put items in order 2. Check           | +100, no position marked wrong                                     | `formats.spec.ts`        |
| TC-FMT-05 | Wrong order                | Order question                          | 1. Check without changes                 | "Shown below", correct order listed, wrong positions marked        | `formats.spec.ts`        |
| TC-FMT-06 | Keyboard order             | Order question                          | 1. Focus "down" 2. Press Enter           | Item moves                                                         | `formats.spec.ts`        |
| TC-FMT-07 | Matching layout            | "Countries and capitals"                | 1. Look at the question                  | A labelled select per item, 40 s, Check disabled until all chosen  | `formats.spec.ts`        |
| TC-FMT-08 | Right pairs                | Matching question                       | 1. Match all 2. Check                    | +100, every row "Right"                                            | `formats.spec.ts`        |
| TC-FMT-09 | Wrong pairs                | Matching question                       | 1. Match wrongly 2. Check                | Rows show the right match; selects locked                          | `formats.spec.ts`        |
| TC-FMT-10 | Wrong answer shape         | API, order question running             | 1. Send optionId                         | 400, question still answerable                                     | Vitest                   |
| TC-FMT-11 | Incomplete matching        | API                                     | 1. Send pairs for some items only        | 400                                                                | Vitest                   |
| TC-FMT-12 | Long item texts on a phone | 360 px viewport, UA/PL                  | 1. Open an order and a matching question | No horizontal scroll, buttons stay tappable                        | Manual                   |
