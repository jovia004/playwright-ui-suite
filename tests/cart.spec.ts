import { test, expect } from '../fixtures/test';
import { products } from '../data/products';

test.describe('Cart', () => {
  test('lists what was added from the product list', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.goto();
    await inventoryPage.add(products.backpack, products.redTShirt);
    await inventoryPage.openCart();

    await expect(cartPage.itemNames).toHaveText([products.backpack.name, products.redTShirt.name]);
  });

  test('survives a page reload', async ({ seedCart, cartPage, page }) => {
    await seedCart(products.bikeLight);
    await cartPage.goto();
    await page.reload();
    await expect(cartPage.itemNames).toHaveText([products.bikeLight.name]);
    await expect(cartPage.cartBadge).toHaveText('1');
  });

  test('removing an item updates list and badge', async ({ seedCart, cartPage }) => {
    await seedCart(products.backpack, products.onesie);
    await cartPage.goto();
    await cartPage.remove(products.backpack);

    await expect(cartPage.itemNames).toHaveText([products.onesie.name]);
    await expect(cartPage.cartBadge).toHaveText('1');
  });

  test('continue shopping returns to the product list', async ({ cartPage, inventoryPage, page }) => {
    await cartPage.goto();
    await cartPage.continueShoppingButton.click();
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
  });
});
