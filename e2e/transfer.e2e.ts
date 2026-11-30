import { expect, test } from '@playwright/test';
import { seedCatalog, signIn } from './fixtures';

test.beforeEach(async ({ request }) => {
  await seedCatalog(request);
});

test('staff can transfer an item to another desk and students see the new pickup desk', async ({ browser, page }) => {
  await signIn(page, 'staff');
  await page.getByRole('link', { name: 'Black backpack', exact: true }).click();
  const panel = page.getByRole('complementary', { name: 'Black backpack' });
  await panel.getByRole('button', { name: 'Transfer', exact: true }).click();

  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'To', exact: true }).click();
  await page.getByRole('option', { name: 'Main Library', exact: true }).click();
  await dialog.getByRole('button', { name: 'Transfer', exact: true }).click();

  await expect(page.getByText('Transferred to Main Library')).toBeVisible();
  await expect(dialog).toHaveCount(0);
  await expect(panel.getByRole('region', { name: 'History' }))
    .toContainText('Transferred from Norris Center to Main Library');

  await page.getByRole('button', { name: 'Desk', exact: true }).click();
  await page.getByRole('option', { name: 'Main Library', exact: true }).click();
  await expect(page.getByRole('row', { name: /Black backpack/ })).toContainText('Main Library');
  await expect(page.getByRole('row', { name: /Blue Hydro Flask/ })).toBeVisible();

  const studentContext = await browser.newContext();
  try {
    const student = await studentContext.newPage();
    await signIn(student);
    await student.getByRole('link', { name: /Black backpack/ }).click();
    await expect(student.getByRole('region', { name: 'Pick it up at' })).toContainText('Main Library');
  } finally {
    await studentContext.close();
  }
});
