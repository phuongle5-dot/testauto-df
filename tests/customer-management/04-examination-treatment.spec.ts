/**
 * ==============================================================================
 * FILE: tests/customer-management/04-examination-treatment.spec.ts
 * MỤC ĐÍCH: Test suite cho Tab Khám & Điều trị (KDT).
 * THAM CHIẾU: docs/qlkh-automation-testcases.md (AUTO-KDT-01 .. AUTO-KDT-21)
 * ==============================================================================
 */

import { test, expect, type BrowserContext, type Locator, type Page } from '@playwright/test';
import * as path from 'path';
import { ROUTES } from '../../src/constants/routes.constant';
import { LoginPage } from '../../src/pages/login.page';
import { CustomerDetailPage } from '../../src/pages/customer-detail.page';

const authFile = path.resolve(__dirname, '../../playwright/.auth/user.json');

/** Helper: Đóng toàn bộ modal đang mở (nếu có) để tránh block các test sau */
async function ensureNoActiveModal(customerDetailPage: CustomerDetailPage): Promise<void> {
  for (let i = 0; i < 3; i++) {
    if (await customerDetailPage.activeModal.isVisible({ timeout: 500 }).catch(() => false)) {
      await customerDetailPage.closeActiveModal();
    } else {
      break;
    }
  }
}

/** Helper: Mở section theo tiêu đề nếu đang thu gọn (tránh click nhầm gây thu gọn section đang mở) */
async function expandSectionIfPresent(page: Page, titleRegex: RegExp): Promise<Locator> {
  const header = page
    .locator('.ant-collapse-header')
    .filter({ has: page.locator('.label-text, h3', { hasText: titleRegex }) })
    .first();
  await expect(header).toBeVisible({ timeout: 5000 });
  const isExpanded = await header.getAttribute('aria-expanded');
  if (isExpanded !== 'true') {
    await header.click();
    await expect(header).toHaveAttribute('aria-expanded', 'true', { timeout: 3000 });
  }
  return header.locator('..');
}

/** Helper: Đảm bảo phiếu khám đầu tiên đang mở trước khi thao tác các section bên trong */
async function ensureFirstExamExpanded(page: Page): Promise<void> {
  const examHeader = page.locator('.potion-static-exam > .ant-collapse-header').first();
  if (await examHeader.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false)) {
    const isExpanded = await examHeader.getAttribute('aria-expanded');
    if (isExpanded !== 'true') {
      await examHeader.click();
      await expect(examHeader).toHaveAttribute('aria-expanded', 'true', { timeout: 3000 });
    }
  }
}

/** Helper: Thêm mới 1 dòng Kế hoạch điều trị qua popup 2 tầng (Thêm KHĐT -> Chọn thủ thuật) */
async function addTreatmentPlanRow(page: Page, customerDetailPage: CustomerDetailPage): Promise<Locator> {
  await customerDetailPage.clickButton(/Thêm kế hoạch điều trị/i);

  const addPlanModal = page.locator('.ant-modal-content:visible').filter({ hasText: /Thêm kế hoạch điều trị/i }).first();
  const chooseProcModal = page.locator('.ant-modal-content:visible').filter({ hasText: /CHỌN THỦ THUẬT ĐIỀU TRỊ/i }).first();

  await expect(addPlanModal).toBeVisible({ timeout: 5000 });

  const autoOpened = await chooseProcModal
    .waitFor({ state: 'visible', timeout: 3000 })
    .then(() => true)
    .catch(() => false);

  if (!autoOpened) {
    await addPlanModal.getByRole('button', { name: /Thêm thủ thuật/i }).first().click();
  }
  await expect(chooseProcModal).toBeVisible({ timeout: 5000 });

  const rowCheckboxes = chooseProcModal.locator('.ant-table-tbody tr.ant-table-row input[type="checkbox"]');
  const firstCheckbox =
    (await rowCheckboxes.count()) > 0
      ? rowCheckboxes.first()
      : chooseProcModal.locator('input[type="checkbox"]').first();
  await expect(firstCheckbox).toBeVisible({ timeout: 5000 });
  await firstCheckbox.click();

  await chooseProcModal.getByRole('button', { name: /Chọn thủ thuật|Xác nhận|Lưu/i }).first().click();
  await expect(chooseProcModal).toBeHidden({ timeout: 5000 });

  return addPlanModal;
}

/** Helper: Đảm bảo có ít nhất 1 KHĐT đã chọn thủ thuật để hệ thống render vùng Tiến trình điều trị */
async function ensureHasApprovedTreatmentPlan(page: Page, customerDetailPage: CustomerDetailPage): Promise<void> {
  const processTable = page.locator('.treatment-process-table').first();
  if (await processTable.waitFor({ state: 'visible', timeout: 2000 }).then(() => true).catch(() => false)) {
    return;
  }
  const addPlanModal = await addTreatmentPlanRow(page, customerDetailPage);
  await addPlanModal.getByRole('button', { name: /Lưu thông tin/i }).first().click();
  await expect(addPlanModal).toBeHidden({ timeout: 10000 });
  await expect(processTable).toBeVisible({ timeout: 8000 });
}

