import { test, expect } from '@playwright/test';

test.describe('Dispatcher Flow', () => {
  // Use a unique state file for dispatcher if we want, or just login in beforeEach
  test.beforeEach(async ({ page }) => {
    // Login as dispatcher
    await page.goto('/login');
    await page.fill('input[type="email"]', 'dispatcher1@vicem.vn');
    await page.fill('input[type="password"]', '123456');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('DIS_01 & DIS_02: View and assign a booking', async ({ page }) => {
    // 1. Go to Lịch Điều Xe
    await page.click('text=Lịch Điều Xe');
    await expect(page).toHaveURL(/\/dispatcher\/calendar/);

    // Ensure we are in LIST mode to easily find buttons
    const listModeBtn = page.locator('text=Xem dạng Danh sách');
    if (await listModeBtn.isVisible()) {
      await listModeBtn.click();
    }

    // 2. Find the "Phân bổ ngay" button and click it
    const assignBtn = page.locator('text=Phân bổ ngay').first();
    await expect(assignBtn).toBeVisible({ timeout: 10000 });
    await assignBtn.click();

    // Wait for the assign panel to appear
    await expect(page.locator('text=Chọn nguồn lực phân bổ:')).toBeVisible();

    // Select the first available vehicle
    const vehicleSelect = page.locator('select').nth(0);
    const vehicleOptions = await vehicleSelect.locator('option').all();
    if (vehicleOptions.length > 1) {
      const val = await vehicleOptions[1].getAttribute('value');
      await vehicleSelect.selectOption(val!);
    }

    // Select the first available driver
    const driverSelect = page.locator('select').nth(1);
    const driverOptions = await driverSelect.locator('option').all();
    if (driverOptions.length > 1) {
      const val = await driverOptions[1].getAttribute('value');
      await driverSelect.selectOption(val!);
    }

    // Click "Thêm xe" (Confirm assignment) and wait for the bookings list to reload
    await Promise.all([
      page.waitForResponse(resp => resp.url().includes('/api/dispatch/bookings') && resp.status() === 200),
      page.click('button:has-text("Thêm xe")')
    ]);

    // Expect the button to disappear or change to "+ Thêm xe"
    await expect(page.locator('button:has-text("+ Thêm xe")').first()).toBeVisible({ timeout: 10000 });
  });
});
