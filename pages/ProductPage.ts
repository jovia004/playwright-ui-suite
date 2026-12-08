import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductPage extends BasePage {
  readonly name: Locator;
  readonly price: Locator;
  readonly addToCart: Locator;
  readonly remove: Locator;
  readonly backButton: Locator;

  constructor(page: Page) {
    super(page);
    this.name = page.getByTestId('inventory-item-name');
    this.price = page.getByTestId('inventory-item-price');
    this.addToCart = page.getByTestId('add-to-cart');
    this.remove = page.getByTestId('remove');
    this.backButton = page.getByTestId('back-to-products');
  }
}
