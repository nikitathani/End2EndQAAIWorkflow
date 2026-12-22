const { test, expect } = require('@playwright/test');

test.describe('SauceDemo Checkout Workflow', () => {
  test('Checkout Required Fields', async ({ page }) => {
    // 1. Log in and verify the inventory page is displayed.
    await page.goto('https://www.saucedemo.com');
    await page.getByRole('textbox', { name: 'Username' }).fill('standard_user');
    await page.getByRole('textbox', { name: 'Password' }).fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/inventory\.html$/);

    // 2. Add a product, open the cart, and start checkout.
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await page.getByRole('button', { name: 'Cart, 1 items' }).click();
    await page.getByRole('button', { name: 'Checkout' }).click();
    await expect(page).toHaveURL(/checkout-step-one\.html$/);

    // 3. Verify all required checkout information fields are available.
    const firstName = page.getByRole('textbox', { name: 'First Name' });
    const lastName = page.getByRole('textbox', { name: 'Last Name' });
    const postalCode = page.getByRole('textbox', { name: 'Zip/Postal Code' });
    await expect(firstName).toBeVisible();
    await expect(lastName).toBeVisible();
    await expect(postalCode).toBeVisible();

    // 4. Submit the empty form and verify First Name is required.
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('alert')).toHaveText('Error: First Name is required');

    // 5. Enter only a first name and verify Last Name is required.
    await firstName.fill('Ada');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('alert')).toHaveText('Error: Last Name is required');

    // 6. Enter a last name and verify Postal Code is required.
    await lastName.fill('Lovelace');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('alert')).toHaveText('Error: Postal Code is required');
    await expect(page).toHaveURL(/checkout-step-one\.html$/);

    // 7. Correct the missing postal code and verify the value is accepted by the form.
    await postalCode.fill('90210');
    await expect(postalCode).toHaveValue('90210');
  });
});