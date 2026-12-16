const { test, expect } = require('@playwright/test');
const base = process.env.PORTFOLIO_STAGING_URL;
const production = process.env.PORTFOLIO_PRODUCTION_URL;
const email = process.env.PORTFOLIO_TEST_EMAIL;
const password = process.env.PORTFOLIO_TEST_PASSWORD;

// Read-only staging regression: no portfolio records are created, edited, or deleted.
test('staging admin login opens the authenticated dashboard', async ({ browser }) => {
  for (const [key, value] of Object.entries({PORTFOLIO_STAGING_URL:base, PORTFOLIO_PRODUCTION_URL:production, PORTFOLIO_TEST_EMAIL:email, PORTFOLIO_TEST_PASSWORD:password})) {
    expect(Boolean(value), `${key} must be configured; do not silently skip staging verification`).toBe(true);
  }
  const stagingUrl = new URL(base);
  const productionUrl = new URL(production);
  expect(stagingUrl.protocol, 'Staging must use HTTPS').toBe('https:');
  expect(productionUrl.protocol, 'Production must use HTTPS').toBe('https:');
  expect(stagingUrl.origin, 'Staging must not be the production origin').not.toBe(productionUrl.origin);
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(new URL('/owner.html', stagingUrl), { waitUntil: 'domcontentloaded' });
    const emailField = page.locator('#loginEmail');
    const passwordField = page.locator('#loginPassword');
    await expect(emailField).toBeVisible({timeout:15000});
    await emailField.fill(email);
    await passwordField.fill(password);
    await page.locator('#loginForm button[type=submit]').click();
    await expect(page.locator('#adminPanel'), 'Authentication must actually reveal the dashboard').toBeVisible({timeout:20000});
    await expect(page.locator('#authPanel')).toBeHidden();
    await expect(page.locator('[data-tab="overview"]')).toBeVisible();
    expect(errors, 'Uncaught browser errors').toEqual([]);
  } finally {
    await context.close();
  }
});
