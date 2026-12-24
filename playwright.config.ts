import { defineConfig, devices } from '@playwright/test';

/**
 * Testler üretilmiş siteyi (out/) açar; önce `npm run build` gerekir.
 *   npm test                     hepsi
 *   npx playwright test gezinme  tek dosya
 */
const PORT = 4322;
const gpu = process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--enable-unsafe-swiftshader'];

const chrome = { ...devices['Desktop Chrome'], launchOptions: { args: gpu } };

export default defineConfig({
  testDir: 'tests',
  outputDir: 'reports/test-results',
  reporter: [['list'], ['json', { outputFile: 'reports/test.json' }]],
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  timeout: 45_000,
  use: { baseURL: `http://localhost:${PORT}`, locale: 'tr-TR', trace: 'off' },
  webServer: { command: `node scripts/serve.mjs out ${PORT}`, url: `http://localhost:${PORT}`, reuseExistingServer: true },
  projects: [
    { name: 'chromium', use: { ...chrome, viewport: { width: 1440, height: 900 } }, testIgnore: /tarayicilar/ },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } }, testMatch: /tarayicilar|sekiller/ },
    { name: 'safari', use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } }, testMatch: /tarayicilar|sekiller/ },
    { name: 'iphone', use: { ...devices['iPhone 14'] }, testMatch: /tarayicilar|sekiller/ },
  ],
});
