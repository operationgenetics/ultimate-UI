/**
 * Playwright configuration for Filebase IPFS CID UI testing.
 * 
 * Tests the obscura-ui on IPFS path gateways (Filebase) with:
 * - MetaMask injected wallet (mock EIP-1193 provider)
 * - No wallet (baseline UX)
 * - Desktop (1366x768) and mobile (390x844) viewports
 */

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './playwright',
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },
  fullyParallel: true,
  workers: process.env.CI ? 1 : 4,
  reporter: [['html'], ['list']],
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    viewport: null, // Set per test
    headless: true,
    // CSP is strict on Filebase gateways, so we need to allow the injected provider
    actionTimeout: 15_000,
  },
  projects: [
    {
      name: 'Chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1366, height: 768 },
      },
    },
    {
      name: 'Mobile Chrome',
      use: {
        ...devices['Pixel 2'],
        viewport: { width: 390, height: 844 },
      },
    },
  ],
});
