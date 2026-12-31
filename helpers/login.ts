import { expect, type Page } from '@playwright/test';
import { ConsentHandler } from '../helpers/consent';
import 'dotenv/config';

export interface LoginUser {
  name: string;
  email: string;
  password: string;
}
//you can manually add use details here 
export const signupUser: LoginUser = {
  name: process.env.TEST_USER_NAME ?? '',
  email: process.env.TEST_USER_EMAIL ?? '',
  password: process.env.TEST_USER_PASSWORD ?? '',
};

export async function loginUser(page: Page, user: LoginUser = signupUser): Promise<void> {
  await page.goto('/');
  await ConsentHandler(page);
  //if already logged in ,skip it.
    const loginLink = page.locator('a[href="/login"]');

    // Already logged in -> do nothing
    if (!(await loginLink.isVisible())) {
        return;
    }
  await page.locator('a[href="/login"]').click();
  await page.locator('[data-qa="login-email"]').fill(user.email);
  await page.locator('[data-qa="login-password"]').fill(user.password);
  await page.locator('[data-qa="login-button"]').click();

  await expect(page.getByText(`Logged in as ${user.name}`)).toBeVisible();
}