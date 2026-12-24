import { defineConfig, devices } from '@playwright/test';

// Port is configurable so tests never attach to an unrelated app already using 3000.
const port = Number(process.env.E2E_PORT ?? 3000);
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  use: { baseURL, trace: 'on-first-retry' },
  webServer: {
    command: `npx next build && npx next start -p ${port}`, // dev blocks 127.0.0.1 hydration
    timeout: 120_000,
    url: `${baseURL}/api/health`,
    env: { OPENAI_API_KEY: '' },
    reuseExistingServer: false
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } }
  ]
});
