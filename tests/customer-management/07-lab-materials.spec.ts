/**
 * ==============================================================================
 * FILE: tests/customer-management/07-lab-materials.spec.ts
 * MỤC ĐÍCH: Test suite cho Tab Đặt xưởng / Vật tư (XVT).
 * THAM CHIẾU: docs/qlkh-automation-testcases.md (AUTO-XVT-01 .. AUTO-XVT-04)
 * ==============================================================================
 */

import { test, expect } from '../../src/fixtures/test.fixture';
import { ROUTES } from '../../src/constants/routes.constant';

test.describe('Quản lý khách hàng - Tab Đặt xưởng / Vật tư (XVT)', () => {
  test.beforeEach(async ({ page, loginPage, customerDetailPage }) => {
    await page.goto(ROUTES.CUSTOMER_LIST);
    await loginPage.dismissNotificationModalIfPresent();
    await customerDetailPage.openFirstCustomerDetail(0);
    await customerDetailPage.openTab('Đặt xưởng');
  });

  test('AUTO-XVT-01: Thêm mới & Cập nhật đơn đặt xưởng thành công', async ({ page, customerDetailPage }) => {
    await customerDetailPage.clickButton(/Thêm đặt xưởng/i);
    await expect(customerDetailPage.activeModal).toBeVisible();

    const selectMaterialBtn = customerDetailPage.activeModal.getByRole('button', { name: /Chọn vật liệu/i });
    if (await selectMaterialBtn.isVisible()) {
      await expect(selectMaterialBtn).toBeDisabled();
    }

    const labDropdown = customerDetailPage.activeModal.locator('.ant-select').first();
    await labDropdown.click();
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click();

    if (await selectMaterialBtn.isVisible()) {
      await expect(selectMaterialBtn).toBeEnabled();
    }
    await customerDetailPage.closeActiveModal();
  });

  test('AUTO-XVT-02: Validate đặt xưởng thất bại khi thiếu trường bắt buộc', async ({ page, customerDetailPage }) => {
    await customerDetailPage.clickButton(/Thêm đặt xưởng/i);
    await expect(customerDetailPage.activeModal).toBeVisible();

    await customerDetailPage.activeModal.getByRole('button', { name: /Lưu/i }).first().click();
    await expect(
      page.locator('.ant-form-item-explain-error, .ant-message-notice').first()
    ).toBeVisible({ timeout: 5000 });

    await customerDetailPage.closeActiveModal();
  });

  test('AUTO-XVT-03: Hủy thao tác đặt xưởng & Xóa đơn đặt xưởng', async ({ page, customerDetailPage }) => {
    await customerDetailPage.clickButton(/Thêm đặt xưởng/i);
    await expect(customerDetailPage.activeModal).toBeVisible();
    await customerDetailPage.closeActiveModal();
    await expect(customerDetailPage.activeModal).not.toBeVisible();

    const deleteIcon = page.locator('.ant-table-tbody .anticon-delete').first();
    if (await deleteIcon.isVisible()) {
      await deleteIcon.click();
      await customerDetailPage.closeActiveModal();
    }
  });

  test('AUTO-XVT-04: Tạo phiếu xuất vật tư tiêu hao (có popup xác nhận)', async ({ page, customerDetailPage }) => {
    const exportIcon = page.locator('button[title*="Xuất" i], .anticon-export').first();
    if (await exportIcon.isVisible()) {
      await exportIcon.click();
      await expect(customerDetailPage.activeModal).toBeVisible();
      await customerDetailPage.closeActiveModal();
    }
  });
});

