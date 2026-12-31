import type { Page } from '@playwright/test';

export async function ConsentHandler(page: Page): Promise<void> {
  const consentDialog = page.locator('.fc-dialog.fc-choice-dialog');
  const consentButton = consentDialog.locator('button.fc-cta-consent');

  await page.addLocatorHandler(consentDialog, async () => {
    await consentButton.click();
  });
}