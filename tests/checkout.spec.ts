import { test, expect } from '../src/fixtures/test';
import { byName } from '../src/data/products';
import { buildCustomer, TAX_RATE } from '../src/data/checkout';

const items = [byName('Sauce Labs Backpack'), byName('Sauce Labs Fleece Jacket')];

test.describe('Checkout', () => {
  test.beforeEach(async ({ inventoryPage, cartPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(...items.map((i) => i.slug));
    await inventoryPage.openCart();
    await cartPage.checkoutButton.click();
  });

  test('completes a purchase end to end @smoke', async ({ page, checkoutPage }) => {
    await checkoutPage.fillCustomer(buildCustomer());
    await expect(page).toHaveURL(/checkout-step-two\.html/);

    await checkoutPage.finishButton.click();
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
    await expect(checkoutPage.cartBadge).toBeHidden();
  });

  test('order summary totals are calculated correctly', async ({ checkoutPage }) => {
    await checkoutPage.fillCustomer(buildCustomer());

    const expectedSubtotal = items.reduce((sum, i) => sum + i.price, 0);
    const { subtotal, tax, total } = await checkoutPage.summary();

    expect(subtotal).toBeCloseTo(expectedSubtotal, 2);
    expect(tax).toBeCloseTo(Math.round(expectedSubtotal * TAX_RATE * 100) / 100, 2);
    expect(total).toBeCloseTo(subtotal + tax, 2);
  });

  const missingFields = [
    { field: 'first name', customer: buildCustomer({ firstName: '' }), msg: 'Error: First Name is required' },
    { field: 'last name', customer: buildCustomer({ lastName: '' }), msg: 'Error: Last Name is required' },
    { field: 'postal code', customer: buildCustomer({ postalCode: '' }), msg: 'Error: Postal Code is required' },
  ];

  for (const { field, customer, msg } of missingFields) {
    test(`requires ${field}`, async ({ checkoutPage }) => {
      await checkoutPage.fillCustomer(customer);
      await expect(checkoutPage.error).toHaveText(msg);
    });
  }
});
