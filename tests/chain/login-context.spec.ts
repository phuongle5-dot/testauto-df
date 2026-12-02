import { test, expect } from '../../src/fixtures/chain.fixture';
import { CHAIN, type ChainRole } from '../../src/constants/chain.constant';
import type { AvailableContexts } from '../../src/pages/chain-context.page';

test.use({ reuseChainAuth: false });

for (const role of Object.keys(CHAIN.accounts) as ChainRole[]) {
  test.describe(`Đăng nhập ${role}`, () => {
    test.use({ chainRole: role });

    test('[LOG-01.a] Đăng nhập và bộ chọn chỉ hiển thị cơ sở được cấp', async ({ page, chainSession, chainContext }) => {
      expect(chainSession.initial.clinics.length).toBeGreaterThan(0);
      await expect(page).not.toHaveURL(/\/auth\/login/);
      const options = await chainContext.clinicOptions();
      expect(options.sort()).toEqual(chainSession.initial.clinics.map(clinic => clinic.name).sort());
    });

    test('[LOG-01.b] Cơ sở đang chọn còn hiệu lực sau tải lại', async ({ page, chainSession, chainContext }) => {
      const clinic = chainSession.initial.clinics.find(item => item.id === chainSession.initial.selected.clinic_id);
      expect(clinic, 'Cơ sở được chọn phải thuộc phân công hợp lệ').toBeDefined();
      await page.reload();
      await expect(chainContext.selector).toHaveText(clinic!.name);
    });

    test('[LOG-02.a] Chuyển từng cơ sở và đối chiếu ngữ cảnh phía server', async ({ page, chainSession, chainContext }) => {
      for (const clinic of chainSession.initial.clinics) {
        await test.step(`Chuyển tới ${clinic.name}`, async () => {
          await chainContext.selectClinic(clinic.name);
          const contextResponse = page.waitForResponse(response =>
            new URL(response.url()).pathname === '/api/me/contexts' && response.status() === 200 &&
            response.request().headers()['x-clinic-id'] === String(clinic.id));
          await page.reload();
          const observed = await contextResponse;
          const verified = await page.request.get('/api/me/contexts', { headers: await observed.request().allHeaders() });
          expect(verified.ok()).toBeTruthy();
          const contexts: AvailableContexts = await verified.json();
          expect(contexts.tenantId).toBe(chainSession.initial.tenantId);
          expect(contexts.selected).toEqual({ mode: 'CLINIC', clinic_id: clinic.id });
          await expect(chainContext.selector).toHaveText(clinic.name);
        });
      }
    });
  });
}

test('[LOG-01.c] Đăng xuất Admin chuỗi và đăng nhập lại bằng Admin cơ sở', async ({
  page, loginPage, chainSession, chainContext,
}) => {
  expect(chainSession.initial.chainAvailable).toBe(true);

  await test.step('Đăng xuất trên cùng tab', async () => {
    await loginPage.logout();
    await expect(loginPage.loginButton).toBeVisible();
    await expect(chainContext.selector).toBeHidden();
  });

  await test.step('Đăng nhập Admin cơ sở và kiểm tra phiên mới', async () => {
    const [response] = await Promise.all([
      page.waitForResponse(response =>
        new URL(response.url()).pathname === '/api/me/contexts' && response.status() === 200),
      loginPage.login(CHAIN.clinicCode, CHAIN.accounts.branchAdmin, CHAIN.password),
    ]);
    const { authorization } = await response.request().allHeaders();
    expect(Boolean(authorization) && authorization !== chainSession.headers.authorization,
      'Yêu cầu ngữ cảnh phải dùng phiên của tài khoản mới').toBe(true);

    const current = await page.request.get('/api/me/contexts', { headers: { authorization } });
    expect(current.ok()).toBeTruthy();
    const contexts: AvailableContexts = await current.json();
    expect(contexts.tenantId).toBe(chainSession.initial.tenantId);
    expect(contexts.chainAvailable).toBe(false);

    const options = await chainContext.clinicOptions();
    expect(options.sort()).toEqual(contexts.clinics.map(clinic => clinic.name).sort());
    expect(options).toContain(CHAIN.branchA);
    expect(options).not.toContain(CHAIN.branchC);
    expect(options).not.toContain(CHAIN.root);
  });
});

test.describe('Giới hạn phạm vi Admin cơ sở', () => {
  test.use({ chainRole: 'branchAdmin' });

  test('[LOG-06.a] Từ chối chuyển sang Toàn chuỗi qua API', async ({ page, chainSession }) => {
    expect(chainSession.initial.chainAvailable).toBe(false);
    const response = await page.request.get('/api/me/permissions', {
      headers: { ...chainSession.headers, 'X-Work-Mode': 'CHAIN' },
    });
    expect(response.status()).toBe(403);
    const after = await page.request.get('/api/me/contexts', { headers: chainSession.headers });
    expect((await after.json()).selected).toEqual(chainSession.initial.selected);
  });

  test('[LOG-06.b] Bộ chọn không có cơ sở ngoài phân công', async ({ chainSession, chainContext }) => {
    const options = await chainContext.clinicOptions();
    expect(options).toContain(CHAIN.branchA);
    expect(options).not.toContain(CHAIN.branchC);
    expect(options).not.toContain(CHAIN.root);
    expect(chainSession.initial.clinics.every(item => item.name !== CHAIN.branchC)).toBe(true);
  });
});
