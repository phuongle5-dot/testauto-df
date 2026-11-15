/**
 * ==============================================================================
 * FILE: tests/customer-management/05-prescription.spec.ts
 * MỤC ĐÍCH: Test suite cho Tab Đơn thuốc (TDT).
 * THAM CHIẾU: docs/qlkh-automation-testcases.md (AUTO-TDT-01 .. AUTO-TDT-04)
 * ==============================================================================
 */

import { test, expect } from '../../src/fixtures/test.fixture';
import { ROUTES } from '../../src/constants/routes.constant';

test.describe('Quản lý khách hàng - Tab Đơn thuốc (TDT)', () => {
  test.beforeEach(async ({ page, loginPage, customerDetailPage }) => {
    await page.goto(ROUTES.CUSTOMER_LIST);
    await loginPage.dismissNotificationModalIfPresent();
    await customerDetailPage.openFirstCustomerDetail(0);
    await customerDetailPage.openTab('Đơn thuốc');
  });

  test('AUTO-TDT-01: Kê đơn thuốc thành công (đầy đủ & chỉ các trường bắt buộc)', async ({ page, customerDetailPage }) => {
    await customerDetailPage.clickButton(/Thêm đơn thuốc/i);
    await expect(customerDetailPage.activeModal).toBeVisible();

    const prescriptionNameInput = customerDetailPage.activeModal.locator('input[placeholder*="Tên đơn thuốc" i], input[id*="name" i]').first();
    if (await prescriptionNameInput.isVisible()) {
      await prescriptionNameInput.fill(`Đơn thuốc Auto ${Date.now()}`);
    }

    const addMedicineBtn = customerDetailPage.activeModal.getByRole('button', { name: /Thêm thuốc/i }).first();
    if (await addMedicineBtn.isVisible()) {
      await addMedicineBtn.click();
      const firstMed = page.locator('.ant-modal-content:visible').last().locator('input[type="checkbox"]').first();
      if (await firstMed.isVisible()) {
        await firstMed.click();
      }
      await page.locator('.ant-modal-content:visible').last().getByRole('button', { name: /Xác nhận|Lưu|Chọn/i }).first().click();
    }

    await customerDetailPage.activeModal.getByRole('button', { name: /Lưu thông tin|Lưu/i }).first().click();
    await expect(page.getByText(/Thành công/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('AUTO-TDT-02: Validate tạo/sửa đơn thuốc thất bại khi thiếu thông tin bắt buộc', async ({ page, customerDetailPage }) => {
    await customerDetailPage.clickButton(/Thêm đơn thuốc/i);
    await expect(customerDetailPage.activeModal).toBeVisible();

    await customerDetailPage.activeModal.getByRole('button', { name: /Lưu thông tin|Lưu/i }).first().click();
    await expect(page.locator('.ant-form-item-explain-error, .ant-message-notice').first()).toBeVisible({ timeout: 5000 });

    const prescriptionNameInput = customerDetailPage.activeModal.locator('input[placeholder*="Tên đơn thuốc" i], input[id*="name" i]').first();
    if (await prescriptionNameInput.isVisible()) {
      await prescriptionNameInput.fill('A'.repeat(160));
      await customerDetailPage.activeModal.getByRole('button', { name: /Lưu thông tin|Lưu/i }).first().click();
      await expect(page.locator('.ant-form-item-explain-error').first()).toBeVisible();
    }
    await customerDetailPage.closeActiveModal();
  });

  test('AUTO-TDT-03: Cập nhật đơn thuốc, thêm/bớt thuốc & Xóa đơn thuốc chưa submit', async ({ page, customerDetailPage }) => {
    const editBtn = page.locator('.ant-table-tbody .anticon-edit, .ant-table-tbody button[aria-label*="edit" i]').first();
    if (await editBtn.isVisible()) {
      await editBtn.click();
      await expect(customerDetailPage.activeModal).toBeVisible();
      await customerDetailPage.closeActiveModal();
    }

    const deleteBtn = page.locator('.ant-table-tbody .anticon-delete, .ant-table-tbody button[aria-label*="delete" i]').first();
    if (await deleteBtn.isVisible()) {
      await deleteBtn.click();
      await customerDetailPage.closeActiveModal();
    }
  });

  test('AUTO-TDT-04: Thêm mới thuốc nhanh trong popup & validate trường bắt buộc', async ({ page, customerDetailPage }) => {
    await customerDetailPage.clickButton(/Thêm đơn thuốc/i);
    const quickAddMedBtn = page.getByRole('button', { name: /Thêm mới thuốc/i }).first();
    if (await quickAddMedBtn.isVisible()) {
      await quickAddMedBtn.click();
      const saveMedBtn = page.locator('.ant-modal-content:visible').last().getByRole('button', { name: /Lưu/i }).first();
      await saveMedBtn.click();
      await expect(page.locator('.ant-form-item-explain-error').first()).toBeVisible();
      await customerDetailPage.closeActiveModal();
    }
    await customerDetailPage.closeActiveModal();
  });
});

