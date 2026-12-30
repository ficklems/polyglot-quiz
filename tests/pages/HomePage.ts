import type { Locator, Page } from '@playwright/test';
import type { GameMode, Language } from '@pq/shared';
import { text } from '../data/i18n';
import { step } from './step';

/**
 * Locators and actions for the home screen, in the language the UI is shown in.
 * Assertions stay in the specs.
 */
export class HomePage {
  constructor(
    private readonly page: Page,
    private lang: Language,
  ) {}

  get heading(): Locator {
    return this.page.getByRole('heading', { level: 1 });
  }

  get languageGroup(): Locator {
    return this.page.getByRole('group', { name: text(this.lang, 'settings.language') });
  }

  get themeToggle(): Locator {
    return this.page.getByRole('button', { name: text(this.lang, 'settings.darkTheme') });
  }

  // ---------- game modes ----------

  get modeGroup(): Locator {
    return this.page.getByRole('group', { name: text(this.lang, 'modes.heading') });
  }

  modeButton(mode: GameMode): Locator {
    return this.modeGroup.getByRole('button', { name: text(this.lang, `modes.${mode}.name`) });
  }

  /** The line under the mode buttons that explains the chosen mode. */
  modeHint(mode: GameMode): Locator {
    return this.page.getByText(text(this.lang, `modes.${mode}.hint`));
  }

  async chooseMode(mode: GameMode): Promise<void> {
    return step(`Choose the ${mode} mode`, async () => {
      await this.modeButton(mode).click();
    });
  }

  get randomMixRegion(): Locator {
    return this.page.getByRole('region', { name: text(this.lang, 'modes.random_mix.name') });
  }

  get randomMixStatus(): Locator {
    return this.randomMixRegion.getByRole('status');
  }

  get randomMixStartButton(): Locator {
    return this.randomMixRegion.getByRole('button', { name: text(this.lang, 'randomMix.start') });
  }

  get randomMixWidenButton(): Locator {
    return this.randomMixRegion.getByRole('button', { name: text(this.lang, 'home.widenRegion') });
  }

  get reviewRegion(): Locator {
    return this.page.getByRole('region', { name: text(this.lang, 'modes.review_mistakes.name') });
  }

  get reviewStatus(): Locator {
    return this.reviewRegion.getByRole('status');
  }

  get reviewStartButton(): Locator {
    return this.reviewRegion.getByRole('button', { name: text(this.lang, 'review.start') });
  }

  // ---------- round settings ----------

  get settingsRegion(): Locator {
    return this.page.getByRole('region', { name: text(this.lang, 'roundSettings.heading') });
  }

  get settingsToggle(): Locator {
    return this.settingsRegion.getByRole('button', {
      name: text(this.lang, 'roundSettings.heading'),
    });
  }

  /** The panel starts collapsed; opening it twice would close it again. */
  async openSettings(): Promise<void> {
    return step('Open round settings', async () => {
      if ((await this.settingsToggle.getAttribute('aria-expanded')) !== 'true') {
        await this.settingsToggle.click();
      }
    });
  }

  get regionSelect(): Locator {
    return this.settingsRegion.getByRole('combobox', {
      name: text(this.lang, 'roundSettings.region'),
    });
  }

  difficultyButton(setting: 'mixed' | 'easy' | 'medium' | 'hard'): Locator {
    return this.settingsRegion
      .getByRole('group', { name: text(this.lang, 'roundSettings.difficulty') })
      .getByRole('button', { name: text(this.lang, `roundSettings.difficulties.${setting}`) });
  }

  countButton(count: number): Locator {
    return this.settingsRegion
      .getByRole('group', { name: text(this.lang, 'roundSettings.questionCount') })
      .getByRole('button', { name: String(count), exact: true });
  }

  formatButton(format: string): Locator {
    return this.settingsRegion
      .getByRole('group', { name: text(this.lang, 'roundSettings.formats') })
      .getByRole('button', { name: text(this.lang, `formats.${format}`), exact: true });
  }

  get allFormatsButton(): Locator {
    return this.settingsRegion.getByRole('button', {
      name: text(this.lang, 'roundSettings.allFormats'),
      exact: true,
    });
  }

  // ---------- categories ----------

