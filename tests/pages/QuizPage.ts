import type { Locator, Page } from '@playwright/test';
import type { Language, ReportReason } from '@pq/shared';
import {
  correctAnswerText,
  correctMapOptionId,
  correctOrderTexts,
  correctPairTexts,
  mapQuestionMeta,
  questionMeta,
  wrongAnswerText,
} from '../data/questions';
import { text } from '../data/i18n';
import { step } from './step';

/** Locators and actions for the question screen. Assertions stay in the specs. */
export class QuizPage {
  constructor(
    private readonly page: Page,
    private readonly lang: Language,
  ) {}

  get question(): Locator {
    return this.page.getByRole('heading', { level: 1 });
  }

  get answers(): Locator {
    return this.page
      .getByRole('group', { name: text(this.lang, 'quiz.answersLabel') })
      .getByRole('button');
  }

  // ---------- order and matching ----------

  get orderList(): Locator {
    return this.page.getByRole('list', { name: text(this.lang, 'quiz.orderLabel') });
  }

  get orderItems(): Locator {
    return this.orderList.getByRole('listitem');
  }

  get checkOrderButton(): Locator {
    return this.page.getByRole('button', { name: text(this.lang, 'quiz.checkOrder') });
  }

  moveUpButton(item: string): Locator {
    return this.page.getByRole('button', { name: text(this.lang, 'quiz.moveUp', { item }) });
  }

  moveDownButton(item: string): Locator {
    return this.page.getByRole('button', { name: text(this.lang, 'quiz.moveDown', { item }) });
  }

  get matchingGroup(): Locator {
    return this.page.getByRole('group', { name: text(this.lang, 'quiz.matchingLabel') });
  }

  /** The select for one left item, found by its label. */
  matchSelect(leftText: string): Locator {
    return this.matchingGroup.getByLabel(leftText, { exact: true });
  }

  get checkPairsButton(): Locator {
    return this.page.getByRole('button', { name: text(this.lang, 'quiz.checkPairs') });
  }

  // ---------- map ----------

