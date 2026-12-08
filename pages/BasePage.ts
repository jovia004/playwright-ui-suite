import { type Locator, type Page } from '@playwright/test';

/** Shared chrome present on every authenticated page: header, cart icon and burger menu. */
export abstract class BasePage {
  readonly title: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;
  readonly menuButton: Locator;

  constructor(readonly page: Page) {
    this.title = page.getByTestId('title');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.menuButton = page.getByRole('button', { name: 'Open Menu' });
  }

  async openMenu() {
    await this.menuButton.click();
  }

  async logout() {
    await this.openMenu();
    await this.page.getByTestId('logout-sidebar-link').click();
  }

  async resetAppState() {
    await this.openMenu();
    await this.page.getByTestId('reset-sidebar-link').click();
  }

  async openCart() {
    await this.cartLink.click();
  }
}
