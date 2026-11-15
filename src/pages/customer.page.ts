/**
 * ==============================================================================
 * FILE: src/pages/customer.page.ts
 * MỤC ĐÍCH: Page Object đại diện cho màn hình Quản lý & Tạo mới/Cập nhật Khách hàng của DentalFlow.
 * NGUYÊN LÝ THIẾT KẾ:
 * - Đóng gói toàn bộ Locators trên màn hình danh sách (Tìm kiếm, Bộ lọc, Hiển thị cột, Sắp xếp, Phân trang, Export, Xóa).
 * - Đóng gói toàn bộ Locators trên Pop-up Thêm mới / Cập nhật hồ sơ khách hàng (5 Tabs + Upload Avatar + Validate).
 * - Giữ tương thích ngược với các bài test hiện có trong `tests/customer-creation.spec.ts`.
 * ==============================================================================
 */

import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';
import { CustomerData } from '../data/models/customer.model';

export { CustomerData };

export class CustomerPage extends BasePage {
  // --- 1. MÀN HÌNH DANH SÁCH KHÁCH HÀNG (QLKH) ---
  /** Nút "Thêm mới khách hàng" trên trang danh sách */
  readonly addNewCustomerButton: Locator;

  /** Ô tìm kiếm khách hàng trên bảng danh sách */
  readonly searchInput: Locator;

  /** Bảng hiển thị danh sách khách hàng */
  readonly customerTable: Locator;

  /** Các dòng dữ liệu thực tế trong bảng (loại bỏ hàng placeholder đo kích thước của Ant Design) */
  readonly tableRows: Locator;

  /** Trạng thái bảng rỗng */
  readonly emptyStateText: Locator;

  /** Nút mở Bộ lọc */
  readonly filterButton: Locator;

  /** Nút "Tìm kiếm" trong Bộ lọc */
  readonly applyFilterButton: Locator;

  /** Nút "Xóa bộ lọc" */
  readonly resetFilterButton: Locator;

  /** Nút tùy chỉnh cột "Hiển thị" */
  readonly columnDisplayButton: Locator;

  /** Nút "Sắp xếp" */
  readonly sortButton: Locator;

  /** Nút "Export" */
  readonly exportButton: Locator;

  /** Nút phân trang Trang trước (<) và Trang sau (>) */
  readonly prevPageButton: Locator;
  readonly nextPageButton: Locator;

  /** Thông báo Toast / Message của Ant Design */
  readonly toastMessage: Locator;

  // --- 2. POPUP THÊM MỚI & CẬP NHẬT HỒ SƠ KHÁCH HÀNG ---
  /** Modal thêm mới / cập nhật khách hàng */
  readonly customerModal: Locator;

  /** Checkbox "Tự động sinh mã" */
  readonly autoGenerateCodeCheckbox: Locator;

  /** Ô nhập Mã hồ sơ */
  readonly recordCodeInput: Locator;

  /** Ô nhập Ngày tạo */
  readonly createdDateInput: Locator;

  /** Ô nhập Họ và tên khách hàng */
  readonly nameInput: Locator;

  /** Ô nhập Ngày sinh (định dạng dd-mm-yyyy) */
  readonly dobInput: Locator;

  /** Ô nhập Số điện thoại (SĐT 1) */
  readonly phoneInput: Locator;

  /** Ô nhập Số điện thoại 2 */
  readonly phone2Input: Locator;

  /** Ô nhập Email */
  readonly emailInput: Locator;

  /** Dropdown lựa chọn Giới tính */
  readonly genderDropdown: Locator;

  /** Ô nhập Địa chỉ */
  readonly addressInput: Locator;

  /** Input upload Avatar */
  readonly avatarUploadInput: Locator;

  /** Nút "Lưu thông tin" trên modal thêm/sửa khách hàng */
  readonly saveCustomerButton: Locator;

  /** Nút "Hủy" / "Hủy bỏ" đóng modal thêm/sửa khách hàng */
  readonly cancelButton: Locator;

  /** Icon đóng X trên modal */
  readonly modalCloseIcon: Locator;