  /** The map image, found by its label ("Map with 4 pins") whatever the pin count. */
  get map(): Locator {
    const prefix = text(this.lang, 'quiz.mapLabel_other').split('{{count}}')[0]!;
    return this.page.getByRole('img', {
      name: new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`),
    });
  }

  get pinsGroup(): Locator {
    return this.page.getByRole('group', { name: text(this.lang, 'quiz.pinsLabel') });
  }

  get pinButtons(): Locator {
    return this.pinsGroup.getByRole('button');
  }

  /** The button for one pin. Pins have no visible name (it would give the answer away), so the
   * option id from the API is the only handle: a test id, by the project's locator rules. */
  pinButton(optionId: string): Locator {
    return this.pinsGroup.getByTestId(`pin-${optionId}`);
  }

  /** Whatever the question is answered with: option buttons, pins, the order list or selects. */
  get answerArea(): Locator {
    return this.page
      .getByRole('group', { name: text(this.lang, 'quiz.answersLabel') })
      .or(this.pinsGroup)
      .or(this.orderList)
      .or(this.matchingGroup);
  }

  /** How the question on screen is answered (waits until it can be answered). */
  async kind(): Promise<'choice' | 'map' | 'order' | 'matching'> {
    await this.questionText();
    if (await this.pinsGroup.isVisible()) return 'map';
    if (await this.orderList.isVisible()) return 'order';
    if (await this.matchingGroup.isVisible()) return 'matching';
    return 'choice';
  }

  /** Option ids of the pins, in the order shown (A, B, …). */
  async pinIds(): Promise<string[]> {
    await this.pinButtons.first().waitFor();
    const ids = await this.pinButtons.evaluateAll((buttons) =>
      buttons.map((b) => b.getAttribute('data-testid') ?? ''),
    );
    return ids.map((id) => id.replace(/^pin-/, ''));
  }

  /** Texts of the order items in their current order. */
  async orderTexts(): Promise<string[]> {
    // allTextContents() doesn't wait: make sure the question is on screen first.
    await this.orderItems.first().waitFor();
    return this.orderList.locator('.order-text').allTextContents();
  }

  /** Left labels and right choices of a matching question. */
  async matchingTexts(): Promise<{ left: string[]; right: string[] }> {
    await this.matchingGroup.getByRole('combobox').first().waitFor();
    const left = await this.matchingGroup.locator('label').allTextContents();
    const right = await this.matchingGroup
      .getByRole('combobox')
      .first()
      .locator('option:not([value=""])')
      .allTextContents();
    return { left, right };
  }

  async putInOrder(target: string[]): Promise<void> {
    return step(`Put ${target.length} items in order`, async () => {
      for (const [i, item] of target.entries()) {
        let at = (await this.orderTexts()).indexOf(item);
        while (at > i) {
          await this.moveUpButton(item).click();
          at -= 1;
        }
      }
      await this.checkOrderButton.click();
    });
  }

  async matchPairs(pairs: Map<string, string>): Promise<void> {
    return step(`Match ${pairs.size} pairs`, async () => {
      for (const [left, right] of pairs) {
        await this.matchSelect(left).selectOption({ label: right });
      }
      await this.checkPairsButton.click();
    });
  }

  /** The small label above the question naming its format ("True or false"…). */
  formatBadge(format: string): Locator {
    return this.page.getByText(text(this.lang, `formats.${format}`), { exact: true });
  }

  get timer(): Locator {
    return this.page.getByRole('timer');
  }

  /** Shown instead of the timer in learning mode. */
  get noTimer(): Locator {
    return this.page.getByRole('img', { name: text(this.lang, 'modes.noTimerLabel') });
  }

  /** Learning mode: reveal the answer instead of guessing (no points). */
  get showAnswerButton(): Locator {
    return this.page.getByRole('button', { name: text(this.lang, 'quiz.showAnswer') });
  }

  get progress(): Locator {
    return this.page.getByRole('progressbar', { name: text(this.lang, 'quiz.progressLabel') });
  }

  get feedback(): Locator {
    return this.page.getByRole('status');
  }

  get nextButton(): Locator {
    return this.page.getByRole('button', { name: text(this.lang, 'quiz.next'), exact: true });
  }

  get finishButton(): Locator {
    return this.page.getByRole('button', { name: text(this.lang, 'quiz.finish'), exact: true });
  }

  /** Topic, themed quiz or "your mix" above the question. Plain text, hence the test id. */
  get topicTitle(): Locator {
    return this.page.getByTestId('quiz-title');
  }

  /** Tells the player that recently played questions had to be repeated. */
  repeatedNote(count: number): Locator {
    return this.page.getByText(
      text(this.lang, count === 1 ? 'quiz.repeated_one' : 'quiz.repeated_other', {
        count: String(count),
      }),
    );
  }

  /** "Why: …" under the feedback, when the question has an explanation. */
  get explanation(): Locator {
    return this.page.getByText(text(this.lang, 'quiz.explanation'), { exact: true }).locator('..');
  }

  /** "Report a mistake", offered after an answer. */
  get reportButton(): Locator {
    return this.page.getByRole('button', { name: text(this.lang, 'quiz.reportButton') });
  }

  /** The same button once the question was reported in this round. */
  get reportedButton(): Locator {
    return this.page.getByRole('button', { name: text(this.lang, 'quiz.reportSentButton') });
  }

  get reportDialog(): Locator {
    return this.page.getByRole('dialog', { name: text(this.lang, 'quiz.reportTitle') });
  }

  reportReason(reason: ReportReason): Locator {
    return this.reportDialog.getByRole('radio', {
      name: text(this.lang, `quiz.reportReasons.${reason}`),
    });
  }

  get reportComment(): Locator {
    return this.reportDialog.getByLabel(text(this.lang, 'quiz.reportComment'));
  }

  get reportSendButton(): Locator {
    return this.reportDialog.getByRole('button', { name: text(this.lang, 'quiz.reportSend') });
  }

  get reportCancelButton(): Locator {
    return this.reportDialog.getByRole('button', { name: text(this.lang, 'quiz.reportCancel') });
  }

  get reportThanks(): Locator {
    return this.reportDialog.getByRole('status');
  }

  get reportCloseButton(): Locator {
    return this.reportDialog.getByRole('button', { name: text(this.lang, 'quiz.reportClose') });
  }

  get reportError(): Locator {
    return this.reportDialog.getByRole('alert');
  }

  /** Opens the report dialog, picks a reason, adds a comment if given and sends. */
  async report(reason: ReportReason, comment?: string): Promise<void> {
    return step(`Report the question: ${reason}`, async () => {
      await this.reportButton.click();
      await this.reportReason(reason).check();
      if (comment) await this.reportComment.fill(comment);
      await this.reportSendButton.click();
    });
  }

  get quitDialog(): Locator {
    return this.page.getByRole('dialog', { name: text(this.lang, 'quiz.quitTitle') });
  }

  get keepPlayingButton(): Locator {
    return this.quitDialog.getByRole('button', { name: text(this.lang, 'quiz.quitStay') });
  }

  get leaveRoundButton(): Locator {
    return this.quitDialog.getByRole('button', { name: text(this.lang, 'quiz.quitLeave') });
  }

  /** Leaves the round, confirming in the dialog. */
  async quit(): Promise<void> {
    return step('Leave the round (confirmed)', async () => {
      await this.quitButton.click();
      await this.leaveRoundButton.click();
    });
  }

  get quitButton(): Locator {
    return this.page.getByRole('button', { name: text(this.lang, 'quiz.quit') });
  }

  /** The running score as shown above the question, e.g. "Score: 200". */
  score(points: number): Locator {
    return this.page.getByText(text(this.lang, 'quiz.score', { score: String(points) }), {
      exact: true,
    });
  }

  /**
   * Matches the answer text exactly. A plain hasText filter is a case-insensitive substring
   * match over the whole button, letter badge included: badge "A" + "Go" reads "AGo" and
   * matched the answer "Ag" (found by running the suite with --repeat-each).
   */
  answer(answerText: string): Locator {
    return this.answers.filter({ has: this.page.getByText(answerText, { exact: true }) });
  }

  /**
   * Reads the current question once it can be answered. textContent() doesn't auto-wait,
   * so without this it could read the home heading or the previous question mid-transition.
   */
  async questionText(): Promise<string> {
    const enabled = this.page.locator(':enabled');
    await this.answers
      .and(enabled)
      .first()
      .or(this.pinButtons.and(enabled).first())
      .or(this.checkOrderButton.and(enabled))
      .or(this.matchingGroup.getByRole('combobox').and(enabled).first())
      .waitFor();
    return (await this.question.textContent()) ?? '';
  }

  async pick(answerText: string): Promise<void> {
    return step(`Pick answer "${answerText}"`, async () => {
      await this.answer(answerText).click();
    });
  }

  /** Texts of the options as shown, without the letter badge. */
  async optionTexts(): Promise<string[]> {
    return this.answers.locator('.answer-text').allTextContents();
  }

  /**
   * Answers the question on screen correctly, whatever its kind; returns what was picked
   * (the option text for a choice, a short description otherwise).
   */
  async answerCorrectly(): Promise<string> {
    return step('Answer correctly', async () => {
      const kind = await this.kind();
      const prompt = await this.questionText();
      if (kind === 'map') {
        const id = correctMapOptionId(prompt, this.lang);
        await this.pinButton(id).click();
        return `pin ${id}`;
      }
      if (kind === 'order') {
        const target = correctOrderTexts(prompt, await this.orderTexts(), this.lang);
        await this.putInOrder(target);
        return target.join(' → ');
      }
      if (kind === 'matching') {
        const { left, right } = await this.matchingTexts();
        const pairs = correctPairTexts(prompt, [...left, ...right], this.lang);
        await this.matchPairs(pairs);
        return [...pairs].map(([l, r]) => `${l}=${r}`).join(', ');
      }
      const answerText = await this.correctAnswer();
      await this.pick(answerText);
      return answerText;
    });
  }

  /** Answers wrongly, whatever its kind. An order question is never shown solved, so checking
   * the shown order is always wrong; matching pairs every left item with the next one's match. */
  async answerWrongly(): Promise<string> {
    return step('Answer wrongly', async () => {
      const kind = await this.kind();
      const prompt = await this.questionText();
      if (kind === 'map') {
        const correct = correctMapOptionId(prompt, this.lang);
        const wrong = (await this.pinIds()).find((id) => id !== correct)!;
        await this.pinButton(wrong).click();
        return `pin ${wrong}`;
      }
      if (kind === 'order') {
        await this.checkOrderButton.click();
        return (await this.orderTexts()).join(' → ');
      }
      if (kind === 'matching') {
        const { left, right } = await this.matchingTexts();
        const correct = [...correctPairTexts(prompt, [...left, ...right], this.lang)];
        const shifted = new Map(
          correct.map(([l], i) => [l, correct[(i + 1) % correct.length]![1]]),
        );
        await this.matchPairs(shifted);
        return [...shifted].map(([l, r]) => `${l}=${r}`).join(', ');
      }
      const answerText = wrongAnswerText(prompt, await this.optionTexts(), this.lang);
      await this.pick(answerText);
      return answerText;
    });
  }

  /** The correct answer to the question on screen, from the test oracle. */
  async correctAnswer(): Promise<string> {
    return correctAnswerText(await this.questionText(), await this.optionTexts(), this.lang);
  }

  /** Category, subcategory and tags of the question on screen, from the test oracle. */
  async questionMeta() {
    const kind = await this.kind();
    const prompt = await this.questionText();
    if (kind === 'map') return mapQuestionMeta(prompt, this.lang);
    const texts =
      kind === 'order'
        ? await this.orderTexts()
        : kind === 'matching'
          ? Object.values(await this.matchingTexts()).flat()
          : await this.optionTexts();
    return questionMeta(prompt, texts, this.lang);
  }

  /** Plays all remaining questions, every answer right or every answer wrong. */
  async playToTheEnd(answers: 'correct' | 'wrong', questions: number): Promise<void> {
    return step(`Play ${questions} questions, every answer ${answers}`, async () => {
      for (let i = 0; i < questions; i++) {
        if (answers === 'correct') await this.answerCorrectly();
        else await this.answerWrongly();
        await this.continue();
      }
    });
  }

  /** Moves on after feedback: "Next", or "See result" after the last question. */
  async continue(): Promise<void> {
    return step('Go to the next question / result', async () => {
      await this.nextButton.or(this.finishButton).click();
    });
  }
}
