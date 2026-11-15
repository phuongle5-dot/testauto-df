/**
 * ==============================================================================
 * FILE: tests/customer-management/02-customer-modal.spec.ts
 * MỤC ĐÍCH: Test suite cho Pop-up Thêm mới & Cập nhật hồ sơ khách hàng (TMKH & CNTT).
 * THAM CHIẾU: docs/qlkh-automation-testcases.md (AUTO-KH-01 .. AUTO-KH-07)
 * ==============================================================================
 */

import { test, expect } from '../../src/fixtures/test.fixture';
import { ROUTES } from '../../src/constants/routes.constant';
import { createValidCustomerData } from '../../src/data/mock/customer.data';

test.describe('Quản lý khách hàng - Pop-up Thêm mới & Cập nhật hồ sơ (KH)', () => {
  test.beforeEach(async ({ page, loginPage, customerPage }) => {
    await page.goto(ROUTES.CUSTOMER_LIST);
    await loginPage.dismissNotificationModalIfPresent();
    await customerPage.waitForPageLoaded();
  });

  test('AUTO-KH-01: Thêm mới thành công chỉ với các trường bắt buộc', async ({ page, customerPage }) => {
    test.slow();
    await customerPage.openCreateModal();
    const data = createValidCustomerData();

    await customerPage.fillCustomerForm(data);
    await customerPage.submitCreateCustomer();

    await expect(
      page.getByText(/Thêm mới thành công|Thêm khách hàng thành công/i).or(page.getByRole('button', { name: 'Thêm kế hoạch điều trị' }))
    ).toBeVisible({ timeout: 15000 });
  });

  test('AUTO-KH-02: Thêm mới thành công với đầy đủ dữ liệu cả 5 Tab', async ({ page, customerPage }) => {
    test.slow();
    await customerPage.openCreateModal();
    const data = createValidCustomerData();

    await customerPage.fillCustomerForm(data);
    await customerPage.fillOptionalBasicFields({
      cccd: '001200012345',
      bhyt: 'DN4010123456789',
      job: 'Kỹ sư phần mềm',
      phone2: '0912345678',
      email: 'auto.test@dentalflow.vn',
      reason: 'Khám tổng quát và lấy cao răng định kỳ',
    });
    await customerPage.fillOtherModalTabs({
      relativeName: 'Nguyễn Văn Người Thân',
      relativePhone: '0988776655',
      note: 'Ghi chú kiểm thử tự động đầy đủ 5 tab',
    });

    await customerPage.submitCreateCustomer();
    await expect(
      page.getByText(/Thêm mới thành công|Thêm khách hàng thành công/i).or(page.getByRole('button', { name: 'Thêm kế hoạch điều trị' }))
    ).toBeVisible({ timeout: 15000 });
  });

  test('AUTO-KH-03: Validate tất cả các trường bắt buộc (Mã HS, Họ tên, Ngày sinh, SĐT 1, Giới tính, Địa chỉ)', async ({ customerPage }) => {
    await customerPage.openCreateModal();

    // Bỏ tick "Tự động sinh mã hồ sơ" để test validate bắt buộc Mã hồ sơ
    if (await customerPage.autoGenerateCodeCheckbox.isVisible()) {
      if (await customerPage.autoGenerateCodeCheckbox.isChecked()) {
        await customerPage.autoGenerateCodeCheckbox.uncheck();
      }
    }

    // Bỏ trống toàn bộ các trường bắt buộc -> click Lưu thông tin
    await customerPage.submitCreateCustomer();

    await expect(customerPage.getFieldError(customerPage.nameInput)).toBeVisible();
    await expect(customerPage.getFieldError(customerPage.dobInput)).toBeVisible();
    await expect(customerPage.getFieldError(customerPage.phoneInput)).toBeVisible();
    await expect(customerPage.getFieldError(customerPage.genderDropdown)).toBeVisible();
    await expect(customerPage.getFieldError(customerPage.addressInput)).toBeVisible();

    if (await customerPage.recordCodeInput.isVisible() && await customerPage.recordCodeInput.isEnabled()) {
      await expect(customerPage.getFieldError(customerPage.recordCodeInput)).toBeVisible();
    }

    // Kiểm tra nhập toàn khoảng trắng vào Họ tên -> vẫn báo lỗi "Không được để khoảng trắng!"
    await customerPage.nameInput.fill('     ');
    await customerPage.submitCreateCustomer();
    await expect(customerPage.getFieldError(customerPage.nameInput)).toBeVisible();
  });

  test('AUTO-KH-04: Validate định dạng & độ dài tất cả các trường (Mã HS, Họ tên, SĐT 1, SĐT 2, Email)', async ({ customerPage }) => {
    await customerPage.openCreateModal();

    // 1. Mã hồ sơ: bỏ tự sinh mã, nhập chữ / > 10 ký tự
    if (await customerPage.autoGenerateCodeCheckbox.isVisible()) {
      if (await customerPage.autoGenerateCodeCheckbox.isChecked()) {
        await customerPage.autoGenerateCodeCheckbox.uncheck();
      }
      if (await customerPage.recordCodeInput.isEnabled()) {
        await customerPage.recordCodeInput.fill('ABC123456789');
      }
    }

    // 2. Họ tên > 50 ký tự, SĐT 1 & SĐT 2 sai độ dài, Email sai format
    await customerPage.nameInput.fill('A'.repeat(55));
    await customerPage.phoneInput.fill('12345');

    const phone2Input = customerPage.customerModal.getByPlaceholder(/Số điện thoại 2/i).first();
    if (await phone2Input.isVisible()) {
      await phone2Input.fill('12345');
    }

    const emailInput = customerPage.customerModal.getByPlaceholder(/Email/i).first();
    if (await emailInput.isVisible()) {
      await emailInput.fill('email_sai_dinh_dang@');
    }

    await customerPage.submitCreateCustomer();

    if (await customerPage.recordCodeInput.isVisible() && await customerPage.recordCodeInput.isEnabled()) {
      await expect(customerPage.getFieldError(customerPage.recordCodeInput)).toBeVisible();
    }
    await expect(customerPage.getFieldError(customerPage.nameInput)).toBeVisible();
    await expect(customerPage.getFieldError(customerPage.phoneInput)).toBeVisible();
    if (await phone2Input.isVisible()) {
      await expect(customerPage.getFieldError(phone2Input)).toBeVisible();
    }
    if (await emailInput.isVisible()) {
      await expect(customerPage.getFieldError(emailInput)).toBeVisible();
    }
  });

  test('AUTO-KH-05: Upload Avatar (kiểm tra input file tồn tại trên modal)', async ({ customerPage }) => {
    await customerPage.openCreateModal();
    await expect(customerPage.avatarUploadInput).toBeAttached();
  });

  test('AUTO-KH-06: Hủy thao tác khi nhấn "Hủy bỏ" hoặc icon X', async ({ customerPage }) => {
    await customerPage.openCreateModal();
    await customerPage.nameInput.fill('Khách hàng chuẩn bị hủy');

    await customerPage.cancelButton.click();
    await expect(customerPage.saveCustomerButton).not.toBeVisible();
  });

  test('AUTO-KH-07: Cập nhật đầy đủ thông tin KH cả 5 Tab & kiểm tra dữ liệu cũ', async ({ page, customerPage }) => {
    test.slow();
    await expect(customerPage.tableRows.first()).toBeVisible({ timeout: 10000 });
    await customerPage.clickEditRow(0);

    await expect(customerPage.saveCustomerButton).toBeVisible({ timeout: 10000 });
    const currentName = await customerPage.nameInput.inputValue();
    expect(currentName.length).toBeGreaterThan(0);

    await customerPage.addressInput.fill('Địa chỉ cập nhật đầy đủ Playwright');
    await customerPage.fillOptionalBasicFields({
      job: 'Nhân viên văn phòng',
      email: 'updated.auto@dentalflow.vn',
      reason: 'Cập nhật lý do khám định kỳ',
    });
    await customerPage.fillOtherModalTabs({
      relativeName: 'Trần Thị Người Thân Mới',
      relativePhone: '0977665544',
      note: 'Ghi chú cập nhật tự động đầy đủ 5 tab',
    });

    await customerPage.submitCreateCustomer();
    await expect(page.getByText(/Cập nhật thành công/i)).toBeVisible({ timeout: 15000 });
  });
});

