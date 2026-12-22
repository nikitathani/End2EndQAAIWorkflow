const { test, expect } = require('@playwright/test');

test.describe('SauceDemo Checkout Workflow', () => {
  test('Cart Review and Continue Shopping', async ({ page }) => {
    // 1. Navigate to SauceDemo and verify the login page displays Username and Password fields.
    await page.goto('https://www.saucedemo.com');
    await expect(page.getByRole('textbox', { name: 'Username' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Password' })).toBeVisible();

    // 2. Sign in as standard_user / secret_sauce and verify the inventory page is displayed.
    await page.getByRole('textbox', { name: 'Username' }).fill('standard_user');
    await page.getByRole('textbox', { name: 'Password' }).fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/inventory\.html$/);
    await expect(page.getByText('Products', { exact: true })).toBeVisible();

    // 3. Add Sauce Labs Backpack and Sauce Labs Bike Light; verify the cart count.
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
    await expect(page.getByRole('button', { name: 'Cart, 2 items' })).toBeVisible();

    // 4. Review the cart items, their details, navigation actions, and the absence of a subtotal.
    await page.getByRole('button', { name: 'Cart, 2 items' }).click();
    await expect(page).toHaveURL(/cart\.html$/);
    const cartItems = page.locator('.cart_item');
    await expect(cartItems).toHaveCount(2);
    await expect(cartItems.nth(0).locator('.cart_quantity')).toHaveText('1');
    await expect(cartItems.nth(0)).toContainText('Sauce Labs Backpack');
    await expect(cartItems.nth(0)).toContainText('carry.allTheThings() with the sleek, streamlined Sly Pack');
    await expect(cartItems.nth(0)).toContainText('$29.99');
    await expect(cartItems.nth(1).locator('.cart_quantity')).toHaveText('1');
    await expect(cartItems.nth(1)).toContainText('Sauce Labs Bike Light');
    await expect(cartItems.nth(1)).toContainText('A red light isn\'t the desired state in testing');
    await expect(cartItems.nth(1)).toContainText('$9.99');
    await expect(page.getByRole('button', { name: 'Continue Shopping' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Checkout' })).toBeVisible();
    await expect(page.getByText('Subtotal', { exact: true })).toHaveCount(0);
    await expect(page.getByText('Item total', { exact: true })).toHaveCount(0);

    // 5. Return to inventory and verify the cart items remain.
    await page.getByRole('button', { name: 'Continue Shopping' }).click();
    await expect(page).toHaveURL(/inventory\.html$/);
    await expect(page.getByRole('button', { name: 'Cart, 2 items' })).toBeVisible();
  });
});