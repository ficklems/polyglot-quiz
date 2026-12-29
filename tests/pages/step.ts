import { test } from '@playwright/test';

/**
 * A named step for page-object actions: shows up in the Playwright HTML report and in Allure.
 * `box` points failures at the test line that called the action, not inside the page object.
 */
export function step<T>(title: string, body: () => Promise<T>): Promise<T> {
  return test.step(title, body, { box: true });
}
