import { test, expect } from '../src/fixtures/test';
import { byName } from '../src/data/products';

const backpack = byName('Sauce Labs Backpack');
const bikeLight = byName('Sauce Labs Bike Light');

test.describe('Cart', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('adding items updates the cart badge @smoke', async ({ inventoryPage }) => {
    await expect(inventoryPage.cartBadge).toBeHidden();
    await inventoryPage.addToCart(backpack.slug);
    await expect(inventoryPage.cartBadge).toHaveText('1');
    await inventoryPage.addToCart(bikeLight.slug);
    await expect(inventoryPage.cartBadge).toHaveText('2');
    await expect(inventoryPage.removeButton(backpack.slug)).toBeVisible();
  });

  test('cart shows the items that were added', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(backpack.slug, bikeLight.slug);
    await inventoryPage.openCart();
    await expect(cartPage.itemNames).toHaveText([backpack.name, bikeLight.name]);
  });

  test('removing an item from the cart', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(backpack.slug, bikeLight.slug);
    await cartPage.goto();
    await cartPage.remove(backpack.slug);
    await expect(cartPage.itemNames).toHaveText([bikeLight.name]);
    await expect(cartPage.cartBadge).toHaveText('1');
  });

  test('cart contents persist across page reloads', async ({ page, inventoryPage }) => {
    await inventoryPage.addToCart(backpack.slug);
    await page.reload();
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });
});
