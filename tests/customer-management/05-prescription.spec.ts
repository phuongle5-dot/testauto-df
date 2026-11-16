/**
 * ==============================================================================
 * FILE: tests/customer-management/05-prescription.spec.ts
 * MỤC ĐÍCH: Test suite cho Tab Đơn thuốc (TDT).
 * THAM CHIẾU: docs/qlkh-automation-testcases.md (AUTO-TDT-01 .. AUTO-TDT-06)
 * ==============================================================================
 */

import { test, expect, type BrowserContext, type Locator, type Page } from '@playwright/test';
import * as path from 'path';
import { ROUTES } from '../../src/constants/routes.constant';
import { LoginPage } from '../../src/pages/login.page';
import { CustomerDetailPage } from '../../src/pages/customer-detail.page';

const authFile = path.resolve(__dirname, '../../playwright/.auth/user.json');

/** Helper: Đóng toàn bộ modal còn mở sau mỗi case */
async function cleanupOpenOverlays(_page: Page, customerDetailPage: CustomerDetailPage): Promise<void> {
  for (let i = 0; i < 3; i++) {
    if (await customerDetailPage.activeModal.isVisible({ timeout: 400 }).catch(() => false)) {
      await customerDetailPage.closeActiveModal();
    } else {
      break;
    }
  }
}

/** Helper: Chờ các dropdown Ant Design trước đó đóng hẳn (KHÔNG nhấn Escape vì sẽ đóng cả Modal) */
async function waitDropdownsClosed(page: Page): Promise<void> {
  await expect(page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)')).toHaveCount(0, {
    timeout: 2500,
  }).catch(() => {});
}

/** Helper: Chọn 1 option trong Ant Design dropdown đang thực sự mở (tránh bắt nhầm dropdown cũ đang ẩn) */
async function selectOpenDropdownOption(page: Page, preferredText?: RegExp): Promise<boolean> {
  const openDropdown = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden):visible').last();
  if (!(await openDropdown.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false))) {
    return false;
  }

  const options = openDropdown.locator('[role="option"]');
  const preferred = preferredText ? options.filter({ hasText: preferredText }).first() : options.first();
  const target = (await preferred.count()) > 0 ? preferred : options.first();
  if (!(await target.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false))) {
    return false;
  }
  await target.click();
  return true;
}

/** Helper: Tạo mới 1 đơn thuốc hợp lệ trong popup Kê đơn thuốc */
async function createSamplePrescription(page: Page, customerDetailPage: CustomerDetailPage): Promise<void> {
  await customerDetailPage.clickButton(/Thêm đơn thuốc/i);
  const modal = customerDetailPage.activeModal;
  await expect(modal).toBeVisible({ timeout: 5000 });

  // 1. Chọn Bác sĩ kê đơn (trường bắt buộc)
  const doctorField = modal.locator('#form-prescription-patient_doctor').or(modal.getByText('Chọn bác sĩ')).first();
  await expect(doctorField).toBeVisible({ timeout: 5000 });
  await doctorField.click();
  expect(await selectOpenDropdownOption(page)).toBeTruthy();
  await waitDropdownsClosed(page);

  // 2. Chọn Đơn thuốc theo mẫu (nếu có) hoặc nhập Tên đơn thuốc
  const sampleSelect = modal.getByRole('combobox').filter({ hasText: /Chọn đơn thuốc theo mẫu/i }).first();
  if (await sampleSelect.waitFor({ state: 'visible', timeout: 2000 }).then(() => true).catch(() => false)) {
    await sampleSelect.click();
    await selectOpenDropdownOption(page, /Mẫu đơn thuốc 1/i);
    await waitDropdownsClosed(page);
  }

  const nameInput = modal.getByRole('textbox', { name: /Nhập tên đơn thuốc/i }).first();
  if ((await nameInput.inputValue().catch(() => '')).trim() === '') {
    await nameInput.fill(`Đơn thuốc Auto ${Date.now()}`);
  }

  // 3. Chọn Chẩn đoán (chỉ chọn nếu mẫu chưa tự điền sẵn)
  const diagChoiceCount = await modal.locator('.ant-select-selection__choice').count();
  if (diagChoiceCount === 0) {
    const diagField = modal.getByText('Chọn nội dung chẩn đoán').first();
    if (await diagField.isVisible().catch(() => false)) {
      await diagField.click();
      await selectOpenDropdownOption(page);
      // Click vào tiêu đề trong modal để đóng multi-select dropdown mà không đóng modal
      await modal.getByText(/KÊ ĐƠN THUỐC|Khách hàng:/i).first().click().catch(() => {});
      await waitDropdownsClosed(page);
    }
  }

  // 4. Chọn Lời dặn có sẵn (nếu có)
  const adviceField = modal.getByText('Chọn nội dung lời dặn có sẵn').first();
  if (await adviceField.isVisible().catch(() => false)) {
    await adviceField.click();
    await selectOpenDropdownOption(page);
    await waitDropdownsClosed(page);
  }

  // 5. Nếu bảng thuốc trong đơn vẫn trống thì bấm "Thêm thuốc"
  const modalMedRows = modal.locator('.ant-table-tbody tr.ant-table-row');
  if ((await modalMedRows.count()) === 0) {
    const addMedicineBtn = modal.getByRole('button', { name: /Thêm thuốc/i }).first();
    if (await addMedicineBtn.isVisible().catch(() => false)) {
      await addMedicineBtn.click();
      const medModal = page.locator('.ant-modal-content:visible').last();
      const firstMed = medModal.locator('input[type="checkbox"]').first();
      if (await firstMed.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false)) {
        await firstMed.click();
      }
      await medModal.getByRole('button', { name: /Xác nhận|Lưu|Chọn/i }).first().click();
    }
  }

  await modal.getByRole('button', { name: /Lưu thông tin|Lưu/i }).first().click();
  await expect(modal).toBeHidden({ timeout: 10000 });
}