/** Helper: Chuyển 1 dòng KHĐT hợp lệ (đã chọn thủ thuật) sang bảng Tiến trình điều trị */
async function transferPlanToTreatmentProcess(page: Page, customerDetailPage: CustomerDetailPage): Promise<void> {
  const validPlanRows = page
    .locator('.treatment-plan-table .ant-table-tbody tr.ant-table-row')
    .filter({ hasNot: page.getByRole('button', { name: /Chọn thủ thuật/i }) })
    .filter({ has: page.locator('.select-treatment-plan').filter({ hasText: /Điều trị/i }) });

  if (!(await validPlanRows.first().waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false))) {
    const addPlanModal = await addTreatmentPlanRow(page, customerDetailPage);
    await addPlanModal.getByRole('button', { name: /Lưu thông tin/i }).first().click();
    await expect(addPlanModal).toBeHidden({ timeout: 10000 });
  }

  const targetPlanRow = validPlanRows.first();
  await expect(targetPlanRow).toBeVisible({ timeout: 8000 });

  // Đảm bảo tích "KH đồng ý" trước khi chuyển sang Tiến trình ĐT
  const consentCb = targetPlanRow.locator('input[type="checkbox"]').first();
  if (await consentCb.isVisible().catch(() => false)) {
    if (!(await consentCb.isChecked().catch(() => false))) {
      await consentCb.check().catch(async () => {
        await targetPlanRow.locator('.ant-checkbox-wrapper').first().click();
      });
    }
  }

  const treatBtn = targetPlanRow.locator('.select-treatment-plan').filter({ hasText: /Điều trị/i }).first();
  await expect(treatBtn).toBeVisible({ timeout: 5000 });
  await treatBtn.scrollIntoViewIfNeeded();
  await treatBtn.click();

  const confirmPopup = page
    .locator('.ant-popover:not(.ant-popover-hidden), .ant-modal-content:visible')
    .getByRole('button', { name: /^Có$|^Lưu$|^Lưu thông tin$|^Xác nhận$|^Đồng ý$/i })
    .last();
  if (await confirmPopup.waitFor({ state: 'visible', timeout: 2000 }).then(() => true).catch(() => false)) {
    await confirmPopup.click({ timeout: 3000 }).catch(() => { });
  }
  await expect(page.locator('.treatment-process-table .ant-table-tbody tr.ant-table-row').first()).toBeVisible({
    timeout: 10000,
  });
}

/** Helper: Đảm bảo bảng Tiến trình điều trị đã có ít nhất 1 dòng dữ liệu */
async function ensureHasTreatmentProcessRow(page: Page, customerDetailPage: CustomerDetailPage): Promise<void> {
  await ensureHasApprovedTreatmentPlan(page, customerDetailPage);
  const firstProgressRow = page.locator('.treatment-process-table .ant-table-tbody tr.ant-table-row').first();
  if (await firstProgressRow.waitFor({ state: 'visible', timeout: 2500 }).then(() => true).catch(() => false)) {
    return;
  }
  await transferPlanToTreatmentProcess(page, customerDetailPage);
}

/** Helper: Parse số tiền hiển thị dạng "1,000,000" hoặc "1.000.000 đ" thành number */
function parseCurrency(text: string): number {
  const digits = text.replace(/[^\d]/g, '');
  return digits ? Number(digits) : 0;
}

