import { test, expect } from '@playwright/test';

test.describe('Authentication & Authorization', () => {
  test('AUTH_01: Login successfully with EMPLOYEE role', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'nv1@vicem.vn');
    await page.fill('input[type="password"]', '123456');
    await page.click('button[type="submit"]');

    // Should redirect to dashboard
    await expect(page).toHaveURL(/\/dashboard/);
    
    // Check if user info is in localStorage
    const userJson = await page.evaluate(() => localStorage.getItem('vms_user'));
    expect(userJson).toBeTruthy();
    const user = JSON.parse(userJson!);
    expect(user.role).toBe('EMPLOYEE');
  });

  test('AUTH_02: Login with wrong password', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'nv1@vicem.vn');
    await page.fill('input[type="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');

    // Should show error message (assuming the UI displays "Email hoặc mật khẩu không đúng" or similar)
    const errorMsg = page.locator('.text-red-500, .bg-red-50, .text-sm.text-red-600').first();
    await expect(errorMsg).toBeVisible();
    
    // URL remains /login
    await expect(page).toHaveURL(/\/login/);
  });

  test('AUTH_03: Role based access control (Employee accessing Admin page)', async ({ page }) => {
    // Login as employee
    await page.goto('/login');
    await page.fill('input[type="email"]', 'nv1@vicem.vn');
    await page.fill('input[type="password"]', '123456');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/dashboard/);

    // Try to access admin vehicles page
    await page.goto('/admin/vehicles');
    
    // Should be redirected back to dashboard or login
    // Because employee does not have access to admin routes
    await expect(page).not.toHaveURL(/\/admin\/vehicles/);
  });

  test('AUTH_04: Logout successfully', async ({ page }) => {
    // Login first
    await page.goto('/login');
    await page.fill('input[type="email"]', 'nv1@vicem.vn');
    await page.fill('input[type="password"]', '123456');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/dashboard/);

    // Click logout (assuming there's a logout button with specific text or icon)
    // From header or sidebar, usually there is a button with 'Đăng xuất' or LogOut icon
    const logoutBtn = page.getByText('Đăng xuất');
    if (await logoutBtn.isVisible()) {
      await logoutBtn.click();
    } else {
      // Find the LogOut icon button if text is hidden
      await page.locator('button').filter({ hasText: 'Đăng xuất' }).click();
    }

    // Should redirect to login
    await expect(page).toHaveURL(/\/login/);

    // Local storage should be cleared
    const token = await page.evaluate(() => localStorage.getItem('vms_token'));
    expect(token).toBeNull();
  });
});