  constructor(page: Page) {
    super(page);

    // Danh sách & Toolbar
    this.addNewCustomerButton = page.getByRole('button', { name: /Thêm mới( khách hàng)?/i }).first();
    this.searchInput = page.getByPlaceholder(/Tìm kiếm|Nhập tên, số điện thoại|Mã hồ sơ/i).first();
    this.customerTable = page.locator('.ant-table');
    this.tableRows = page.locator('.ant-table-tbody tr.ant-table-row');
    this.emptyStateText = page.getByText('Chưa có dữ liệu').first();

    this.filterButton = page.getByRole('button', { name: /Bộ lọc/i }).first();
    this.applyFilterButton = page.getByRole('button', { name: /^Tìm kiếm$/i }).last();
    this.resetFilterButton = page.getByRole('button', { name: /^(Xóa bộ lọc|Huỷ|Hủy)$/i }).first();
    this.columnDisplayButton = page.getByRole('button', { name: /Hiển thị/i }).first();
    this.sortButton = page.getByRole('button', { name: /Sắp xếp/i }).first();
    this.exportButton = page.getByRole('button', { name: /Export/i }).first();

    this.prevPageButton = page.locator('li.ant-pagination-prev').first();
    this.nextPageButton = page.locator('li.ant-pagination-next').first();
    this.toastMessage = page.locator('.ant-message-notice, .ant-notification-notice');

    // Form thêm mới / cập nhật khách hàng (Ant Design form)
    this.customerModal = page.locator('.ant-modal-content').last();
    this.autoGenerateCodeCheckbox = this.customerModal.getByRole('checkbox', { name: /Tự động sinh mã/i });
    this.recordCodeInput = this.customerModal.locator('input[id*="code" i], input[placeholder*="Mã hồ sơ" i]').first();
    this.createdDateInput = this.customerModal.locator('#create-patient-records_createdAt input, input[placeholder="dd-mm-yyyy"]').first();
    this.nameInput = page.locator('#create-patient-records_name').getByRole('textbox').first();
    this.dobInput = page.locator('#create-patient-records_dob input, input#create-patient-records_dob').first();
    this.phoneInput = page.locator('#create-patient-records_phone input.ant-input, input#create-patient-records_phone').first();
    this.phone2Input = this.customerModal.locator('input[id*="phone2" i], input[id*="subPhone" i]').first();
    this.emailInput = this.customerModal.locator('input[id*="email" i]').first();
    this.genderDropdown = page.locator('#create-patient-records_gender').first();
    this.addressInput = page.getByRole('textbox', { name: 'Địa chỉ' });
    this.avatarUploadInput = this.customerModal.locator('input[type="file"]').first();

    this.saveCustomerButton = page.getByRole('button', { name: 'Lưu thông tin' });
    this.cancelButton = page.getByRole('button', { name: /Hủy bỏ|Hủy/i }).first();
    this.modalCloseIcon = this.customerModal.locator('button.ant-modal-close, .ant-modal-close').first();
  }

  /**
   * Điều hướng đến danh sách khách hàng thông qua menu Sidebar
   */
  async navigateToCustomerList(): Promise<void> {
    await this.sidebar.navigateToCustomerManagement();
    await this.waitForPageLoaded();
  }

  /**
   * Mở modal thêm mới khách hàng
   */
  async openCreateModal(): Promise<void> {
    await this.addNewCustomerButton.click();
  }

  /**
   * Điền thông tin vào form khách hàng (chỉ điền các trường có dữ liệu)
   */
  async fillCustomerForm(data: Partial<CustomerData>): Promise<void> {
    if (data.fullName !== undefined) await this.nameInput.fill(data.fullName);
    if (data.dob !== undefined) {
      await this.dobInput.click();
      const calendarInput = this.page.locator('.ant-calendar-input:visible').first();
      if (await calendarInput.isVisible({ timeout: 2000 }).catch(() => false)) {
        await calendarInput.fill(data.dob);
        await calendarInput.press('Enter');
      } else {
        await this.dobInput.fill(data.dob);
        await this.dobInput.press('Enter');
      }
    }
    if (data.phone !== undefined) await this.phoneInput.fill(data.phone);

    if (data.gender !== undefined) {
      await this.genderDropdown.click();
      await this.page
        .locator('.ant-select-dropdown:visible .ant-select-dropdown-menu-item, .ant-select-dropdown:visible [role="option"]')
        .filter({ hasText: new RegExp(`^${data.gender}$`, 'i') })
        .first()
        .click();
    }

    if (data.address !== undefined) await this.addressInput.fill(data.address);
  }

