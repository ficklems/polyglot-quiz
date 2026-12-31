import type { TestInfo } from '@playwright/test';
import * as allure from 'allure-js-commons';

/**
 * Behaviors tab in Allure: Epic (test layer) → Feature (area of the game) → Story (describe
 * block). Derived from the spec file and the describe titles, so tests need no boilerplate.
 */
const FEATURES: Record<string, string> = {
  home: 'Home: categories and themed quizzes',
  'round-settings': 'Round settings: region, difficulty, length',
  quiz: 'Quiz round',
  modes: 'Game modes: learning, random mix, review mistakes',
  'taylor-swift': 'Themed quiz: Taylor Swift',
  explanations: 'Explanations after an answer',
  translations: 'Ukrainian translations',
  leaderboard: 'Leaderboard',
  report: 'Report a mistake',
  reports: 'Report a mistake',
  topics: 'Topics and health',
  catalog: 'Catalog',
  rounds: 'Rounds',
};

function featureOf(file: string): string {
  const name = file
    .split(/[\\/]/)
    .pop()!
    .replace(/(\.api)?\.spec\.ts$/, '');
  return FEATURES[name] ?? name;
}

export async function applyAllureLabels(testInfo: TestInfo): Promise<void> {
  const isApi = testInfo.project.name === 'api';
  // titlePath: [project?, file, ...describes, test]; describes sit between file and test.
  const describes = testInfo.titlePath.slice(1, -1).filter((t) => !t.endsWith('.ts'));
  const tags = testInfo.tags.map((t) => t.replace(/^@/, ''));

  await allure.epic(isApi ? 'API (black-box)' : 'UI end-to-end');
  await allure.feature(featureOf(testInfo.file));
  if (describes[0]) await allure.story(describes[0]);
  await allure.layer(isApi ? 'api' : 'e2e');
  await allure.owner('Mariia Shevtsova');
  // @smoke covers the critical path: shown as critical so failures there stand out.
  await allure.severity(tags.includes('smoke') ? 'critical' : 'normal');
  await allure.parameter('project', testInfo.project.name);
}
