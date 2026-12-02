import type { BrowserContext, Page } from '@playwright/test';
import { test as base, expect } from './test.fixture';
import { CHAIN, type ChainRole } from '../constants/chain.constant';
import { ChainContextPage, type AvailableContexts } from '../pages/chain-context.page';
import { LoginPage } from '../pages/login.page';
import { StaffPage } from '../pages/staff.page';

type ChainSession = { headers: Record<string, string>; initial: AvailableContexts };
type SavedChainAuth = {
  storageState: Awaited<ReturnType<BrowserContext['storageState']>>;
  session: ChainSession;
};

async function loginToChain(
  page: Page, loginPage: LoginPage, chainContext: ChainContextPage, role: ChainRole,
): Promise<ChainSession> {
  await loginPage.open();
  const [response] = await Promise.all([
    page.waitForResponse(response =>
      new URL(response.url()).pathname === '/api/me/contexts' && response.status() === 200),
    loginPage.login(CHAIN.clinicCode, CHAIN.accounts[role], CHAIN.password),
  ]);
  const { authorization } = await response.request().allHeaders();
  expect(authorization, 'Phiên đăng nhập phải có Authorization').toBeTruthy();
  await expect(chainContext.selector).toBeVisible();
  const headers = { authorization };
  const current = await page.request.get('/api/me/contexts', { headers });
  expect(current.ok()).toBeTruthy();
  const initial: AvailableContexts = await current.json();
  return { headers, initial };
}

export const test = base.extend<{
  chainRole: ChainRole;
  reuseChainAuth: boolean;
  savedChainAuth: SavedChainAuth | undefined;
  chainContext: ChainContextPage;
  staffPage: StaffPage;
  chainSession: ChainSession;
}, {
  chainAuthForRole: (role: ChainRole) => Promise<SavedChainAuth>;
}>({
  chainRole: ['admin', { option: true }],
  reuseChainAuth: [true, { option: true }],
  chainAuthForRole: [async ({ browser }, use, workerInfo) => {
    const savedByRole = new Map<ChainRole, SavedChainAuth>();

    await use(async role => {
      const saved = savedByRole.get(role);
      if (saved) return saved;

      const page = await browser.newPage({ baseURL: workerInfo.project.use.baseURL });
      try {
        const session = await loginToChain(page, new LoginPage(page), new ChainContextPage(page), role);
        const auth = { session, storageState: await page.context().storageState() };
        savedByRole.set(role, auth);
        return auth;
      } finally {
        await page.close();
      }
    });
  }, { scope: 'worker' }],
  savedChainAuth: async ({ chainAuthForRole, chainRole, reuseChainAuth }, use) => {
    await use(reuseChainAuth ? await chainAuthForRole(chainRole) : undefined);
  },
  storageState: async ({ storageState, savedChainAuth }, use) => {
    await use(savedChainAuth?.storageState ?? storageState);
  },
  chainContext: async ({ page }, use) => { await use(new ChainContextPage(page)); },
  staffPage: async ({ page }, use) => { await use(new StaffPage(page)); },
  chainSession: async ({ page, loginPage, chainRole, chainContext, savedChainAuth }, use) => {
    await use(savedChainAuth?.session ?? await loginToChain(page, loginPage, chainContext, chainRole));
  },
});

export { expect };
