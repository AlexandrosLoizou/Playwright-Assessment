import { test, expect } from '../fixtures/test';

test('02-Women Category Navigation', async ({ page, request, app }) => {
  await test.step('Login and open Women Dresses', async () => {
    await app.login.loginUser(page);
    await app.catalog.openWomenDresses(page);
  });

  const displayedCount = await test.step('Count displayed Women Dresses products', async () => {
    const cards = page.locator('.features_items .product-image-wrapper');
    const count = await cards.count();
    const summary = `02-Women Category Navigation: displayed ${count} Women Dresses products`;
    console.log(summary);

    await test.info().attach('displayed-count.json', {
      body: JSON.stringify({ category: 'Women - Dress', displayedCount: count }, null, 2),
      contentType: 'application/json',
    });

    return count;
  });


});