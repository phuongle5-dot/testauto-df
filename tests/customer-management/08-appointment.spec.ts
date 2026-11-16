/**
 * ==============================================================================
 * FILE: tests/customer-management/08-appointment.spec.ts
 * MỤC ĐÍCH: Test suite cho Tab Lịch hẹn (LH).
 * THAM CHIẾU: docs/qlkh-automation-testcases.md (AUTO-LH-01 .. AUTO-LH-06)
 * ==============================================================================
 */

import { test, expect, type BrowserContext, type Locator, type Page } from '@playwright/test';
import * as path from 'path';
import { ROUTES } from '../../src/constants/routes.constant';
import { LoginPage } from '../../src/pages/login.page';
import { CustomerDetailPage } from '../../src/pages/customer-detail.page';

const authFile = path.resolve(__dirname, '../../playwright/.auth/user.json');

/** Helper: Đóng toàn bộ modal còn mở sau mỗi case (KHÔNG nhấn Escape để tránh tác dụng phụ ngoài ý muốn) */
async function cleanupOpenModals(customerDetailPage: CustomerDetailPage): Promise<void> {
  for (let i = 0; i < 3; i++) {
    if (await customerDetailPage.activeModal.isVisible({ timeout: 400 }).catch(() => false)) {
      await customerDetailPage.closeActiveModal();
    } else {
      break;
    }
  }
}

/** Helper: Chọn 1 option trong Ant Design dropdown đang mở */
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
  await expect(page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)')).toHaveCount(0, {
    timeout: 2000,
  }).catch(() => {});
  return true;
}

/** Helper: Tạo mới 1 lịch hẹn hợp lệ dựa theo selector codegen thật */
async function createSampleAppointment(page: Page, customerDetailPage: CustomerDetailPage, noteText: string): Promise<void> {
  await customerDetailPage.clickButton(/Thêm lịch hẹn/i);
  const modal = customerDetailPage.activeModal;
  await expect(modal).toBeVisible({ timeout: 5000 });

  // 1. Nội dung khám (multi-select combobox)
  const contentBox = modal.getByRole('combobox').filter({ hasText: /Nội dung/i }).getByRole('textbox').first();
  if (await contentBox.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false)) {
    await contentBox.click();
    await selectOpenDropdownOption(page, /Điều trị tủy/i);
  }

  // 2. Ghi chú (cũng giúp đóng dropdown Nội dung nếu đang mở)
  const noteInput = modal.getByRole('textbox', { name: /Ghi chú/i }).first();
  if (await noteInput.isVisible().catch(() => false)) {
    await noteInput.click();
    await noteInput.fill(noteText);
  }

  // 3. Ngày hẹn (dd-mm-yyyy trong modal -> chọn ngày hôm nay trong calendar đang mở)
  const dateInput = modal.getByRole('textbox', { name: 'dd-mm-yyyy' }).first();
  if (await dateInput.isVisible().catch(() => false)) {
    await dateInput.click();
    const cal = page.locator('.ant-calendar-picker-container:visible').last();
    await expect(cal).toBeVisible({ timeout: 3000 });
    const todayCell = cal.locator('.ant-calendar-today:not(.ant-calendar-disabled-cell), .ant-calendar-selected-day').first();
    if (await todayCell.isVisible().catch(() => false)) {
      await todayCell.click();
    } else {
      await cal.locator('td.ant-calendar-cell:not(.ant-calendar-disabled-cell)').first().click();
    }
  }

  // 4. Thời gian (Chọn thời gian -> chọn giờ & phút)
  const timeInput = modal.getByRole('textbox', { name: /Chọn thời gian/i }).first();
  if (await timeInput.isVisible().catch(() => false)) {
    await timeInput.click();
    const hourBtn = page.getByRole('button', { name: '19', exact: true }).last();
    if (await hourBtn.waitFor({ state: 'visible', timeout: 2000 }).then(() => true).catch(() => false)) {
      await hourBtn.click();
      const minBtn = page.getByRole('button', { name: '45', exact: true }).last();
      if (await minBtn.isVisible().catch(() => false)) {
        await minBtn.click();
      }
    }
    if (await noteInput.isVisible().catch(() => false)) {
      await noteInput.click();
    }
  }

  // 5. Lưu ("Thêm mới")
  const submitBtn = modal.getByRole('button', { name: /^Thêm mới$|^Lưu$/i }).first();
  await expect(submitBtn).toBeVisible({ timeout: 3000 });
  await submitBtn.click();
  await expect(modal).toBeHidden({ timeout: 10000 });
}

