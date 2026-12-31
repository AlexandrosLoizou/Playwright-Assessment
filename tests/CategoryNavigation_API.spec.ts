import { test, expect } from '../fixtures/test';

test('CategoryNavigation with API', async ({ page, request, app }) => {
  await test.step('Navigate to Products catalog', async () => {
    await page.goto('/');
    await page.locator('a[href="/products"]').click();
  });

  const fallbackCategories = ['Dress', 'Tops', 'Saree'];

  const categories = await test.step('Discover Women categories from API', async () => {
    try {
      const response = await request.get('https://automationexercise.com/api/productsList');

      if (!response.ok()) {
        throw new Error(`API returned status ${response.status()}`);
      }

      const data = await response.json();
      const discovered = [
        ...new Set(
          data.products
            .filter((product: any) => product.category.usertype.usertype === 'Women')
            .map((product: any) => product.category.category)
        ),
      ] as string[];

      if (discovered.length === 0) {
        throw new Error('No Women categories returned by API');
      }

      console.log(`CategoryNavigation with API: discovered API categories: ${discovered.join(', ')}`);
      await test.info().attach('women-categories-api.json', {
        body: JSON.stringify({ source: 'api', categories: discovered }, null, 2),
        contentType: 'application/json',
      });

      return discovered;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`CategoryNavigation with API: category API failed (${msg}); using fallback`);

      test.info().annotations.push({
        type: 'Category API Warning',
        description: `${msg}. Using fallback categories: ${fallbackCategories.join(', ')}`,
      });
      await test.info().attach('women-categories-fallback.json', {
        body: JSON.stringify(
          { source: 'fallback', error: msg, categories: fallbackCategories },
          null,
          2
        ),
        contentType: 'application/json',
      });

      return fallbackCategories;
    }
  });

  console.log(`CategoryNavigation with API: categories to verify: ${categories.join(', ')}`);

  for (const category of categories) {
    await test.step(`Verify Women - ${category}`, async () => {
      await page.locator('a[href="#Women"]').click();
      await page.locator('#Women').getByRole('link', { name: category, exact: true }).click();

      await expect(
        page.getByRole('heading', { name: `Women - ${category} Products` })
      ).toBeVisible();

      const cards = page.locator('.features_items .product-image-wrapper');
      const actualCount = await cards.count();

      let apiData: Awaited<ReturnType<typeof app.catalogApi.getCategoryFromApi>> | null = null;

      try {
        apiData = await app.catalogApi.getCategoryFromApi(request, 'Women', category);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        const summary = `API failed (${msg}) | API: N/A, ACTUAL: ${actualCount}`;

        console.warn(`Women - ${category}: ${summary}`);
        test.info().annotations.push({ type: 'API Warning', description: `${category}: ${summary}` });
        await test.info().attach(`category-${category.toLowerCase()}-api-error.txt`, {
          body: summary,
          contentType: 'text/plain',
        });
      }

      if (apiData !== null) {
        const { count: apiCount, items } = apiData;
        const summary = `API: ${apiCount}, ACTUAL: ${actualCount}`;

        console.log(`Women - ${category}: ${summary}`);
        test.info().annotations.push({ type: `${category} Count`, description: summary });
        await test.info().attach(`category-${category.toLowerCase()}-reconciliation.json`, {
          body: JSON.stringify({ category, apiCount, actualCount, items }, null, 2),
          contentType: 'application/json',
        });

        await expect(cards).toHaveCount(apiCount);

        for (const item of items) {
          await expect(page.locator('.features_items')).toContainText(item.name);
        }
      } else {
        await expect(cards.first()).toBeVisible();
      }
    });
  }
});