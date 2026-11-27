const { test, expect } = require('@playwright/test');
const pages = ['/', '/projects.html', '/certifications.html', '/profile.html', '/contact.html', '/owner.html'];
for (const route of pages) {
  test(`mobile and desktop smoke ${route}`, async ({ browser }) => {
    for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 768 }]) {
      const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const localErrors = [];
      page.on('pageerror', error => { if (!/network|fetch|supabase|unauthorized|authentication/i.test(error.message)) localErrors.push(error.message); });
      const response = await page.goto(`http://127.0.0.1:4173${route}`, { waitUntil: 'domcontentloaded' });
      expect(response.status()).toBeLessThan(400);
      await expect(page.locator('body')).toBeVisible();
      expect(await page.title()).not.toBe('');
      // Only validate layout when all page-specific boot scripts have had a chance to run.
      await page.waitForTimeout(700);
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(width).toBeLessThanOrEqual(viewport.width + 8);
      expect(localErrors, `Unexpected browser exceptions at ${route}`).toEqual([]);
      await context.close();
    }
  });
}
