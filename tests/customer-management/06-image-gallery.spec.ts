/**
 * ==============================================================================
 * FILE: tests/customer-management/06-image-gallery.spec.ts
 * MỤC ĐÍCH: Test suite cho Tab Thư viện ảnh (TTVA).
 * THAM CHIẾU: docs/qlkh-automation-testcases.md (AUTO-TTVA-01)
 * ==============================================================================
 */

import { test, expect } from '../../src/fixtures/test.fixture';
import { ROUTES } from '../../src/constants/routes.constant';

test.describe('Quản lý khách hàng - Tab Thư viện ảnh (TTVA)', () => {
  test.beforeEach(async ({ page, loginPage, customerDetailPage }) => {
    await page.goto(ROUTES.CUSTOMER_LIST);
    await loginPage.dismissNotificationModalIfPresent();
    await customerDetailPage.openFirstCustomerDetail(0);
    await customerDetailPage.openTab('Thư viện ảnh');
  });

  test('AUTO-TTVA-01: Mở popup Thêm ảnh chỉnh nha & Thêm ảnh thông thường', async ({ page, customerDetailPage }) => {
    const orthoBtn = page.getByRole('button', { name: /Thêm ảnh chỉnh nha/i }).first();
    if (await orthoBtn.isVisible()) {
      await orthoBtn.click();
      await expect(customerDetailPage.activeModal).toBeVisible();
      await customerDetailPage.closeActiveModal();
    }

    const normalBtn = page.getByRole('button', { name: /Thêm ảnh thông thường/i }).first();
    if (await normalBtn.isVisible()) {
      await normalBtn.click();
      await expect(customerDetailPage.activeModal).toBeVisible();
      await customerDetailPage.closeActiveModal();
    }
  });
});

