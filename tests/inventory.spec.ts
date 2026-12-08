import { test, expect } from '../fixtures/test';
import { allProducts, products } from '../data/products';

test.describe('Product list', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('shows the full catalogue with names and prices', async ({ inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
    expect((await inventoryPage.names()).sort()).toEqual(allProducts.map((p) => p.name).sort());
    expect((await inventoryPage.prices()).sort()).toEqual(allProducts.map((p) => p.price).sort());
  });

  test('default order is name A to Z', async ({ inventoryPage }) => {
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

  test('add and remove toggle the button and the cart badge', async ({ inventoryPage }) => {
    const { backpack, onesie } = products;

    await inventoryPage.add(backpack, onesie);
    await expect(inventoryPage.cartBadge).toHaveText('2');
    await expect(inventoryPage.removeButton(backpack)).toBeVisible();

    await inventoryPage.removeButton(backpack).click();
    await expect(inventoryPage.cartBadge).toHaveText('1');
    await expect(inventoryPage.addButton(backpack)).toBeVisible();

    await inventoryPage.removeButton(onesie).click();
    await expect(inventoryPage.cartBadge).toBeHidden();
  });

  test('product detail page matches the list and shares cart state', async ({
    inventoryPage,
    productPage,
  }) => {
    const { fleeceJacket } = products;
    await inventoryPage.openProduct(fleeceJacket);

    await expect(productPage.name).toHaveText(fleeceJacket.name);
    await expect(productPage.price).toHaveText(`$${fleeceJacket.price}`);

    await productPage.addToCart.click();
    await expect(productPage.cartBadge).toHaveText('1');

    await productPage.backButton.click();
    await expect(inventoryPage.removeButton(fleeceJacket)).toBeVisible();
  });

  test('reset app state empties the cart', async ({ inventoryPage }) => {
    await inventoryPage.add(products.backpack, products.bikeLight);
    await expect(inventoryPage.cartBadge).toHaveText('2');

    await inventoryPage.resetAppState();
    await expect(inventoryPage.cartBadge).toBeHidden();
  });
});
