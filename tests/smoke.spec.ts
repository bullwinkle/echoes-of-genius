import { test, expect } from '@playwright/test';

test('homepage loads with correct title', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Echoes of Genius/);
});

test('homepage has hero section', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero-title')).toBeVisible();
});

test('OG meta tags exist on homepage', async ({ page }) => {
  await page.goto('/');
  const ogTitle = await page.locator('meta[property="og:title"]').getAttribute('content');
  expect(ogTitle).toContain('Echoes of Genius');
  const ogDesc = await page.locator('meta[property="og:description"]').getAttribute('content');
  expect(ogDesc).toBeTruthy();
});

test('noindex meta tag is present', async ({ page }) => {
  await page.goto('/');
  const robots = await page.locator('meta[name="robots"]').getAttribute('content');
  expect(robots).toContain('noindex');
});

test('articles page loads', async ({ page }) => {
  await page.goto('/articles');
  await expect(page).toHaveTitle(/Articles.*Echoes of Genius/);
});

test('about page loads', async ({ page }) => {
  await page.goto('/about');
  await expect(page).toHaveTitle(/About.*Echoes of Genius/);
});

test('404 page shows friendly message', async ({ page }) => {
  await page.goto('/this-does-not-exist');
  const body = await page.textContent('body');
  expect(body).toContain('Lost in the ruins');
});

test('navigation links exist', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('nav a[href="/articles"]')).toBeVisible();
  await expect(page.locator('nav a[href="/about"]')).toBeVisible();
});

test('footer has sponsor link', async ({ page }) => {
  await page.goto('/');
  const sponsor = page.locator('a[href*="github.com/sponsors"]');
  await expect(sponsor).toBeVisible();
});
