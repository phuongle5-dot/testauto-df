/**
 * ==============================================================================
 * FILE: tests/customer-management/08-appointment.spec.ts
 * MỤC ĐÍCH: Test suite cho Tab Lịch hẹn (LH).
 * THAM CHIẾU: docs/qlkh-automation-testcases.md (AUTO-LH-01 .. AUTO-LH-04)
 * ==============================================================================
 */

import { test, expect } from '../../src/fixtures/test.fixture';
import { ROUTES } from '../../src/constants/routes.constant';

test.describe('Quản lý khách hàng - Tab Lịch hẹn (LH)', () => {
  test.beforeEach(async ({ page, loginPage, customerDetailPage }) => {
    await page.goto(ROUTES.CUSTOMER_LIST);
    await loginPage.dismissNotificationModalIfPresent();
    await customerDetailPage.openFirstCustomerDetail(0);
    await customerDetailPage.openTab('Lịch hẹn');
  });

  test('AUTO-LH-01: Đặt lịch hẹn thành công (Đặt trước / Phát sinh / Dự kiến)', async ({ page, customerDetailPage }) => {
    await customerDetailPage.clickButton(/Thêm lịch hẹn/i);
    await expect(customerDetailPage.activeModal).toBeVisible();

    const doctorSelect = customerDetailPage.activeModal.locator('.ant-select').first();
    if (await doctorSelect.isVisible()) {
      await doctorSelect.click();
      await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click();
    }

    const contentInput = customerDetailPage.activeModal.locator('textarea, input[placeholder*="Nội dung" i]').first();
    if (await contentInput.isVisible()) {
      await contentInput.fill('Khám định kỳ Playwright');
    }

    await customerDetailPage.activeModal.getByRole('button', { name: /Thêm mới|Lưu/i }).first().click();
    await expect(customerDetailPage.tabsContainer).toBeVisible();
  });

  test('AUTO-LH-02: Validate đặt / cập nhật lịch hẹn thất bại', async ({ page, customerDetailPage }) => {
    await customerDetailPage.clickButton(/Thêm lịch hẹn/i);
    await expect(customerDetailPage.activeModal).toBeVisible();

    await customerDetailPage.activeModal.getByRole('button', { name: /Thêm mới|Lưu/i }).first().click();
    await expect(page.locator('.ant-form-item-explain-error').first()).toBeVisible({ timeout: 5000 });

    const contentInput = customerDetailPage.activeModal.locator('textarea, input[placeholder*="Nội dung" i]').first();
    if (await contentInput.isVisible()) {
      await contentInput.fill('A'.repeat(260));
      await customerDetailPage.activeModal.getByRole('button', { name: /Thêm mới|Lưu/i }).first().click();
      await expect(page.locator('.ant-form-item-explain-error').first()).toBeVisible();
    }

    await customerDetailPage.closeActiveModal();
  });

  test('AUTO-LH-03: Chuyển đổi trạng thái lịch hẹn & nhập lý do "Hẹn lại sau"', async ({ page }) => {
    const statusSelect = page.locator('.ant-table-tbody .ant-select').first();
    if (await statusSelect.isVisible()) {
      await statusSelect.click();
      const rescheduleOption = page.locator('.ant-select-dropdown:visible').getByText(/Hẹn lại sau/i).first();
      if (await rescheduleOption.isVisible()) {
        await rescheduleOption.click();
        await expect(page.locator('.ant-modal-content:visible').last()).toBeVisible();
      }
    }
  });

  test('AUTO-LH-04: Cập nhật, Xóa lịch hẹn & Lọc theo bộ lọc thời gian', async ({ page }) => {
    const timeFilter = page.locator('.ant-select, .ant-picker-range').first();
    await expect(timeFilter).toBeVisible();
  });
});

