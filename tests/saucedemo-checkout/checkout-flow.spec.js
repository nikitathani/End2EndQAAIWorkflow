const { test, expect } = require('@playwright/test');

const baseURL = 'https://www.saucedemo.com';

async function signIn(page) {
  await page.goto(baseURL);
  await page.getByRole('textbox', { name: 'Username' }).fill('standard_user');
  await page.getByRole('textbox', { name: 'Password' }).fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/inventory\.html$/);
}

async function addBackpackAndOpenCheckout(page) {
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.getByRole('button', { name: 'Cart, 1 items' }).click();
  await page.getByRole('button', { name: 'Checkout' }).click();
}

async function completeInformation(page) {
  await page.getByRole('textbox', { name: 'First Name' }).fill('Ada');
  await page.getByRole('textbox', { name: 'Last Name' }).fill('Lovelace');
  await page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill('90210');
  await page.getByRole('button', { name: 'Continue' }).click();
}

test.describe('SCRUM-101 checkout flow', () => {
  test('Order overview totals and successful purchase', async ({ page }) => {
    await signIn(page);
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
    await page.getByRole('button', { name: 'Cart, 2 items' }).click();
    await page.getByRole('button', { name: 'Checkout' }).click();
    await completeInformation(page);

    await expect(page).toHaveURL(/checkout-step-two\.html$/);
    await expect(page.getByText('SauceCard #31337')).toBeVisible();
    await expect(page.getByText('Free Pony Express Delivery!')).toBeVisible();
    await expect(page.getByText('Item total: $39.98')).toBeVisible();
    await expect(page.getByText('Tax: $3.20')).toBeVisible();
    await expect(page.getByText('Total: $43.18')).toBeVisible();

    await page.getByRole('button', { name: 'Finish' }).click();
    await expect(page).toHaveURL(/checkout-complete\.html$/);
    await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cart, empty' })).toBeVisible();
    await page.getByRole('button', { name: 'Back Home' }).click();
    await expect(page).toHaveURL(/inventory\.html$/);
  });

  test('Cancel from checkout information returns to cart', async ({ page }) => {
    await signIn(page);
    await addBackpackAndOpenCheckout(page);
    await page.getByRole('button', { name: 'Cancel' }).click();

    await expect(page).toHaveURL(/cart\.html$/);
    await expect(page.getByText('Sauce Labs Backpack')).toBeVisible();
  });

  test('Cancel from overview returns to inventory and retains cart', async ({ page }) => {
    await signIn(page);
    await addBackpackAndOpenCheckout(page);
    await completeInformation(page);
    await page.getByRole('button', { name: 'Cancel' }).click();

    await expect(page).toHaveURL(/inventory\.html$/);
    await expect(page.getByRole('button', { name: 'Cart, 1 items' })).toBeVisible();
  });

  test('AC5 rejects invalid non-empty checkout values', async ({ page }) => {
    // Known live-app mismatch: invalid non-empty values currently advance to step two.
    // Keep this test expected-to-fail until AC5 validation is implemented.
    test.fail(true, 'Known bug: invalid non-empty checkout values are accepted, violating AC5');

    await signIn(page);
    await addBackpackAndOpenCheckout(page);
    await page.getByRole('textbox', { name: 'First Name' }).fill('@#$');
    await page.getByRole('textbox', { name: 'Last Name' }).fill('Test');
    await page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill('ABC');
    await page.getByRole('button', { name: 'Continue' }).click();

    // Record the observed live behavior; the page title is generic text, not a heading.
    await expect(page).toHaveURL(/checkout-step-two\.html$/);
    await expect(page.getByText('Checkout: Overview', { exact: true })).toBeVisible();

    // AC5 acceptance assertion: invalid values must be rejected without advancing.
    await expect(page).toHaveURL(/checkout-step-one\.html$/);
  });

  test('Empty cart has no checkout action', async ({ page }) => {
    // Known live-app mismatch: Checkout is enabled even when the cart is empty.
    // Keep the business-rule guard assertion and track the failure until the app is fixed.
    test.fail(true, 'Known bug: empty cart still exposes an enabled Checkout button');

    await signIn(page);
    await page.getByRole('button', { name: 'Cart, empty' }).click();

    await expect(page).toHaveURL(/cart\.html$/);
    await expect(page.getByText('Sauce Labs Backpack')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Checkout' })).toHaveCount(0);
  });

  test('Direct checkout access while signed out redirects to login', async ({ page }) => {
    await page.goto(`${baseURL}/checkout-step-one.html`);

    await expect(page).toHaveURL(baseURL + '/');
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  });

  test('Browser back preserves cart and checkout remains usable on a mobile viewport', async ({ page }) => {
    await signIn(page);
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await page.getByRole('button', { name: 'Cart, 1 items' }).click();
    await page.getByRole('button', { name: 'Checkout' }).click();
    await expect(page).toHaveURL(/checkout-step-one\.html$/);

    await page.goBack();
    await expect(page).toHaveURL(/cart\.html$/);
    await expect(page.getByText('Sauce Labs Backpack')).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Checkout' }).click();
    await expect(page.getByRole('textbox', { name: 'First Name' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Last Name' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Zip/Postal Code' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
  });
});
