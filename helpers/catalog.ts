// helpers/catalog.ts
import { expect, type Page } from '@playwright/test';

export async function openWomenDresses(page: Page): Promise<void> {

  await page.getByRole('link', { name: 'Women' }).click();
  await page.getByRole('link', { name: 'Dress' }).click();
  await expect(page.getByText('Women - Dress Products')).toBeVisible();
}