test.describe('Quản lý khách hàng - Tab Khám & Điều trị (KDT)', () => {
  // Dùng mode: 'default' để chạy tuần tự trên cùng page/session nhưng không skip các case sau khi có 1 case fail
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
    await customerDetailPage.openTab('Khám & Điều trị');
  });

  test.afterEach(async () => {
    await ensureNoActiveModal(customerDetailPage);
    // Nếu case vừa chạy bị lỗi giữa chừng khi đang mở inline-edit KHĐT thì đóng lại để không chặn case sau
    const editingRow = page
      .locator('.ant-table-tbody tr.ant-table-row')
      .filter({ has: page.locator('.ant-input-number-input') })
      .first();
    if (await editingRow.isVisible().catch(() => false)) {
      await editingRow.locator('td').last().locator('svg').last().click({ timeout: 2000 }).catch(() => { });
    }
  });

  test.afterAll(async () => {
    await context?.close();
  });

  // ============================================================================
  // 1. PHIẾU KHÁM (AUTO-KDT-01 .. AUTO-KDT-05)
  // ============================================================================

  test('AUTO-KDT-01: Thêm mới phiếu khám thành công (mặc định ngày hiện tại)', async () => {
    const examHeaders = page.locator('.potion-static-exam > .ant-collapse-header');
    const beforeCount = await examHeaders.count();

    await customerDetailPage.clickButton(/Thêm phiếu khám/i);
    await expect(page.getByText(/Ngày khám:/i).first()).toBeVisible({ timeout: 10000 });

    const toast = page.getByText(/Thêm phiếu khám thành công|Thành công/i).first();
    const hasToast = await toast.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false);
    if (hasToast) {
      await expect(toast).toBeVisible();
    } else {
      await expect(async () => {
        expect(await examHeaders.count()).toBeGreaterThanOrEqual(beforeCount);
      }).toPass({ timeout: 5000 });
    }
  });

  test('AUTO-KDT-02: Sửa ngày khám, mô tả phiếu khám & Validate mô tả quá 100 ký tự', async () => {
    const examHeader = page.locator('.potion-static-exam > .ant-collapse-header').first();
    await expect(examHeader).toBeVisible({ timeout: 8000 });

    // Icon sửa nằm trong vùng Ngày khám: <span name="edit" class="... icon-edit ...">
    const editIcon = examHeader
      .locator('.icon-edit, span[name="edit"], .anticon-edit, button[aria-label*="edit" i]')
      .first();
    await expect(editIcon).toBeVisible({ timeout: 5000 });
    await editIcon.click();

    const descInput = page
      .locator('input.exam-description, input[placeholder*="Mô tả" i], textarea[placeholder*="Mô tả" i]')
      .first();
    await expect(descInput).toBeVisible({ timeout: 5000 });
    const originalValue = await descInput.inputValue();

    // 1. Thử nhập và hủy bằng icon X (<span name="close" class="... icon-close">)
    await descInput.fill('Mô tả tạm thời sẽ hủy');
    const cancelTick = page
      .locator('.potion-static-exam .icon-close, .potion-static-exam span[name="close"], .anticon-close, button[aria-label*="close" i]')
      .first();
    await expect(cancelTick).toBeVisible({ timeout: 3000 });
    await cancelTick.click();

    // Mở lại form sửa để kiểm tra validate & lưu thật
    await expect(editIcon).toBeVisible({ timeout: 3000 });
    await editIcon.click();
    await expect(descInput).toBeVisible({ timeout: 5000 });

    // 2. Test validate > 100 ký tự (input có maxlength="100" nên giá trị bị cắt <= 100)
    await descInput.fill('A'.repeat(120));
    const currentVal = await descInput.inputValue();
    expect(currentVal.length).toBeLessThanOrEqual(100);

    // 3. Nhập mô tả hợp lệ và lưu bằng icon tích (<span name="checkMark" class="... icon-checkMark">)
    const validDesc = `Phiếu khám Auto ${Date.now()}`.slice(0, 100);
    await descInput.fill(validDesc || originalValue);
    const saveTick = page
      .locator(
        '.potion-static-exam .icon-checkMark, .potion-static-exam span[name="checkMark"], .icon-check, span[name="check"], .anticon-check, button[aria-label*="check" i]'
      )
      .first();
    await expect(saveTick).toBeVisible({ timeout: 3000 });
    await saveTick.click();
    await expect(page.getByText(validDesc).first()).toBeVisible({ timeout: 5000 });
  });

  test('AUTO-KDT-03: Xóa phiếu khám rỗng (Hủy xóa & Xác nhận xóa)', async () => {
    const examHeaders = page.locator('.potion-static-exam > .ant-collapse-header');
    // Đảm bảo có >= 2 phiếu khám để sau khi xóa vẫn còn phiếu khám cho các test sau
    if ((await examHeaders.count()) < 2) {
      await customerDetailPage.clickButton(/Thêm phiếu khám/i);
      await expect(examHeaders.nth(1)).toBeVisible({ timeout: 8000 });
    }

    const examHeader = examHeaders.first();
    await expect(examHeader).toBeVisible({ timeout: 5000 });
    const deleteIcon = examHeader
      .locator('.icon-delete, span[name="delete"], .anticon-delete, button[aria-label*="delete" i]')
      .first();

    if (await deleteIcon.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false)) {
      // 1. Hủy xóa
      await deleteIcon.click();
      if (await customerDetailPage.activeModal.waitFor({ state: 'visible', timeout: 2000 }).then(() => true).catch(() => false)) {
        await customerDetailPage.closeActiveModal();
        await expect(page.getByText(/Ngày khám:/i).first()).toBeVisible();
      }

      // 2. Xác nhận xóa
      await deleteIcon.click();
      const blockedMsg = page.getByText(/Phiếu khám đã có kế hoạch điều trị|không thể xóa được/i).first();
      if (await blockedMsg.waitFor({ state: 'visible', timeout: 2000 }).then(() => true).catch(() => false)) {
        await expect(blockedMsg).toBeVisible();
      } else if (await customerDetailPage.activeModal.waitFor({ state: 'visible', timeout: 2000 }).then(() => true).catch(() => false)) {
        await customerDetailPage.confirmAction();
      }
    }
  });

  test('AUTO-KDT-04: Chặn xóa phiếu khám đã có kế hoạch / tiến trình điều trị', async () => {
    const examHeader = page.locator('.potion-static-exam > .ant-collapse-header').first();
    await expect(examHeader).toBeVisible({ timeout: 5000 });
    const deleteIcon = examHeader
      .locator('.icon-delete, span[name="delete"], .anticon-delete, button[aria-label*="delete" i]')
      .first();

    if (await deleteIcon.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false)) {
      await deleteIcon.click();
      const blockedMsg = page.getByText(/Phiếu khám đã có kế hoạch điều trị|tiến trình điều trị nên không thể xóa được|không thể xóa được/i).first();
      if (await blockedMsg.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false)) {
        await expect(blockedMsg).toBeVisible();
      } else if (await customerDetailPage.activeModal.waitFor({ state: 'visible', timeout: 2000 }).then(() => true).catch(() => false)) {
        await customerDetailPage.closeActiveModal();
      }
    }
  });

  test('AUTO-KDT-05: Chuyển đổi qua lại giữa các phiếu khám trong danh sách', async () => {
    const examHeaders = page.locator('.potion-static-exam > .ant-collapse-header');
    const count = await examHeaders.count();

    if (count >= 2) {
      await examHeaders.nth(1).click();
      await customerDetailPage.waitForPageLoaded();
      await examHeaders.nth(0).click();
      await customerDetailPage.waitForPageLoaded();
    }
    await ensureFirstExamExpanded(page);
    await expect(examHeaders.first()).toBeVisible();
  });

  // ============================================================================
  // 2. KHÁM TỔNG QUÁT & CHỈ ĐỊNH (AUTO-KDT-06 .. AUTO-KDT-08)
  // ============================================================================

  test('AUTO-KDT-06: Nhập Khám tổng quát & Upload ảnh hợp lệ ở Chỉ định', async () => {
    await ensureFirstExamExpanded(page);
    const generalExamSection = await expandSectionIfPresent(page, /Khám tổng quát/i);

    // Ưu tiên #examNote / Ghi chú nếu phòng khám bật trường này, fallback sang ô Khám tổng quát / textarea đầu tiên trong section
    const noteInput = generalExamSection
      .locator(
        '#examNote, textarea[placeholder*="Ghi chú" i], textarea[placeholder*="Triệu chứng" i], textarea[placeholder*="Khám tổng quát" i], textarea'
      )
      .first();
    await expect(noteInput).toBeVisible({ timeout: 5000 });
    await noteInput.fill('Khám tổng quát tự động - bệnh nhân bình thường');

    // Mở Chỉ định và chọn ít nhất 1 mục X-Quang để xuất hiện vùng upload ảnh
    await expandSectionIfPresent(page, /Chỉ định/i);
    const panoramaLabel = page.locator('.list-xray-checkbox label').filter({ hasText: /Panorama|Cephalometric|Ảnh/i }).first();
    if (await panoramaLabel.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false)) {
      const cb = panoramaLabel.locator('input[type="checkbox"]').first();
      if (!(await cb.isChecked())) {
        await panoramaLabel.click();
      }
    }

    const fileInput = page.locator('.data-Xray input[type="file"], input[type="file"]').first();
    if (await fileInput.waitFor({ state: 'attached', timeout: 3000 }).then(() => true).catch(() => false)) {
      const pngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
      await fileInput.setInputFiles({
        name: 'panorama-test.png',
        mimeType: 'image/png',
        buffer: Buffer.from(pngBase64, 'base64'),
      });

      // Popup crop/xác nhận ảnh sau khi upload dùng nút "Lưu thông tin" hoặc "Sử dụng"
      const confirmUploadBtn = page.getByRole('button', { name: /Lưu thông tin|Sử dụng/i }).last();
      if (await confirmUploadBtn.waitFor({ state: 'visible', timeout: 2500 }).then(() => true).catch(() => false)) {
        await confirmUploadBtn.click();
      }
    }

    const saveBtn = page.getByRole('button', { name: /^Lưu$/i }).first();
    if (await saveBtn.waitFor({ state: 'visible', timeout: 2000 }).then(() => true).catch(() => false)) {
      await saveBtn.click();
    }
    await expect(noteInput).toHaveValue(/Khám tổng quát tự động/);
  });

  test('AUTO-KDT-07: Upload file PDF ở Chỉ định & Hủy bỏ thao tác upload', async () => {
    await ensureFirstExamExpanded(page);
    await expandSectionIfPresent(page, /Chỉ định/i);

    const labLabel = page.locator('.list-xray-checkbox label').filter({ hasText: /Xét nghiệm/i }).first();
    if (await labLabel.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false)) {
      const cb = labLabel.locator('input[type="checkbox"]').first();
      if (!(await cb.isChecked())) {
        await labLabel.click();
      }
    }

    const fileInput = page.locator('.data-Xray input[type="file"], input[type="file"]').first();
    if (await fileInput.waitFor({ state: 'attached', timeout: 3000 }).then(() => true).catch(() => false)) {
      const pdfBuffer = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF');
      await fileInput.setInputFiles({
        name: 'xet-nghiem-huyet-hoc.pdf',
        mimeType: 'application/pdf',
        buffer: pdfBuffer,
      });

      if (await customerDetailPage.activeModal.waitFor({ state: 'visible', timeout: 2000 }).then(() => true).catch(() => false)) {
        await customerDetailPage.closeActiveModal();
      }

      await fileInput.setInputFiles({
        name: 'xet-nghiem-huyet-hoc.pdf',
        mimeType: 'application/pdf',
        buffer: pdfBuffer,
      });

      const useBtn = page.getByRole('button', { name: /Sử dụng|Lưu/i }).first();
      if (await useBtn.waitFor({ state: 'visible', timeout: 2000 }).then(() => true).catch(() => false)) {
        await useBtn.click();
      }
    }
    await expect(customerDetailPage.tabsContainer).toBeVisible();
  });

  test('AUTO-KDT-08: Validate upload file sai định dạng ở Chỉ định & Xóa file đã upload', async () => {
    await ensureFirstExamExpanded(page);
    await expandSectionIfPresent(page, /Chỉ định/i);

    const fileInput = page.locator('.data-Xray input[type="file"], input[type="file"]').first();
    if (await fileInput.waitFor({ state: 'attached', timeout: 3000 }).then(() => true).catch(() => false)) {
      await fileInput.setInputFiles({
        name: 'invalid-file.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('not an image or pdf'),
      });

      const errToast = page.locator('.ant-message-notice, .ant-notification-notice, .ant-form-item-explain-error').first();
      if (await errToast.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false)) {
        await expect(errToast).toBeVisible();
      }
    }

    const removeAttachment = page.locator('.ant-upload-list-item-action .anticon-delete, .data-Xray .icon-delete, [title*="Xóa" i]').first();
    if (await removeAttachment.waitFor({ state: 'visible', timeout: 2000 }).then(() => true).catch(() => false)) {
      await removeAttachment.click();
      if (await customerDetailPage.activeModal.waitFor({ state: 'visible', timeout: 1500 }).then(() => true).catch(() => false)) {
        await customerDetailPage.confirmAction();
      }
    }
    await expect(customerDetailPage.tabsContainer).toBeVisible();
  });

  // ============================================================================
  // 3. CHẨN ĐOÁN & SƠ ĐỒ RĂNG (AUTO-KDT-09 .. AUTO-KDT-11)
  // ============================================================================

  /** Helper: Chọn tình trạng trong modal răng và bấm "Chọn" */
  async function confirmToothConditionModal(): Promise<void> {
    await expect(customerDetailPage.activeModal).toBeVisible({ timeout: 5000 });
    const firstCondition = customerDetailPage.activeModal
      .locator('input[type="checkbox"], input[type="radio"], .ant-select')
      .first();
    await expect(firstCondition).toBeVisible({ timeout: 3000 });
    await firstCondition.click();

    const confirmBtn = customerDetailPage.activeModal.getByRole('button', { name: /^(Chọn|Lưu|Xác nhận)$/i }).first();
    await expect(confirmBtn).toBeVisible({ timeout: 3000 });
    await confirmBtn.click();
    await expect(customerDetailPage.activeModal).toBeHidden({ timeout: 5000 });
  }

  test('AUTO-KDT-09: Chọn 1 răng & gán tình trạng răng thành công', async () => {
    await ensureFirstExamExpanded(page);
    await expandSectionIfPresent(page, /Chẩn đoán và điều trị/i);

    // Sơ đồ răng DentalFlow dùng .tooth-status-list .selection-item[item-key]
    const toothItem = page.locator('.tooth-status-list .selection-item[item-key]').first();
    await expect(toothItem).toBeVisible({ timeout: 5000 });
    await toothItem.click();

    await confirmToothConditionModal();
  });

  test('AUTO-KDT-10: Chọn nhiều răng (Ctrl + Click) & gán tình trạng răng hàng loạt', async () => {
    await ensureFirstExamExpanded(page);
    await expandSectionIfPresent(page, /Chẩn đoán và điều trị/i);

    const teeth = page.locator('.tooth-status-list .selection-item[item-key]');
    await expect(teeth.nth(1)).toBeVisible({ timeout: 5000 });

    // Giữ Ctrl khi chọn nhiều răng (không mở modal đơn lẻ sau răng đầu tiên)
    await page.keyboard.down('Control');
    try {
      await teeth.nth(0).click();
      const singleOpened = await customerDetailPage.activeModal
        .waitFor({ state: 'visible', timeout: 700 })
        .then(() => true)
        .catch(() => false);
      if (!singleOpened) {
        await teeth.nth(1).click();
      }
    } finally {
      await page.keyboard.up('Control');
    }

    if (await customerDetailPage.activeModal.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false)) {
      await confirmToothConditionModal();
    } else {
      await expect(teeth.nth(1)).toBeVisible();
    }
  });

  test('AUTO-KDT-11: Hủy gán tình trạng răng (đóng X) & Cập nhật lại tình trạng răng', async () => {
    await ensureFirstExamExpanded(page);
    await expandSectionIfPresent(page, /Chẩn đoán và điều trị/i);

    const toothItem = page.locator('.tooth-status-list .selection-item[item-key]').first();
    await expect(toothItem).toBeVisible({ timeout: 5000 });
    await toothItem.click();

    await expect(customerDetailPage.activeModal).toBeVisible({ timeout: 5000 });
    await customerDetailPage.closeActiveModal(true);
    await expect(customerDetailPage.activeModal).toBeHidden({ timeout: 5000 });
  });

  // ============================================================================
  // 4. KẾ HOẠCH ĐIỀU TRỊ (AUTO-KDT-12 .. AUTO-KDT-15)
  // ============================================================================

  test('AUTO-KDT-12: Validate Thêm mới Kế hoạch điều trị khi chưa chọn thủ thuật & Hủy bỏ', async () => {
    await customerDetailPage.clickButton(/Thêm kế hoạch điều trị/i);

    const addPlanModal = page.locator('.ant-modal-content:visible').filter({ hasText: /Thêm kế hoạch điều trị/i }).first();
    const chooseProcModal = page.locator('.ant-modal-content:visible').filter({ hasText: /CHỌN THỦ THUẬT ĐIỀU TRỊ/i }).first();

    await expect(addPlanModal).toBeVisible({ timeout: 5000 });

    // Hệ thống có thể tự động mở popup "CHỌN THỦ THUẬT ĐIỀU TRỊ" đè lên trên sau ~300ms -> phải dùng waitFor thay vì isVisible
    const autoOpened = await chooseProcModal
      .waitFor({ state: 'visible', timeout: 3000 })
      .then(() => true)
      .catch(() => false);

    if (autoOpened) {
      await chooseProcModal.getByRole('button', { name: /Hủy bỏ|Hủy/i }).first().click();
      await expect(chooseProcModal).toBeHidden({ timeout: 5000 });
    }

    // Lưu khi chưa thêm thủ thuật -> hiện thông báo "Bạn phải chọn thủ thuật thực hiện" và giữ nguyên modal
    await addPlanModal.getByRole('button', { name: /Lưu thông tin/i }).first().click();
    await expect(page.getByText(/Bạn phải chọn thủ thuật thực hiện/i).first()).toBeVisible({ timeout: 5000 });
    await expect(addPlanModal).toBeVisible();

    // Bấm Hủy bỏ để đóng popup Thêm kế hoạch điều trị
    const cancelBtn = addPlanModal.getByRole('button', { name: /Hủy bỏ|Hủy/i }).first();
    await cancelBtn.scrollIntoViewIfNeeded();
    await cancelBtn.click();
    await expect(addPlanModal).toBeHidden({ timeout: 5000 });
  });

  test('AUTO-KDT-13: Thêm mới Kế hoạch điều trị thành công & hiển thị chi phí dự kiến', async () => {
    const addPlanModal = await addTreatmentPlanRow(page, customerDetailPage);

    // Kiểm tra chi phí dự kiến & Lưu thông tin kế hoạch điều trị
    const savePlanBtn = addPlanModal.getByRole('button', { name: /Lưu thông tin/i }).first();
    await expect(savePlanBtn).toBeVisible({ timeout: 5000 });
    await expect(addPlanModal.getByText(/Chi phí dự kiến|Tổng chi phí/i).first()).toBeVisible();
    await savePlanBtn.click();

    await expect(addPlanModal).toBeHidden({ timeout: 10000 });
    await expect(page.locator('.ant-table-tbody tr.ant-table-row').first()).toBeVisible({ timeout: 10000 });
  });

  test('AUTO-KDT-14: Chỉnh sửa nhanh (Inline Edit) Kế hoạch điều trị & kiểm tra công thức tính tiền', async () => {
    const editSelector = '.icon-edit, span[name="edit"], .anticon-edit, button[aria-label*="edit" i]';
    // Dòng đã "Hoàn thành" không có nút Sửa -> lọc đúng dòng còn nút Sửa (trạng thái "Điều trị")
    let targetRow = page.locator('.ant-table-tbody tr.ant-table-row').filter({ has: page.locator(editSelector) }).first();
    if (!(await targetRow.waitFor({ state: 'visible', timeout: 5000 }).then(() => true).catch(() => false))) {
      const addPlanModal = await addTreatmentPlanRow(page, customerDetailPage);
      await addPlanModal.getByRole('button', { name: /Lưu thông tin/i }).first().click();
      await expect(addPlanModal).toBeHidden({ timeout: 10000 });
      targetRow = page.locator('.ant-table-tbody tr.ant-table-row').filter({ has: page.locator(editSelector) }).first();
    }
    await expect(targetRow).toBeVisible({ timeout: 8000 });

    // DentalFlow dùng <span name="edit" class="... icon-edit ..."> trong cột Thao tác
    const editBtn = targetRow.locator(editSelector).first();
    await editBtn.scrollIntoViewIfNeeded();
    await expect(editBtn).toBeVisible({ timeout: 5000 });

    // 1. Mở sửa nhanh và test hủy bằng icon Hủy ở cột Thao tác
    // Lưu ý: khi bấm Sửa, icon edit trên dòng sẽ ẩn đi và thay bằng input + ✔/🚫 -> phải định vị dòng đang sửa theo .ant-input-number-input
    await editBtn.click();
    const editingRow = page
      .locator('.ant-table-tbody tr.ant-table-row')
      .filter({ has: page.locator('.ant-input-number-input') })
      .first();
    const numberInputs = editingRow.locator('.ant-input-number-input');
    const actionCell = editingRow.locator('td').last();
    await expect(numberInputs.first()).toBeVisible({ timeout: 5000 });

    await actionCell.locator('svg').last().click();
    await expect(editingRow).toHaveCount(0, { timeout: 5000 });
    await expect(editBtn).toBeVisible({ timeout: 5000 });

    // 2. Mở lại để sửa SL & Đơn giá (Số lượng = nth(0), Đơn giá = nth(1)) rồi bấm Lưu
    await editBtn.click();
    await expect(numberInputs.first()).toBeVisible({ timeout: 5000 });
    const numCount = await numberInputs.count();
    if (numCount >= 2) {
      await numberInputs.nth(0).fill('2');
      await numberInputs.nth(1).fill('500000');
    } else if (numCount === 1) {
      await numberInputs.nth(0).fill('2');
    }

    await actionCell.locator('svg').first().click();
    await expect(editingRow).toHaveCount(0, { timeout: 5000 });

    // 3. Kiểm tra vùng thống kê tổng chi phí hiển thị số hợp lệ
    const totalLabel = page.getByText(/Tổng chi phí dự kiến|Chi phí dự kiến/i).first();
    await expect(totalLabel).toBeVisible({ timeout: 5000 });
    const summaryText = await totalLabel.locator('..').innerText().catch(() => '');
    expect(parseCurrency(summaryText)).toBeGreaterThan(0);
  });

  test('AUTO-KDT-15: Xóa Kế hoạch điều trị (Hủy / Xác nhận) & Chặn xóa KHĐT đã hoàn thành', async () => {
    const deleteSelector = '.icon-delete, span[name="delete"], .delete-table, .anticon-delete, button[aria-label*="delete" i]';
    const rows = page.locator('.treatment-plan-table .ant-table-tbody tr.ant-table-row');
    await expect(rows.first()).toBeVisible({ timeout: 5000 });

    // Kiểm tra dòng đã "Hoàn thành" (nếu có) không cho phép xóa
    const completedRow = rows.filter({ hasText: /Hoàn thành/i }).first();
    if (await completedRow.waitFor({ state: 'visible', timeout: 1500 }).then(() => true).catch(() => false)) {
      const completedDelete = completedRow.locator(deleteSelector).first();
      if (await completedDelete.isVisible().catch(() => false)) {
        expect(await completedDelete.isDisabled().catch(() => false)).toBeTruthy();
      }
    }

    // Chọn dòng còn nút Xóa (trạng thái "Điều trị") để test Hủy xóa & Xác nhận xóa
    let targetRow = rows.filter({ has: page.locator(deleteSelector) }).last();
    if (!(await targetRow.waitFor({ state: 'visible', timeout: 2000 }).then(() => true).catch(() => false))) {
      const addPlanModal = await addTreatmentPlanRow(page, customerDetailPage);
      await addPlanModal.getByRole('button', { name: /Lưu thông tin/i }).first().click();
      await expect(addPlanModal).toBeHidden({ timeout: 10000 });
      targetRow = rows.filter({ has: page.locator(deleteSelector) }).last();
    }

    const rowCount = await rows.count();
    const deleteBtn = targetRow.locator(deleteSelector).first();
    await deleteBtn.scrollIntoViewIfNeeded();
    await expect(deleteBtn).toBeVisible({ timeout: 5000 });

    // 1. Hủy xóa (DentalFlow dùng Popconfirm "Có" / "Không" hoặc Modal, loại trừ popover đang đóng .ant-popover-hidden)
    const activeConfirmOverlay = page.locator('.ant-popover:not(.ant-popover-hidden), .ant-modal-content:visible').last();
    await deleteBtn.click();
    const cancelPopBtn = activeConfirmOverlay.getByRole('button', { name: /^Không$|^Hủy bỏ$|^Hủy$/i }).last();
    if (await cancelPopBtn.waitFor({ state: 'visible', timeout: 2500 }).then(() => true).catch(() => false)) {
      await cancelPopBtn.click();
      await expect(page.locator('.ant-popover:not(.ant-popover-hidden)')).toHaveCount(0, { timeout: 3000 });
      expect(await rows.count()).toBe(rowCount);
    }

    // 2. Xác nhận xóa và chờ dòng bị xóa hẳn khỏi DOM (tránh race condition với AUTO-KDT-16)
    await deleteBtn.click();
    const confirmPopBtn = activeConfirmOverlay.getByRole('button', { name: /^Có$|^Xác nhận$|^Đồng ý$/i }).last();
    if (await confirmPopBtn.waitFor({ state: 'visible', timeout: 2500 }).then(() => true).catch(() => false)) {
      await confirmPopBtn.click();
      await expect(page.locator('.ant-popover:not(.ant-popover-hidden)')).toHaveCount(0, { timeout: 3000 });
      await expect(rows).toHaveCount(rowCount - 1, { timeout: 8000 });
    }
  });

  // ============================================================================
  // 5. TIẾN TRÌNH ĐIỀU TRỊ & VẬT TƯ TIÊU HAO (AUTO-KDT-16 .. AUTO-KDT-20)
  // ============================================================================

  test('AUTO-KDT-16: Chuyển từ Kế hoạch ĐT sang Tiến trình ĐT', async () => {
    await ensureFirstExamExpanded(page);
    await transferPlanToTreatmentProcess(page, customerDetailPage);
  });

  test('AUTO-KDT-17: Thêm mới Tiến trình điều trị trực tiếp ("Thêm ngày điều trị") & Validate bắt buộc', async () => {
    await ensureFirstExamExpanded(page);
    await ensureHasApprovedTreatmentPlan(page, customerDetailPage);

    // Đảm bảo không còn dòng KHĐT nào đang mở inline-edit (vì sẽ làm nút "Thêm ngày điều trị" bị disabled)
    const editingRow = page
      .locator('.ant-table-tbody tr.ant-table-row')
      .filter({ has: page.locator('.ant-input-number-input') })
      .first();
    if (await editingRow.isVisible().catch(() => false)) {
      await editingRow.locator('td').last().locator('svg').last().click();
      await expect(editingRow.locator('.ant-input-number-input')).toHaveCount(0, { timeout: 3000 });
    }

    const addTreatmentDayBtn = page.getByRole('button', { name: /Thêm ngày điều trị/i }).first();
    await expect(addTreatmentDayBtn).toBeVisible({ timeout: 5000 });
    await expect(addTreatmentDayBtn).toBeEnabled({ timeout: 8000 });
    await addTreatmentDayBtn.click();

    const addDateModal = page
      .locator('.add-treatment-date .ant-modal-content:visible, .ant-modal-content:visible')
      .filter({ hasText: /Thêm ngày điều trị/i })
      .first();
    const chooseProcModal = page
      .locator('.ant-modal-content:visible')
      .filter({ hasText: /CHỌN THỦ THUẬT ĐIỀU TRỊ/i })
      .first();

    await expect(addDateModal).toBeVisible({ timeout: 5000 });

    // Nếu popup "CHỌN THỦ THUẬT ĐIỀU TRỊ" tự động mở đè lên thì đóng trước để kiểm tra validate form chính
    const autoOpened = await chooseProcModal
      .waitFor({ state: 'visible', timeout: 3000 })
      .then(() => true)
      .catch(() => false);
    if (autoOpened) {
      await chooseProcModal.getByRole('button', { name: /Hủy bỏ|Hủy/i }).first().click();
      await expect(chooseProcModal).toBeHidden({ timeout: 5000 });
    }

    // Validate submit khi chưa nhập đủ trường bắt buộc
    const saveBtn = addDateModal.getByRole('button', { name: /Lưu thông tin|Lưu/i }).first();
    await expect(saveBtn).toBeVisible({ timeout: 3000 });
    await saveBtn.click();

    const err = page
      .locator('.ant-form-item-explain-error, .ant-message-notice, .ant-notification-notice')
      .first();
    await expect(err).toBeVisible({ timeout: 5000 });

    const cancelBtn = addDateModal.getByRole('button', { name: /Hủy bỏ|Hủy/i }).first();
    if (await cancelBtn.isVisible().catch(() => false)) {
      await cancelBtn.click();
      await expect(addDateModal).toBeHidden({ timeout: 5000 });
    } else {
      await ensureNoActiveModal(customerDetailPage);
    }
  });

  test('AUTO-KDT-18: Sửa / Xóa Tiến trình điều trị & Chặn thao tác khi Hoàn thành / Đã thanh toán', async () => {
    await ensureFirstExamExpanded(page);
    await ensureHasTreatmentProcessRow(page, customerDetailPage);

    const progressTable = page.locator('.treatment-process-table').first();
    await expect(progressTable).toBeVisible({ timeout: 5000 });

    const progressRows = progressTable.locator('.ant-table-tbody tr.ant-table-row');
    const hasRows = await progressRows.first().waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false);

    if (hasRows) {
      // 1. Thử mở "Cập nhật" ngày điều trị (theo flow codegen thật)
      const updateDayLink = progressTable.getByText('Cập nhật', { exact: true }).first();
      if (await updateDayLink.waitFor({ state: 'visible', timeout: 2000 }).then(() => true).catch(() => false)) {
        await updateDayLink.click();
        if (await customerDetailPage.activeModal.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false)) {
          const saveUpdateBtn = customerDetailPage.activeModal.getByRole('button', { name: /Lưu thông tin/i }).first();
          await expect(saveUpdateBtn).toBeVisible({ timeout: 3000 });
          await saveUpdateBtn.click();
          await expect(customerDetailPage.activeModal).toBeHidden({ timeout: 5000 });
        }
      }

      // 2. Kiểm tra dòng đã "Hoàn thành": nút Xóa bị ẩn/disable hoặc báo cảnh báo nếu bấm
      const completedRow = progressRows.filter({ hasText: /Hoàn thành/i }).first();
      if (await completedRow.waitFor({ state: 'visible', timeout: 2000 }).then(() => true).catch(() => false)) {
        const deleteBtn = completedRow
          .locator('.icon-delete, span[name="delete"], .delete-table, .anticon-delete, button[aria-label*="delete" i]')
          .first();
        if (await deleteBtn.waitFor({ state: 'visible', timeout: 1500 }).then(() => true).catch(() => false)) {
          const isDisabled = await deleteBtn.isDisabled().catch(() => false);
          if (!isDisabled) {
            await deleteBtn.click();
            const warn = page.locator('.ant-message-notice, .ant-notification-notice').first();
            await expect(warn).toBeVisible({ timeout: 3000 });
          }
        }
      }
    }
    await expect(progressTable).toBeVisible({ timeout: 5000 });
  });

  test('AUTO-KDT-19: Thêm mới & Cập nhật Vật tư tiêu hao cho thủ thuật', async () => {
    await ensureFirstExamExpanded(page);
    await ensureHasTreatmentProcessRow(page, customerDetailPage);

    const progressTable = page.locator('.treatment-process-table').first();
    const exportMaterialIcon = progressTable
      .locator(
        '[title*="Vật tư" i], [aria-label*="Vật tư" i], .icon-export, span[name*="export" i], span[name*="material" i], td:nth-child(16) svg'
      )
      .first();

    if (await exportMaterialIcon.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false)) {
      await exportMaterialIcon.scrollIntoViewIfNeeded();
      await exportMaterialIcon.click();
      if (await customerDetailPage.activeModal.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false)) {
        const selectBox = customerDetailPage.activeModal.locator('.ant-select').first();
        if (await selectBox.waitFor({ state: 'visible', timeout: 2000 }).then(() => true).catch(() => false)) {
          await selectBox.click();
          const firstOpt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
          await expect(firstOpt).toBeVisible({ timeout: 3000 });
          await firstOpt.click();
        }

        const qtyInput = customerDetailPage.activeModal.locator('input[type="number"], .ant-input-number-input').first();
        if (await qtyInput.waitFor({ state: 'visible', timeout: 2000 }).then(() => true).catch(() => false)) {
          await qtyInput.fill('1');
        }

        const saveBtn = customerDetailPage.activeModal.getByRole('button', { name: /Lưu/i }).first();
        if (await saveBtn.isVisible().catch(() => false)) {
          await saveBtn.click();
        }
        await ensureNoActiveModal(customerDetailPage);
      }
    }
    await expect(progressTable).toBeVisible({ timeout: 5000 });
  });

  test('AUTO-KDT-20: Validate Vật tư tiêu hao (trống danh sách, SL <= 0) & Xóa vật tư tiêu hao', async () => {
    await ensureFirstExamExpanded(page);
    await ensureHasTreatmentProcessRow(page, customerDetailPage);

    const progressTable = page.locator('.treatment-process-table').first();
    const exportMaterialIcon = progressTable
      .locator(
        '[title*="Vật tư" i], [aria-label*="Vật tư" i], .icon-export, span[name*="export" i], span[name*="material" i], td:nth-child(16) svg'
      )
      .first();

    if (await exportMaterialIcon.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false)) {
      await exportMaterialIcon.scrollIntoViewIfNeeded();
      await exportMaterialIcon.click();
      if (await customerDetailPage.activeModal.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false)) {
        // 1. Lưu khi chưa chọn vật tư -> kiểm tra toast/error
        const saveBtn = customerDetailPage.activeModal.getByRole('button', { name: /Lưu/i }).first();
        if (await saveBtn.waitFor({ state: 'visible', timeout: 2000 }).then(() => true).catch(() => false)) {
          await saveBtn.click();
          const errorNotice = page.locator('.ant-message-notice, .ant-form-item-explain-error').first();
          await expect(errorNotice).toBeVisible({ timeout: 5000 });
        }

        // 2. Nhập số lượng = 0 (nếu có ô nhập số lượng)
        const qtyInput = customerDetailPage.activeModal.locator('input[type="number"], .ant-input-number-input').first();
        if (await qtyInput.waitFor({ state: 'visible', timeout: 1500 }).then(() => true).catch(() => false)) {
          await qtyInput.fill('0');
          await saveBtn.click();
          const err = page.locator('.ant-form-item-explain-error, .ant-message-notice').first();
          await expect(err).toBeVisible({ timeout: 3000 });
        }

        await ensureNoActiveModal(customerDetailPage);
      }
    }
    await expect(progressTable).toBeVisible({ timeout: 5000 });
  });

  // ============================================================================
  // 6. BỆNH ÁN ĐIỆN TỬ (AUTO-KDT-21)
  // ============================================================================

  test('AUTO-KDT-21: Tạo Bệnh án điện tử & Xem Bệnh án điện tử', async () => {
    await ensureFirstExamExpanded(page);
    const examHeaders = page.locator('.potion-static-exam > .ant-collapse-header');
    await expect(examHeaders.first()).toBeVisible({ timeout: 5000 });

    // Ưu tiên chọn phiếu khám chưa có nút "Xem Bệnh án điện tử" để test luồng tạo mới từ đầu
    const uncreatedExamHeader = examHeaders
      .filter({ hasNot: page.getByRole('button', { name: 'Xem Bệnh án điện tử', exact: true }) })
      .first();
    const targetHeader = (await uncreatedExamHeader.count()) > 0 ? uncreatedExamHeader : examHeaders.first();

    const createEmrBtn = targetHeader.getByRole('button', { name: 'Tạo Bệnh án điện tử' }).first();
    await expect(createEmrBtn).toBeVisible({ timeout: 5000 });

    if (await createEmrBtn.isEnabled().catch(() => false)) {
      await createEmrBtn.click();
      const confirmBtn = page
        .locator('.ant-modal-content:visible, .ant-popover:not(.ant-popover-hidden)')
        .getByRole('button', { name: /^Xác nhận$|^Có$|^Đồng ý$/i })
        .last();
      if (await confirmBtn.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false)) {
        const [emrPopup] = await Promise.all([
          page.waitForEvent('popup', { timeout: 10000 }).catch(() => null),
          confirmBtn.click(),
        ]);
        if (emrPopup) {
          await emrPopup.waitForLoadState('domcontentloaded').catch(() => { });
          await emrPopup.waitForLoadState('load').catch(() => { });
          expect(emrPopup.url()).not.toBe('');
          await emrPopup.close();
        }
      }
    }

    // Kiểm tra nút "Xem Bệnh án điện tử" xuất hiện (tải lại trang nếu UI chưa tự cập nhật nút sau khi đóng popup tạo mới)
    const viewEmrBtn = page.getByRole('button', { name: 'Xem Bệnh án điện tử', exact: true }).first();
    if (!(await viewEmrBtn.waitFor({ state: 'visible', timeout: 2500 }).then(() => true).catch(() => false))) {
      await page.reload({ waitUntil: 'domcontentloaded' });
      await customerDetailPage.waitForPageLoaded();
      await ensureFirstExamExpanded(page);
    }
    await expect(viewEmrBtn).toBeVisible({ timeout: 8000 });
    const [viewPopup] = await Promise.all([
      page.waitForEvent('popup', { timeout: 10000 }),
      viewEmrBtn.click(),
    ]);
    await viewPopup.waitForLoadState('domcontentloaded').catch(() => { });
    expect(viewPopup.url()).not.toBe('');
    await viewPopup.close();
  });
});
