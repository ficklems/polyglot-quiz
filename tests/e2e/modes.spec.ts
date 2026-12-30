import { QUESTIONS_PER_ROUND, TIME_LIMIT_SECONDS } from '@pq/shared';
import { text } from '../data/i18n';
import { categoriesWithQuestions, topicName, totalCount } from '../data/questions';
import { expect, test } from '../fixtures';
import type { HomePage } from '../pages/HomePage';
import type { QuizPage } from '../pages/QuizPage';

// Choice questions only (checked in quiz.spec.ts), so answers and feedback are predictable.
const TOPIC = topicName('general', 'en');

test.describe('Mode picker', () => {
  test('starts in Classic and explains the chosen mode', async ({ homePage }) => {
    await homePage.goto();

    await expect(homePage.modeButton('classic')).toHaveAttribute('aria-pressed', 'true');
    await expect(homePage.modeHint('classic')).toBeVisible();

    await homePage.chooseMode('learning');

    await expect(homePage.modeButton('learning')).toHaveAttribute('aria-pressed', 'true');
    await expect(homePage.modeButton('classic')).toHaveAttribute('aria-pressed', 'false');
    await expect(homePage.modeHint('learning')).toBeVisible();
  });

  test('remembers the mode after a reload', async ({ homePage, page }) => {
    await homePage.goto();
    await homePage.chooseMode('random_mix');

    await page.reload();

    await expect(homePage.modeButton('random_mix')).toHaveAttribute('aria-pressed', 'true');
    await expect(homePage.randomMixStartButton).toBeVisible();
  });

  test('random mix hides the category picker; classic brings it back', async ({ homePage }) => {
    await homePage.goto();
    await homePage.chooseMode('random_mix');

    await expect(homePage.searchBox).toBeHidden();
    await expect(homePage.collectionsRegion).toBeHidden();

    await homePage.chooseMode('classic');

    await expect(homePage.searchBox).toBeVisible();
    await expect(homePage.randomMixRegion).toBeHidden();
  });
});

test.describe('Learning mode', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
    await homePage.chooseMode('learning');
  });

  test('says learning rounds are not ranked before the start', async ({ homePage }) => {
    await homePage.selectCategory(TOPIC);

    await expect(homePage.summary.getByText(text('en', 'home.learningNotRanked'))).toBeVisible();
  });

  test('has no timer: the question waits however long the player thinks @smoke', async ({
    page,
    homePage,
    quizPage,
  }) => {
    await page.clock.install();
    await homePage.startRound(TOPIC);

    await expect(quizPage.noTimer).toBeVisible();
    await expect(quizPage.timer).toBeHidden();

    await page.clock.runFor((TIME_LIMIT_SECONDS + 40) * 1000);

    await expect(quizPage.answers.first()).toBeEnabled();
    await quizPage.answerCorrectly();
    await expect(quizPage.feedback).toHaveText(
      text('en', 'quiz.feedbackCorrect', { points: '100' }),
    );
  });

  test('"Show the answer" reveals the right answer, without points', async ({
    homePage,
    quizPage,
  }) => {
    await homePage.startRound(TOPIC);
    const correct = await quizPage.correctAnswer();

    await quizPage.showAnswerButton.click();

    await expect(quizPage.feedback).toHaveText(
      text('en', 'quiz.feedbackSkipped', { answer: correct }),
    );
    await expect(quizPage.score(0)).toBeVisible();
    await expect(quizPage.answers.first()).toBeDisabled();
    await expect(quizPage.showAnswerButton).toBeHidden();
  });

  test('the result is not ranked and offers no save form', async ({
    homePage,
    quizPage,
    resultPage,
  }) => {
    await homePage.startRound(TOPIC);
    await quizPage.playToTheEnd('correct', QUESTIONS_PER_ROUND);

    await expect(resultPage.heading).toBeVisible();
    await expect(resultPage.notRankedNoteFor('learning')).toBeVisible();
    await expect(resultPage.nicknameInput).toBeHidden();
  });

  test('"Play again" starts another learning round', async ({ homePage, quizPage, resultPage }) => {
    await homePage.startRound(TOPIC);
    await quizPage.playToTheEnd('wrong', QUESTIONS_PER_ROUND);

    await resultPage.playAgainButton.click();

    await expect(quizPage.noTimer).toBeVisible();
    await expect(quizPage.topicTitle).toHaveText(TOPIC);
  });
});

test.describe('Random mix', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
    await homePage.chooseMode('random_mix');
  });

  test('counts the questions of every category under the settings', async ({ homePage }) => {
    await expect(homePage.randomMixStatus).toHaveText(
      text('en', 'randomMix.available_other', {
        count: String(totalCount('en')),
        categories: String(categoriesWithQuestions('en')),
      }),
    );
    await expect(
      homePage.randomMixRegion.getByText(text('en', 'randomMix.notRanked')),
    ).toBeVisible();
  });

  test('starts in one tap: a timed round titled "Random mix" @smoke', async ({
    homePage,
    quizPage,
  }) => {
    await homePage.randomMixStartButton.click();

    await expect(quizPage.topicTitle).toHaveText(text('en', 'modes.random_mix.name'));
    await expect(quizPage.timer).toBeVisible();
    await expect(quizPage.progress).toHaveAttribute('aria-valuemax', String(QUESTIONS_PER_ROUND));
  });

  test('blocks the start when the settings leave too few questions', async ({ homePage }) => {
    // Emoji puzzles only, 50 questions: the dataset has fewer than that.
    const count = totalCount('en', { formats: ['emoji'] });
    test.skip(count >= 50, `there are ${count} emoji questions now; pick a rarer format`);
    await homePage.openSettings();
    await homePage.formatButton('emoji').click();
    await homePage.countButton(50).click();

    await expect(homePage.randomMixStatus).toHaveText(
      text('en', count === 1 ? 'randomMix.tooFew_one' : 'randomMix.tooFew_other', {
        count: String(count),
        needed: '50',
      }),
    );
    await expect(homePage.randomMixStartButton).toBeDisabled();
  });

  test('the result is not ranked', async ({ homePage, quizPage, resultPage }) => {
    await homePage.randomMixStartButton.click();
    await quizPage.playToTheEnd('correct', QUESTIONS_PER_ROUND);

    await expect(resultPage.notRankedNoteFor('random_mix')).toBeVisible();
    await expect(resultPage.nicknameInput).toBeHidden();
  });
});

