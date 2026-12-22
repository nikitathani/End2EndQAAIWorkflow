# SCRUM-101 Checkout Test Execution Report

**Application:** https://www.saucedemo.com  
**Execution date:** 2026-12-22  
**Account:** `standard_user` (password intentionally omitted)  
**Browsers:** Manual exploratory run in integrated browser; automation targets Chromium, Firefox, and WebKit.

## Executive summary

- **Planned:** 9 scenarios.
- **Automated:** 9 scenarios, run against Chromium, Firefox, and WebKit (27 executions).
- **Final automation:** 27 executions across Chromium, Firefox, and WebKit: **20 passed, 6 expected failures, 1 unexpected failure**.
- **Overall:** **FAIL against acceptance/business rules.** Invalid non-empty checkout data proceeds to overview (AC5 gap), the empty cart still exposes Checkout (business rule 3 gap), and overview cancellation failed to navigate in WebKit.

## Manual exploratory results

| Area | Result | Observation |
|---|---|---|
| Login and inventory | PASS | `standard_user` opened inventory. |
| Cart review | PASS with discrepancy | Backpack and Bike Light showed quantity, descriptions, and prices ($29.99, $9.99), plus Continue Shopping and Checkout. Cart page did not show a subtotal/total. |
| Required checkout fields | PASS | Empty submission reported First Name required; progressive submissions identified Last Name and Postal Code as required. |
| Invalid non-empty values | FAIL | `@#$`, `Test`, and `ABC` were accepted and advanced to overview, violating AC5. |
| Order overview | PASS | SauceCard #31337, Free Pony Express Delivery!, subtotal $39.98, tax $3.20, total $43.18. |
| Order completion | PASS | Confirmation displayed “Thank you for your order!” and Back Home; cart was empty after Finish. |
| Cancellation | PASS in explored paths | Cancel from information returned to cart with item retained; overview Cancel returned to inventory with cart retained. |
| Empty-cart guard | FAIL | Empty cart view displayed Checkout, contrary to business rule 3. |

A cart screenshot was captured during exploration in the conversation session but was not persisted as a workspace image. The browser console showed some 401 resource responses while the tested flows remained usable.

## Automated results and healing

Automation files: [checkout-flow.spec.js](../tests/saucedemo-checkout/checkout-flow.spec.js), [cart-review-and-continue-shopping.spec.js](../tests/saucedemo-checkout/cart-review-and-continue-shopping.spec.js), and [checkout-required-fields.spec.js](../tests/saucedemo-checkout/checkout-required-fields.spec.js).

The configured projects are Chromium, Firefox, and WebKit. Assertions for the two confirmed application defects are retained and annotated as expected failures; they were not weakened. Locators were adjusted to match the observed accessible cart button name and generic-text overview title. The final serial run executed all 9 scenarios in each browser.

| Outcome | Count | Details |
|---|---:|---|
| Passed | 20 | Happy path, cart, required fields, login guard, and back/mobile checks passed in their browser runs. |
| Expected failures | 6 | AC5 invalid-data and empty-cart guard assertions failed as expected in each of 3 browsers. |
| Unexpected failures | 1 | WebKit Cancel from overview remained at `cart.html` instead of reaching inventory. |
| Total | 27 | 9 scenarios × 3 configured browsers. |

## Defects log

### DEF-SCRUM-101-01 — Invalid non-empty checkout values are accepted
- **Severity:** Medium
- **Steps:** Login; add an item; open Checkout; enter First Name `@#$`, Last Name `Test`, Zip/Postal Code `ABC`; select Continue.
- **Expected:** Validation feedback and remain on information step until values are valid.
- **Actual:** Overview page opens.
- **Evidence:** Manual observation and automated expected-failure assertion.
- **Environment:** SauceDemo, standard_user, integrated browser; reproduced in Chromium automation.

### DEF-SCRUM-101-02 — Checkout is offered for an empty cart
- **Severity:** Medium
- **Steps:** Login with an empty cart and open the cart.
- **Expected:** Checkout unavailable or blocked per business rule 3.
- **Actual:** Checkout button is visible and enabled.
- **Evidence:** Playwright failure snapshot and retained expected-failure assertion.
- **Environment:** SauceDemo, standard_user, Chromium automation.

### DEF-SCRUM-101-03 — WebKit overview cancellation navigation (needs triage)
- **Severity:** Low / unconfirmed
- **Description:** The final full cross-browser run reproduced a cancellation test remaining on cart rather than reaching inventory in WebKit.
- **Expected:** Inventory page with cart retained.
- **Actual:** WebKit remained at `cart.html`; Chromium and Firefox passed this scenario.
- **Evidence:** [error-context.md](saucedemo-checkout-checkou-99178--inventory-and-retains-cart-webkit/error-context.md).

## Coverage analysis

| Acceptance / rule | Manual | Automated | Coverage |
|---|---|---|---|
| AC1 Cart review | Yes | Yes | Items and continue-shopping navigation; cart total absent in observed UI. |
| AC2 Required fields | Yes | Yes | Sequential required-field validation. |
| AC3 Overview | Yes | Yes | Items, payment, shipping, totals, and Cancel. |
| AC4 Completion | Yes | Yes | Confirmation, cart clear, Back Home. |
| AC5 Invalid data | Yes | Yes | Defect reproduced; expected-failure assertion retained. |
| Login guard | Login exercised | Yes | Direct signed-out checkout route covered. |
| Non-empty cart rule | Probe by automation | Yes | Fails: checkout remains exposed when cart is empty. |
| Clear cart after order | Yes | Yes | Verified after Finish. |
| Browser Back / mobile viewport | Not separately explored | Yes | Combined automation test checks back navigation and field/action visibility at 390 × 844. |
| Browser matrix | Partly explored | Yes | Final full-suite status pending. |

## Recommendations and workflow status

1. Implement validation for invalid names/postal codes and remove the expected-failure annotation only after AC5 passes.
2. Disable or block Checkout when cart is empty and verify the guard across browsers.
3. Investigate any WebKit cancellation failure if reproduced in the final run.
4. Persist screenshots and traces as workspace artifacts in future runs.
5. The local MCP config is excluded from delivery because it contained a hard-coded credential. The configuration now uses a masked VS Code input instead; revoke and replace the previously embedded token.
6. Local Git commit `d55f6ae` was created on `main`. Push to the configured URL was attempted but GitHub returned “Repository not found.” The supplied `https://github.com/repos` URL leads to sign-in and is not a repository remote; a verified repository URL and access are still needed to complete push.
