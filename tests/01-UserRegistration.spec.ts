import { test, expect } from '../fixtures/test';
import { createRegistrationUser } from '../helpers/testData';

const userPassword = process.env.TEST_USER_PASSWORD;

if (!userPassword) {
  throw new Error('Missing TEST_USER_PASSWORD in environment.');
}

test('User Registration', async ({ page }) => {
  const user = createRegistrationUser(userPassword);

  await test.step('Navigate to signup page and submit credentials', async () => {
    await page.goto('/');
    await page.locator('a[href="/login"]').click();

    await page.locator('[data-qa="signup-name"]').fill(user.userName);
    await page.locator('[data-qa="signup-email"]').fill(user.userEmail);

    console.log(`User Registration: submitting signup for "${user.userName}" <${user.userEmail}>`);
    await page.getByRole('button', { name: 'Signup' }).click();

    const duplicateEmailMessage = page.getByText('Email Address already exist!');
    await expect(duplicateEmailMessage, 'Email Address already exists').toBeHidden({
      timeout: 5000,
    });
  });

  await test.step('Fill out account information form', async () => {
    await expect(page.getByText('Enter Account Information')).toBeVisible();
    await expect(page.locator('[data-qa="name"]')).toHaveValue(user.userName);
    await expect(page.locator('[data-qa="email"]')).toHaveValue(user.userEmail);

    await page.getByRole('radio', { name: user.title }).check();
    await page.locator('[data-qa="password"]').fill(user.password);
    await page.locator('#days').selectOption(user.birthDay);
    await page.locator('#months').selectOption(user.birthMonth);
    await page.locator('#years').selectOption(user.birthYear);
    await page.getByRole('checkbox', { name: 'Receive special offers from' }).check();

    await page.locator('[data-qa="first_name"]').fill(user.firstName);
    await page.locator('[data-qa="last_name"]').fill(user.lastName);
    await page.locator('[name="company"]').fill(user.company);
    await page.locator('[name="address1"]').fill(user.address1);
    await page.locator('#state').fill(user.state);
    await page.locator('#city').fill(user.city);
    await page.locator('#zipcode').fill(user.zipcode);
    await page.locator('#mobile_number').fill(user.mobileNumber);

    await test.info().attach('registration-profile.json', {
      body: JSON.stringify(
        {
          userName: user.userName,
          userEmail: user.userEmail,
          firstName: user.firstName,
          lastName: user.lastName,
          company: user.company,
          city: user.city,
          zipcode: user.zipcode,
        },
        null,
        2
      ),
      contentType: 'application/json',
    });

    await page.getByRole('button', { name: 'Create Account' }).click();
  });

  await test.step('Verify account creation and active session', async () => {
    await expect(page).toHaveURL('https://automationexercise.com/account_created');
    await expect(page.getByText('Account Created!')).toBeVisible();
    await page.getByRole('link', { name: 'Continue' }).click();

    await expect(page).toHaveURL('https://automationexercise.com/');
    await expect(page.getByText(`Logged in as ${user.userName}`)).toBeVisible();
    console.log(`User Registration: verified active session for "${user.userName}"`);
  });
});