/** Helper: Đảm bảo tab Lịch hẹn (active pane) có ít nhất 1 dòng lịch hẹn */
async function ensureAppointmentRow(page: Page, customerDetailPage: CustomerDetailPage): Promise<Locator> {
  const activePane = page.locator('.ant-tabs-tabpane-active').first();
  const rows = activePane.locator('.ant-table-tbody tr.ant-table-row');
  if (!(await rows.first().waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false))) {
    await createSampleAppointment(page, customerDetailPage, `Auto appointment ${Date.now()}`);
  }
  await expect(rows.first()).toBeVisible({ timeout: 8000 });
  return rows;
}

test.describe('Quản lý khách hàng - Tab Lịch hẹn (LH)', () => {
  // Chạy tuần tự ngay trên màn Lịch hẹn (không thoát ra vào lại) và vẫn chạy tiếp các case sau nếu có fail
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
    await customerDetailPage.openTab('Lịch hẹn');
  });

  test.afterEach(async () => {
    await cleanupOpenModals(customerDetailPage);
  });

  test.afterAll(async () => {
    await context?.close();
  });

  test('AUTO-LH-01: Đặt lịch hẹn thành công (Đặt trước / Phát sinh / Dự kiến)', async () => {
    const activePane = page.locator('.ant-tabs-tabpane-active').first();
    const note = `Khám định kỳ Auto ${Date.now()}`;
    await createSampleAppointment(page, customerDetailPage, note);

    await expect(activePane.locator('.ant-table-tbody tr.ant-table-row').first()).toBeVisible({ timeout: 10000 });
  });

  test('AUTO-LH-02: Validate đặt / cập nhật lịch hẹn thất bại', async () => {
    await customerDetailPage.clickButton(/Thêm lịch hẹn/i);
    const modal = customerDetailPage.activeModal;
    await expect(modal).toBeVisible({ timeout: 5000 });

    const saveBtn = modal.locator('#btn-save-appointment').or(modal.getByRole('button', { name: /^Thêm mới$|^Lưu$/i })).first();
    await expect(saveBtn).toBeVisible({ timeout: 5000 });

    // 1. Khi bỏ trống trường bắt buộc: nút #btn-save-appointment bị disabled hoặc bấm vào báo lỗi required
    if (await saveBtn.isEnabled()) {
      await saveBtn.click();
      await expect(
        page.locator('.ant-form-explain, .ant-form-item-explain-error, .ant-message-notice').first()
      ).toBeVisible({ timeout: 5000 });
    } else {
      await expect(saveBtn).toBeDisabled();
    }

    // 2. Nhập Ghi chú > 250 ký tự -> kiểm tra validate hoặc maxLength hoặc nút Lưu vẫn disabled
    const noteInput = modal.getByRole('textbox', { name: /Ghi chú/i }).first();
    if (await noteInput.isVisible().catch(() => false)) {
      await noteInput.fill('A'.repeat(260));
      if ((await noteInput.inputValue()).length > 250) {
        if (await saveBtn.isEnabled()) {
          await saveBtn.click();
          await expect(page.locator('.ant-form-explain, .ant-form-item-explain-error').first()).toBeVisible({ timeout: 3000 });
        } else {
          await expect(saveBtn).toBeDisabled();
        }
      }
    }

    await modal.getByRole('button', { name: /Hủy bỏ|Hủy/i }).first().click();
    await expect(modal).toBeHidden({ timeout: 5000 });
  });

  test('AUTO-LH-03: Chuyển đổi trạng thái lịch hẹn & nhập lý do "Hẹn lại sau"', async () => {
    const rows = await ensureAppointmentRow(page, customerDetailPage);

    // Chọn dòng đang ở trạng thái "Chưa đến" (nếu không còn thì tạo lịch mới) để menu "Hẹn lại sau" luôn khả dụng
    let targetRow = rows.filter({ hasText: /Chưa đến/i }).first();
    if (!(await targetRow.waitFor({ state: 'visible', timeout: 2000 }).then(() => true).catch(() => false))) {
      await createSampleAppointment(page, customerDetailPage, `Auto reschedule target ${Date.now()}`);
      targetRow = rows.filter({ hasText: /Chưa đến/i }).first();
    }

    const statusTrigger = targetRow.locator('.ant-dropdown-trigger').first();
    await expect(statusTrigger).toBeVisible({ timeout: 5000 });
    await statusTrigger.click();

    // Menu trạng thái dùng ARIA role="menu" / role="menuitem"
    const rescheduleOption = page.getByRole('menuitem', { name: /Hẹn lại sau/i }).last();
    await expect(rescheduleOption).toBeVisible({ timeout: 5000 });
    await rescheduleOption.click();

    // Popup nhập lý do hẹn lại sau -> nhập lý do -> bấm Xác nhận
    const reasonModal = customerDetailPage.activeModal;
    await expect(reasonModal).toBeVisible({ timeout: 5000 });
    const reasonInput = reasonModal.getByRole('textbox').first();
    await expect(reasonInput).toBeVisible({ timeout: 3000 });
    await reasonInput.fill('Khách bận hẹn lại sau Auto');

    await reasonModal.getByRole('button', { name: /^Xác nhận$/i }).first().click();
    await expect(reasonModal).toBeHidden({ timeout: 8000 });
    await expect(rows.first()).toBeVisible();
  });

  test('AUTO-LH-04: Cập nhật thông tin lịch hẹn', async () => {
    const activePane = page.locator('.ant-tabs-tabpane-active').first();
    await ensureAppointmentRow(page, customerDetailPage);

    // Sửa lịch hẹn đầu tiên có nút .icon-action.edit-table (nếu chưa có thì tạo 1 lịch mới)
    const editBtn = activePane.locator('.icon-action.edit-table').first();
    if (!(await editBtn.waitFor({ state: 'visible', timeout: 2500 }).then(() => true).catch(() => false))) {
      await createSampleAppointment(page, customerDetailPage, `Auto edit target ${Date.now()}`);
    }
    await expect(editBtn).toBeVisible({ timeout: 5000 });
    await editBtn.click();

    const modal = customerDetailPage.activeModal;
    await expect(modal).toBeVisible({ timeout: 5000 });

    const ariseRadio = modal.getByRole('radio', { name: /Phát sinh/i }).first();
    if (await ariseRadio.isVisible().catch(() => false)) {
      await ariseRadio.check();
    }
    const updatedNote = `Cập nhật lịch hẹn ${Date.now()}`;
    const noteInput = modal.getByRole('textbox', { name: /Ghi chú/i }).first();
    if (await noteInput.isVisible().catch(() => false)) {
      await noteInput.fill(updatedNote);
    }

    const updateBtn = modal.getByRole('button', { name: /^Cập nhật$|^Lưu$/i }).first();
    await expect(updateBtn).toBeVisible({ timeout: 3000 });
    await updateBtn.click();
    await expect(modal).toBeHidden({ timeout: 10000 });
    await expect(activePane.locator('.ant-table-tbody tr.ant-table-row').first()).toBeVisible({ timeout: 5000 });
  });

  test('AUTO-LH-05: Xóa lịch hẹn (Hủy bỏ & Xác nhận xóa)', async () => {
    const activePane = page.locator('.ant-tabs-tabpane-active').first();
    const rows = await ensureAppointmentRow(page, customerDetailPage);

    const deleteBtn = activePane.locator('.icon-action.delete-table').first();
    if (!(await deleteBtn.waitFor({ state: 'visible', timeout: 2500 }).then(() => true).catch(() => false))) {
      await createSampleAppointment(page, customerDetailPage, `Auto delete target ${Date.now()}`);
    }
    await expect(deleteBtn).toBeVisible({ timeout: 5000 });
    const beforeCount = await rows.count();

    // 1. Hủy xóa -> giữ nguyên số dòng
    await deleteBtn.click();
    const cancelBtn = customerDetailPage.activeModal.getByRole('button', { name: /Hủy bỏ|Hủy/i }).first();
    await expect(cancelBtn).toBeVisible({ timeout: 5000 });
    await cancelBtn.click();
    await expect(rows).toHaveCount(beforeCount, { timeout: 5000 });

    // 2. Xác nhận xóa -> số dòng giảm 1
    await deleteBtn.click();
    const confirmBtn = customerDetailPage.activeModal.getByRole('button', { name: /^Xác nhận$/i }).first();
    await expect(confirmBtn).toBeVisible({ timeout: 5000 });
    await confirmBtn.click();
    await expect(rows).toHaveCount(beforeCount - 1, { timeout: 8000 });
  });

  test('AUTO-LH-06: Lọc lịch hẹn theo bộ lọc thời gian', async () => {
    const activePane = page.locator('.ant-tabs-tabpane-active').first();

    // Mở bộ lọc thời gian (RangePicker chứa '~') và chọn khoảng ngày trên calendar
    const timeFilter = activePane.locator('span').filter({ hasText: '~' }).first();
    await expect(timeFilter).toBeVisible({ timeout: 5000 });
    await timeFilter.click();

    const calendarPopup = page.locator('.ant-calendar-picker-container:visible').last();
    await expect(calendarPopup).toBeVisible({ timeout: 5000 });
    const enabledDays = calendarPopup.locator('td.ant-calendar-cell:not(.ant-calendar-disabled-cell)');
    await expect(enabledDays.first()).toBeVisible({ timeout: 3000 });

    const startDay = enabledDays.nth(5);
    const endDay = enabledDays.nth(15);
    if (await startDay.isVisible().catch(() => false) && await endDay.isVisible().catch(() => false)) {
      await startDay.click();
      await endDay.click();
    }
    await expect(activePane.locator('.ant-table')).toBeVisible({ timeout: 5000 });
  });
});

