import { test, expect } from '@playwright/test';

test.describe('Employee Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login as employee
    await page.goto('/login');
    await page.fill('input[type="email"]', 'nv1@vicem.vn');
    await page.fill('input[type="password"]', '123456');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('EMP_01 & EMP_02: Book a vehicle and check history', async ({ page }) => {
    // Go to book vehicle page
    await page.click('text=Đặt xe mới');
    await expect(page).toHaveURL(/\/employee\/book-vehicle/);

    // Fill the booking form
    await page.fill('input#pickup', 'Trụ sở chính Vicem');
    await page.fill('input#destination', 'Nhà máy Hà Tiên');
    
    // Fill dates (Assuming they are datetime-local inputs)
    const today = new Date();
    today.setHours(today.getHours() + 1);
    const todayStr = today.toISOString().slice(0, 16);
    
    today.setHours(today.getHours() + 5);
    const returnStr = today.toISOString().slice(0, 16);
    
    await page.fill('input#date', todayStr);
    await page.fill('input#returnDate', returnStr);
    
    await page.fill('input#passengers', '3');
    await page.fill('textarea#purpose', 'Đi công tác nhà máy');
    
    // Submit
    await page.click('button:has-text("Gửi yêu cầu")');

    // Wait for success toast or redirection to history
    await expect(page).toHaveURL(/\/employee\/history/);
    
    // Verify it appears in history as PENDING
    await expect(page.locator('text=Trụ sở chính Vicem').first()).toBeVisible();
    await expect(page.locator('text=Nhà máy Hà Tiên').first()).toBeVisible();
    await expect(page.locator('text=Chờ duyệt').first()).toBeVisible();
  });

  test('EMP_03: Cancel a pending booking', async ({ page }) => {
    await page.goto('/employee/history');
    
    // Click cancel on the first pending booking
    const cancelBtn = page.locator('button:has-text("Hủy")').first();
    if (await cancelBtn.isVisible()) {
      await cancelBtn.click();
      
      // Wait for status to change to CANCELED (Đã hủy)
      await expect(page.locator('text=Đã hủy').first()).toBeVisible();
    }
  });
});
