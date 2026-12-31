# Playwright E2E & API Assessment

![Playwright Tests](https://github.com/AlexandrosLoizou/Playwright-Assessment/actions/workflows/playwright.yml/badge.svg)

Automated end-to-end (UI) and API test suite built with [Playwright](https://playwright.dev/) targeting [Automation Exercise](https://automationexercise.com/).

## Project Structure

```text
├── .github/workflows/
│   └── playwright.yml          # GitHub Actions CI workflow (cross-browser + artifact upload)
├── helpers/
│   ├── catalog.ts              # Catalog UI helper functions
│   ├── catalogApi.ts           # Catalog API helper functions
│   ├── checkout.ts             # Checkout & payment helpers
│   ├── consent.ts              # Cookie/consent banner handling
│   └── login.ts                # Authentication helpers
├── tests/
│   ├── 01-UserRegistration.spec.ts
│   ├── 02-CategoryNavigation_simple.spec.ts
│   ├── 03-ProductSelection.spec.ts
│   ├── 04-CheckoutPayment.spec.ts
│   └── CategoryNavigation_API.spec.ts
├── .env.example                # Environment variable template
├── .gitignore
├── package.json
└── playwright.config.ts        # Sequential execution, reporters, and browser projects
```

## Prerequisites

- **Node.js** (LTS recommended)
- **npm**

## Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/AlexandrosLoizou/Playwright-Assessment.git
   cd Playwright-Assessment
   ```

2. Install dependencies:
   ```bash
   npm ci
   ```

3. Install Playwright browsers (Chromium, Firefox, and WebKit):
   ```bash
   npx playwright install chromium firefox webkit
   ```

4. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   *(On PowerShell: `Copy-Item .env.example .env`)*

   Update `.env` with your local values if needed. By default, `BASE_URL` falls back to `https://automationexercise.com/`.

## Running Tests

Run the full suite sequentially across all configured browser projects (`chromium`, `firefox`, and `webkit` with `fullyParallel: false`, `workers: 1`):
```bash
npx playwright test
```

Run against a single browser project:
```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

Run a specific spec file:
```bash
npx playwright test tests/01-UserRegistration.spec.ts
```

## Reports & Artifacts

Each run generates:
- **HTML Report:** `playwright-report/` — open it with:
  ```bash
  npx playwright show-report
  ```
- **JUnit XML Report:** `test-results/junit.xml`
- **Videos, Screenshots & Traces:** Captured under `test-results/` (`video: 'on'`, `screenshot: 'on'`, `trace: 'on-first-retry'`).

## Cross-Browser Coverage & CI

- Browser projects are configured in `playwright.config.ts` (`chromium`, `firefox`, and `webkit`).
- The GitHub Actions workflow (`.github/workflows/playwright.yml`) runs automatically on pushes/PRs to `main`/`master` and can be triggered manually via **workflow_dispatch**.
- On every run (unless cancelled), CI uploads two downloadable artifacts under the **Actions** tab:
  - `playwright-report`
  - `test-results` (containing `junit.xml`, screenshots, videos, and traces)
