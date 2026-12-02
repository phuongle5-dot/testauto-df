import { expect, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export interface WorkContext {
  mode: 'CLINIC' | 'CHAIN';
  clinic_id?: number;
}

export interface AvailableContexts {
  tenantId: number;
  chainAvailable: boolean;
  clinics: Array<{ id: number; name: string; code: string; status: string }>;
  selected: WorkContext;
}

export class ChainContextPage extends BasePage {
  readonly selector;

  constructor(page: Page) {
    super(page);
    this.selector = page.getByRole('combobox', { name: 'Chọn phòng khám', exact: true });
  }

  async selectClinic(name: string): Promise<void> {
    if ((await this.selector.innerText()).trim() === name) return;
    const previousId = await this.page.evaluate(() => localStorage.getItem('dcm-clinic-id'));
    const updated = this.page.waitForResponse(response =>
      new URL(response.url()).pathname === '/api/me/contexts' && response.status() === 200 &&
      response.request().headers()['x-clinic-id'] !== previousId &&
      !!response.request().headers()['x-clinic-id']);
    await this.selector.click();
    await this.page.getByRole('option', { name, exact: true }).click();
    const response = await updated;
    const verified = await this.page.request.get('/api/me/contexts', { headers: await response.request().allHeaders() });
    expect(verified.ok()).toBeTruthy();
    const contexts: AvailableContexts = await verified.json();
    const clinic = contexts.clinics.find(item => item.name === name);
    expect(clinic, `Cơ sở ${name} phải thuộc quyền của phiên đăng nhập`).toBeDefined();
    expect(contexts.selected).toEqual({ mode: 'CLINIC', clinic_id: clinic!.id });
    await expect(this.selector).toHaveText(name);
  }

  async clinicOptions(): Promise<string[]> {
    await this.selector.click();
    const list = this.page.getByRole('listbox');
    await expect(list).toBeVisible();
    const names = await list.getByRole('option').allTextContents();
    await this.page.keyboard.press('Escape');
    return names.map(name => name.trim());
  }
}
