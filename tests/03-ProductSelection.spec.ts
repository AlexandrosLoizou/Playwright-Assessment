import { expect, test } from '@playwright/test';
import { ConsentHandler } from '../helpers/consent';
import { getCategoryFromApi } from '../helpers/catalogApi';
import { loginUser } from '../helpers/login';
import { openWomenDresses } from '../helpers/catalog';



test('Category Navigation', async ({ page ,request}) => {

        
await loginUser(page);
await openWomenDresses(page);

const cards = page.locator('.features_items .product-image-wrapper');
const DisplayedCount = await cards.count();
console.log(`Displayed: ${DisplayedCount}`);

// 1. Collect name, price, and index from each card
const products = [];
for (let i = 0; i < DisplayedCount; i++) {
  const card = cards.nth(i);
  const name = (await card.locator('.productinfo p').innerText()).trim();
  const priceText = await card.locator('.productinfo h2').innerText();
  const price = Number(priceText.replace(/\D/g, '')); // "Rs. 1500" -> 1500

  products.push({ name, price, index: i });
}

// 2. Filter > 500 and sort ascending
const matches = products
  .filter((p) => p.price > 500)
  .sort((a, b) => a.price - b.price);

console.log('Matches > 500 (sorted):', matches);

// 3. Guard if fewer than 2 products match
if (matches.length < 2) {
  throw new Error(`Expected at least 2 products > 500, found ${matches.length}`);
}

// 4. Select the 2nd match and add it to cart
const secondMatch = matches[1];
console.log(`Selecting 2nd match: ${secondMatch.name} (Rs. ${secondMatch.price})`);

await cards.nth(secondMatch.index).locator('.productinfo .add-to-cart').click();

// 5. Confirm the "Added!" modal appeared
await expect(page.locator('#cartModal')).toBeVisible();
await expect(page.locator('#cartModal')).toContainText('Your product has been added to cart.');


});

//

