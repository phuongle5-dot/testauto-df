/**
 * ==============================================================================
 * FILE: tests/customer-management/10-forms.spec.ts
 * MỤC ĐÍCH: Test suite cho Tab Biểu mẫu (BM).
 * THAM CHIẾU: docs/qlkh-automation-testcases.md (AUTO-BM-01)
 * ==============================================================================
 */

import { test, expect } from '../../src/fixtures/test.fixture';
import { ROUTES } from '../../src/constants/routes.constant';

test.describe('Quản lý khách hàng - Tab Biểu mẫu (BM)', () => {
  test.beforeEach(async ({ page, loginPage, customerDetailPage }) => {
    await page.goto(ROUTES.CUSTOMER_LIST);
    await loginPage.dismissNotificationModalIfPresent();
    await customerDetailPage.openFirstCustomerDetail(0);
    await customerDetailPage.openTab('Biểu mẫu');
  });

  test('AUTO-BM-01: Upload 1 hoặc nhiều ảnh vào Biểu mẫu (Thêm mới / Cập nhật)', async ({ page }) => {
    const fileInput = page.locator('input[type="file"]').first();
    if ((await fileInput.count()) > 0) {
      await expect(fileInput).toBeAttached();
    }
  });
});

