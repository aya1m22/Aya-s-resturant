import { test, expect } from '@playwright/test';

const seedMockSession = async (page) => {
  await page.addInitScript(() => {
    localStorage.setItem('access_token', 'mock_access_token');
    localStorage.setItem('refresh_token', 'mock_refresh_token');
    localStorage.setItem('mock_user', JSON.stringify({
      id: 1,
      email: 'demo@aya.local',
      username: 'demo',
      first_name: 'Demo',
      is_admin: false,
    }));
  });
};

test('smoke: browse menu, add through modal, checkout flow, and contact form', async ({ page }) => {
  page.on('console', (msg) => console.log('BROWSER LOG>', msg.text()));
  page.on('pageerror', (err) => console.error('PAGE ERROR>', err.message));

  await seedMockSession(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Welcome, Demo')).toBeVisible({ timeout: 10000 });
  await expect(page.getByText('Explore the Menu')).toBeVisible({ timeout: 10000 });

  await page.getByText('Explore the Menu').click();
  await expect(page).toHaveURL(/products/);

  await page.getByRole('button', { name: /\+ Add/ }).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Add 1' }).click();

  const cartLink = page.locator('nav [aria-label^="Cart with"]');
  await expect(cartLink).toHaveAttribute('aria-label', 'Cart with 1 items');

  await cartLink.click();
  await expect(page).toHaveURL(/cart/);
  await expect(page.locator('h1')).toContainText('Your Bag');
  await page.getByText('Proceed to Checkout').click();
  await expect(page).toHaveURL(/checkout/);

  if (await page.locator('input[placeholder="Address Label (e.g. Home, Office)"]').count() > 0) {
    await page.fill('input[placeholder="Address Label (e.g. Home, Office)"]', 'Home');
    await page.fill('input[placeholder="Street Address"]', '123 Test St');
    await page.fill('input[placeholder="City"]', 'Testville');
    await page.fill('input[placeholder="Phone Number"]', '+15550001234');
  }

  await expect(page.getByText('Total to pay')).toBeVisible();

  await page.goto('/contact');
  await expect(page.locator('h1')).toContainText('Get in Touch');
  await page.fill('input[placeholder="John Doe"]', 'Smoke Tester');
  await page.fill('input[placeholder="john@example.com"]', 'demo@aya.local');
  await page.fill('input[placeholder="How can we help?"]', 'Testing smoke contact');
  await page.fill('textarea[placeholder="Your message here..."]', 'Hello from smoke test');
  await page.getByText('Send Message').click();

  await expect(page.getByText('Message sent successfully!')).toBeVisible({ timeout: 5000 });
});
