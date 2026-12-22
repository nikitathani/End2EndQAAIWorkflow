# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: saucedemo-checkout\checkout-flow.spec.js >> SCRUM-101 checkout flow >> Cancel from overview returns to inventory and retains cart
- Location: tests\saucedemo-checkout\checkout-flow.spec.js:59:3

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /inventory\.html$/
Received string:  "https://www.saucedemo.com/cart.html"
Timeout: 5000ms

Call log:
  - Expect "toHaveURL" with timeout 5000ms
    13 × locator resolved to <html lang="en">…</html>
       - unexpected value "https://www.saucedemo.com/cart.html"

```

```yaml
- banner:
  - button "Open Menu"
  - img "Open Menu"
  - text: Swag Labs
  - button "Cart, 1 items": "1"
  - text: Your Cart
- main:
  - text: QTY Description 1
  - button "View details for Sauce Labs Backpack": Sauce Labs Backpack
  - text: carry.allTheThings() with the sleek, streamlined Sly Pack that melds uncompromising style with unequaled laptop and tablet protection. $29.99
  - button "Remove"
  - button "Continue Shopping"
  - button "Checkout"
- contentinfo:
  - list:
    - listitem:
      - link "X":
        - /url: https://x.com/saucelabs
    - listitem:
      - link "Facebook":
        - /url: https://www.facebook.com/saucelabs
    - listitem:
      - link "LinkedIn":
        - /url: https://www.linkedin.com/company/sauce-labs/
  - text: © 2026 Sauce Labs. All Rights Reserved. Terms of Service | Privacy Policy
