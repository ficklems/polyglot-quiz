import { join } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env.CI;
const baseURL = process.env.BASE_URL ?? 'http://localhost:4173';
const apiURL = process.env.API_URL ?? 'http://127.0.0.1:3000';
// Locally you can run against an installed browser: PW_CHANNEL=chrome npm run test:e2e
const channel = process.env.PW_CHANNEL || undefined;

export default defineConfig({
  testDir: '.',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  reporter: [
    ['html', { open: 'never' }],
    isCI ? ['github'] : ['list'],
    // Allure: results in allure-results/, turned into a report by `npm run allure:generate`;
    // CI publishes it with history on GitHub Pages (docs/ALLURE.md).
    [
      'allure-playwright',
      {
        // Absolute, so results land in tests/ whether Playwright runs from here or the root.
        resultsDir: join(import.meta.dirname, 'allure-results'),
        // Only our own steps (test.step in page objects), not every locator call.
        detail: false,
        environmentInfo: {
          'App under test': 'Polyglot Quiz (web + API)',
          'Node.js': process.version,
          Browsers: 'Chromium, Firefox, WebKit, Pixel 7, iPhone 15',
          CI: isCI ? 'GitHub Actions' : 'local',
          Commit: process.env.GITHUB_SHA?.slice(0, 7) ?? 'local',
        },
        categories: [
          {
            name: 'Product defects (assertion failed)',
            messageRegex: '.*expect\\(.*\\).*(failed|to(Be|Have|Equal|Contain)).*',
            matchedStatuses: ['failed'],
          },
          {
            name: 'Test defects (timeout, locator, setup)',
            messageRegex: '.*(Timeout|timed out|strict mode violation|waiting for).*',
            matchedStatuses: ['failed', 'broken'],
          },
          { name: 'Broken tests (errors outside assertions)', matchedStatuses: ['broken'] },
          { name: 'Flaky (passed on retry)', matchedStatuses: ['passed'], flaky: true },
        ],
      },
    ],
  ],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'api',
      testMatch: 'api/**/*.api.spec.ts',
      use: { baseURL: apiURL },
    },
    {
      name: 'chromium',
      testMatch: 'e2e/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'], channel },
    },
    {
      name: 'firefox',
      testMatch: 'e2e/**/*.spec.ts',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      testMatch: 'e2e/**/*.spec.ts',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'mobile-chrome',
      testMatch: 'e2e/**/*.spec.ts',
      use: { ...devices['Pixel 7'], channel },
    },
    {
      name: 'mobile-safari',
      testMatch: 'e2e/**/*.spec.ts',
      use: { ...devices['iPhone 15'] },
    },
  ],
  webServer: [
    {
      command: 'npm run start -w @pq/api',
      cwd: '..',
      url: `${apiURL}/api/health`,
      env: { DB_PATH: ':memory:', LOG_LEVEL: 'warn', PORT: '3000', REPORTS_PER_WINDOW: '10000' },
      reuseExistingServer: !isCI,
      timeout: 60_000,
    },
    {
      command: 'npm run build -w @pq/web && npm run preview -w @pq/web',
      cwd: '..',
      url: baseURL,
      reuseExistingServer: !isCI,
      timeout: 120_000,
    },
  ],
});
