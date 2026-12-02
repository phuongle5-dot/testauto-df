import { randomUUID } from 'node:crypto';
import { test, expect } from '../../src/fixtures/chain.fixture';
import { CHAIN } from '../../src/constants/chain.constant';

test.beforeEach(async ({ chainSession, staffPage }) => {
  expect(chainSession.initial.tenantId).toBeTruthy();
  await staffPage.open();
});

test('[NV-01.a] Admin chuỗi đổi cơ sở và danh sách nhân sự tải đúng phạm vi', async ({ page, chainContext, chainSession, staffPage }) => {
  for (const name of [CHAIN.branchA, CHAIN.branchB]) {
    const clinic = chainSession.initial.clinics.find(item => item.name === name);
    expect(clinic, `Thiếu fixture cơ sở ${name}`).toBeDefined();
    const loaded = page.waitForResponse(response =>
      new URL(response.url()).pathname === '/api/users' && response.status() === 200 &&
      response.request().headers()['x-clinic-id'] === String(clinic!.id));
    await chainContext.selectClinic(name);
    const response = await loaded;
    expect(response.request().headers()['x-clinic-id']).toBe(String(clinic!.id));
    await expect(staffPage.searchInput).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Họ tên', exact: true })).toBeVisible();
  }
});

test('[NV-02.a] Form thêm mới bắt buộc họ tên và email', async ({ staffPage }) => {
  await staffPage.openCreate();
  await staffPage.dialog.getByRole('checkbox', { name: 'Tạo tài khoản', exact: true }).uncheck();
  await staffPage.submit();
  await expect(staffPage.dialog).toBeVisible();
  for (const placeholder of ['Họ tên', 'Email']) {
    const field = staffPage.dialog.getByPlaceholder(placeholder, { exact: true });
    await expect(field.locator('xpath=ancestor::div[contains(@class,"ant-form-item")][1]'))
      .toContainText(/Vui lòng|bắt buộc|nhập/i);
  }
});

test('[NV-02.b] Hủy form không tạo nhân viên', async ({ staffPage, page }) => {
  const name = `AUTO CANCEL ${randomUUID().slice(0, 8)}`;
  const writes: string[] = [];
  page.on('request', request => {
    if (request.method() === 'POST' && new URL(request.url()).pathname === '/api/users') writes.push(request.url());
  });
  await staffPage.openCreate();
  await staffPage.fillIdentity(name, `cancel-${randomUUID()}@example.com`);
  await staffPage.cancel();
  await staffPage.search(name);
  await expect(staffPage.row(name)).toHaveCount(0);
  expect(writes).toEqual([]);
});

test('[NV-03.a] Tắt tạo tài khoản ẩn thông tin đăng nhập và bật lại yêu cầu nhập', async ({ staffPage }) => {
  await staffPage.openCreate();
  const createAccount = staffPage.dialog.getByRole('checkbox', { name: 'Tạo tài khoản', exact: true });
  await createAccount.uncheck();
  await expect(staffPage.dialog.getByPlaceholder('Tên đăng nhập', { exact: true })).not.toBeVisible();
  await expect(staffPage.dialog.getByPlaceholder('Mật khẩu mới', { exact: true })).not.toBeVisible();
  await createAccount.check();
  await expect(staffPage.dialog.getByPlaceholder('Tên đăng nhập', { exact: true })).toBeVisible();
  await expect(staffPage.dialog.getByPlaceholder('Mật khẩu mới', { exact: true })).toBeVisible();
});

test('[NV-02.e] Email sai định dạng bị chặn tại form', async ({ staffPage }) => {
  await staffPage.openCreate();
  await staffPage.fillIdentity('AUTO INVALID EMAIL', 'invalid-email');
  await staffPage.dialog.getByRole('checkbox', { name: 'Tạo tài khoản', exact: true }).uncheck();
  await staffPage.submit();
  const field = staffPage.dialog.getByPlaceholder('Email', { exact: true });
  await expect(field.locator('xpath=ancestor::div[contains(@class,"ant-form-item")][1]'))
    .toContainText(/không hợp lệ|định dạng/i);
  await expect(staffPage.dialog).toBeVisible();
});

