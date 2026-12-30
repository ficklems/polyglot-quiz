import { explanationOnScreen, subcategoryName, topicName } from '../data/questions';
import { expect, test } from '../fixtures';

// Olympic host cities in Ukrainian: every question served there has a written explanation
// (content/explanations). In English and Polish imported questions without one are mixed in,
// so the other languages are checked over the API (explanations.api.spec.ts).
test.describe('Written explanations', () => {
  test.use({ uiLang: 'uk' });

  test('the "Why" line shows the written explanation after an answer @i18n', async ({
    homePage,
    quizPage,
  }) => {
    const sports = topicName('sports', 'uk');
    await homePage.goto();
    await homePage.search(sports);
    await homePage.expandButton(sports).click();
    await homePage.subcategory(sports, subcategoryName('olympic_hosts', 'uk')).click();
    await homePage.startButton.click();

    for (let i = 0; i < 3; i++) {
      const prompt = await quizPage.questionText();
      const expected = explanationOnScreen(prompt, await quizPage.optionTexts(), 'uk');
      expect(expected, 'the oracle has a written explanation').not.toBeNull();
      await quizPage.answerWrongly();

      await expect(quizPage.explanation).toContainText(expected!);
      await quizPage.continue();
    }
  });

  test.describe('in Polish', () => {
    test.use({ uiLang: 'pl' });

    test('an emoji question explains its clue @i18n', async ({ homePage, quizPage }) => {
      const film = topicName('film_tv', 'pl');
      await homePage.goto();
      await homePage.search(film);
      await homePage.expandButton(film).click();
      await homePage.subcategory(film, subcategoryName('emoji', 'pl')).click();
      await homePage.startButton.click();

      for (let i = 0; i < 2; i++) {
        const prompt = await quizPage.questionText();
        const expected = explanationOnScreen(prompt, await quizPage.optionTexts(), 'pl');
        expect(expected, 'the oracle has a written explanation').not.toBeNull();
        await quizPage.answerWrongly();

        await expect(quizPage.explanation).toContainText(expected!);
        await quizPage.continue();
      }
    });
  });
});
