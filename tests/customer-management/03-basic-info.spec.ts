/**
 * ==============================================================================
 * FILE: tests/customer-management/03-basic-info.spec.ts
 * MỤC ĐÍCH: Test suite cho Tab Thông tin cơ bản (TTCB).
 * THAM CHIẾU: docs/qlkh-automation-testcases.md (AUTO-TTCB-01 .. AUTO-TTCB-02)
 * ==============================================================================
 */

import { test, expect } from '../../src/fixtures/test.fixture';
import { ROUTES } from '../../src/constants/routes.constant';

test.describe('Quản lý khách hàng - Tab Thông tin cơ bản (TTCB)', () => {
  test.beforeEach(async ({ page, loginPage, customerDetailPage }) => {
    await page.goto(ROUTES.CUSTOMER_LIST);
    await loginPage.dismissNotificationModalIfPresent();
    await customerDetailPage.openFirstCustomerDetail(0);
  });

  test('AUTO-TTCB-01: Kiểm tra hiển thị chi tiết hồ sơ & điều hướng các Tab', async ({ page, customerDetailPage }) => {
    await customerDetailPage.openTab('Thông tin cơ bản');
    await expect(page.getByText(/Mã hồ sơ|Ngày tạo|Thông tin cơ bản/i).first()).toBeVisible();

    const tabsToCheck = ['Khám & Điều trị', 'Đơn thuốc', 'Lịch hẹn', 'Thanh toán', 'Thông tin cơ bản'] as const;
    for (const tab of tabsToCheck) {
      await customerDetailPage.openTab(tab);
      await expect(customerDetailPage.getTabLocator(tab)).toHaveAttribute('aria-selected', 'true');
    }
  });

  test('AUTO-TTCB-02: Mở popup In, chọn nội dung in & Tùy chỉnh mẫu in', async ({ page, customerDetailPage }) => {
    const printBtn = page.locator('button:has-text("In"), button[title*="In" i], .anticon-printer').first();
    await expect(printBtn).toBeVisible();
    await printBtn.click();

    await expect(page.getByText(/Chọn nội dung bạn muốn in/i).first()).toBeVisible();

    const customPrintLink = page.getByText(/Tùy chỉnh mẫu in/i).first();
    if (await customPrintLink.isVisible()) {
      await customPrintLink.click();
      await expect(page.getByText(/Thông tin phòng khám|Thông tin hành chính/i).first()).toBeVisible();
      if (await customerDetailPage.activeModal.isVisible().catch(() => false)) {
        await customerDetailPage.closeActiveModal();
      }
    }
  });
});

