import { expect, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class StaffPage extends BasePage {
  readonly dialog;
  readonly searchInput;

  constructor(page: Page) {
    super(page);
    this.dialog = page.getByRole('dialog');
    this.searchInput = page.getByPlaceholder('Tìm theo email, số điện thoại, họ tên');
  }

  async open(): Promise<void> {
    await this.navigateTo('/user');
    await expect(this.searchInput).toBeVisible();
    await expect(this.page.getByRole('table')).toBeVisible();
  }

  async openCreate(): Promise<void> {
    await this.page.getByRole('button', { name: 'Thêm mới', exact: true }).click();
    await expect(this.dialog.getByPlaceholder('Họ tên', { exact: true })).toBeVisible();
  }

  async fillIdentity(name: string, email: string): Promise<void> {
    await this.dialog.getByPlaceholder('Họ tên', { exact: true }).fill(name);
    await this.dialog.getByPlaceholder('Email', { exact: true }).fill(email);
  }

  async setAssignment(index: number, clinic: string, role: string): Promise<void> {
    // The form renders gender first, then clinic/role pairs for each assignment.
    await this.dialog.getByRole('combobox').nth(1 + index * 2).click();
    await this.page.getByRole('option', { name: clinic, exact: true }).click();
    await this.dialog.getByRole('combobox').nth(2 + index * 2).click();
    await this.page.getByRole('option', { name: `${role} icon: check`, exact: true }).click();
    await this.dialog.getByPlaceholder('Họ tên', { exact: true }).click();
  }

  async submit(): Promise<void> {
    await this.dialog.getByRole('button', { name: 'Thêm mới', exact: true }).click();
  }

  async cancel(): Promise<void> {
    await this.dialog.getByRole('button', { name: 'Hủy bỏ', exact: true }).click();
    await expect(this.dialog).not.toBeVisible();
  }

  row(name: string) {
    return this.page.getByRole('row').filter({ has: this.page.getByRole('cell', { name, exact: true }) });
  }

  async search(name: string): Promise<void> {
    await this.searchInput.fill(name);
    await this.searchInput.press('Enter');
  }
}
