/**
 * ==============================================================================
 * FILE: src/pages/customer-detail.page.ts
 * MỤC ĐÍCH: Page Object đại diện cho màn hình Chi tiết hồ sơ Khách hàng (10 Tabs nghiệp vụ).
 * PHẠM VI:
 * - Điều hướng vào hồ sơ chi tiết của một khách hàng từ bảng danh sách.
 * - Chuyển đổi giữa các Tab: Thông tin cơ bản, Khám & Điều trị, Đơn thuốc,
 *   Thư viện ảnh, Đặt xưởng / Vật tư, Lịch hẹn, Thanh toán, Biểu mẫu, Lịch sử chăm sóc.
 * - Các hàm dùng chung: click nút hành động, xử lý popup xác nhận, bắt toast message.
 * ==============================================================================
 */

import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export type CustomerDetailTab =
  | 'Thông tin cơ bản'
  | 'Khám & Điều trị'
  | 'Đơn thuốc'
  | 'Thư viện ảnh'
  | 'Đặt xưởng / Vật tư'
  | 'Đặt xưởng/Vật tư'
  | 'Lịch hẹn'
  | 'Thanh toán'
  | 'Biểu mẫu'
  | 'Lịch sử chăm sóc'
  | 'Chăm sóc';

export class CustomerDetailPage extends BasePage {
  /** Container chính của các Tab trong hồ sơ khách hàng */
  readonly tabsContainer: Locator;

  /** Modal đang mở (Ant Design) */
  readonly activeModal: Locator;

  /** Toast thông báo của Ant Design */
  readonly toastMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.tabsContainer = page.locator('.ant-tabs').first();
    this.activeModal = page.locator('.ant-modal-content:visible').last();
    this.toastMessage = page.locator('.ant-message-notice, .ant-notification-notice');
  }

  /**
   * Mở hồ sơ chi tiết của khách hàng đầu tiên (hoặc dòng thứ `rowIndex`) từ bảng danh sách QLKH
   */
  async openFirstCustomerDetail(rowIndex = 0): Promise<void> {
    const firstRow = this.page.locator('.ant-table-tbody tr.ant-table-row').nth(rowIndex);
    await firstRow.waitFor({ state: 'visible', timeout: 10000 });
    // Click vào link tên/mã hoặc cell đầu tiên để mở màn chi tiết hồ sơ
    const link = firstRow.locator('a').first();
    if (await link.isVisible()) {
      await link.click();
    } else {
      await firstRow.locator('td').nth(1).click();
    }
    await this.tabsContainer.waitFor({ state: 'visible', timeout: 10000 });
  }

  /**
   * Lấy locator của Tab (hỗ trợ cả trường hợp text trên DOM dùng Unicode NFD như "Khám & Điều trị")
   */
  getTabLocator(tabName: CustomerDetailTab): Locator {
    if (tabName === 'Khám & Điều trị') {
      return this.page.getByRole('tab', { name: /Điều trị/i }).first();
    }
    return this.page.getByRole('tab', { name: new RegExp(tabName, 'i') }).first();
  }

  /**
   * Chuyển đến một Tab nghiệp vụ trong hồ sơ chi tiết khách hàng
   */
  async openTab(tabName: CustomerDetailTab): Promise<void> {
    const tab = this.getTabLocator(tabName);
    await tab.waitFor({ state: 'visible', timeout: 8000 });
    await tab.click();
    await this.waitForPageLoaded();
  }

  /**
   * Click nút theo tên hiển thị (hỗ trợ cả ngoài màn hình và trong modal)
   */
  async clickButton(name: string | RegExp): Promise<void> {
    const btn = this.page.getByRole('button', { name }).first();
    await btn.waitFor({ state: 'visible', timeout: 8000 });
    await btn.click();
  }

  /**
   * Đóng modal đang mở bằng nút Hủy / Hủy bỏ hoặc icon X
   */
  async closeActiveModal(useCloseIcon = false): Promise<void> {
    if (!(await this.activeModal.isVisible().catch(() => false))) {
      return;
    }
    const closeIcon = this.activeModal
      .locator('button.ant-modal-close, .ant-modal-close, span[name="close"], .icon-close, .anticon-close, [aria-label="Close"]')
      .first();

    if (useCloseIcon) {
      if (await closeIcon.isVisible({ timeout: 1500 }).catch(() => false)) {
        await closeIcon.click({ force: true });
      } else {
        await this.page.keyboard.press('Escape');
      }
      await this.activeModal.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
      return;
    }

    const cancelBtn = this.activeModal.getByRole('button', { name: /Hủy bỏ|Hủy|Không/i }).first();
    if (await cancelBtn.isVisible().catch(() => false)) {
      await cancelBtn.scrollIntoViewIfNeeded().catch(() => {});
      await cancelBtn.click().catch(async () => {
        await cancelBtn.click({ force: true }).catch(() => {});
      });
    }

    if (await this.activeModal.isVisible({ timeout: 1000 }).catch(() => false)) {
      if (await closeIcon.isVisible({ timeout: 1000 }).catch(() => false)) {
        await closeIcon.click({ force: true }).catch(() => {});
      } else {
        await this.page.keyboard.press('Escape').catch(() => {});
      }
    }
    await this.activeModal.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
  }

  /**
   * Xác nhận trên popup confirm (Có / Xác nhận / Đồng ý)
   */
  async confirmAction(): Promise<void> {
    const confirmBtn = this.page.getByRole('button', { name: /Xác nhận|Có|Đồng ý/i }).last();
    if (await confirmBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await confirmBtn.click({ timeout: 5000 }).catch(() => {});
      await this.activeModal.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
    }
  }
}

