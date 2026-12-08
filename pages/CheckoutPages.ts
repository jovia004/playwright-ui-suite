import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export type CustomerInfo = { firstName: string; lastName: string; postalCode: string };

/** Step one: /checkout-step-one.html */
export class CheckoutInfoPage extends BasePage {
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly error: Locator;

  constructor(page: Page) {
    super(page);
    this.firstName = page.getByTestId('firstName');
    this.lastName = page.getByTestId('lastName');
    this.postalCode = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.cancelButton = page.getByTestId('cancel');
    this.error = page.getByTestId('error');
  }

  async fill(info: Partial<CustomerInfo>) {
    if (info.firstName !== undefined) await this.firstName.fill(info.firstName);
    if (info.lastName !== undefined) await this.lastName.fill(info.lastName);
    if (info.postalCode !== undefined) await this.postalCode.fill(info.postalCode);
  }

  async submit(info: Partial<CustomerInfo>) {
    await this.fill(info);
    await this.continueButton.click();
  }
}

/** Step two: /checkout-step-two.html */
export class CheckoutOverviewPage extends BasePage {
  readonly itemNames: Locator;
  readonly subtotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    super(page);
    this.itemNames = page.getByTestId('inventory-item-name');
    this.subtotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.total = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
    this.cancelButton = page.getByTestId('cancel');
  }

  /** Reads "Item total: $37.98" style labels as numbers. */
  static money(label: string): number {
    const match = label.match(/\$([\d.]+)/);
    if (!match) throw new Error(`No dollar amount in "${label}"`);
    return Number(match[1]);
  }

  async amounts() {
    const [subtotal, tax, total] = await Promise.all([
      this.subtotal.innerText(),
      this.tax.innerText(),
      this.total.innerText(),
    ]);
    return {
      subtotal: CheckoutOverviewPage.money(subtotal),
      tax: CheckoutOverviewPage.money(tax),
      total: CheckoutOverviewPage.money(total),
    };
  }
}

/** /checkout-complete.html */
export class CheckoutCompletePage extends BasePage {
  readonly header: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    super(page);
    this.header = page.getByTestId('complete-header');
    this.backHomeButton = page.getByTestId('back-to-products');
  }
}