/**
 * Helper: Đảm bảo tab Đơn thuốc đang có ít nhất 1 dòng và trả về danh sách dòng trong tab active.
 * Lưu ý cột Thao tác có thứ tự icon từ trái sang phải: [Submit quốc gia, In, Sửa (kế cuối), Xóa (cuối cùng)].
 */
async function ensurePrescriptionRow(page: Page, customerDetailPage: CustomerDetailPage): Promise<Locator> {
  const activePane = page.locator('.ant-tabs-tabpane-active').first();
  const rows = activePane.locator('.ant-table-tbody tr.ant-table-row');
  if (!(await rows.first().waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false))) {
    await createSamplePrescription(page, customerDetailPage);
  }
  await expect(rows.first()).toBeVisible({ timeout: 8000 });
  return rows;
}

/** Helper: Mở popup Chỉnh sửa cho đơn thuốc đầu tiên (icon Sửa nằm ở vị trí kế cuối trong cột Thao tác) */
async function openFirstPrescriptionEditModal(page: Page, customerDetailPage: CustomerDetailPage): Promise<Locator> {
  const rows = await ensurePrescriptionRow(page, customerDetailPage);
  const actionIcons = rows.first().locator('td').last().locator('.icon-action');
  const iconCount = await actionIcons.count();
  expect(iconCount).toBeGreaterThanOrEqual(2);

  // Icon cuối là Xóa, icon kế cuối (count - 2) là Sửa (không bấm nhầm icon 0 = Submit đơn thuốc quốc gia)
  const editIcon = actionIcons.nth(iconCount - 2);
  await expect(editIcon).toBeVisible({ timeout: 5000 });
  await editIcon.click();

  const modal = customerDetailPage.activeModal;
  await expect(modal).toBeVisible({ timeout: 5000 });
  return modal;
}

