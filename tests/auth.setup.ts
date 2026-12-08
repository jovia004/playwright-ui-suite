import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages';
import { users, type UserKey } from '../data/users';
import { authFile } from '../fixtures/test';

// Log in once per account through the real UI and save the session for the other tests to reuse.
const accounts: UserKey[] = ['standard', 'problem', 'performanceGlitch', 'error'];

for (const key of accounts) {
  setup(`authenticate as ${users[key]}`, async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(users[key]);
    await expect(page).toHaveURL(/inventory\.html/, { timeout: 15_000 });
    await page.context().storageState({ path: authFile(key) });
  });
}
