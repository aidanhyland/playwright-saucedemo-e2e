# Playwright E2E — E-commerce UI Test Suite

![Playwright](https://img.shields.io/badge/Playwright-1.63-2EAD33?logo=playwright) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white) ![CI](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?logo=githubactions&logoColor=white)

A production-style end-to-end UI test suite for an e-commerce web app ([SauceDemo](https://www.saucedemo.com)), built with **Playwright + TypeScript** using the **Page Object Model**. It covers the critical user journeys — login, product browsing, cart, and checkout — across desktop and mobile browsers, and runs in CI on every push.

## What this project demonstrates

| Skill | Where |
| --- | --- |
| Page Object Model with a shared `BasePage` | `src/pages/` |
| Custom fixtures that inject page objects into tests | `src/fixtures/test.ts` |
| Log in once, reuse the session (`storageState` + setup project) | `tests/auth.setup.ts`, `playwright.config.ts` |
| Data-driven tests (negative login & checkout validation) | `tests/login.spec.ts`, `tests/checkout.spec.ts` |
| Business-logic assertions (subtotal, tax, total maths) | `tests/checkout.spec.ts` |
| Resilient locators via `data-test` attributes & roles | `testIdAttribute` in config |
| Cross-browser + mobile emulation (Chromium, Firefox, Pixel 7) | `playwright.config.ts` |
| Tagging (`@smoke`) for fast PR checks | `npm run test:smoke` |
| CI matrix, nightly schedule, HTML/JUnit reports, traces & videos on failure | `.github/workflows/playwright.yml` |

## Test coverage

- **Login** — valid login, locked-out user, empty/invalid credentials, auth guard on protected pages, logout
- **Inventory** — product listing, 4 sort orders (A–Z, Z–A, price ↑, price ↓), product detail consistency
- **Cart** — add/remove items, badge count, cart contents, persistence across reloads
- **Checkout** — full purchase flow, order total calculation, required-field validation

## Project structure

```
├── src/
│   ├── data/          # test data: users, products, customer builder
│   ├── fixtures/      # custom Playwright fixtures
│   └── pages/         # page objects (Login, Inventory, Cart, Checkout)
├── tests/             # specs + auth setup
├── playwright.config.ts
└── .github/workflows/ # CI pipeline
```

## Getting started

```bash
npm ci
npx playwright install --with-deps
npm test                 # all browsers
npm run test:chromium    # single browser
npm run test:smoke       # @smoke tagged tests only
npm run report           # open the HTML report
```

Configuration via environment variables: `BASE_URL`, `SAUCE_PASSWORD`.

## Example spec

```ts
test('completes a purchase end to end @smoke', async ({ page, checkoutPage }) => {
  await checkoutPage.fillCustomer(buildCustomer());
  await expect(page).toHaveURL(/checkout-step-two\.html/);

  await checkoutPage.finishButton.click();
  await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
  await expect(checkoutPage.cartBadge).toBeHidden();
});
```