test('[NV-03.c] Tạo tài khoản yêu cầu mật khẩu xác nhận khớp', async ({ staffPage }) => {
  await staffPage.openCreate();
  await staffPage.dialog.getByPlaceholder('Mật khẩu mới', { exact: true }).fill('AutoPassword123!');
  await staffPage.dialog.getByPlaceholder('Nhập lại mật khẩu', { exact: true }).fill('DifferentPassword123!');
  await staffPage.submit();
  const confirm = staffPage.dialog.getByPlaceholder('Nhập lại mật khẩu', { exact: true });
  await expect(confirm.locator('xpath=ancestor::div[contains(@class,"ant-form-item")][1]'))
    .toContainText(/không.*khớp|không.*trùng|giống nhau|không nhất quán/i);
  await expect(staffPage.dialog).toBeVisible();
});

test('[NV-02.c, NV-03.b] Tạo nhân viên không tài khoản có hai phân công và tìm lại tại A/B', async ({ page, chainContext, staffPage }, testInfo) => {
  const suffix = randomUUID().slice(0, 8);
  const name = `AUTO NV AB ${suffix}`;
  await chainContext.selectClinic(CHAIN.branchA);
  await staffPage.openCreate();
  await staffPage.fillIdentity(name, `auto-nv-${suffix}@example.com`);
  await staffPage.dialog.getByRole('checkbox', { name: 'Tạo tài khoản', exact: true }).uncheck();
  await staffPage.setAssignment(0, CHAIN.branchA, 'Bác sĩ');
  await staffPage.dialog.getByRole('button', { name: 'Thêm cơ sở', exact: true }).click();
  await staffPage.setAssignment(1, CHAIN.branchB, 'Lễ tân');
  const saved = page.waitForResponse(response =>
    new URL(response.url()).pathname === '/api/users' && response.request().method() === 'POST');
  await staffPage.submit();
  const response = await saved;
  expect(response.ok(), `Tạo nhân viên trả HTTP ${response.status()}`).toBeTruthy();
  await testInfo.attach('Nhan-vien-test', { body: JSON.stringify({ name, email: `auto-nv-${suffix}@example.com` }), contentType: 'application/json' });
  await expect(staffPage.dialog).not.toBeVisible();
  for (const [clinic, role] of [[CHAIN.branchA, 'Bác sĩ'], [CHAIN.branchB, 'Lễ tân']]) {
    await chainContext.selectClinic(clinic);
    await staffPage.search(name);
    await expect(staffPage.row(name)).toHaveCount(1);
    await expect(staffPage.row(name)).toContainText(role);
    await expect(staffPage.row(name).getByRole('cell').nth(2)).toBeEmpty();
  }
});

test.describe('Admin cơ sở', () => {
  test.use({ chainRole: 'branchAdmin' });

  test('[NV-01.b] Tìm nhân viên được phân công tại cơ sở 01', async ({ chainContext, staffPage }) => {
    await chainContext.selectClinic(CHAIN.branchA);
    await staffPage.search('BS. Nguyễn Minh Anh');
    await expect(staffPage.row('BS. Nguyễn Minh Anh - CS1')).toHaveCount(1);
    await expect(staffPage.row('BS. Nguyễn Minh Anh - CS1')).toContainText(CHAIN.accounts.branchDoctor);
  });

  test('[NV-02.d] Form phân công không cung cấp cơ sở ngoài quyền quản lý', async ({ page, staffPage }) => {
    await staffPage.openCreate();
    await staffPage.dialog.getByRole('combobox').nth(1).click();
    await expect(page.getByRole('listbox')).toBeVisible();
    await expect(page.getByRole('option', { name: CHAIN.branchC, exact: true })).toHaveCount(0);
    await expect(page.getByRole('option', { name: CHAIN.root, exact: true })).toHaveCount(0);
    await expect(page.getByRole('option', { name: CHAIN.branchA, exact: true })).toBeVisible();
  });
});
