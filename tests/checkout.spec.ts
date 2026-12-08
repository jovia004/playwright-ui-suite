import { test, expect } from '../fixtures/test';
import { products, TAX_RATE } from '../data/products';
import { type CustomerInfo } from '../pages';

const customer: CustomerInfo = { firstName: 'Ada', lastName: 'Lovelace', postalCode: 'EC1A 1BB' };

test.describe('Checkout', () => {
  test('completes an order end to end and empties the cart', async ({
    inventoryPage,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
    checkoutCompletePage,
    page,
  }) => {
    await inventoryPage.goto();
    await inventoryPage.add(products.backpack, products.boltTShirt);
    await inventoryPage.openCart();
    await cartPage.checkout();

    await checkoutInfoPage.submit(customer);
    await expect(page).toHaveURL(/checkout-step-two\.html/);
    await expect(checkoutOverviewPage.itemNames).toHaveText([
      products.backpack.name,
      products.boltTShirt.name,
    ]);

    await checkoutOverviewPage.finishButton.click();
    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(checkoutCompletePage.header).toHaveText('Thank you for your order!');
    await expect(checkoutCompletePage.cartBadge).toBeHidden();
  });

  test('overview totals add up: item total + 8% tax', async ({
    seedCart,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
  }) => {
    const basket = [products.fleeceJacket, products.onesie, products.bikeLight];
    await seedCart(...basket);
    await cartPage.goto();
    await cartPage.checkout();
    await checkoutInfoPage.submit(customer);

    const expectedSubtotal = basket.reduce((sum, p) => sum + p.price, 0);
    const { subtotal, tax, total } = await checkoutOverviewPage.amounts();

    expect(subtotal).toBeCloseTo(expectedSubtotal, 2);
    expect(tax).toBeCloseTo(Math.round(expectedSubtotal * TAX_RATE * 100) / 100, 2);
    expect(total).toBeCloseTo(subtotal + tax, 2);
  });

  const missingField: { field: keyof CustomerInfo; message: string }[] = [
    { field: 'firstName', message: 'Error: First Name is required' },
    { field: 'lastName', message: 'Error: Last Name is required' },
    { field: 'postalCode', message: 'Error: Postal Code is required' },
  ];

  for (const { field, message } of missingField) {
    test(`blocks checkout when ${field} is missing`, async ({ seedCart, checkoutInfoPage, page }) => {
      await seedCart(products.backpack);
      await page.goto('/checkout-step-one.html');
      await checkoutInfoPage.submit({ ...customer, [field]: '' });

      await expect(checkoutInfoPage.error).toHaveText(message);
      await expect(page).toHaveURL(/checkout-step-one\.html/);
    });
  }

  test('cancelling on the overview keeps the cart intact', async ({
    seedCart,
    checkoutInfoPage,
    checkoutOverviewPage,
    inventoryPage,
    page,
  }) => {
    await seedCart(products.backpack, products.onesie);
    await page.goto('/checkout-step-one.html');
    await checkoutInfoPage.submit(customer);
    await checkoutOverviewPage.cancelButton.click();

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.cartBadge).toHaveText('2');
  });
});
