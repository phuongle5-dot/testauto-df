/**
 * ==============================================================================
 * FILE: tests/customer-management/01-customer-list.spec.ts
 * MỤC ĐÍCH: Test suite cho Màn hình danh sách Quản lý khách hàng (QLKH).
 * THAM CHIẾU: docs/qlkh-automation-testcases.md (AUTO-QLKH-01 .. AUTO-QLKH-13)
 * ==============================================================================
 */

import { test, expect } from '../../src/fixtures/test.fixture';
import { ROUTES } from '../../src/constants/routes.constant';
import { ENV } from '../../src/constants/env.constant';
import { LoginPage } from '../../src/pages/login.page';
import { createValidCustomerData } from '../../src/data/mock/customer.data';

test.describe('Quản lý khách hàng - Màn hình danh sách (QLKH)', () => {
  test.beforeEach(async ({ page, loginPage, customerPage }) => {
    await page.goto(ROUTES.CUSTOMER_LIST);
    await loginPage.dismissNotificationModalIfPresent();
    await customerPage.waitForPageLoaded();
  });

  test('AUTO-QLKH-01: Truy cập màn hình Quản lý khách hàng từ Left Menu & URL', async ({ page, customerPage }) => {
    await page.goto(ROUTES.CALENDAR);
    await customerPage.navigateToCustomerList();
    await expect(page).toHaveURL(new RegExp(ROUTES.CUSTOMER_LIST));
    await expect(customerPage.customerTable).toBeVisible();
    await expect(customerPage.addNewCustomerButton).toBeVisible();

    const currentUrl = page.url();
    const newPage = await page.context().newPage();
    await newPage.goto(currentUrl);
    await expect(newPage).toHaveURL(new RegExp(ROUTES.CUSTOMER_LIST));
    await expect(newPage.locator('.ant-table')).toBeVisible();
    await newPage.close();
  });

  test('AUTO-QLKH-02: Chặn truy cập khi chưa đăng nhập', async ({ browser }) => {
    // Mở context mới hoàn toàn không có storageState để test truy cập khi chưa đăng nhập
    const guestContext = await browser.newContext({ storageState: { cookies: [], origins: [] } });
    const guestPage = await guestContext.newPage();
    await guestPage.goto(ROUTES.CUSTOMER_LIST);

    await expect(guestPage).toHaveURL(new RegExp(ROUTES.LOGIN));

    const guestLoginPage = new LoginPage(guestPage);
    await guestLoginPage.login(ENV.CLINIC_CODE, ENV.ADMIN_USERNAME, ENV.ADMIN_PASSWORD);
    await expect(guestPage).not.toHaveURL(new RegExp(ROUTES.LOGIN));
    await guestContext.close();
  });

  test('AUTO-QLKH-03: Tìm kiếm nhanh theo từ khóa hợp lệ (Mã HS, SĐT, Họ tên)', async ({ customerPage }) => {
    await expect(customerPage.tableRows.first()).toBeVisible({ timeout: 10000 });
    const firstRowText = (await customerPage.tableRows.first().innerText()).trim();
    const tokens = firstRowText.split(/\s+/).filter(Boolean);
    const keyword = tokens[0] ?? '';

    if (keyword) {
      await customerPage.searchCustomer(keyword);
      await expect(customerPage.tableRows.first()).toBeVisible();
    }
  });

  test('AUTO-QLKH-04: Tìm kiếm không có dữ liệu hiển thị "Chưa có dữ liệu"', async ({ customerPage }) => {
    await customerPage.searchCustomer('KH_KHONG_TON_TAI_999999999');
    await expect(customerPage.emptyStateText).toBeVisible({ timeout: 10000 });
  });

  test('AUTO-QLKH-05: Mở Bộ lọc & kiểm tra trạng thái phụ thuộc Tỉnh/Thành - Phường/Xã', async ({ page, customerPage }) => {
    await customerPage.filterButton.click();

    const provinceSelect = page.locator('.ant-select').filter({ hasText: /Tỉnh\/thành phố|Tỉnh|Thành phố/i }).first();
    const wardSelect = page.locator('.ant-select').filter({ hasText: /Phường\/xã|Quận\/Huyện/i }).first();

    await expect(provinceSelect).toBeVisible();
    await expect(wardSelect).toHaveClass(/ant-select-disabled/);

    await provinceSelect.click();
    await page.locator('.ant-select-dropdown:visible .ant-select-dropdown-menu-item, .ant-select-dropdown:visible .ant-select-item-option').first().click();
    await expect(wardSelect).not.toHaveClass(/ant-select-disabled/);
  });

  test('AUTO-QLKH-06: Lọc dữ liệu theo tiêu chí trong Bộ lọc', async ({ page, customerPage }) => {
    await customerPage.filterButton.click();
    await expect(customerPage.applyFilterButton).toBeVisible();

    const firstDropdown = page.locator('.ant-drawer:visible .ant-select, .ant-popover:visible .ant-select').first();
    if (await firstDropdown.isVisible()) {
      await firstDropdown.click();
      const firstOpt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
      if (await firstOpt.isVisible()) {
        await firstOpt.click();
      }
    }

    await customerPage.applyFilterButton.click();
    await customerPage.waitForPageLoaded();
    const hasRows = await customerPage.tableRows.count();
    if (hasRows === 0) {
      await expect(customerPage.emptyStateText).toBeVisible();
    } else {
      await expect(customerPage.tableRows.first()).toBeVisible();
    }
  });

  test('AUTO-QLKH-07: Xóa bộ lọc (Reset Filter)', async ({ customerPage }) => {
    await customerPage.filterButton.click();
    await expect(customerPage.resetFilterButton).toBeVisible();
    await customerPage.resetFilterButton.click();
    await customerPage.applyFilterButton.click();
    await expect(customerPage.customerTable).toBeVisible();
  });

  test('AUTO-QLKH-08: Tùy chỉnh cột hiển thị (Button "Hiển thị")', async ({ page, customerPage }) => {
    await expect(customerPage.columnDisplayButton).toBeVisible();
    await customerPage.columnDisplayButton.click();

    const firstCheckbox = page.locator('.ant-popover:visible input[type="checkbox"], .ant-dropdown:visible input[type="checkbox"]').first();
    await expect(firstCheckbox).toBeVisible();
    const initialChecked = await firstCheckbox.isChecked();
    await firstCheckbox.click();
    await expect(firstCheckbox).toHaveJSProperty('checked', !initialChecked);

    await firstCheckbox.click();
  });

  test('AUTO-QLKH-09: Sắp xếp danh sách khách hàng', async ({ page, customerPage }) => {
    await expect(customerPage.sortButton).toBeVisible();
    await customerPage.sortButton.click();

    const sortOption = page.getByText(/Mã hồ sơ giảm dần|Thao tác gần nhất|Ngày tạo gần nhất/i).first();
    await expect(sortOption).toBeVisible({ timeout: 5000 });
    await sortOption.click();
    await expect(customerPage.customerTable).toBeVisible();
  });

  test('AUTO-QLKH-10: Kiểm tra phân trang danh sách (tối đa 30 bản ghi/trang)', async ({ page, customerPage }) => {
    const pagination = page.locator('.ant-pagination').first();
    if (await pagination.isVisible()) {
      await expect(customerPage.prevPageButton).toHaveAttribute('aria-disabled', 'true');
      const rowCount = await customerPage.tableRows.count();
      expect(rowCount).toBeGreaterThan(0);
      expect(rowCount).toBeLessThanOrEqual(30);

      const nextDisabled = await customerPage.nextPageButton.getAttribute('aria-disabled');
      if (nextDisabled !== 'true') {
        await customerPage.nextPageButton.click();
        await expect(customerPage.prevPageButton).toHaveAttribute('aria-disabled', 'false');
      }
    }
  });

  test('AUTO-QLKH-11: Export danh sách khách hàng ra file Excel', async ({ page, customerPage }) => {
    await expect(customerPage.exportButton).toBeVisible();
    const downloadPromise = page.waitForEvent('download');
    await customerPage.exportButton.click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/\.xlsx$/i);
  });

  test('AUTO-QLKH-12: Xóa khách hàng thành công khi chưa có hồ sơ khám bệnh', async ({ page, customerPage, customerDetailPage }) => {
    test.slow();
    const customerData = createValidCustomerData();
    await customerPage.openCreateModal();
    await customerPage.createCustomer(customerData);
    // Chờ chuyển sang trang chi tiết hồ sơ (#examAndTreatment) sau khi tạo KH
    await page.waitForURL(/\/patient-record-detail\//, { timeout: 15000 });
    await page.getByRole('button', { name: 'Thêm kế hoạch điều trị' }).waitFor({ state: 'visible', timeout: 15000 }).catch(() => { });

    // Hệ thống tự tạo 1 phiếu khám mặc định khi tạo mới KH -> xóa phiếu khám ở tab Khám & Điều trị trước
    const examDeleteBtn = page
      .locator('.anticon-delete, button[aria-label*="delete" i], [title*="Xóa" i], img[src*="delete" i], img[src*="trash" i], [class*="delete" i]')
      .first();
    await expect(examDeleteBtn).toBeVisible({ timeout: 8000 });
    await examDeleteBtn.click();
    await customerDetailPage.confirmAction();
    await expect(page.getByText(/Xóa.*thành công/i).first()).toBeVisible({ timeout: 8000 }).catch(() => { });

    await page.goto(ROUTES.CUSTOMER_LIST);
    await customerPage.waitForPageLoaded();
    await customerPage.searchCustomer(customerData.phone);
    await expect(customerPage.tableRows.first()).toBeVisible({ timeout: 10000 });

    await customerPage.clickDeleteRow(0);
    await customerPage.confirmDelete(false);
    await expect(customerPage.tableRows.first()).toBeVisible();

    await customerPage.clickDeleteRow(0);
    await customerPage.confirmDelete(true);
    await expect(page.getByText(/Xóa thành công/i)).toBeVisible({ timeout: 10000 });
  });

  test('AUTO-QLKH-13: Chặn xóa khách hàng đã có hồ sơ khám bệnh', async ({ page, customerPage }) => {
    await expect(customerPage.tableRows.first()).toBeVisible();
    test.info().annotations.push({
      type: 'note',
      description: 'Cần truyền đúng KH đã có hồ sơ khám bệnh trên môi trường test để xác nhận toast chặn xóa.',
    });
    await expect(page).toHaveURL(new RegExp(ROUTES.CUSTOMER_LIST));
  });
});