  /**
   * Điền các trường tùy chọn trên Tab Thông tin cơ bản (CCCD, BHYT, Nghề nghiệp, SĐT 2, Email, Tỉnh/Phường, Lý do khám)
   */
  async fillOptionalBasicFields(options: {
    cccd?: string;
    bhyt?: string;
    job?: string;
    phone2?: string;
    email?: string;
    reason?: string;
  }): Promise<void> {
    const modal = this.customerModal;
    if (options.cccd) {
      const cccdInput = modal.getByPlaceholder(/Số CCCD/i).first();
      if (await cccdInput.isVisible()) await cccdInput.fill(options.cccd);
    }
    if (options.bhyt) {
      const bhytInput = modal.getByPlaceholder(/Số thẻ BHYT/i).first();
      if (await bhytInput.isVisible()) await bhytInput.fill(options.bhyt);
    }
    if (options.job) {
      const jobInput = modal.getByPlaceholder(/Nghề nghiệp/i).first();
      if (await jobInput.isVisible()) await jobInput.fill(options.job);
    }
    if (options.phone2) {
      const phone2Input = modal.getByPlaceholder(/Số điện thoại 2/i).first();
      if (await phone2Input.isVisible()) await phone2Input.fill(options.phone2);
    }
    if (options.email) {
      const emailInput = modal.getByPlaceholder(/Email/i).first();
      if (await emailInput.isVisible()) await emailInput.fill(options.email);
    }
    if (options.reason) {
      const reasonInput = modal.getByPlaceholder(/Lý do đến khám/i).first();
      if (await reasonInput.isVisible()) await reasonInput.fill(options.reason);
    }
  }

  /**
   * Điền dữ liệu cho các Tab phụ trong Pop-up (Người thân, Tiền sử bệnh, Ghi chú, Người phụ trách)
   */
  async fillOtherModalTabs(options: {
    relativeName?: string;
    relativePhone?: string;
    note?: string;
  }): Promise<void> {
    const modal = this.customerModal;
    const activePane = modal.locator('.ant-tabs-tabpane-active').first();

    // Tab Người thân
    const relativeTab = modal.getByRole('tab', { name: /Người thân/i }).first();
    if (await relativeTab.isVisible()) {
      await relativeTab.click();
      if (options.relativeName) {
        const rName = activePane.locator('#create-patient-records_rName, input[placeholder*="Họ tên" i]').first();
        if (await rName.isVisible()) await rName.fill(options.relativeName);
      }
      if (options.relativePhone) {
        const rPhone = activePane.locator('input[placeholder*="Số điện thoại" i]').first();
        if (await rPhone.isVisible()) await rPhone.fill(options.relativePhone);
      }
    }

    // Tab Tiền sử bệnh
    const historyTab = modal.getByRole('tab', { name: /Tiền sử bệnh/i }).first();
    if (await historyTab.isVisible()) {
      await historyTab.click();
      const firstCheckbox = activePane.locator('input[type="checkbox"]').first();
      if (await firstCheckbox.isVisible() && !(await firstCheckbox.isChecked())) {
        await firstCheckbox.click();
      }
    }

    // Tab Ghi chú
    const noteTab = modal.getByRole('tab', { name: /Ghi chú/i }).first();
    if (await noteTab.isVisible() && options.note) {
      await noteTab.click();
      const noteTextarea = activePane.locator('textarea').first();
      if (await noteTextarea.isVisible()) await noteTextarea.fill(options.note);
    }

    // Tab Người phụ trách / Phụ trách
    const staffTab = modal.getByRole('tab', { name: /Phụ trách/i }).first();
    if (await staffTab.isVisible()) {
      await staffTab.click();
      const staffSelect = activePane.locator('.ant-select').first();
      if (await staffSelect.isVisible()) {
        await staffSelect.click();
        const firstOpt = this.page.locator('.ant-select-dropdown:visible .ant-select-dropdown-menu-item, .ant-select-dropdown:visible [role="option"]').first();
        if (await firstOpt.isVisible({ timeout: 2000 }).catch(() => false)) {
          await firstOpt.click();
        }
      }
    }

    // Quay lại Tab Thông tin cơ bản
    const basicTab = modal.getByRole('tab', { name: /Thông tin cơ bản/i }).first();
    if (await basicTab.isVisible()) {
      await basicTab.click();
    }
  }

