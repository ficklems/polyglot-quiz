import { POINTS_PER_CORRECT, QUESTIONS_PER_ROUND } from '@pq/shared';
import { text } from '../data/i18n';
import { collectionName, subcategoryName, topicName } from '../data/questions';
import { expect, test } from '../fixtures';

// The Taylor Swift themed quiz and subcategory, written for the project in phase 7c.
const QUIZ = 'taylor_swift';

test.describe('Taylor Swift themed quiz', () => {
  test('a round of right answers scores the maximum and can go on the board @smoke', async ({
    homePage,
    quizPage,
    resultPage,
    page,
  }) => {
    await homePage.goto();
    await homePage.startCollection(collectionName(QUIZ, 'en'));

    await expect(quizPage.topicTitle).toHaveText(collectionName(QUIZ, 'en'));
    await quizPage.playToTheEnd('correct', QUESTIONS_PER_ROUND);

    await expect(resultPage.heading).toBeVisible();
    await expect(
      page.getByText(
        text('en', 'result.points_other', {
          count: String(QUESTIONS_PER_ROUND * POINTS_PER_CORRECT),
        }),
      ),
    ).toBeVisible();
    await expect(resultPage.nicknameInput).toBeVisible();
  });

  test('is also a subcategory of Music', async ({ homePage, quizPage }) => {
    const music = topicName('music', 'en');
    const sub = subcategoryName(QUIZ, 'en');
    await homePage.goto();
    await homePage.search(music);
    await homePage.expandButton(music).click();
    await homePage.subcategory(music, sub).click();
    await homePage.startButton.click();

    await expect(quizPage.topicTitle).toHaveText(`${music}: ${sub}`);
  });
});

for (const lang of ['uk', 'pl'] as const) {
  test.describe(`Taylor Swift themed quiz in ${lang}`, () => {
    test.use({ uiLang: lang });

    test(`is played in ${lang} with the oracle's answers @i18n`, async ({ homePage, quizPage }) => {
      await homePage.goto();
      await homePage.startCollection(collectionName(QUIZ, lang));

      for (let i = 0; i < 3; i++) {
        await quizPage.answerCorrectly();
        await expect(quizPage.score((i + 1) * POINTS_PER_CORRECT)).toBeVisible();
        await quizPage.continue();
      }
    });
  });
}
