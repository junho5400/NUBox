import { expect, test } from '@playwright/test';
import { seedCatalog, signIn } from './fixtures';

test.beforeEach(async ({ request }) => {
  await seedCatalog(request);
});

// Given a student is signed in
// When they go to the Inventory or Settings page
// Then they don't see staff tools
test('students who open staff pages are sent back to the catalog without staff tools', async ({ page }) => {
  await signIn(page);

  const catalogHeading = page.getByRole('heading', { name: 'Found items' });
  const staffNav = page.getByRole('navigation', { name: 'Main' });
  // The catalog has its own pickup-desk filter; the staff desk picker lives in the header.
  const staffDeskPicker = page.getByRole('banner').getByRole('button', { name: 'Desk', exact: true });

  await expect(staffNav).toHaveCount(0);
  await expect(staffDeskPicker).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Log item' })).toHaveCount(0);

  for (const path of ['/inventory', '/inventory/backpack', '/log', '/activity', '/settings']) {
    await page.goto(path);
    await expect(page, `${path} should redirect a student`).toHaveURL(/\/$/);
    await expect(catalogHeading).toBeVisible();
    await expect(staffNav).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Inventory' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Release to owner' })).toHaveCount(0);
  }
});
