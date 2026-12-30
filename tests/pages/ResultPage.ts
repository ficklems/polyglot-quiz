import type { Locator, Page } from '@playwright/test';
import type { Language } from '@pq/shared';
import { text } from '../data/i18n';

/** Locators and actions for the round result screen. Assertions stay in the specs. */
export class ResultPage {
  constructor(
    private readonly page: Page,
    private readonly lang: Language,
  ) {}

  get heading(): Locator {
    return this.page.getByRole('heading', { level: 1, name: text(this.lang, 'result.title') });
  }

  get summary(): Locator {
    return this.page.getByRole('main');
  }

  /** Shown instead of the save form after a custom mix, which isn't ranked. */
  get notRankedNote(): Locator {
    return this.page.getByText(text(this.lang, 'result.notRanked'));
  }

  /** The same, after a round in a mode that is never ranked. */
  notRankedNoteFor(mode: 'learning' | 'random_mix' | 'review_mistakes'): Locator {
    const key = {
      learning: 'result.notRankedLearning',
      random_mix: 'result.notRankedRandom',
      review_mistakes: 'result.notRankedReview',
    }[mode];
    return this.page.getByText(text(this.lang, key));
  }

  /** "Retry N missed questions": starts a review of this round's misses. */
  retryMissedButton(count: number): Locator {
    const key = count === 1 ? 'result.retryMissed_one' : 'result.retryMissed_other';
    return this.page.getByRole('button', { name: text(this.lang, key, { count: String(count) }) });
  }

  /** Any "retry missed" button, whatever the count. */
  get anyRetryMissedButton(): Locator {
    const prefix = text(this.lang, 'result.retryMissed_other').split('{{count}}')[0]!;
    return this.page.getByRole('button').filter({ hasText: prefix });
  }

  /** The nickname field of the save-score form (only after a ranked round). */
  get nicknameInput(): Locator {
    return this.page.getByLabel(text(this.lang, 'save.label'));
  }

  get playAgainButton(): Locator {
    return this.page.getByRole('button', { name: text(this.lang, 'result.playAgain') });
  }

  get homeButton(): Locator {
    return this.page.getByRole('button', { name: text(this.lang, 'result.home') });
  }
}
