import { expect, test } from '@playwright/test';

test('home page loads', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Proposal Generator for Consultants');
  await expect(page.locator('button')).toContainText('Generate proposal');
});

test('generates a proposal from the form', async ({ page }) => {
  await page.goto('/');
  await page.locator('input[name="clientName"]').fill('Harbour Legal LLP');
  await page.getByRole('button', { name: 'Generate proposal' }).click();
  await expect(page.getByText('Executive summary', { exact: false }).first()).toBeVisible();
  await expect(page.getByText('Harbour Legal LLP', { exact: false }).first()).toBeVisible();
});

test('does not submit without a client name', async ({ page }) => {
  let requests = 0;
  page.on('request', (request) => { if (request.url().includes('/api/proposals')) requests += 1; });
  await page.goto('/');
  await page.getByRole('button', { name: 'Generate proposal' }).click();
  await expect(page.getByText('Your proposal output will appear here.')).toBeVisible();
  expect(requests).toBe(0);
});

test('results stay within the screen width', async ({ page }) => {
  await page.goto('/');
  await page.locator('input[name="clientName"]').fill('Harbour Legal LLP');
  await page.getByRole('button', { name: 'Generate proposal' }).click();
  await expect(page.getByText('Executive summary', { exact: false }).first()).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});