  /**
   * Nhấn nút Lưu thông tin khách hàng
   */
  async submitCreateCustomer(): Promise<void> {
    await this.saveCustomerButton.click();
  }

  /**
   * Quy trình tạo khách hàng trọn gói: Điền form và bấm Lưu
   */
  async createCustomer(data: CustomerData): Promise<void> {
    await this.fillCustomerForm(data);
    await this.submitCreateCustomer();
  }

  /**
   * Tìm kiếm khách hàng theo từ khóa (Mã HS, SĐT hoặc Họ tên)
   */
  async searchCustomer(keyword: string): Promise<void> {
    await this.searchInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.searchInput.fill(keyword);
    await this.searchInput.press('Enter');
    await this.page.waitForTimeout(500);
  }

  /**
   * Chuyển đến một tab bên trong popup Thêm mới / Cập nhật hồ sơ KH
   */
  async switchModalTab(tabName: 'Thông tin cơ bản' | 'Người thân' | 'Tiền sử bệnh' | 'Ghi chú' | 'Phụ trách'): Promise<void> {
    await this.customerModal.getByRole('tab', { name: tabName }).click();
  }

  /**
   * Click icon Sửa của dòng trên bảng danh sách (hỗ trợ cả cột cố định bên phải .ant-table-fixed-right)
   */
  async clickEditRow(rowIndex = 0): Promise<void> {
    const fixedRow = this.page.locator('.ant-table-fixed-right .ant-table-tbody tr.ant-table-row').nth(rowIndex);
    const targetRow = (await fixedRow.count()) > 0 ? fixedRow : this.tableRows.nth(rowIndex);
    const editBtn = targetRow.locator('button[aria-label*="edit" i], .anticon-edit, [title*="Sửa" i]').first();
    if ((await editBtn.count()) > 0) {
      await editBtn.click();
      return;
    }
    await targetRow.locator('td').last().locator('svg, img, button').first().click();
  }

  /**
   * Click icon Xóa của dòng trên bảng danh sách (hỗ trợ cả cột cố định bên phải .ant-table-fixed-right)
   */
  async clickDeleteRow(rowIndex = 0): Promise<void> {
    const fixedRow = this.page.locator('.ant-table-fixed-right .ant-table-tbody tr.ant-table-row').nth(rowIndex);
    const targetRow = (await fixedRow.count()) > 0 ? fixedRow : this.tableRows.nth(rowIndex);
    const deleteBtn = targetRow.locator('button[aria-label*="delete" i], .anticon-delete, [title*="Xóa" i]').first();
    if ((await deleteBtn.count()) > 0) {
      await deleteBtn.click();
      return;
    }
    await targetRow.locator('td').last().locator('svg, img, button').last().click();
  }

  /**
   * Xác nhận hoặc Hủy trên popup xác nhận xóa
   */
  async confirmDelete(confirm: boolean): Promise<void> {
    const btnPattern = confirm ? /Xác nhận|Có|Đồng ý/i : /Hủy bỏ|Huỷ|Hủy|Không/i;
    await this.page.getByRole('button', { name: btnPattern }).last().click();
  }

  /**
   * Lấy thông báo lỗi validation hiển thị dưới ô input trong form khách hàng (hỗ trợ Ant Design v3 & v4/v5)
   */
  getFieldError(inputLocator: Locator): Locator {
    return inputLocator.locator(
      'xpath=ancestor::div[contains(@class, "ant-form-item")]//*[contains(@class, "ant-form-explain") or contains(@class, "ant-form-item-explain-error")]'
    );
  }
}
