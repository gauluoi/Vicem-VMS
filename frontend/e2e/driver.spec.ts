import { test, expect } from '@playwright/test';

test.describe('Driver Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login as driver
    await page.goto('/login');
    await page.fill('input[type="email"]', 'driver1@vicem.vn');
    await page.fill('input[type="password"]', '123456');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('DRV_01, DRV_02, DRV_03: View, start, and complete a trip', async ({ page }) => {
    // 1. Go to Lịch trình của tôi
    await page.click('text=Lịch trình của tôi');
    await expect(page).toHaveURL(/\/driver\/trips/);

    // 2. Wait for the list to load and find the "BẮT ĐẦU CHUYẾN" button
    const startBtn = page.locator('button:has-text("BẮT ĐẦU CHUYẾN")').first();
    await expect(startBtn).toBeVisible({ timeout: 10000 });
    await startBtn.click();

    // 3. Fill ODO and confirm start
    await page.fill('input[type="number"]', '10000');
    await Promise.all([
      page.waitForResponse(resp => resp.url().includes('/api/trips/driver/') && resp.status() === 200),
      page.click('button:has-text("Xác nhận")')
    ]);

    // 4. Status should change, now we should see "KẾT THÚC CHUYẾN"
    const completeBtn = page.locator('button:has-text("KẾT THÚC CHUYẾN")').first();
    await expect(completeBtn).toBeVisible({ timeout: 10000 });
    await completeBtn.click();

    // 5. Fill ODO end and confirm complete
    await page.fill('input[type="number"]', '10050');
    await Promise.all([
      page.waitForResponse(resp => resp.url().includes('/api/trips/driver/') && resp.status() === 200),
      page.click('button:has-text("Xác nhận")')
    ]);

    // 6. Expect trip to be marked as completed
    await expect(page.locator('text=Chuyến đã hoàn thành').first()).toBeVisible({ timeout: 10000 });
  });
});
