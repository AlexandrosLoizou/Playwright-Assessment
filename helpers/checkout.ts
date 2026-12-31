// helpers/checkout.ts
import { expect, type Page } from '@playwright/test';

  export interface ExpectedProduct {
  id: string;
  name: string;
  priceText: string; // e.g. "Rs. 1000"
  price: number;     // e.g. 1000
}

export async function checkoutAndPay(
  page: Page,
  expectedProduct?: ExpectedProduct
): Promise<void> {
  await page.goto('/view_cart');

  // Empty-cart guard
  const cartRows = page.locator('#cart_info tbody tr');
  const rowCount = await cartRows.count();
  if (rowCount === 0) {
    throw new Error('CART_EMPTY: Cannot proceed to checkout because the cart is empty.');
  }

  if (expectedProduct) {
    const row = page.locator(`#cart_info tbody tr#product-${expectedProduct.id}`);
    await expect(row).toBeVisible();
    await expect(row.locator('.cart_description')).toContainText(expectedProduct.name);
    await expect(row.locator('.cart_price')).toContainText(expectedProduct.priceText);
  }

  await page.getByText('Proceed To Checkout').click();
  await page.locator('textarea[name="message"]').fill('Test comment');
  await page.getByRole('link', { name: 'Place Order' }).click();
  await expect(page.getByRole('heading', { name: 'Payment' })).toBeVisible();

  await page.locator('[data-qa="name-on-card"]').fill('Alex Test User');
  await page.locator('[data-qa="card-number"]').fill('4111111111111111');
  await page.locator('[data-qa="cvc"]').fill('123');
  await page.locator('[data-qa="expiry-month"]').fill('12');
  await page.locator('[data-qa="expiry-year"]').fill('2028');
  await page.locator('[data-qa="pay-button"]').click();

  await expect(page.getByText('Order Placed!')).toBeVisible();
  await page.getByRole('link', { name: 'Download Invoice' }).click();
  //await page.getByRole('link', { name: 'Continue' }).click();

}
