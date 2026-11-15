/**
 * ==============================================================================
 * FILE: tests/login.spec.ts
 * MỤC ĐÍCH: Bộ kiểm thử tự động tinh gọn cho màn hình Đăng nhập (Login) của DentalFlow.
 * THAM CHIẾU: docs/login-automation-testcases.md & docs/login-automation-testcases.xlsx
 * ĐÁNH SỐ TUẦN TỰ: LILO-01 -> LILO-27
 * ==============================================================================
 */

import { test, expect } from '../src/fixtures/test.fixture';
import { AUTH_TEST_DATA } from '../src/constants/auth.constant';
import { ROUTES } from '../src/constants/routes.constant';

test.describe('DentalFlow - Màn hình Đăng nhập (Login)', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  // ============================================================================
  // 1. TRIGGER & ĐIỀU HƯỚNG (LILO-01 -> LILO-03)
  // ============================================================================
  test.describe('1. Trigger & Điều hướng', () => {
    test('[LILO-01] Truy cập màn hình Đăng nhập qua URL trực tiếp & tab mới', async ({ loginPage, page, context }) => {
      await expect(page).toHaveURL(new RegExp(ROUTES.LOGIN));
      await expect(loginPage.clinicCodeInput).toBeVisible();
      await expect(loginPage.usernameInput).toBeVisible();
      await expect(loginPage.passwordInput).toBeVisible();
      await expect(loginPage.loginButton).toBeVisible();

      const newPage = await context.newPage();
      await newPage.goto(ROUTES.LOGIN);
      await expect(newPage).toHaveURL(new RegExp(ROUTES.LOGIN));
      await expect(newPage.getByRole('button', { name: 'Đăng nhập' })).toBeVisible();
      await newPage.close();
    });

    test('[LILO-02] Click "Quên mật khẩu?" điều hướng sang trang Quên mật khẩu', async ({ loginPage, page }) => {
      await loginPage.forgotPasswordLink.click();
      await page.waitForTimeout(1000);
      expect(page.url()).not.toContain(ROUTES.LOGIN);
    });

    test('[LILO-03] Click "Đăng ký tài khoản" điều hướng sang trang Đăng ký', async ({ loginPage, page }) => {
      await loginPage.registerButton.click();
      await page.waitForTimeout(1000);
      expect(page.url()).not.toContain(ROUTES.LOGIN);
    });
  });

  // ============================================================================
  // 2. VALIDATION & TƯƠNG TÁC FORM (LILO-04 -> LILO-08)
  // ============================================================================
  test.describe('2. Validation & Tương tác Form', () => {
    test('[LILO-04] Bỏ trống ô Mã phòng khám và lost focus hiển thị lỗi', async ({ loginPage, page }) => {
      await loginPage.clinicCodeInput.click();
      await loginPage.clinicCodeInput.fill('a');
      await loginPage.clinicCodeInput.fill('');
      await page.locator('body').click({ position: { x: 0, y: 0 } });
      await expect(loginPage.getFieldError(loginPage.clinicCodeInput).or(loginPage.clinicCodeError)).toBeVisible();
    });

    test('[LILO-05] Bỏ trống ô Tài khoản và lost focus hiển thị lỗi', async ({ loginPage, page }) => {
      await loginPage.usernameInput.click();
      await loginPage.usernameInput.fill('a');
      await loginPage.usernameInput.fill('');
      await page.locator('body').click({ position: { x: 0, y: 0 } });
      await expect(loginPage.getFieldError(loginPage.usernameInput).or(loginPage.usernameError)).toBeVisible();
    });

    test('[LILO-06] Bỏ trống ô Mật khẩu và lost focus hiển thị lỗi', async ({ loginPage, page }) => {
      await loginPage.passwordInput.click();
      await loginPage.passwordInput.fill('a');
      await loginPage.passwordInput.fill('');
      await page.locator('body').click({ position: { x: 0, y: 0 } });
      await expect(loginPage.getFieldError(loginPage.passwordInput).or(loginPage.passwordError)).toBeVisible();
    });

    test('[LILO-07] Ẩn/Hiện mật khẩu khi click icon con mắt', async ({ loginPage }) => {
      await loginPage.passwordInput.fill('abc123');
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');

      await loginPage.togglePasswordVisibility();
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'text');
      await expect(loginPage.passwordInput).toHaveValue('abc123');
    });

    test('[LILO-08] Tích và bỏ tích checkbox Ghi nhớ tài khoản', async ({ loginPage }) => {
      await loginPage.rememberMeCheckbox.check();
      await expect(loginPage.rememberMeCheckbox).toBeChecked();

      await loginPage.rememberMeCheckbox.uncheck();
      await expect(loginPage.rememberMeCheckbox).not.toBeChecked();
    });
  });

  // ============================================================================
  // 3. NGHIỆP VỤ ĐĂNG NHẬP (LILO-09 -> LILO-23)
  // ============================================================================
  test.describe('3. Nghiệp vụ Đăng nhập', () => {
    test('[LILO-09] Đăng nhập thành công với thông tin hợp lệ -> chuyển hướng vào trang Quản lý lịch hẹn', async ({ loginPage, page }) => {
      await loginPage.login(
        AUTH_TEST_DATA.CLINIC_VALID,
        AUTH_TEST_DATA.USER_VALID,
        AUTH_TEST_DATA.PASS_VALID
      );
      await expect(page).toHaveURL(new RegExp(ROUTES.CALENDAR), { timeout: 15000 });
    });

    test('[LILO-10] Đăng nhập thành công bằng phím Enter tại ô Mật khẩu -> chuyển hướng vào trang Quản lý lịch hẹn', async ({ loginPage, page }) => {
      await loginPage.fillForm(
        AUTH_TEST_DATA.CLINIC_VALID,
        AUTH_TEST_DATA.USER_VALID,
        AUTH_TEST_DATA.PASS_VALID
      );
      await loginPage.pressEnterToLogin();
      await expect(page).toHaveURL(new RegExp(ROUTES.CALENDAR), { timeout: 15000 });
    });

    test('[LILO-11] Đăng nhập thất bại khi bỏ trống cả 3 trường', async ({ loginPage, page }) => {
      await loginPage.clickLogin();
      await expect(page).toHaveURL(new RegExp(ROUTES.LOGIN));
      await expect(loginPage.clinicCodeError.or(loginPage.getFieldError(loginPage.clinicCodeInput))).toBeVisible();
      await expect(loginPage.usernameError.or(loginPage.getFieldError(loginPage.usernameInput))).toBeVisible();
      await expect(loginPage.passwordError.or(loginPage.getFieldError(loginPage.passwordInput))).toBeVisible();
    });

    const missingFieldCases = [
      { id: 'LILO-12', desc: 'chỉ nhập Mã phòng khám', clinic: AUTH_TEST_DATA.CLINIC_VALID, user: '', pass: '', expectClinicErr: false, expectUserErr: true, expectPassErr: true },
      { id: 'LILO-13', desc: 'chỉ nhập Tài khoản', clinic: '', user: AUTH_TEST_DATA.USER_VALID, pass: '', expectClinicErr: true, expectUserErr: false, expectPassErr: true },
      { id: 'LILO-14', desc: 'chỉ nhập Mật khẩu', clinic: '', user: '', pass: AUTH_TEST_DATA.PASS_VALID, expectClinicErr: true, expectUserErr: true, expectPassErr: false },
      { id: 'LILO-15', desc: 'bỏ trống Mật khẩu', clinic: AUTH_TEST_DATA.CLINIC_VALID, user: AUTH_TEST_DATA.USER_VALID, pass: '', expectClinicErr: false, expectUserErr: false, expectPassErr: true },
      { id: 'LILO-16', desc: 'bỏ trống Tài khoản', clinic: AUTH_TEST_DATA.CLINIC_VALID, user: '', pass: AUTH_TEST_DATA.PASS_VALID, expectClinicErr: false, expectUserErr: true, expectPassErr: false },
      { id: 'LILO-17', desc: 'bỏ trống Mã phòng khám', clinic: '', user: AUTH_TEST_DATA.USER_VALID, pass: AUTH_TEST_DATA.PASS_VALID, expectClinicErr: true, expectUserErr: false, expectPassErr: false },
    ];

    for (const tc of missingFieldCases) {
      test(`[${tc.id}] Đăng nhập thất bại khi ${tc.desc}`, async ({ loginPage, page }) => {
        await loginPage.fillForm(tc.clinic, tc.user, tc.pass);
        await loginPage.clickLogin();
        await expect(page).toHaveURL(new RegExp(ROUTES.LOGIN));

        if (tc.expectClinicErr) {
          await expect(loginPage.clinicCodeError.or(loginPage.getFieldError(loginPage.clinicCodeInput))).toBeVisible();
        }
        if (tc.expectUserErr) {
          await expect(loginPage.usernameError.or(loginPage.getFieldError(loginPage.usernameInput))).toBeVisible();
        }
        if (tc.expectPassErr) {
          await expect(loginPage.passwordError.or(loginPage.getFieldError(loginPage.passwordInput))).toBeVisible();
        }
      });
    }

    const invalidAuthCases = [
      { id: 'LILO-18', desc: 'tài khoản chưa đăng ký', clinic: AUTH_TEST_DATA.CLINIC_UNREG, user: AUTH_TEST_DATA.USER_UNREG, pass: AUTH_TEST_DATA.PASS_UNREG },
      { id: 'LILO-19', desc: 'đúng phòng khám, sai tài khoản và mật khẩu', clinic: AUTH_TEST_DATA.CLINIC_VALID, user: AUTH_TEST_DATA.USER_WRONG, pass: AUTH_TEST_DATA.PASS_WRONG },
      { id: 'LILO-20', desc: 'đúng phòng khám, đúng tài khoản nhưng sai mật khẩu', clinic: AUTH_TEST_DATA.CLINIC_VALID, user: AUTH_TEST_DATA.USER_VALID, pass: AUTH_TEST_DATA.PASS_WRONG },
      { id: 'LILO-21', desc: 'sai phòng khám, đúng tài khoản và mật khẩu', clinic: AUTH_TEST_DATA.CLINIC_WRONG, user: AUTH_TEST_DATA.USER_VALID, pass: AUTH_TEST_DATA.PASS_VALID },
      { id: 'LILO-22', desc: 'đúng phòng khám, sai tài khoản nhưng đúng mật khẩu', clinic: AUTH_TEST_DATA.CLINIC_VALID, user: AUTH_TEST_DATA.USER_WRONG, pass: AUTH_TEST_DATA.PASS_VALID },
    ];

    for (const tc of invalidAuthCases) {
      test(`[${tc.id}] Đăng nhập thất bại khi ${tc.desc}`, async ({ loginPage, page }) => {
        const responsePromise = page.waitForResponse(
          (res) => res.url().includes('/api/v2/auth') && res.status() === 401,
          { timeout: 10000 }
        ).catch(() => null);

        await loginPage.fillForm(tc.clinic, tc.user, tc.pass);
        await loginPage.clickLogin();
        await responsePromise;

        await expect(page).toHaveURL(new RegExp(ROUTES.LOGIN));
      });
    }

    test('[LILO-23] Nhập mật khẩu phân biệt chữ hoa / thường', async ({ loginPage, page }) => {
      const invertedPassword = AUTH_TEST_DATA.PASS_VALID === AUTH_TEST_DATA.PASS_VALID.toLowerCase()
        ? AUTH_TEST_DATA.PASS_VALID.toUpperCase()
        : AUTH_TEST_DATA.PASS_VALID.toLowerCase();

      const responsePromise = page.waitForResponse(
        (res) => res.url().includes('/api/v2/auth') && res.status() === 401,
        { timeout: 10000 }
      ).catch(() => null);

      await loginPage.fillForm(
        AUTH_TEST_DATA.CLINIC_VALID,
        AUTH_TEST_DATA.USER_VALID,
        invertedPassword
      );
      await loginPage.clickLogin();
      await responsePromise;

      await expect(page).toHaveURL(new RegExp(ROUTES.LOGIN));
    });
  });

  // ============================================================================
  // 4. MỞ RỘNG (LILO-24 -> LILO-27)
  // ============================================================================
  test.describe('4. Mở rộng', () => {
    test('[LILO-24] Mất kết nối internet khi đăng nhập và khôi phục mạng', async ({ loginPage, context }) => {
      await loginPage.fillForm(
        AUTH_TEST_DATA.CLINIC_VALID,
        AUTH_TEST_DATA.USER_VALID,
        AUTH_TEST_DATA.PASS_VALID
      );

      await context.setOffline(true);
      await loginPage.clickLogin().catch(() => {});

      await context.setOffline(false);
      await loginPage.open();
      await expect(loginPage.loginButton).toBeVisible();
    });

    test('[LILO-25] Đăng xuất thành công sau khi đăng nhập', async ({ loginPage, page }) => {
      await loginPage.login(
        AUTH_TEST_DATA.CLINIC_VALID,
        AUTH_TEST_DATA.USER_VALID,
        AUTH_TEST_DATA.PASS_VALID
      );
      await expect(page).not.toHaveURL(new RegExp(ROUTES.LOGIN));

      await loginPage.logout();
      await expect(page).toHaveURL(new RegExp(ROUTES.LOGIN));
      await expect(loginPage.loginButton).toBeVisible();
    });

    test('[LILO-26] Hiển thị màn hình đăng nhập trên giả lập Mobile (iOS & Android)', async ({ browser }) => {
      const devices = [
        {
          viewport: { width: 390, height: 844 },
          userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15',
        },
        {
          viewport: { width: 412, height: 915 },
          userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36',
        },
      ];

      for (const device of devices) {
        const mobileContext = await browser.newContext(device);
        const mobilePage = await mobileContext.newPage();
        await mobilePage.goto(ROUTES.LOGIN);
        await expect(mobilePage.getByRole('button', { name: 'Đăng nhập' })).toBeVisible();
        await mobileContext.close();
      }
    });

    test('[LILO-27] Đa phiên đăng nhập trên 2 browser context độc lập', async ({ browser }) => {
      const pc1 = await browser.newContext();
      const pc2 = await browser.newContext();

      const page1 = await pc1.newPage();
      const page2 = await pc2.newPage();

      for (const p of [page1, page2]) {
        await p.goto(ROUTES.LOGIN);
        await p.getByPlaceholder('Mã phòng khám').fill(AUTH_TEST_DATA.CLINIC_VALID);
        await p.getByPlaceholder('Tài khoản').fill(AUTH_TEST_DATA.USER_VALID);
        await p.getByPlaceholder('Mật khẩu').fill(AUTH_TEST_DATA.PASS_VALID);
        await p.getByRole('button', { name: 'Đăng nhập' }).click();
      }

      await pc1.close();
      await pc2.close();
    });
  });
});
