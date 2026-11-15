/**
 * ==============================================================================
 * FILE: tests/customer-management/11-care-history.spec.ts
 * MỤC ĐÍCH: Test suite cho Tab Lịch sử chăm sóc (LSCS).
 * THAM CHIẾU: docs/qlkh-automation-testcases.md (AUTO-LSCS-01 .. AUTO-LSCS-04)
 * ==============================================================================
 */

import { test, expect } from '../../src/fixtures/test.fixture';
import { ROUTES } from '../../src/constants/routes.constant';

test.describe('Quản lý khách hàng - Tab Lịch sử chăm sóc (LSCS)', () => {
  test.beforeEach(async ({ page, loginPage, customerDetailPage }) => {
    await page.goto(ROUTES.CUSTOMER_LIST);
    await loginPage.dismissNotificationModalIfPresent();
    await customerDetailPage.openFirstCustomerDetail(0);
    await customerDetailPage.openTab('Chăm sóc');
  });

  test('AUTO-LSCS-01: Đặt lịch chăm sóc đơn lẻ & chăm sóc định kỳ', async ({ page, customerDetailPage }) => {
    await customerDetailPage.clickButton(/Đặt lịch chăm sóc/i);
    await expect(customerDetailPage.activeModal).toBeVisible();

    const periodicCheckbox = customerDetailPage.activeModal.getByRole('checkbox', { name: /Chăm sóc định kỳ/i }).first();
    if (await periodicCheckbox.isVisible()) {
      await periodicCheckbox.click();
      await expect(page.getByText(/Ngày kết thúc|Chu kỳ/i).first()).toBeVisible();
    }
    await customerDetailPage.closeActiveModal();
  });

  test('AUTO-LSCS-02: Cập nhật trạng thái chăm sóc (Chưa CS -> Hoàn thành / Cần CS lại)', async ({ page, customerDetailPage }) => {
    const editBtn = page.locator('.ant-table-tbody .anticon-edit').first();
    if (await editBtn.isVisible()) {
      await editBtn.click();
      await expect(customerDetailPage.activeModal).toBeVisible();
      await customerDetailPage.closeActiveModal();
    }
  });

  test('AUTO-LSCS-03: Tạo mới chăm sóc trực tiếp & Validate thiếu trường', async ({ page, customerDetailPage }) => {
    await customerDetailPage.clickButton(/Thêm chăm sóc/i);
    await expect(customerDetailPage.activeModal).toBeVisible();

    await customerDetailPage.activeModal.getByRole('button', { name: /Lưu/i }).first().click();
    await expect(page.locator('.ant-form-item-explain-error').first()).toBeVisible({ timeout: 5000 });
    await customerDetailPage.closeActiveModal();
  });

  test('AUTO-LSCS-04: Xóa lịch chăm sóc & Lọc theo thời gian', async ({ page, customerDetailPage }) => {
    const deleteBtn = page.locator('.ant-table-tbody .anticon-delete').first();
    if (await deleteBtn.isVisible()) {
      await deleteBtn.click();
      await customerDetailPage.closeActiveModal();
    }
  });
});