test.describe('Quản lý khách hàng - Tab Đơn thuốc (TDT)', () => {
  // Chạy tuần tự trên cùng 1 trang/session tại tab Đơn thuốc (không thoát ra vào lại) và không skip case sau nếu có fail
  test.describe.configure({ mode: 'default' });

  let context: BrowserContext;
  let page: Page;
  let customerDetailPage: CustomerDetailPage;

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext({ storageState: authFile });
    page = await context.newPage();
    const loginPage = new LoginPage(page);
    customerDetailPage = new CustomerDetailPage(page);

    await page.goto(ROUTES.CUSTOMER_LIST);
    await loginPage.dismissNotificationModalIfPresent();
    await customerDetailPage.openFirstCustomerDetail(0);
    await customerDetailPage.openTab('Đơn thuốc');
  });

  test.afterEach(async () => {
    await cleanupOpenOverlays(page, customerDetailPage);
  });

  test.afterAll(async () => {
    await context?.close();
  });

  test('AUTO-TDT-01: Kê đơn thuốc thành công (đầy đủ & chỉ các trường bắt buộc)', async () => {
    const activePane = page.locator('.ant-tabs-tabpane-active').first();
    await createSamplePrescription(page, customerDetailPage);
    await expect(activePane.locator('.ant-table-tbody tr.ant-table-row').first()).toBeVisible({ timeout: 10000 });
  });

  test('AUTO-TDT-02: Validate tạo/sửa đơn thuốc thất bại khi thiếu thông tin bắt buộc', async () => {
    await customerDetailPage.clickButton(/Thêm đơn thuốc/i);
    const modal = customerDetailPage.activeModal;
    await expect(modal).toBeVisible({ timeout: 5000 });

    // 1. Submit khi bỏ trống toàn bộ -> kiểm tra thông báo lỗi bắt buộc
    await modal.getByRole('button', { name: /Lưu thông tin|Lưu/i }).first().click();
    await expect(
      page.locator('.ant-form-explain, .ant-form-item-explain-error, .ant-message-notice').first()
    ).toBeVisible({ timeout: 5000 });

    // 2. Nhập Tên đơn thuốc > 150 ký tự -> kiểm tra validate độ dài hoặc maxLength
    const nameInput = modal.getByRole('textbox', { name: /Nhập tên đơn thuốc/i }).first();
    await expect(nameInput).toBeVisible({ timeout: 3000 });
    await nameInput.fill('A'.repeat(160));
    const currentLen = (await nameInput.inputValue()).length;
    if (currentLen > 150) {
      await modal.getByRole('button', { name: /Lưu thông tin|Lưu/i }).first().click();
      await expect(page.locator('.ant-form-explain, .ant-form-item-explain-error').first()).toBeVisible({ timeout: 3000 });
    }

    await modal.getByRole('button', { name: /Hủy bỏ|Hủy/i }).first().click();
    await expect(modal).toBeHidden({ timeout: 5000 });
  });

  test('AUTO-TDT-03: Cập nhật thông tin đơn thuốc', async () => {
    const modal = await openFirstPrescriptionEditModal(page, customerDetailPage);

    const nameInput = modal.getByRole('textbox', { name: /Nhập tên đơn thuốc/i }).first();
    await expect(nameInput).toBeVisible({ timeout: 3000 });
    const updatedName = `Đơn thuốc Updated ${Date.now()}`.slice(0, 150);
    await nameInput.fill(updatedName);

    await modal.getByRole('button', { name: /Lưu thông tin|Lưu/i }).first().click();
    await expect(modal).toBeHidden({ timeout: 10000 });

    const activePane = page.locator('.ant-tabs-tabpane-active').first();
    await expect(activePane.getByText(updatedName).first()).toBeVisible({ timeout: 8000 });
  });

  test('AUTO-TDT-04: Thêm / Bớt thuốc trong popup chỉnh sửa đơn thuốc', async () => {
    const modal = await openFirstPrescriptionEditModal(page, customerDetailPage);

    const modalMedRows = modal.locator('.ant-table-tbody tr.ant-table-row');
    const beforeCount = await modalMedRows.count();

    // 1. Bấm "Thêm thuốc" -> tích chọn thuốc chưa được chọn -> xác nhận
    const addMedicineBtn = modal.getByRole('button', { name: /Thêm thuốc/i }).first();
    await expect(addMedicineBtn).toBeVisible({ timeout: 5000 });
    await addMedicineBtn.click();

    const medModal = page.locator('.ant-modal-content:visible').filter({ hasText: /CHỌN THUỐC/i }).last();
    await expect(medModal).toBeVisible({ timeout: 5000 });
    const uncheckedMed = medModal.locator('input[type="checkbox"]:not(:checked)').first();
    if (await uncheckedMed.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false)) {
      await uncheckedMed.click();
    }
    // Lưu ý: KHÔNG khớp nút "Thêm mới" ở góc trên popup CHỌN THUỐC -> chỉ bấm nút xác nhận "Lưu thông tin" / "Lưu" / "Chọn"
    await medModal.getByRole('button', { name: /^(Lưu thông tin|Lưu|Xác nhận|Chọn)$/i }).first().click();
    await expect(medModal).toBeHidden({ timeout: 5000 });

    // 2. Xóa bớt 1 thuốc nếu bảng thuốc có >= 2 dòng
    const afterAddCount = await modalMedRows.count();
    expect(afterAddCount).toBeGreaterThanOrEqual(beforeCount);
    if (afterAddCount >= 2) {
      const removeMedIcon = modalMedRows.last().locator('td').last().locator('.icon-action, svg').last();
      await expect(removeMedIcon).toBeVisible({ timeout: 3000 });
      await removeMedIcon.click();
      const popConfirmYes = page
        .locator('.ant-popover:not(.ant-popover-hidden)')
        .getByRole('button', { name: /^Có$|^Xác nhận$/i })
        .last();
      if (await popConfirmYes.waitFor({ state: 'visible', timeout: 1000 }).then(() => true).catch(() => false)) {
        await popConfirmYes.click();
      }
    }

    await modal.getByRole('button', { name: /Lưu thông tin|Lưu/i }).first().click();
    await expect(modal).toBeHidden({ timeout: 10000 });
  });

  test('AUTO-TDT-05: Xóa đơn thuốc chưa submit (Hủy xóa & Xác nhận xóa)', async () => {
    const rows = await ensurePrescriptionRow(page, customerDetailPage);
    const beforeRowCount = await rows.count();

    // Icon cuối cùng bên phải trong cột Thao tác là icon Xóa (thùng rác màu đỏ)
    const deleteBtn = rows.first().locator('td').last().locator('.icon-action').last();
    await expect(deleteBtn).toBeVisible({ timeout: 5000 });

    // 1. Hủy xóa -> số dòng giữ nguyên
    await deleteBtn.click();
    const cancelBtn = page
      .locator('.ant-modal-content:visible, .ant-popover:not(.ant-popover-hidden)')
      .getByRole('button', { name: /^Hủy bỏ$|^Hủy$|^Không$/i })
      .last();
    await expect(cancelBtn).toBeVisible({ timeout: 5000 });
    await cancelBtn.click();
    await expect(rows).toHaveCount(beforeRowCount, { timeout: 5000 });

    // 2. Xác nhận xóa -> số dòng giảm 1 (hoặc hiển thị thông báo thành công)
    await deleteBtn.click();
    const confirmBtn = page
      .locator('.ant-modal-content:visible, .ant-popover:not(.ant-popover-hidden)')
      .getByRole('button', { name: /^Xác nhận$|^Có$|^Đồng ý$/i })
      .last();
    await expect(confirmBtn).toBeVisible({ timeout: 5000 });
    await confirmBtn.click();
    await expect(rows).toHaveCount(beforeRowCount - 1, { timeout: 8000 });
  });

  test('AUTO-TDT-06: Thêm mới thuốc nhanh trong popup & validate trường bắt buộc', async () => {
    await customerDetailPage.clickButton(/Thêm đơn thuốc/i);
    const prescriptionModal = customerDetailPage.activeModal;
    await expect(prescriptionModal).toBeVisible({ timeout: 5000 });

    // Mở popup CHỌN THUỐC rồi bấm nút "Thêm mới" bên trong để mở form THÊM MỚI THUỐC
    const addMedicineBtn = prescriptionModal.getByRole('button', { name: /Thêm thuốc/i }).first();
    await expect(addMedicineBtn).toBeVisible({ timeout: 5000 });
    await addMedicineBtn.click();

    const chooseMedModal = page.locator('.ant-modal-content:visible').filter({ hasText: /CHỌN THUỐC/i }).last();
    await expect(chooseMedModal).toBeVisible({ timeout: 5000 });

    const quickAddBtn = chooseMedModal.getByRole('button', { name: /Thêm mới/i }).first();
    await expect(quickAddBtn).toBeVisible({ timeout: 5000 });
    await quickAddBtn.click();

    const addMedModal = page.locator('.ant-modal-content:visible').filter({ hasText: /THÊM MỚI THUỐC/i }).last();
    await expect(addMedModal).toBeVisible({ timeout: 5000 });

    await addMedModal.getByRole('button', { name: /Lưu thông tin|Lưu/i }).first().click();
    await expect(
      addMedModal.locator('.ant-form-explain, .ant-form-item-explain-error').first()
    ).toBeVisible({ timeout: 5000 });

    await addMedModal.getByRole('button', { name: /Hủy bỏ|Hủy/i }).first().click();
    await expect(addMedModal).toBeHidden({ timeout: 5000 });
    await chooseMedModal.getByRole('button', { name: /Hủy bỏ|Hủy/i }).first().click();
    await expect(chooseMedModal).toBeHidden({ timeout: 5000 });
    await prescriptionModal.getByRole('button', { name: /Hủy bỏ|Hủy/i }).first().click();
    await expect(prescriptionModal).toBeHidden({ timeout: 5000 });
  });
});

