import { Page } from '@playwright/test';
import { UrlBuilder } from './url-builder';
import { BasePage } from '../pages/BasePage';

export type PageConstructor<T extends BasePage> = new (page: Page) => T;

/**
 * Reusable dynamic navigation utility that combines URL building, browser navigation,
 * and Page Object instantiation into a single operation.
 */
export async function navigateToPage<T extends BasePage>(
  page: Page,
  PageClass: PageConstructor<T>,
  routePath: string,
  queryParams?: Record<string, string | number>
): Promise<T> {
  const urlBuilder = new UrlBuilder();
  const targetUrl = urlBuilder.buildUrl(routePath, queryParams);

  await page.goto(targetUrl);
  await page.waitForLoadState('domcontentloaded');

  return new PageClass(page);
}
