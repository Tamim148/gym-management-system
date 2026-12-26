import { expect, test, type Page } from '@playwright/test';

const clipTime = (page: Page) => page.evaluate(() => document.querySelector('video')?.currentTime ?? -1);

test.describe('Club page and storefront', () => {
  test('scrolling walks through the club and each stop button jumps there', async ({ page }) => {
    await page.goto('/clubs/gulshan');
    const stops = page.getByRole('group', { name: 'Stops on the walk' });
    await expect(page.getByRole('heading', { level: 1, name: 'Gulshan-1' })).toBeVisible();

    await stops.getByRole('button', { name: 'Legs' }).click();
    await expect(stops.getByRole('button', { name: 'Legs' })).toHaveAttribute('aria-current', 'step');
    await expect.poll(() => clipTime(page)).toBeGreaterThan(7.5);

    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(stops.getByRole('button', { name: 'Desk' })).toHaveAttribute('aria-current', 'step');
    await expect.poll(() => clipTime(page)).toBeLessThan(0.4);
  });

  test('reduced motion gets stills instead of video', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/clubs/gulshan');
    await page.getByRole('button', { name: 'Cardio' }).click();
    await expect(page.getByRole('heading', { name: 'Cardio row' }).locator('..')).toHaveCSS('opacity', '1');
    await expect(page.locator('video')).toHaveCount(0);
  });

  test('nothing on the club page is wider than a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/clubs/gulshan');
    await page.waitForLoadState('networkidle');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('sections say so when there is no history or the API fails', async ({ page }) => {
    await page.route('**/busy-hours', (r) => r.fulfill({ json: { weeks: 8, days: null } }));
    await page.route('**/scheduling/timetable*', (r) => r.fulfill({ status: 500, json: {} }));
    await page.goto('/clubs/gulshan');
    await expect(page.getByText('not enough visits on record')).toBeVisible();
    await expect(page.getByText("The timetable can't be loaded")).toBeVisible();
  });

  test('header links work from the club page', async ({ page }) => {
    await page.goto('/clubs/gulshan');
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Memberships' }).click();
    await expect(page).toHaveURL(/\/#memberships$/);
    await expect(page.getByRole('heading', { name: 'Pick your plan' })).toBeInViewport();
  });

  test('home page never shows a price before the database answers, and never links developer tools', async ({ page }) => {
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    await page.route('**/api/billing/plans', async (r) => {
      await held;
      await r.fulfill({ json: [{ id: 'p1', name: 'Test plan', billingCycle: 'MONTHLY', priceBdt: 1234, durationDays: 30, roamingEnabled: false, offPeakOnly: false }] });
    });
    await page.goto('/');
    const plans = page.locator('#memberships');
    await expect(plans.getByRole('heading', { name: 'Pick your plan' })).toBeVisible();
    await expect(plans.getByRole('link', { name: 'Choose plan' })).toHaveCount(0);
    release();
    await expect(plans.getByText('1,234')).toBeVisible();
    await expect(plans.getByRole('link', { name: 'Choose plan' })).toHaveCount(1);
    await expect(page.locator('a[href="/simulator"], a[href="/dev-inbox"]')).toHaveCount(0);
  });

  // Needs the API with `npm run db:test-seed` data.
  test('member home shows a current offer for their club, never an expired or paused one', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email or phone').fill('farhana@demo.com');
    await page.locator('input[autocomplete="current-password"]').fill('Vintage@2026');
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Claim' })).toBeVisible();
    await expect(page.getByText(/TSTVICTORY|TSTEKUSHEY|TSTBOISHAKH/)).toBeVisible();
    await expect(page.getByText(/TSTPAUSED|TSTEIDOLD|TSTUTTARA/)).toHaveCount(0);
  });
});
