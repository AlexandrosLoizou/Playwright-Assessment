import { test as base, expect } from '@playwright/test';
import 'dotenv/config';
import * as catalog from '../helpers/catalog';
import * as catalogApi from '../helpers/catalogApi';
import * as checkout from '../helpers/checkout';
import * as consent from '../helpers/consent';
import * as login from '../helpers/login';

type AppContext = {
  catalog: typeof catalog;
  catalogApi: typeof catalogApi;
  checkout: typeof checkout;
  consent: typeof consent;
  login: typeof login;
};

type AppFixtures = {
  app: AppContext;
  autoConsent: void;
};

export const test = base.extend<AppFixtures>({
  autoConsent: [
    async ({ page }, use) => {
      await consent.ConsentHandler(page);
      await use();
    },
    { auto: true },
  ],

  app: async ({ page, request }, use) => {
    void page;
    void request;
    await use({ catalog, catalogApi, checkout, consent, login });
  },
});

export { expect };