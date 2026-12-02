import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';

if (existsSync('.env.chain')) process.loadEnvFile('.env.chain');
if (!process.env.CHAIN_BASE_URL || !process.env.CHAIN_PASSWORD) {
  throw new Error('Cần CHAIN_BASE_URL và CHAIN_PASSWORD trong .env.chain hoặc môi trường chạy.');
}

export default defineConfig({
  testDir: './tests/chain',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60000,
  expect: { timeout: 10000 },
  forbidOnly: !!process.env.CI,
  outputDir: './test-results/chain',
  reporter: process.argv.includes('--list')
    ? [['list']]
    : [['list'], ['html', { outputFolder: 'playwright-report/chain', open: 'never' }]],
  use: {
    baseURL: process.env.CHAIN_BASE_URL,
    screenshot: 'only-on-failure',
    trace: 'off',
    video: 'off',
  },
  projects: [{ name: 'chain-chromium', use: { ...devices['Desktop Chrome'] } }],
});
