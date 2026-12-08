import { test as base, expect } from '@playwright/test';
import {
  CartPage,
  CheckoutCompletePage,
  CheckoutInfoPage,
  CheckoutOverviewPage,
  InventoryPage,
  LoginPage,
  ProductPage,
} from '../pages';
import { type Product } from '../data/products';
import { type UserKey } from '../data/users';

export const authFile = (user: UserKey) => `.auth/${user}.json`;

type Options = {
  /** Which demo account the test starts signed in as. `null` starts signed out. */
  user: UserKey | null;
};

type Fixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  productPage: ProductPage;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInfoPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
  /** Puts products straight into the cart (localStorage) so a test can start at checkout. */
  seedCart: (...items: Product[]) => Promise<void>;
};

export const test = base.extend<Fixtures & Options>({
  user: ['standard', { option: true }],

  // Each signed-in user's session comes from tests/auth.setup.ts, which logs in through the UI once.
  storageState: async ({ user }, use) => {
    await use(user ? authFile(user) : { cookies: [], origins: [] });
  },

  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutInfoPage: async ({ page }, use) => use(new CheckoutInfoPage(page)),
  checkoutOverviewPage: async ({ page }, use) => use(new CheckoutOverviewPage(page)),
  checkoutCompletePage: async ({ page }, use) => use(new CheckoutCompletePage(page)),

  seedCart: async ({ page }, use) => {
    await use(async (...items) => {
      // localStorage is per-origin, so we must be on the site before writing to it.
      await page.goto('/inventory.html');
      await page.evaluate(
        (ids) => window.localStorage.setItem('cart-contents', JSON.stringify(ids)),
        items.map((i) => i.id),
      );
      await page.reload();
    });
  },
});

export { expect };
