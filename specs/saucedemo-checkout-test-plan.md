# SCRUM-101 SauceDemo Checkout Test Plan

## Scope and setup

- Application: https://www.saucedemo.com
- User: `standard_user` / `secret_sauce`
- Browser targets: Chromium, Firefox, and WebKit (Playwright projects); mobile viewport checks are recommended.
- Test data: Products Sauce Labs Backpack ($29.99), Sauce Labs Bike Light ($9.99); valid customer Ada Lovelace, postal code 90210; invalid-but-nonempty values `@#$`, `Test`, `ABC`.
- Each scenario should begin with a clean application state. Add products to cart through the inventory page unless stated otherwise.

## Scenarios

### TC-01 — Review cart line items and continue shopping (AC1)
1. Sign in, add the Backpack and Bike Light, and open the cart.
   - Expected: Cart count is two; both rows display quantity 1, product name, description, and correct unit price.
2. Inspect cart actions and pricing.
   - Expected: Continue Shopping and Checkout are available. Record whether a cart subtotal/total is displayed.
3. Select Continue Shopping.
   - Expected: Inventory page opens and both products remain in the cart.
- Data: Backpack, Bike Light.

### TC-02 — Required checkout fields (AC2)
1. Sign in, add a product, open cart, and select Checkout.
   - Expected: Checkout: Your Information page has First Name, Last Name, Zip/Postal Code, Continue, and Cancel.
2. Submit all fields empty; then submit with only first name; then with first and last name.
   - Expected: Sequential errors identify First Name, Last Name, and Postal Code as required, without leaving the information page.
3. Enter a postal code.
   - Expected: The form accepts the completed required fields and can continue.
- Data: Ada, Lovelace, 90210.

### TC-03 — Validate order overview and finish purchase (AC3, AC4)
1. Add Backpack and Bike Light, proceed through checkout using valid customer details.
   - Expected: Overview lists both items and their unit prices, payment (SauceCard #31337), and shipping (Free Pony Express Delivery!).
2. Verify price arithmetic.
   - Expected: Item total $39.98, tax $3.20, total $43.18.
3. Select Finish.
   - Expected: Confirmation displays “Thank you for your order!” and Back Home; cart becomes empty.
4. Select Back Home.
   - Expected: Inventory page opens.
- Data: Ada Lovelace, 90210; Backpack and Bike Light.

### TC-04 — Cancel from checkout information (business rule 5)
1. Start checkout for a non-empty cart and select Cancel on the information page.
   - Expected: User returns to cart and cart contents remain.
- Data: Backpack.

### TC-05 — Cancel from order overview (AC3, business rule 5)
1. Complete valid checkout information to reach Overview and select Cancel.
   - Expected: Checkout is canceled, inventory page opens, and cart contents are retained.
- Data: Backpack, Ada Lovelace, 90210.

### TC-06 — Reject invalid nonempty information (AC5)
1. On Checkout: Your Information enter `@#$` as first name, `Test` as last name, and `ABC` as postal code, then Continue.
   - Expected per story: Validation feedback appears and progression is blocked until values are valid.
   - Record actual behavior carefully; acceptance must be judged against the live application, not assumed.
- Data: `@#$`, `Test`, `ABC`.

### TC-07 — Empty-cart checkout guard (business rule 3)
1. Sign in with an empty cart and inspect the cart page.
   - Expected: No items; Checkout is unavailable or attempting it is prevented.
- Data: Empty cart.

### TC-08 — Authentication guard (business rule 2)
1. Sign out, then navigate directly to a checkout route.
   - Expected: Unauthenticated user is redirected to login or otherwise prevented from accessing checkout.
- Data: `standard_user` session signed out.

### TC-09 — Browser back and responsive checkout navigation (technical note)
1. Navigate from cart to checkout information, then use browser Back.
   - Expected: Return to cart without losing its products.
2. Repeat at a narrow mobile viewport and inspect form fields and actions.
   - Expected: Content remains readable and checkout controls are visible and usable without horizontal overflow.
- Data: Backpack; mobile viewport approximately 390 × 844.

## Execution notes

Capture pass/fail, observed URL, browser, and evidence for each scenario. TC-06 is specifically a validation probe because implementations may only enforce non-empty fields. Do not mark unexecuted scenarios as passed.