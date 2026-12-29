# Allure report

Every CI run turns the Playwright results into an Allure report. Runs on `main` publish it,
with history, at **<https://ficklems.github.io/polyglot-quiz/>**. Pull requests attach it as
the `allure-report` artifact of the run.

## How it is wired

| Piece       | Where                                            | What it does                                                                                                                                                          |
| ----------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reporter    | `tests/playwright.config.ts`                     | `allure-playwright` writes `tests/allure-results/` next to the HTML report; environment info and failure categories are set here                                      |
| Labels      | `tests/fixtures/allure-labels.ts` (auto fixture) | Epic = UI or API, Feature = spec file, Story = `describe` block, severity `critical` for `@smoke`, owner, project as a parameter                                      |
| Steps       | `tests/pages/step.ts`                            | Page-object actions run in `test.step(..., { box: true })`, so the report reads like the test case ("Start a round of Music" → "Pick answer …")                       |
| Attachments | Playwright config                                | Screenshot on failure, error context, trace on the first retry in CI                                                                                                  |
| History     | `.github/workflows/ci.yml`                       | Before generating, CI downloads `history/*.json` from the published report into the new results: trend charts, retries and "new failure" marks build up run after run |
| Executor    | `.github/workflows/ci.yml`                       | `executor.json` links each report to its GitHub Actions run                                                                                                           |
| Publishing  | job `allure-pages`                               | `upload-pages-artifact` + `deploy-pages` on pushes to `main`, also when tests fail (a red report is the useful one)                                                   |

Failure categories: product defects (assertion failed), test defects (timeout, locator, setup),
broken tests, and flaky tests (passed on retry).

## Locally

```bash
npm run test:e2e -- --project=chromium   # writes tests/allure-results/
npm run test:report                      # generates and opens the report (needs Java)
```

Results accumulate between runs; delete `tests/allure-results/` for a clean report.
