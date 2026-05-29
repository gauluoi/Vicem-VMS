# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: dispatcher.spec.ts >> Dispatcher Flow >> DIS_01 & DIS_02: View and assign a booking
- Location: e2e\dispatcher.spec.ts:14:7

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.waitForResponse: Test timeout of 30000ms exceeded.
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - alert [ref=e2]
  - generic [ref=e3]:
    - generic [ref=e5]:
      - img "Vicem Hà Tiên Logo" [ref=e7]
      - navigation [ref=e8]:
        - link "Tổng quan" [ref=e9] [cursor=pointer]:
          - /url: /dashboard
          - img [ref=e10]
          - generic [ref=e15]: Tổng quan
        - generic [ref=e16]: Nhân viên
        - link "Đặt Xe Mới" [ref=e17] [cursor=pointer]:
          - /url: /employee/book-vehicle
          - img [ref=e18]
          - generic [ref=e22]: Đặt Xe Mới
        - link "Lịch sử đặt xe" [ref=e23] [cursor=pointer]:
          - /url: /employee/history
          - img [ref=e24]
          - generic [ref=e28]: Lịch sử đặt xe
        - generic [ref=e29]: Điều phối
        - link "Lịch Điều Xe" [ref=e30] [cursor=pointer]:
          - /url: /dispatcher/calendar
          - img [ref=e31]
          - generic [ref=e33]: Lịch Điều Xe
        - link "Duyệt lịch nghỉ TX" [ref=e34] [cursor=pointer]:
          - /url: /admin/driver-schedules
          - img [ref=e35]
          - generic [ref=e39]: Duyệt lịch nghỉ TX
      - generic [ref=e40]:
        - generic [ref=e41]:
          - generic [ref=e42]: Đ
          - generic [ref=e43]:
            - generic [ref=e44]: Điều phối viên
            - generic [ref=e45]: Điều phối viên
        - button "Đăng xuất" [ref=e46]:
          - img [ref=e47]
          - generic [ref=e50]: Đăng xuất
    - generic [ref=e51]:
      - banner [ref=e52]:
        - generic [ref=e54]:
          - img [ref=e55]
          - searchbox "Tìm kiếm mã phiếu, tên nhân viên, tài xế, điểm đến..." [ref=e58]
        - button [ref=e60]:
          - img [ref=e61]
      - main [ref=e64]:
        - generic [ref=e65]:
          - generic [ref=e66]:
            - generic [ref=e67]:
              - heading "Lịch Điều Xe (Dispatcher)" [level=1] [ref=e68]
              - paragraph [ref=e69]: Phân bổ xe và tài xế cho các phiếu đã được duyệt.
            - button "Xem dạng Lịch" [ref=e70]:
              - img
              - text: Xem dạng Lịch
          - generic [ref=e71]:
            - generic [ref=e74]:
              - generic [ref=e75]:
                - generic [ref=e76]:
                  - generic [ref=e77]: Driver Pickup → Driver Destination
                  - generic [ref=e78]: Đã phân bổ
                - generic [ref=e79]:
                  - generic [ref=e80]:
                    - generic [ref=e81]:
                      - img [ref=e82]
                      - text: 28/05/2026 10:45
                    - generic [ref=e85]:
                      - img [ref=e86]
                      - text: 2 người
                    - generic [ref=e91]:
                      - img [ref=e92]
                      - text: Chưa rõ phòng ban
                  - generic [ref=e96]:
                    - img [ref=e97]
                    - text: "Mục đích: Khác"
                  - generic [ref=e100]:
                    - img [ref=e101]
                    - text: "Lưu ý: Booking for Driver Test"
              - generic [ref=e103]:
                - generic [ref=e104]: "Danh sách phân bổ:"
                - generic [ref=e105]:
                  - generic [ref=e106]:
                    - img [ref=e107]
                    - generic [ref=e111]: 51G-123.45 (7 chỗ)
                  - generic [ref=e112]:
                    - img [ref=e113]
                    - generic [ref=e116]: Tài xế 1
                - generic [ref=e117]: "Tổng số chỗ đã xếp: 7 / 2 người"
              - generic [ref=e118]:
                - paragraph [ref=e119]: "Chọn nguồn lực phân bổ:"
                - combobox [ref=e120]:
                  - option "-- Chọn xe đang rảnh --" [selected]
                - combobox [ref=e121]:
                  - option "-- Chọn tài xế --" [selected]
                - generic [ref=e122]:
                  - button "Đóng" [ref=e123]
                  - button "Thêm xe" [ref=e124]
            - generic [ref=e127]:
              - generic [ref=e128]:
                - generic [ref=e129]:
                  - generic [ref=e130]: E2E Pickup → E2E Destination
                  - generic [ref=e131]: Cần phân bổ
                - generic [ref=e132]:
                  - generic [ref=e133]:
                    - generic [ref=e134]:
                      - img [ref=e135]
                      - text: 29/05/2026 08:45
                    - generic [ref=e138]:
                      - img [ref=e139]
                      - text: 4 người
                    - generic [ref=e144]:
                      - img [ref=e145]
                      - text: Chưa rõ phòng ban
                  - generic [ref=e149]:
                    - img [ref=e150]
                    - text: "Mục đích: Khác"
                  - generic [ref=e153]:
                    - img [ref=e154]
                    - text: "Lưu ý: Booking for Dispatcher Test"
              - generic [ref=e156]:
                - generic [ref=e157]: "Danh sách phân bổ:"
                - generic [ref=e158]: Chưa phân bổ xe nào
              - generic [ref=e159]:
                - button "Hủy chuyến" [ref=e160]:
                  - img
                  - text: Hủy chuyến
                - button "Phân bổ ngay" [ref=e161]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test.describe('Dispatcher Flow', () => {
  4  |   // Use a unique state file for dispatcher if we want, or just login in beforeEach
  5  |   test.beforeEach(async ({ page }) => {
  6  |     // Login as dispatcher
  7  |     await page.goto('/login');
  8  |     await page.fill('input[type="email"]', 'dispatcher1@vicem.vn');
  9  |     await page.fill('input[type="password"]', '123456');
  10 |     await page.click('button[type="submit"]');
  11 |     await expect(page).toHaveURL(/\/dashboard/);
  12 |   });
  13 | 
  14 |   test('DIS_01 & DIS_02: View and assign a booking', async ({ page }) => {
  15 |     // 1. Go to Lịch Điều Xe
  16 |     await page.click('text=Lịch Điều Xe');
  17 |     await expect(page).toHaveURL(/\/dispatcher\/calendar/);
  18 | 
  19 |     // Ensure we are in LIST mode to easily find buttons
  20 |     const listModeBtn = page.locator('text=Xem dạng Danh sách');
  21 |     if (await listModeBtn.isVisible()) {
  22 |       await listModeBtn.click();
  23 |     }
  24 | 
  25 |     // 2. Find the "Phân bổ ngay" button and click it
  26 |     const assignBtn = page.locator('text=Phân bổ ngay').first();
  27 |     await expect(assignBtn).toBeVisible({ timeout: 10000 });
  28 |     await assignBtn.click();
  29 | 
  30 |     // Wait for the assign panel to appear
  31 |     await expect(page.locator('text=Chọn nguồn lực phân bổ:')).toBeVisible();
  32 | 
  33 |     // Select the first available vehicle
  34 |     const vehicleSelect = page.locator('select').nth(0);
  35 |     const vehicleOptions = await vehicleSelect.locator('option').all();
  36 |     if (vehicleOptions.length > 1) {
  37 |       const val = await vehicleOptions[1].getAttribute('value');
  38 |       await vehicleSelect.selectOption(val!);
  39 |     }
  40 | 
  41 |     // Select the first available driver
  42 |     const driverSelect = page.locator('select').nth(1);
  43 |     const driverOptions = await driverSelect.locator('option').all();
  44 |     if (driverOptions.length > 1) {
  45 |       const val = await driverOptions[1].getAttribute('value');
  46 |       await driverSelect.selectOption(val!);
  47 |     }
  48 | 
  49 |     // Click "Thêm xe" (Confirm assignment) and wait for the bookings list to reload
  50 |     await Promise.all([
> 51 |       page.waitForResponse(resp => resp.url().includes('/api/dispatch/bookings') && resp.status() === 200),
     |            ^ Error: page.waitForResponse: Test timeout of 30000ms exceeded.
  52 |       page.click('button:has-text("Thêm xe")')
  53 |     ]);
  54 | 
  55 |     // Expect the button to disappear or change to "+ Thêm xe"
  56 |     await expect(page.locator('button:has-text("+ Thêm xe")').first()).toBeVisible({ timeout: 10000 });
  57 |   });
  58 | });
  59 | 
```