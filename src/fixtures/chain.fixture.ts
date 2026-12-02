import { test as base, expect } from './test.fixture';
import { CHAIN, type ChainRole } from '../constants/chain.constant';
import { ChainContextPage, type AvailableContexts } from '../pages/chain-context.page';
import { StaffPage } from '../pages/staff.page';

export const test = base.extend<{
  chainRole: ChainRole;
  chainContext: ChainContextPage;
  staffPage: StaffPage;
  chainSession: { headers: Record<string, string>; initial: AvailableContexts };
}>({
  chainRole: ['admin', { option: true }],
  chainContext: async ({ page }, use) => { await use(new ChainContextPage(page)); },
  staffPage: async ({ page }, use) => { await use(new StaffPage(page)); },
  chainSession: async ({ page, loginPage, chainRole, chainContext }, use) => {
    await loginPage.open();
    const contextResponse = page.waitForResponse(response =>
      new URL(response.url()).pathname === '/api/me/contexts' && response.status() === 200);
    await loginPage.login(CHAIN.clinicCode, CHAIN.accounts[chainRole], CHAIN.password);
    const response = await contextResponse;
    const requestHeaders = await response.request().allHeaders();
    const headers = { authorization: requestHeaders.authorization };
    expect(headers.authorization, 'Phiên đăng nhập phải có Authorization').toBeTruthy();
    await expect(chainContext.selector).toBeVisible();
    const current = await page.request.get('/api/me/contexts', { headers });
    expect(current.ok()).toBeTruthy();
    const initial: AvailableContexts = await current.json();
    await use({ headers, initial });
  },
});

export { expect };
