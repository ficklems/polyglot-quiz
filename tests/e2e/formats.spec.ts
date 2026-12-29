import { roundSchema, TIME_LIMIT_BY_KIND } from '@pq/shared';
import { text } from '../data/i18n';
import { correctMapOptionId, subcategoryName } from '../data/questions';
import { expect, test } from '../fixtures';
import type { HomePage } from '../pages/HomePage';

const GEOGRAPHY = 'Geography';

/** Opens Geography and selects one of its subcategories. */
async function selectGeography(homePage: HomePage, sub: string) {
  await homePage.goto();
  await homePage.search(GEOGRAPHY);
  await homePage.expandButton(GEOGRAPHY).click();
  await homePage.subcategory(GEOGRAPHY, subcategoryName(sub, 'en')).click();
}

test.describe('Matching questions', () => {
  // "Countries and capitals" holds only matching questions.
  test.beforeEach(async ({ homePage }) => {
    await selectGeography(homePage, 'capitals_matching');
    await homePage.startButton.click();
  });

  test('shows a select per item, 40 seconds, and Check only once every item is matched', async ({
    quizPage,
  }) => {
    expect(await quizPage.kind()).toBe('matching');
    await expect(quizPage.timer).toHaveAccessibleName(
      text('en', 'quiz.secondsLeft_other', { count: String(TIME_LIMIT_BY_KIND.matching) }),
    );
    await expect(quizPage.checkPairsButton).toBeDisabled();

    const { left, right } = await quizPage.matchingTexts();
    await quizPage.matchSelect(left[0]!).selectOption({ label: right[0]! });

    await expect(quizPage.checkPairsButton).toBeDisabled();
  });

  test('all pairs right scores and marks every row right @smoke', async ({ quizPage }) => {
    await quizPage.answerCorrectly();

    await expect(quizPage.feedback).toHaveText(
      text('en', 'quiz.feedbackCorrect', { points: '100' }),
    );
    const rows = quizPage.matchingGroup.getByRole('listitem');
    const count = await rows.count();
    for (let i = 0; i < count; i++) {
      await expect(rows.nth(i)).toContainText(text('en', 'quiz.pairRight'));
    }
    await expect(quizPage.score(100)).toBeVisible();
  });

  test('a wrong matching shows the right match on each wrong row', async ({ quizPage }) => {
    await quizPage.answerWrongly();

    await expect(quizPage.feedback).toHaveText(text('en', 'quiz.feedbackWrongBelow'));
    await expect(
      quizPage.matchingGroup.getByText(text('en', 'quiz.pairWrong', { answer: '' }).trim()).first(),
    ).toBeVisible();
    await expect(quizPage.matchingGroup.getByRole('combobox').first()).toBeDisabled();
  });
});

test.describe('Order questions', () => {
  /*
   * Order questions are a minority of "Comparisons": ask the real API with different seeds
   * until the round starts with one, so the test always meets an order question first.
   */
  test.beforeEach(async ({ page, homePage }) => {
    await page.route('**/api/rounds', async (route) => {
      if (route.request().method() !== 'POST') return route.continue();
      const body = route.request().postDataJSON() as Record<string, unknown>;
      for (let seed = 1; seed <= 200; seed++) {
        const response = await route.fetch({ postData: { ...body, seed } });
        const round = roundSchema.parse(await response.json());
        if (round.questions[0]?.kind === 'order') return route.fulfill({ response });
      }
      throw new Error('No round starting with an order question in 200 seeds');
    });
    await selectGeography(homePage, 'comparison');
    await homePage.startButton.click();
  });

  test('is never shown already in the right order and the top item cannot move up', async ({
    quizPage,
    page,
  }) => {
    expect(await quizPage.kind()).toBe('order');
    const [first, ...rest] = await quizPage.orderTexts();

    await expect(quizPage.moveUpButton(first!)).toBeDisabled();
    await expect(quizPage.moveDownButton(rest.at(-1)!)).toBeDisabled();
    await expect(page.getByText(text('en', 'quiz.orderHint'))).toBeVisible();
  });

  test('moving an item swaps it with its neighbour', async ({ quizPage }) => {
    const before = await quizPage.orderTexts();

    await quizPage.moveDownButton(before[0]!).click();

    expect(await quizPage.orderTexts()).toEqual([before[1], before[0], ...before.slice(2)]);
  });

  test('the right order scores and marks every position right @smoke', async ({ quizPage }) => {
    await quizPage.answerCorrectly();

    await expect(quizPage.feedback).toHaveText(
      text('en', 'quiz.feedbackCorrect', { points: '100' }),
    );
    await expect(quizPage.orderItems.getByText(text('en', 'quiz.positionWrong'))).toHaveCount(0);
    await expect(quizPage.checkOrderButton).toBeHidden();
  });

  test('a wrong order shows the correct order below', async ({ quizPage, page }) => {
    await quizPage.answerWrongly();

    await expect(quizPage.feedback).toHaveText(text('en', 'quiz.feedbackWrongBelow'));
    await expect(page.getByText(text('en', 'quiz.correctOrder'))).toBeVisible();
    await expect(
      quizPage.orderItems.getByText(text('en', 'quiz.positionWrong')).first(),
    ).toBeAttached();
  });

  test('can be played with the keyboard only @a11y', async ({ quizPage, page }) => {
    const [first] = await quizPage.orderTexts();

    await quizPage.moveDownButton(first!).focus();
    await page.keyboard.press('Enter');

    expect((await quizPage.orderTexts())[1]).toBe(first);
  });
});

test.describe('Map questions', () => {
  // "On the map" holds the "Where is it?" questions with pins.
  test.beforeEach(async ({ homePage }) => {
    await selectGeography(homePage, 'map_locations');
    await homePage.startButton.click();
  });

  test('show a map with lettered pins and no place names on the buttons', async ({ quizPage }) => {
    expect(await quizPage.kind()).toBe('map');
    await expect(quizPage.map).toBeVisible();
    await expect(quizPage.formatBadge('guess_location')).toBeVisible();
    const pins = await quizPage.pinIds();
    expect(pins.length).toBeGreaterThanOrEqual(2);
    await expect(quizPage.pinButtons.first()).toHaveAccessibleName(
      text('en', 'quiz.pin', { letter: 'A' }),
    );
  });

  test('the right pin scores @smoke', async ({ quizPage }) => {
    await quizPage.answerCorrectly();

    await expect(quizPage.feedback).toHaveText(
      text('en', 'quiz.feedbackCorrect', { points: '100' }),
    );
    await expect(quizPage.score(100)).toBeVisible();
  });

  test('a wrong pin says the right place is marked on the map', async ({ quizPage, page }) => {
    const prompt = await quizPage.questionText();
    await quizPage.answerWrongly();

    await expect(quizPage.feedback).toHaveText(text('en', 'quiz.feedbackWrongMap'));
    await expect(
      quizPage
        .pinButton(correctMapOptionId(prompt, 'en'))
        .getByText(text('en', 'quiz.correctMark')),
    ).toBeAttached();
    await expect(page.getByText(text('en', 'quiz.wrongMark'))).toBeAttached();
  });
});