/** Misses the first question of a classic round (wrong answer) and leaves. Returns its text. */
async function missOneQuestion(homePage: HomePage, quizPage: QuizPage): Promise<string> {
  await homePage.chooseMode('classic');
  await homePage.startRound(TOPIC);
  const prompt = await quizPage.questionText();
  await quizPage.answerWrongly();
  await quizPage.quit();
  return prompt;
}

test.describe('Review mistakes', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test('shows an empty state before any mistake', async ({ homePage }) => {
    await homePage.chooseMode('review_mistakes');

    await expect(homePage.reviewStatus).toHaveText(text('en', 'review.empty'));
    await expect(homePage.reviewStartButton).toBeHidden();
  });

  test('a wrong answer goes on the list; a right one in the review takes it off @smoke', async ({
    homePage,
    quizPage,
    resultPage,
  }) => {
    const prompt = await missOneQuestion(homePage, quizPage);
    await homePage.chooseMode('review_mistakes');

    await expect(homePage.reviewStatus).toHaveText(
      text('en', 'review.pending_one', { count: '1' }),
    );
    await expect(
      homePage.reviewRegion.getByText(text('en', 'review.breakdown', { wrong: '1', skipped: '0' })),
    ).toBeVisible();

    await homePage.reviewStartButton.click();
    await expect(quizPage.topicTitle).toHaveText(text('en', 'modes.review_mistakes.name'));
    await expect(quizPage.noTimer).toBeVisible();
    expect(await quizPage.questionText()).toBe(prompt);
    await quizPage.answerCorrectly();
    await quizPage.continue();

    await expect(resultPage.notRankedNoteFor('review_mistakes')).toBeVisible();
    await expect(resultPage.anyRetryMissedButton).toBeHidden();
    await resultPage.homeButton.click();
    await expect(homePage.reviewStatus).toHaveText(text('en', 'review.empty'));
  });

  test('running out of time counts as skipped', async ({ page, homePage, quizPage }) => {
    // The clock must be installed before the page loads, hence the second goto.
    await page.clock.install();
    await homePage.goto();
    await homePage.startRound(TOPIC);
    await quizPage.questionText(); // the timer starts with the question, not with the click
    await page.clock.runFor(TIME_LIMIT_SECONDS * 1000);
    await expect(quizPage.nextButton).toBeVisible();
    await quizPage.quit();

    await homePage.chooseMode('review_mistakes');

    await expect(
      homePage.reviewRegion.getByText(text('en', 'review.breakdown', { wrong: '0', skipped: '1' })),
    ).toBeVisible();
  });

  test('a wrong answer in the review keeps the question on the list', async ({
    homePage,
    quizPage,
    resultPage,
  }) => {
    await missOneQuestion(homePage, quizPage);
    await homePage.chooseMode('review_mistakes');
    await homePage.reviewStartButton.click();

    await quizPage.answerWrongly();
    await quizPage.continue();

    await expect(resultPage.retryMissedButton(1)).toBeVisible();
    await expect(resultPage.playAgainButton).toBeHidden();
    await resultPage.homeButton.click();
    await expect(homePage.reviewStatus).toHaveText(
      text('en', 'review.pending_one', { count: '1' }),
    );
  });

  test('the list survives a reload and belongs to its language', async ({
    page,
    homePage,
    quizPage,
  }) => {
    await missOneQuestion(homePage, quizPage);

    await page.reload();
    await homePage.chooseMode('review_mistakes');
    await expect(homePage.reviewStatus).toHaveText(
      text('en', 'review.pending_one', { count: '1' }),
    );

    await homePage.switchLanguage('pl');
    await expect(
      page
        .getByRole('region', { name: text('pl', 'modes.review_mistakes.name') })
        .getByRole('status'),
    ).toHaveText(text('pl', 'review.empty'));
  });

  test('"Retry missed" on the result replays exactly the missed questions, untimed', async ({
    homePage,
    quizPage,
    resultPage,
  }) => {
    await homePage.startRound(TOPIC);
    await quizPage.playToTheEnd('wrong', QUESTIONS_PER_ROUND);

    await resultPage.retryMissedButton(QUESTIONS_PER_ROUND).click();

    await expect(quizPage.topicTitle).toHaveText(text('en', 'modes.review_mistakes.name'));
    await expect(quizPage.progress).toHaveAttribute('aria-valuemax', String(QUESTIONS_PER_ROUND));
    await expect(quizPage.noTimer).toBeVisible();
  });
});
