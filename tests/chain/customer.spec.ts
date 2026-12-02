import { test, expect } from '../../src/fixtures/chain.fixture';
import { CHAIN } from '../../src/constants/chain.constant';

test.describe('Khách hàng', () => {
  for (const role of ['admin', 'branchAdmin'] as const) {
    test.describe(role, () => {
      test.use({ chainRole: role });

      test(`[KH-01.smoke] Mở màn hình tại A/B và giữ cơ sở sau tải lại`, async ({ page, chainSession, chainContext }) => {
        expect(chainSession.initial.clinics.map(clinic => clinic.name)).toEqual(
          expect.arrayContaining([CHAIN.branchA, CHAIN.branchB]),
        );
        await page.goto("/patient-records-management");
        for (const clinic of [CHAIN.branchA, CHAIN.branchB]) {
          await test.step(clinic, async () => {
            await chainContext.selectClinic(clinic);
            await expect(page.getByRole('button', { name: 'Thêm mới khách hàng', exact: true })).toBeVisible();
            await page.reload();
            await expect(chainContext.selector).toHaveText(clinic);
            await expect(page.getByRole('button', { name: 'Thêm mới khách hàng', exact: true })).toBeVisible();
          });
        }
      });

      test(`[KH-01.form] Mở form tạo mới tại cơ sở 01`, async ({ page, chainSession, chainContext }) => {
        expect(chainSession.initial.tenantId).toBeTruthy();
        await page.goto("/patient-records-management");
        await chainContext.selectClinic(CHAIN.branchA);
        await page.getByRole('button', { name: 'Thêm mới khách hàng', exact: true }).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        await expect(page.getByRole('dialog').getByRole('textbox').first()).toBeVisible();
      });
    });
  }
});
