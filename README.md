# Playwright E2E & API Assessment — Automation Exercise

This project contains an automated test suite built with **Playwright** and **TypeScript** targeting [automationexercise.com](https://automationexercise.com/). It covers the full E2E user journey (Registration, Category Navigation, Product Selection, and Checkout/Payment) along with API cross-checking.

## Prerequisites

- **Node.js** (current LTS version recommended)
- **npm** (comes with Node.js)

## Installation

1. Install dependencies:
   ```bash
   npm ci
   ```
2. Install Playwright's Chromium browser:
   ```bash
   npx playwright install chromium
   ```

## Environment Configuration

Copy the example environment file and update any values if needed:

```bash
cp .env.example .env
```

*(On PowerShell: `Copy-Item .env.example .env`)*

The suite reads `BASE_URL` (defaults to `https://automationexercise.com/`) and test user credentials from `.env` via `dotenv`.

## Running the Tests

Run all tests sequentially with a single command:

```bash
npx playwright test
```

### Useful Commands

- **Run a specific test file:**
  ```bash
  npx playwright test tests/04-CheckoutPayment.spec.ts
  ```
- **Run in headed mode (watch the browser):**
  ```bash
  npx playwright test --headed
  ```
- **Open the HTML test report:**
  ```bash
  npx playwright show-report
  ```

## Project Structure

```text
├── helpers/                     # Reusable modules (login, catalog, API, consent, checkout)
│   ├── catalog.ts               # Category navigation helpers (e.g., Women -> Dress)
│   ├── catalogApi.ts            # APIRequestContext helpers for product cross-checks
│   ├── checkout.ts              # Cart validation, checkout, and payment flow
│   ├── consent.ts               # Cookie/consent dialog handler
│   └── login.ts                 # Authentication helper
├── tests/                       # Ordered test specs
│   ├── 01-UserRegistration.spec.ts
│   ├── 02-CategoryNavigation_simple.spec.ts
│   ├── 03-ProductSelection.spec.ts
│   ├── 04-CheckoutPayment.spec.ts
│   └── CategoryNavigation_API.spec.ts
├── .env.example                 # Environment variable template
├── playwright.config.ts         # Playwright configuration (browser, retries, reporters, diagnostics)
└── package.json                 # Dependencies and scripts
```

## Test Coverage

1. **01 — User Registration (`01-UserRegistration.spec.ts`):** Navigates to Signup/Login, registers a unique user, and verifies account creation and login status.
2. **02 — Category Navigation (`02-CategoryNavigation_simple.spec.ts`):** Navigates from Home to **Women → Dress** and verifies products are visible.
3. **03 — Product Selection (`03-ProductSelection.spec.ts`):** Collects visible products, filters those priced `> 500`, sorts ascending, guards against fewer than two matches, selects the 2nd item, and adds it to the cart.
4. **04 — Checkout & Payment (`04-CheckoutPayment.spec.ts`):** Adds a deterministic product, verifies its details and non-empty cart in `checkoutAndPay`, completes payment with synthetic test card details, and verifies order confirmation.
5. **API Cross-Check (`CategoryNavigation_API.spec.ts`):** Uses Playwright's `APIRequestContext` to cross-check UI product data against the site's APIs.

## Test Data & Design Decisions

- **Sequential Execution (`workers: 1`, `fullyParallel: false`):** Configured in `playwright.config.ts` so tests run cleanly one at a time in predictable numeric file order (`01-` through `04-`) and avoid race conditions on shared account/cart state.
- **Deterministic Checkout Setup:** `04-CheckoutPayment.spec.ts` adds the first available Women → Dress product inline and passes its expected values (`id`, `name`, `priceText`, `price`) into `checkoutAndPay`, keeping it independent from `03-ProductSelection.spec.ts`'s filtering logic while still validating the cart.
- **Defensive Guards:** Includes explicit failure messages when expected states are missing (such as `CART_EMPTY` before checkout).
- **Diagnostics:** Configured to capture **screenshots**, **videos**, and **traces on first retry** so failures are easy to debug from the HTML report.