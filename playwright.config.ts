
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

const credentialDiagnostics =
  process.env.CREDENTIAL_DIAGNOSTICS === 'true';
const captureFailureArtifacts =
  !process.env.CI && !credentialDiagnostics;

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

    trace: captureFailureArtifacts ? 'on-first-retry' : 'off',

    screenshot: captureFailureArtifacts ? 'only-on-failure' : 'off',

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

