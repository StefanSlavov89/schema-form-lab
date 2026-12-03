import { test, expect } from '@playwright/test';

test('claim form renders with its static fields and a submit button', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('group', { name: 'Vehicle damage claim' })).toBeVisible();
  await expect(page.getByLabel('Damage type')).toBeVisible();
  await expect(page.getByLabel('Description')).toBeVisible();
  await expect(page.getByLabel('Incident date')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Submit' })).toBeVisible();
});
