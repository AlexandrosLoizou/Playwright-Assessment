import { test, expect } from '../fixtures/test';
import type { ExpectedProduct } from '../helpers/checkout';

test('Category Navigation', async ({ page, app }) => {
  await test.step('Login and open Women Dresses', async () => {
    await app.login.loginUser(page);
    await app.catalog.openWomenDresses(page);
  });

  const addedProduct = await test.step('Capture first product and add to cart', async () => {
    const firstCard = page.locator('.features_items .product-image-wrapper').first();
    const id =
      (await firstCard.locator('.productinfo .add-to-cart').getAttribute('data-product-id')) ?? '';
    const name = (await firstCard.locator('.productinfo p').innerText()).trim();
    const priceText = (await firstCard.locator('.productinfo h2').innerText()).trim();
    const price = Number(priceText.replace(/\D/g, ''));

    const product: ExpectedProduct = { id, name, priceText, price };
    console.log(
      `Category Navigation: adding product id=${id || 'n/a'} "${name}" (${priceText})`
    );

    await firstCard.locator('.productinfo .add-to-cart').click();
    await expect(page.locator('#cartModal')).toBeVisible();

    await test.info().attach('added-product.json', {
      body: JSON.stringify(product, null, 2),
      contentType: 'application/json',
    });

    return product;
  });

  await test.step('Complete checkout and payment', async () => {
    console.log(
      `Category Navigation: starting checkout for "${addedProduct.name}" (id=${addedProduct.id || 'n/a'})`
    );
    await app.checkout.checkoutAndPay(page, addedProduct);
  });
});