
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

const credentialDiagnostics =
  process.env.CREDENTIAL_DIAGNOSTICS === 'true';

export default defineConfig({

  testDir: './tests',

  fullyParallel: true,

  forbidOnly: !!process.env.CI,

  retries: process.env.CI ? 2 : 0,

  workers: process.env.CI ? 1 : undefined,

  timeout: 60000,

  expect: {
    timeout: 10000,
  },

  reporter: credentialDiagnostics
    ? [['list']]
    : process.env.CI
      ? [['blob']]
      : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: process.env.BASE_URL,

    headless: true,

    trace: credentialDiagnostics ? 'off' : 'on-first-retry',

    screenshot: credentialDiagnostics ? 'off' : 'only-on-failure',

    video: 'off',

    actionTimeout: 15000,

    navigationTimeout: 30000,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

});

