import { test, expect } from '../fixtures/test';
import { users, PASSWORD } from '../data/users';

test.use({ user: null }); // every test here starts signed out

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user lands on the product list', async ({ loginPage, inventoryPage, page }) => {
    await loginPage.login(users.standard);
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('locked-out user is refused with a clear message', async ({ loginPage, page }) => {
    await loginPage.login(users.lockedOut);
    await expect(loginPage.error).toHaveText('Epic sadface: Sorry, this user has been locked out.');
    await expect(page).not.toHaveURL(/inventory/);
  });

  test('wrong password is refused without saying which field was wrong', async ({ loginPage }) => {
    await loginPage.login(users.standard, 'not-the-password');
    await expect(loginPage.error).toHaveText(
      'Epic sadface: Username and password do not match any user in this service',
    );
  });

  test('empty username is rejected before the password is checked', async ({ loginPage }) => {
    await loginPage.password.fill(PASSWORD);
    await loginPage.loginButton.click();
    await expect(loginPage.error).toHaveText('Epic sadface: Username is required');
  });

  test('empty password is rejected', async ({ loginPage }) => {
    await loginPage.username.fill(users.standard);
    await loginPage.loginButton.click();
    await expect(loginPage.error).toHaveText('Epic sadface: Password is required');
  });

  test('error banner can be dismissed', async ({ loginPage }) => {
    await loginPage.loginButton.click();
    await expect(loginPage.error).toBeVisible();
    await loginPage.errorCloseButton.click();
    await expect(loginPage.error).toBeHidden();
  });

  test('deep link to a protected page bounces back to login', async ({ page, loginPage }) => {
    await page.goto('/cart.html');
    await expect(page).toHaveURL(/saucedemo\.com\/$/);
    await expect(loginPage.error).toHaveText(
      "Epic sadface: You can only access '/cart.html' when you are logged in.",
    );
  });
});

test.describe('Logout', () => {
  test('logging out ends the session', async ({ loginPage, inventoryPage, page }) => {
    await loginPage.goto();
    await loginPage.login(users.standard);
    await inventoryPage.logout();
    await expect(loginPage.loginButton).toBeVisible();

    // The old page must not be reachable once the session is gone.
    await page.goto('/inventory.html');
    await expect(loginPage.error).toContainText('You can only access');
  });
});