```

# Test source

```ts
  1   | const { test, expect } = require('@playwright/test');
  2   | 
  3   | const baseURL = 'https://www.saucedemo.com';
  4   | 
  5   | async function signIn(page) {
  6   |   await page.goto(baseURL);
  7   |   await page.getByRole('textbox', { name: 'Username' }).fill('standard_user');
  8   |   await page.getByRole('textbox', { name: 'Password' }).fill('secret_sauce');
  9   |   await page.getByRole('button', { name: 'Login' }).click();
  10  |   await expect(page).toHaveURL(/inventory\.html$/);
  11  | }
  12  | 
  13  | async function addBackpackAndOpenCheckout(page) {
  14  |   await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  15  |   await page.getByRole('button', { name: 'Cart, 1 items' }).click();
  16  |   await page.getByRole('button', { name: 'Checkout' }).click();
  17  | }
  18  | 
  19  | async function completeInformation(page) {
  20  |   await page.getByRole('textbox', { name: 'First Name' }).fill('Ada');
  21  |   await page.getByRole('textbox', { name: 'Last Name' }).fill('Lovelace');
  22  |   await page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill('90210');
  23  |   await page.getByRole('button', { name: 'Continue' }).click();
  24  | }
  25  | 
  26  | test.describe('SCRUM-101 checkout flow', () => {
  27  |   test('Order overview totals and successful purchase', async ({ page }) => {
  28  |     await signIn(page);
  29  |     await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  30  |     await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
  31  |     await page.getByRole('button', { name: 'Cart, 2 items' }).click();
  32  |     await page.getByRole('button', { name: 'Checkout' }).click();
  33  |     await completeInformation(page);
  34  | 
  35  |     await expect(page).toHaveURL(/checkout-step-two\.html$/);
  36  |     await expect(page.getByText('SauceCard #31337')).toBeVisible();
  37  |     await expect(page.getByText('Free Pony Express Delivery!')).toBeVisible();
  38  |     await expect(page.getByText('Item total: $39.98')).toBeVisible();
  39  |     await expect(page.getByText('Tax: $3.20')).toBeVisible();
  40  |     await expect(page.getByText('Total: $43.18')).toBeVisible();
  41  | 
  42  |     await page.getByRole('button', { name: 'Finish' }).click();
  43  |     await expect(page).toHaveURL(/checkout-complete\.html$/);
  44  |     await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
  45  |     await expect(page.getByRole('button', { name: 'Cart, empty' })).toBeVisible();
  46  |     await page.getByRole('button', { name: 'Back Home' }).click();
  47  |     await expect(page).toHaveURL(/inventory\.html$/);
  48  |   });
  49  | 
  50  |   test('Cancel from checkout information returns to cart', async ({ page }) => {
  51  |     await signIn(page);
  52  |     await addBackpackAndOpenCheckout(page);
  53  |     await page.getByRole('button', { name: 'Cancel' }).click();
  54  | 
  55  |     await expect(page).toHaveURL(/cart\.html$/);
  56  |     await expect(page.getByText('Sauce Labs Backpack')).toBeVisible();
  57  |   });
  58  | 
  59  |   test('Cancel from overview returns to inventory and retains cart', async ({ page }) => {
  60  |     await signIn(page);
  61  |     await addBackpackAndOpenCheckout(page);
  62  |     await completeInformation(page);
  63  |     await page.getByRole('button', { name: 'Cancel' }).click();
  64  | 
> 65  |     await expect(page).toHaveURL(/inventory\.html$/);
      |                        ^ Error: expect(page).toHaveURL(expected) failed
  66  |     await expect(page.getByRole('button', { name: 'Cart, 1 items' })).toBeVisible();
  67  |   });
  68  | 
  69  |   test('AC5 rejects invalid non-empty checkout values', async ({ page }) => {
  70  |     // Known live-app mismatch: invalid non-empty values currently advance to step two.
  71  |     // Keep this test expected-to-fail until AC5 validation is implemented.
  72  |     test.fail(true, 'Known bug: invalid non-empty checkout values are accepted, violating AC5');
  73  | 
  74  |     await signIn(page);
  75  |     await addBackpackAndOpenCheckout(page);
  76  |     await page.getByRole('textbox', { name: 'First Name' }).fill('@#$');
  77  |     await page.getByRole('textbox', { name: 'Last Name' }).fill('Test');
  78  |     await page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill('ABC');
  79  |     await page.getByRole('button', { name: 'Continue' }).click();
  80  | 
  81  |     // Record the observed live behavior; the page title is generic text, not a heading.
  82  |     await expect(page).toHaveURL(/checkout-step-two\.html$/);
  83  |     await expect(page.getByText('Checkout: Overview', { exact: true })).toBeVisible();
  84  | 
  85  |     // AC5 acceptance assertion: invalid values must be rejected without advancing.
  86  |     await expect(page).toHaveURL(/checkout-step-one\.html$/);
  87  |   });
  88  | 
  89  |   test('Empty cart has no checkout action', async ({ page }) => {
  90  |     // Known live-app mismatch: Checkout is enabled even when the cart is empty.
  91  |     // Keep the business-rule guard assertion and track the failure until the app is fixed.
  92  |     test.fail(true, 'Known bug: empty cart still exposes an enabled Checkout button');
  93  | 
  94  |     await signIn(page);
  95  |     await page.getByRole('button', { name: 'Cart, empty' }).click();
  96  | 
  97  |     await expect(page).toHaveURL(/cart\.html$/);
  98  |     await expect(page.getByText('Sauce Labs Backpack')).toHaveCount(0);
  99  |     await expect(page.getByRole('button', { name: 'Checkout' })).toHaveCount(0);
  100 |   });
  101 | 
  102 |   test('Direct checkout access while signed out redirects to login', async ({ page }) => {
  103 |     await page.goto(`${baseURL}/checkout-step-one.html`);
  104 | 
  105 |     await expect(page).toHaveURL(baseURL + '/');
  106 |     await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  107 |   });
  108 | 
  109 |   test('Browser back preserves cart and checkout remains usable on a mobile viewport', async ({ page }) => {
  110 |     await signIn(page);
  111 |     await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  112 |     await page.getByRole('button', { name: 'Cart, 1 items' }).click();
  113 |     await page.getByRole('button', { name: 'Checkout' }).click();
  114 |     await expect(page).toHaveURL(/checkout-step-one\.html$/);
  115 | 
  116 |     await page.goBack();
  117 |     await expect(page).toHaveURL(/cart\.html$/);
  118 |     await expect(page.getByText('Sauce Labs Backpack')).toBeVisible();
  119 | 
  120 |     await page.setViewportSize({ width: 390, height: 844 });
  121 |     await page.getByRole('button', { name: 'Checkout' }).click();
  122 |     await expect(page.getByRole('textbox', { name: 'First Name' })).toBeVisible();
  123 |     await expect(page.getByRole('textbox', { name: 'Last Name' })).toBeVisible();
  124 |     await expect(page.getByRole('textbox', { name: 'Zip/Postal Code' })).toBeVisible();
  125 |     await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
  126 |   });
  127 | });
  128 | 
```