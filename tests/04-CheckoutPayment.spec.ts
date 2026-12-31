import { expect, test } from '@playwright/test';
import { ConsentHandler } from '../helpers/consent';
import { getCategoryFromApi } from '../helpers/catalogApi';
import { loginUser } from '../helpers/login';
import { openWomenDresses } from '../helpers/catalog';
import { checkoutAndPay, type ExpectedProduct } from '../helpers/checkout';


test('Category Navigation', async ({ page ,request}) => {

        
await loginUser(page);
await openWomenDresses(page);

const firstCard = page.locator('.features_items .product-image-wrapper').first();
  const id = (await firstCard.locator('.productinfo .add-to-cart').getAttribute('data-product-id')) ?? '';
  const name = (await firstCard.locator('.productinfo p').innerText()).trim();
  const priceText = (await firstCard.locator('.productinfo h2').innerText()).trim();
  const price = Number(priceText.replace(/\D/g, ''));

  const addedProduct: ExpectedProduct = { id, name, priceText, price };

  await firstCard.locator('.productinfo .add-to-cart').click();
  await expect(page.locator('#cartModal')).toBeVisible();

  await checkoutAndPay(page, addedProduct);

});

//

