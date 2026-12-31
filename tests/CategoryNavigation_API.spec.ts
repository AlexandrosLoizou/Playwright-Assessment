
import { expect, test } from '@playwright/test';
import { ConsentHandler } from '../helpers/consent';
import { getCategoryFromApi } from '../helpers/catalogApi';

test('Women Category Navigation', async ({ page, request }) => {

    await page.goto('/');
    await ConsentHandler(page);
    await page.locator('a[href="/products"]').click();

    // Hardcoded fallback categories
    const fallbackCategories = ['Dress', 'Tops', 'Saree'];

    let categories: string[] = [];

    // Discover Women categories from API
    try {
        const response = await request.get(
            'https://automationexercise.com/api/productsList'
        );

        if (!response.ok()) {
            throw new Error(`API returned status ${response.status()}`);
        }

        const data = await response.json();

        categories = [
            ...new Set(
                data.products
                    .filter((product: any) =>
                        product.category.usertype.usertype === 'Women'
                    )
                    .map((product: any) => product.category.category)
            )
        ];

        if (categories.length === 0) {
            throw new Error('No Women categories returned by API');
        }

        console.log('Categories retrieved from API:', categories);

    } catch (err) {

        const msg = err instanceof Error ? err.message : String(err);

        console.warn(`Category API failed: ${msg}`);
        console.warn('Using hardcoded fallback categories.');

        categories = fallbackCategories;

        test.info().annotations.push({
            type: 'Category API Warning',
            description: `${msg}. Using fallback categories: ${fallbackCategories.join(', ')}`
        });
    }

    console.log('Categories to test:', categories);

    // Test every Women category
    for (const category of categories) {

        await test.step(`Verify Women - ${category}`, async () => {

            // Expand Women menu
            await page.locator('a[href="#Women"]').click();

            // Navigate to category
            await page.locator('#Women')
                .getByRole('link', { name: category, exact: true })
                .click();

            // Verify category heading
            await expect(
                page.getByRole('heading', {
                    name: `Women - ${category} Products`
                })
            ).toBeVisible();

            // Count displayed products
            const cards = page.locator(
                '.features_items .product-image-wrapper'
            );

            const actualCount = await cards.count();

            // Fetch category products from API
            let apiData: Awaited<ReturnType<typeof getCategoryFromApi>> | null = null;

            try {
                apiData = await getCategoryFromApi(
                    request,
                    'Women',
                    category
                );

            } catch (err) {

                const msg = err instanceof Error ? err.message : String(err);

                const summary =
                    `API failed (${msg}) | API: N/A, ACTUAL: ${actualCount}`;

                console.warn(`${category}: ${summary}`);

                test.info().annotations.push({
                    type: 'API Warning',
                    description: `${category}: ${summary}`
                });
            }

            // Validate against API if available
            if (apiData !== null) {

                const { count: apiCount, items } = apiData;

                const summary =
                    `API: ${apiCount}, ACTUAL: ${actualCount}`;

                console.log(`${category}: ${summary}`);

                test.info().annotations.push({
                    type: `${category} Count`,
                    description: summary
                });

                // Compare API count with UI count
                await expect(cards).toHaveCount(apiCount);

                // Verify product names
                for (const item of items) {
                    await expect(
                        page.locator('.features_items')
                    ).toContainText(item.name);
                }

            } else {

                // API unavailable: basic UI fallback
                await expect(cards.first()).toBeVisible();
            }
        });
    }
});
