import { test, expect } from '../fixtures/test';
import { createRegistrationUser, type RegistrationUser } from '../helpers/testData';

const userPassword = process.env.TEST_USER_PASSWORD;

if (!userPassword) {
  throw new Error('Missing TEST_USER_PASSWORD in environment.');
}

function getPrimaryRegistrationUser(password: string): RegistrationUser {
  const generated = createRegistrationUser(password);
  const configuredEmail = process.env.TEST_USER_EMAIL?.trim();
  const configuredName = process.env.TEST_USER_NAME?.trim();

  if (!configuredEmail) {
    return generated;
  }

  return {
    ...generated,
    userName: configuredName || generated.userName,
    userEmail: configuredEmail,
  };
}

test('01-User Registration', async ({ page }) => {
  let user = getPrimaryRegistrationUser(userPassword);
  let usedFakerFallback = false;

  await test.step('Navigate to signup page and submit credentials', async () => {
    await page.goto('/');
    await page.locator('a[href="/login"]').click();

    await page.locator('[data-qa="signup-name"]').fill(user.userName);
    await page.locator('[data-qa="signup-email"]').fill(user.userEmail);

    console.log(`01-User Registration: attempting signup for "${user.userName}" <${user.userEmail}>`);
    await page.getByRole('button', { name: 'Signup' }).click();

    const duplicateEmailMessage = page.getByText('Email Address already exist!');
    const accountInfoHeading = page.getByText('Enter Account Information');

    await Promise.race([
      duplicateEmailMessage.waitFor({ state: 'visible', timeout: 5000 }).catch(() => null),
      accountInfoHeading.waitFor({ state: 'visible', timeout: 5000 }).catch(() => null),
    ]);

    if (await duplicateEmailMessage.isVisible()) {
      usedFakerFallback = true;
      const previousEmail = user.userEmail;
      user = createRegistrationUser(userPassword);

      console.warn(
        `01-User Registration: "${previousEmail}" already exists; retrying signup with Faker user "${user.userName}" <${user.userEmail}>`
      );
      test.info().annotations.push({
        type: 'Registration Fallback',
        description: `Existing user ${previousEmail} triggered duplicate warning; fell back to ${user.userEmail}`,
      });

      await page.locator('[data-qa="signup-name"]').fill(user.userName);
      await page.locator('[data-qa="signup-email"]').fill(user.userEmail);
      await page.getByRole('button', { name: 'Signup' }).click();

      await expect(duplicateEmailMessage).toBeHidden({ timeout: 5000 });
    }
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
          usedFakerFallback,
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
    console.log(
      `01-User Registration: verified active session for "${user.userName}" (usedFakerFallback=${usedFakerFallback})`
    );
  });
});