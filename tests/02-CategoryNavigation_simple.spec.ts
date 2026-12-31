
import { expect, test } from '@playwright/test';
import { ConsentHandler } from '../helpers/consent';
import { getCategoryFromApi } from '../helpers/catalogApi';
import { loginUser } from '../helpers/login';
import { openWomenDresses } from '../helpers/catalog';



test('Category Navigation', async ({ page ,request}) => {

        
await loginUser(page);
await openWomenDresses(page);

    const cards = page.locator('.features_items .product-image-wrapper');
    const DisplayedCount = await cards.count();//Count of diplayed products
       const summary = `Displayed: ${DisplayedCount}`;
        console.log(summary);





});

//

