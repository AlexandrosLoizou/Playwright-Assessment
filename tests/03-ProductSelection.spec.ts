import { test, expect } from '../fixtures/test';

test('03-Product Selection', async ({ page, app }) => {
  await test.step('Login and open Women Dresses', async () => {
    await app.login.loginUser(page);
    await app.catalog.openWomenDresses(page);
  });

  const cards = page.locator('.features_items .product-image-wrapper');
  const displayedCount = await cards.count();
  console.log(`03-Product Selection: displayed ${displayedCount} Women Dresses cards`);

  const matches = await test.step('Collect, filter (> 500), and sort products', async () => {
    const products: Array<{ name: string; price: number; index: number }> = [];

    for (let i = 0; i < displayedCount; i++) {
      const card = cards.nth(i);
      const name = (await card.locator('.productinfo p').innerText()).trim();
      const priceText = (await card.locator('.productinfo h2').innerText()).trim();
      const price = Number(priceText.replace(/\D/g, '')); // "Rs. 1500" -> 1500

      products.push({ name, price, index: i });
    }

    const filtered = products
      .filter((p) => p.price > 500)
      .sort((a, b) => a.price - b.price);

    console.log(
      `03-Product Selection: found ${filtered.length} products > 500 (sorted ascending)`
    );

    await test.info().attach('filtered-products.json', {
      body: JSON.stringify(
        {
          displayedCount,
          threshold: 500,
          matches: filtered,
        },
        null,
        2
      ),
      contentType: 'application/json',
    });

    if (filtered.length < 2) {
      throw new Error(
        `03-Product Selection: expected at least 2 products > 500, found ${filtered.length}`
      );
    }

    return filtered;
  });

  const secondMatch = matches[1];
  console.log(
    `03-Product Selection: selecting 2nd match "${secondMatch.name}" (Rs. ${secondMatch.price})`
  );

  await test.step('Add 2nd matching product to cart and verify modal', async () => {
    await cards.nth(secondMatch.index).locator('.productinfo .add-to-cart').click();

    await test.info().attach('selected-product.json', {
      body: JSON.stringify(secondMatch, null, 2),
      contentType: 'application/json',
    });

    const modal = page.locator('#cartModal');
    await expect(modal).toBeVisible();
    await expect(modal).toContainText('Your product has been added to cart.');
  });
});