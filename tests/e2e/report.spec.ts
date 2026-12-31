import type { CreateReportInput } from '@pq/shared';
import { text } from '../data/i18n';
import { topicName } from '../data/questions';
import { expect, test } from '../fixtures';

test.describe('Report a mistake', () => {
  // The button is offered after an answer: every test starts on the feedback of question 1.
  test.beforeEach(async ({ homePage, quizPage, uiLang }) => {
    await homePage.goto();
    await homePage.startRound(topicName('general', uiLang));
    await quizPage.answerWrongly();
  });

  test('sends a report about the question with a reason and a comment', async ({
    page,
    quizPage,
  }) => {
    const prompt = await quizPage.question.innerText();
    const saved = page.waitForResponse(
      (res) => res.url().endsWith('/api/reports') && res.request().method() === 'POST',
    );

    await quizPage.report('wrong_answer', 'The year looks wrong');

    const response = await saved;
    expect(response.status()).toBe(201);
    const body = response.request().postDataJSON() as CreateReportInput;
    expect(body).toMatchObject({
      lang: 'en',
      reason: 'wrong_answer',
      comment: 'The year looks wrong',
    });
    expect(body.questionId).toBeTruthy();
    await expect(quizPage.reportThanks).toHaveText(text('en', 'quiz.reportThanks'));

    await quizPage.reportCloseButton.click();
    await expect(quizPage.reportDialog).toBeHidden();
    await expect(quizPage.reportedButton).toBeDisabled();
    await expect(quizPage.question).toHaveText(prompt);
  });

  test('cannot be sent without a reason, and Cancel or Escape sends nothing', async ({
    page,
    quizPage,
  }) => {
    const sent: string[] = [];
    page.on('request', (req) => {
      if (req.url().endsWith('/api/reports')) sent.push(req.url());
    });

    await quizPage.reportButton.click();
    await expect(quizPage.reportDialog).toBeVisible();
    await expect(quizPage.reportSendButton).toBeDisabled();
    await quizPage.reportReason('typo').check();
    await expect(quizPage.reportSendButton).toBeEnabled();

    await quizPage.reportCancelButton.click();
    await expect(quizPage.reportDialog).toBeHidden();
    await quizPage.reportButton.click();
    await page.keyboard.press('Escape');
    await expect(quizPage.reportDialog).toBeHidden();

    await expect(quizPage.reportButton).toBeEnabled();
    expect(sent).toEqual([]);
  });

  test('opens empty again after a cancelled report', async ({ quizPage }) => {
    await quizPage.reportButton.click();
    await quizPage.reportReason('other').check();
    await quizPage.reportComment.fill('draft');
    await quizPage.reportCancelButton.click();

    await quizPage.reportButton.click();

    await expect(quizPage.reportReason('other')).not.toBeChecked();
    await expect(quizPage.reportComment).toHaveValue('');
  });

  test('says so when the report could not be sent, and lets the player retry', async ({
    page,
    quizPage,
  }) => {
    await page.route('**/api/reports', (route) =>
      route.fulfill({
        status: 503,
        json: { statusCode: 503, error: 'Unavailable', message: 'down' },
      }),
    );

    await quizPage.report('translation');

    await expect(quizPage.reportError).toHaveText(text('en', 'quiz.reportError'));
    await expect(quizPage.reportSendButton).toBeEnabled();
    await page.unroute('**/api/reports');
    await quizPage.reportSendButton.click();
    await expect(quizPage.reportThanks).toBeVisible();
  });

  test.describe('in Polish', () => {
    test.use({ uiLang: 'pl' });

    test('the dialog and the report use the round language @i18n', async ({ page, quizPage }) => {
      const saved = page.waitForResponse((res) => res.url().endsWith('/api/reports'));

      await quizPage.report('typo');

      expect(((await saved).request().postDataJSON() as CreateReportInput).lang).toBe('pl');
      await expect(quizPage.reportThanks).toHaveText(text('pl', 'quiz.reportThanks'));
    });
  });
});
