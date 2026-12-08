import { test, expect } from '../fixtures/test';
import { products } from '../data/products';

/**
 * Sauce Demo ships accounts with deliberate bugs. These tests assert the CORRECT behaviour and are
 * marked test.fail(), so they pass while the bug is present and turn red if the bug ever disappears,
 * which is the signal to drop the annotation. Each one was confirmed by hand before being written.
 */

test.describe('problem_user', () => {
  test.use({ user: 'problem' });

  test('every product shows its own image', async ({ inventoryPage, page }) => {
    test.fail(true, 'problem_user renders the same image for every product');
    await inventoryPage.goto();
    const srcs = await page.locator('.inventory_item_img img').evaluateAll((imgs) =>
      imgs.map((img) => img.getAttribute('src')),
    );
    expect(new Set(srcs).size).toBe(srcs.length);
  });

  test('sorting Z to A reorders the list', async ({ inventoryPage }) => {
    test.fail(true, 'problem_user ignores the sort selection');
    await inventoryPage.goto();
    await inventoryPage.sortBy('za');
    await expect(inventoryPage.itemNames.first()).toHaveText(products.redTShirt.name, {
      timeout: 2_000,
    });
  });

  test('last name field keeps what was typed', async ({ seedCart, checkoutInfoPage, page }) => {
    test.fail(true, 'problem_user: typing in Last Name overwrites First Name instead');
    await seedCart(products.backpack);
    await page.goto('/checkout-step-one.html');
    await checkoutInfoPage.fill({ firstName: 'Ada', lastName: 'Lovelace' });
    await expect(checkoutInfoPage.lastName).toHaveValue('Lovelace', { timeout: 2_000 });
  });
});

test.describe('error_user', () => {
  test.use({ user: 'error' });

  test('every product can be added to the cart', async ({ inventoryPage }) => {
    test.fail(true, 'error_user: some add-to-cart buttons throw instead of adding');
    await inventoryPage.goto();
    await inventoryPage.add(products.backpack, products.boltTShirt);
    await expect(inventoryPage.cartBadge).toHaveText('2', { timeout: 2_000 });
  });

  test('finish completes the order', async ({ seedCart, checkoutInfoPage, checkoutOverviewPage, page }) => {
    test.fail(true, 'error_user: Finish throws a JS error and the order never completes');
    await seedCart(products.backpack);
    await page.goto('/checkout-step-one.html');
    await checkoutInfoPage.submit({ firstName: 'Ada', lastName: 'Lovelace', postalCode: '12345' });
    await checkoutOverviewPage.finishButton.click();
    await expect(page).toHaveURL(/checkout-complete\.html/, { timeout: 3_000 });
  });
});

test.describe('performance_glitch_user', () => {
  test.use({ user: null });

  test('can still log in, just slowly', async ({ loginPage, inventoryPage, page }) => {
    // This account adds a deliberate multi-second delay to login. Give it room, and record how long it took.
    await loginPage.goto();
    const started = Date.now();
    await loginPage.login('performance_glitch_user');
    await expect(inventoryPage.title).toHaveText('Products', { timeout: 15_000 });
    test.info().annotations.push({ type: 'login-ms', description: String(Date.now() - started) });
    await expect(page).toHaveURL(/inventory\.html/);
  });
});
