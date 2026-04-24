import { test, expect } from '@playwright/test';

const tinyPng = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7ZxqQAAAAASUVORK5CYII=',
  'base64',
);

const seedMockSession = async (page, user) => {
  await page.addInitScript((mockUser) => {
    localStorage.setItem('access_token', 'mock_access_token');
    localStorage.setItem('refresh_token', 'mock_refresh_token');
    localStorage.setItem('mock_user', JSON.stringify(mockUser));
  }, user);
};

test('quantity modal lets the user choose quantity before adding to cart', async ({ page }) => {
  await seedMockSession(page, {
    id: 101,
    email: 'user@aya.local',
    username: 'aya12',
    first_name: 'Aya',
    is_admin: false,
  });

  await page.goto('/products', { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Welcome, Aya')).toBeVisible();
  await page.getByRole('button', { name: /\+ Add/ }).first().click();

  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByLabel('Increase quantity').click();
  await page.getByRole('button', { name: 'Add 2' }).click();

  const cartLink = page.locator('nav [aria-label^="Cart with"]');
  await expect(cartLink).toHaveAttribute('aria-label', 'Cart with 2 items');
});

test('admin can add a dish with an uploaded image', async ({ page }) => {
  await seedMockSession(page, {
    id: 202,
    email: 'admin@aya.local',
    username: 'admin',
    first_name: 'Aya',
    is_admin: true,
  });

  await page.goto('/admin', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Admin - Add Dish' })).toBeVisible();

  await page.getByPlaceholder('Dish name').fill('Playwright Test Dish');
  await page.getByPlaceholder('Description').fill('Created by Playwright with an uploaded preview image.');
  await page.getByPlaceholder('Price').fill('17.25');
  await page.getByLabel('Dish image').setInputFiles({
    name: 'dish.png',
    mimeType: 'image/png',
    buffer: tinyPng,
  });

  await expect(page.getByAltText('Dish preview')).toBeVisible();
  await page.locator('select[name="category_slug"]').selectOption({ index: 1 });
  await page.locator('select[name="restaurant_slug"]').selectOption({ index: 1 });
  await page.locator('input[name="stock"]').fill('11');
  await page.getByRole('button', { name: 'Add Dish' }).click();

  await expect(page.getByText('Product added: Playwright Test Dish')).toBeVisible();

  await page.getByRole('link', { name: 'Menu' }).click();
  await page.getByPlaceholder('Search for dishes...').fill('Playwright Test Dish');
  await expect(page.getByText('Playwright Test Dish')).toBeVisible();
});
