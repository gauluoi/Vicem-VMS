import { test, expect } from '@playwright/test';

test.describe('Manager Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login as manager
    await page.goto('/login');
    await page.fill('input[type="email"]', 'manager1@vicem.vn');
    await page.fill('input[type="password"]', '123456');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('MGR_01 & MGR_02: Approve a booking', async ({ page }) => {
    // Go to approvals page
    await page.click('text=Duyệt yêu cầu');
    await expect(page).toHaveURL(/\/manager\/approvals/);

    // Wait for the list to load
    // Assuming there's a booking to approve, click "Duyệt" on the first one
    const approveBtn = page.locator('button:has-text("Duyệt")').first();
    if (await approveBtn.isVisible()) {
      await approveBtn.click();
      
      // Confirm the modal dialog if present, or wait for success toast
      const confirmBtn = page.locator('button:has-text("Xác nhận")').first();
      if (await confirmBtn.isVisible()) {
        await confirmBtn.click();
      }

      // Assert status change or it disappears from pending list
      // Or we can check history
      await page.goto('/manager/history');
      await expect(page.locator('text=Đã duyệt').first()).toBeVisible();
    }
  });

  test('MGR_03: Reject a booking', async ({ page }) => {
    await page.goto('/manager/approvals');

    const rejectBtn = page.locator('button:has-text("Từ chối")').first();
    if (await rejectBtn.isVisible()) {
      await rejectBtn.click();
      
      // Usually there is a prompt for reason
      const reasonInput = page.locator('input[placeholder*="lý do"], textarea[placeholder*="lý do"]').first();
      if (await reasonInput.isVisible()) {
        await reasonInput.fill('Không hợp lệ');
      }

      const confirmBtn = page.locator('button:has-text("Xác nhận"), button:has-text("Từ chối")').last();
      if (await confirmBtn.isVisible()) {
        await confirmBtn.click();
      }

      // Check history for REJECTED
      await page.goto('/manager/history');
      await expect(page.locator('text=Từ chối').first()).toBeVisible();
    }
  });
});
