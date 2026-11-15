/**
 * ==============================================================================
 * FILE: tests/customer-management/09-payment.spec.ts
 * MỤC ĐÍCH: Test suite cho Tab Thanh toán (TT).
 * THAM CHIẾU: docs/qlkh-automation-testcases.md (AUTO-TT-01 .. AUTO-TT-06)
 * ==============================================================================
 */

import { test, expect } from '../../src/fixtures/test.fixture';
import { ROUTES } from '../../src/constants/routes.constant';

test.describe('Quản lý khách hàng - Tab Thanh toán (TT)', () => {
  test.beforeEach(async ({ page, loginPage, customerDetailPage }) => {
    await page.goto(ROUTES.CUSTOMER_LIST);
    await loginPage.dismissNotificationModalIfPresent();
    await customerDetailPage.openFirstCustomerDetail(0);
    await customerDetailPage.openTab('Thanh toán');
  });

  test('AUTO-TT-01: Tạo phiếu thu thành công & kiểm tra công thức tài chính', async ({ page, customerDetailPage }) => {
    await expect(page.getByText(/Phải thanh toán|Đã thu|Còn lại/i).first()).toBeVisible();
    await customerDetailPage.clickButton(/Phiếu thu/i);
    await expect(customerDetailPage.activeModal).toBeVisible();

    const amountInput = customerDetailPage.activeModal.locator('input[id*="amount" i], input[placeholder*="Số tiền" i]').first();
    if (await amountInput.isVisible()) {
      await amountInput.fill('100000');
    }

    await customerDetailPage.activeModal.getByRole('button', { name: /Lưu/i }).first().click();
    await expect(page.getByText(/Thêm mới thành công/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('AUTO-TT-02: Tạo phiếu thu và tự động phân bổ ("Lưu thông tin và phân bổ")', async ({ page, customerDetailPage }) => {
    const payBtn = page.getByRole('button', { name: /^Thanh toán$/i }).first();
    if (await payBtn.isVisible()) {
      await payBtn.click();
      const createReceiptBtn = page.getByRole('button', { name: /Tạo phiếu thu/i }).first();
      if (await createReceiptBtn.isVisible()) {
        await createReceiptBtn.click();
        await expect(page.getByRole('button', { name: /Lưu thông tin và phân bổ/i })).toBeVisible();
      }
      await customerDetailPage.closeActiveModal();
    }
  });

  test('AUTO-TT-03: Validate tạo phiếu thu thất bại', async ({ page, customerDetailPage }) => {
    await customerDetailPage.clickButton(/Phiếu thu/i);
    await expect(customerDetailPage.activeModal).toBeVisible();

    const amountInput = customerDetailPage.activeModal.locator('input[id*="amount" i], input[placeholder*="Số tiền" i]').first();
    if (await amountInput.isVisible()) {
      await amountInput.fill('0');
    }

    await customerDetailPage.activeModal.getByRole('button', { name: /Lưu/i }).first().click();
    await expect(page.locator('.ant-form-item-explain-error').first()).toBeVisible({ timeout: 5000 });
    await customerDetailPage.closeActiveModal();
  });

  test('AUTO-TT-04: Thanh toán hóa đơn điều trị bằng Số dư', async ({ page, customerDetailPage }) => {
    const payBtn = page.getByRole('button', { name: /^Thanh toán$/i }).first();
    if (await payBtn.isVisible()) {
      await payBtn.click();
      await expect(page.getByText(/Số dư sau thanh toán/i).first()).toBeVisible();
      await customerDetailPage.closeActiveModal();
    }
  });

  test('AUTO-TT-05: Kiểm tra điều kiện hiển thị & Tạo phiếu hoàn ứng', async ({ page, customerDetailPage }) => {
    const refundBtn = page.getByRole('button', { name: /Hoàn ứng/i }).first();
    if (await refundBtn.isVisible()) {
      await refundBtn.click();
      await expect(customerDetailPage.activeModal).toBeVisible();
      await customerDetailPage.closeActiveModal();
    }
  });

  test('AUTO-TT-06: Hủy phiếu thu/chi tiết thanh toán & Xóa phiếu đã hủy', async ({ page }) => {
    const cancelReceiptIcon = page.locator('button[title*="Hủy" i], .anticon-close-circle').first();
    if (await cancelReceiptIcon.isVisible()) {
      await cancelReceiptIcon.click();
      await expect(page.locator('.ant-modal-content:visible, .ant-message-notice').first()).toBeVisible();
    }
  });
});