  get categoriesRegion(): Locator {
    return this.page.getByRole('region', { name: text(this.lang, 'categories.heading') });
  }

  get searchBox(): Locator {
    return this.categoriesRegion.getByRole('searchbox', {
      name: text(this.lang, 'categories.searchLabel'),
    });
  }

  /** One list item per category shown (subcategory chips are in a group, not list items). */
  get categoryRows(): Locator {
    return this.categoriesRegion.getByRole('list').getByRole('listitem');
  }

  showAllButton(total: number): Locator {
    return this.categoriesRegion.getByRole('button', {
      name: text(this.lang, 'categories.showAll', { count: String(total) }),
    });
  }

  get showFewerButton(): Locator {
    return this.categoriesRegion.getByRole('button', {
      name: text(this.lang, 'categories.showFewer'),
    });
  }

  noResults(query: string): Locator {
    return this.categoriesRegion.getByText(text(this.lang, 'categories.noResults', { query }));
  }

  categoryRow(name: string): Locator {
    return this.categoryRows.filter({
      has: this.page.getByRole('button', { name, exact: true }),
    });
  }

  /** The toggle that selects the whole category. It comes before any subcategory chip. */
  category(name: string): Locator {
    return this.categoryRow(name).getByRole('button', { name, exact: true }).first();
  }

  expandButton(categoryName: string): Locator {
    return this.categoryRow(categoryName).getByRole('button', {
      name: text(this.lang, 'categories.subcategoriesOf', { name: categoryName }),
    });
  }

  subcategory(categoryName: string, subName: string): Locator {
    return this.categoryRow(categoryName)
      .getByRole('group', {
        name: text(this.lang, 'categories.subcategoriesOf', { name: categoryName }),
      })
      .getByRole('button', { name: subName, exact: true });
  }

  // ---------- selection summary ----------

  get summary(): Locator {
    return this.page.getByRole('region', { name: text(this.lang, 'home.summaryLabel') });
  }

  get selectionStatus(): Locator {
    return this.summary.getByRole('status');
  }

  get widenButton(): Locator {
    return this.summary.getByRole('button', { name: text(this.lang, 'home.widenRegion') });
  }

  get startButton(): Locator {
    return this.summary.getByRole('button', { name: text(this.lang, 'home.start'), exact: true });
  }

  // ---------- themed quizzes ----------

  get collectionsRegion(): Locator {
    return this.page.getByRole('region', { name: text(this.lang, 'collections.heading') });
  }

  get collectionButtons(): Locator {
    return this.collectionsRegion.getByRole('button');
  }

  collection(name: string): Locator {
    return this.collectionsRegion.getByRole('button', { name, exact: true });
  }

  get loadError(): Locator {
    return this.page.getByRole('alert');
  }

  get retryButton(): Locator {
    return this.loadError.getByRole('button', { name: text(this.lang, 'topics.retry') });
  }

  get startError(): Locator {
    return this.page.getByRole('alert').filter({ hasText: text(this.lang, 'home.startError') });
  }

  async goto(): Promise<void> {
    return step('Open the home screen', async () => {
      await this.page.goto('/');
    });
  }

  /** Language buttons are labelled with the language's name in the current UI language. */
  languageButton(target: Language): Locator {
    return this.languageGroup.getByRole('button', { name: text(this.lang, `languages.${target}`) });
  }

  async switchLanguage(target: Language): Promise<void> {
    return step(`Switch language to ${target}`, async () => {
      await this.languageButton(target).click();
      this.lang = target;
    });
  }

  async search(query: string): Promise<void> {
    return step(`Search categories for "${query}"`, async () => {
      await this.searchBox.fill(query);
    });
  }

  /** Finds a category through the search (the list is collapsed) and toggles it. */
  async selectCategory(name: string): Promise<void> {
    return step(`Select category "${name}"`, async () => {
      await this.search(name);
      await this.category(name).click();
    });
  }

  /** Selects one whole category and starts its (ranked) round. */
  async startRound(categoryName: string): Promise<void> {
    return step(`Start a round of "${categoryName}"`, async () => {
      await this.selectCategory(categoryName);
      await this.startButton.click();
    });
  }

  async startCollection(name: string): Promise<void> {
    return step(`Start themed quiz "${name}"`, async () => {
      await this.collection(name).click();
    });
  }
}
