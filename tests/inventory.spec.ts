import { test, expect } from '../src/fixtures/test';
import { PRODUCTS } from '../src/data/products';

test.describe('Inventory', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('lists all products with name and price @smoke', async ({ inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(PRODUCTS.length);
    expect(await inventoryPage.names()).toEqual(expect.arrayContaining(PRODUCTS.map((p) => p.name)));
  });

  test('sorts by name A to Z', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('az');
    const names = await inventoryPage.names();
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  test('sorts by name Z to A', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('za');
    const names = await inventoryPage.names();
    expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));
  });

  test('sorts by price low to high', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('lohi');
    const prices = await inventoryPage.prices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('sorts by price high to low', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('hilo');
    const prices = await inventoryPage.prices();
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  test('product detail page shows the same price as the listing', async ({ page, inventoryPage }) => {
    const product = PRODUCTS[0];
    await inventoryPage.openProduct(product.name);
    await expect(page).toHaveURL(/inventory-item\.html\?id=\d+/);
    await expect(page.getByTestId('inventory-item-name')).toHaveText(product.name);
    await expect(page.getByTestId('inventory-item-price')).toHaveText(`$${product.price}`);
  });
});
