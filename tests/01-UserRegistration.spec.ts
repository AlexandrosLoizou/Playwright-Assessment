import { expect, test } from '@playwright/test';
import { ConsentHandler } from '../helpers/consent';

const signupUser = {
  name: 'Alex Test User',
  email: 'alex.test.user@example.com',
  password: 'test123!'
};

test('User Registration', async ({ page }) => {
  
  //Sign up section
    await page.goto('/');
    //Consent dialog -created a helper to handle this.
    await ConsentHandler(page);
    //await page.goto('/login'); -- 2 ways to go to login page 
    await page.locator('a[href="/login"]').click();
    //await page.getByRole('textbox', { name: 'Name' }).click();
    await page.locator('[data-qa="signup-name"]').fill(signupUser.name);
    await page.locator('[data-qa="signup-email"]').fill(signupUser.email);


    await page.waitForTimeout(3000);//remove the timeout men xiasis
    await page.getByRole('button', { name: 'Signup' }).click();

    //Check if user already exists
    await expect(page.getByText('Email Address already exist!'), 'Email Address already exists').toBeHidden({ timeout: 5000 });

    //Section to fill out the form 
    await expect(page.getByText('Enter Account Information')).toBeVisible();
    await expect(page.locator('[data-qa="name"]')).toHaveValue(signupUser.name);
    await expect(page.locator('[data-qa="email"]')).toHaveValue(signupUser.email);

    await page.getByRole('radio', { name: 'Mr.' }).check();
    await page.locator('[data-qa="password"]').fill(signupUser.password);
    await page.locator('#days').selectOption('1');
    await page.locator('#months').selectOption('8');
    await page.locator('#years').selectOption('1993');
    await page.getByRole('checkbox', { name: 'Receive special offers from' }).check();
    await page.locator('[data-qa="first_name"]').fill('Alex');
    await page.locator('[data-qa="last_name"]').fill('Tester');
    await page.locator('[name="company"]').fill('Kouspos sto Mitsero Co');
    await page.locator('[name="address1"]').fill('123 Kotsiatis, Apt 4B');
    await page.locator('#state').fill('Limassol_State');
    await page.locator('#city').fill('Limassol_City');
    await page.locator('#zipcode').fill('4151');
    await page.locator('#mobile_number').fill('9988778899');
    await page.getByRole('button', { name: 'Create Account' }).click();

    //verify that account was created
    await expect(page).toHaveURL('https://automationexercise.com/account_created');    
    await expect(page.getByText('Account Created!')).toBeVisible();
    await page.getByRole('link', { name: 'Continue' }).click();
    //verify that user is logged in
    await expect(page).toHaveURL('https://automationexercise.com/');    
    await expect(page.getByText(`Logged in as ${signupUser.name}`)).toBeVisible();



  
    
});


