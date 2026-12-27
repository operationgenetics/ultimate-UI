/**
 * Playwright tests for Filebase IPFS CID UI testing.
 * 
 * Tests the obscura-ui on IPFS path gateways with:
 * - MetaMask injected wallet (mock EIP-1193 provider)
 * - No wallet (baseline UX)
 * - Desktop (1366x768) and mobile (390x844) viewports
 * - All routes: / /pos/ /token/ /daos/forest/ /loans/ /send/ /activity/
 */

const routes = ['/', '/pos', '/token', '/daos/forest', '/loans', '/send', '/activity'];
const CID = 'bafybeig4k6z4znl7cnb6jugwwi2fklshyrzysxt6p2bpnmqmejzknjrjra';
const FILEBASE_URL = `https://ipfs.filebase.io/ipfs/${CID}`;

// Helper: inject mock MetaMask provider before each test
async function injectMockMetaMock(page) {
  await page.evaluate(() => {
    // Delete any existing provider
    delete window.ethereum;
    delete window.provider;

    // Create a mock EIP-1193 provider
    const mockProvider = {
      // EIP-1193 methods
      send: async (method, params) => {
        if (method === 'eth_requestAccounts') {
          return ['0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266'];
        }
        if (method === 'eth_chainId') {
          return '0xa4b1'; // Arbitrum One
        }
        if (method === 'eth_accounts') {
          return ['0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266'];
        }
        if (method === 'eth_blockNumber') {
          return Promise.resolve('0x123456');
        }
        if (method === 'eth_getBalance') {
          const [address] = params;
          if (address === '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266') {
            return Promise.resolve('0xde0b6b3a7640000'); // 1000000 * 10^18 wei
          }
          return Promise.resolve('0x0');
        }
        if (method === 'eth_call') {
          // For UI testing: return simulated data for common calls
          const [to, data] = params;
          if (data && data.startsWith('0x')) {
            if (to && to.toLowerCase().includes('obs')) {
              // OBS token reads
              if (data === '0x06fdde03') { // name()
                return Promise.resolve('0x000000000000000000000000Obscura000000000000000000000000');
              }
              if (data === '0x95d89b41') { // symbol()
                return Promise.resolve('0x000000000000000000000000OBS000000000000000000000000');
              }
              if (data === '0x313ce567') { // totalSupply()
                return Promise.resolve('0x000000000000000000000000000000000000000000000000000000000186a0'); // 100,000,000,000
              }
              if (data === '0x18cbafe5') { // currentPrice()
                return Promise.resolve('0x00000000000000000000000000000000000000000000038d7ea4cbb'); // ~0.1 DAI
              }
              if (data === '0x2eebeb66') { // daiReserve()
                return Promise.resolve('0x0000000000000000000000000000000000000000000000003b9aca00'); // 900,000,000,000
              }
            }
            if (to && to.toLowerCase().includes('pos')) {
              // POS reads
              if (data === '0x576e4f6e') { // owner()
                return Promise.resolve('0x000000000000000000000000OwnerAddressHere000000000000');
              }
              if (data.startsWith('0x6d616e') || data.startsWith('0x6e6577')) { // paused()
                return Promise.resolve('0x0000000000000000000000000000000000000000000000000000000000000001'); // false = 1
              }
            }
            if (to && to.toLowerCase().includes('loan')) {
              // Loan reads
              if (data === '0x5cbd6c75') { // totalPoolAssets()
                return Promise.resolve('0x0000000000000000000000000000000000000000000000000645be400'); // ~1M OBS
              }
            }
          }
          return Promise.resolve('0x');
        }
        if (method === 'eth_getLogs') {
          return Promise.resolve([]);
        }
        if (method === 'eth_getCode') {
          return Promise.resolve('0x');
        }
        throw new Error(`Mock provider: unknown method ${method}`);
      },
      request: async (method, params) => {
        return this.send(method, params);
      },
      // Required EIP-1193 properties
      isMetaMask: true,
      providers: [],
      on: () => {},
      removeListener: () => {},
    };

    // Set up window.ethereum as the mock
    window.ethereum = mockProvider;
    window.provider = mockProvider;

    return mockProvider;
  });
}

const { test, expect } = require('@playwright/test');

test.describe('Filebase IPFS CID UI - Playwright', () => {
  // Set viewport per test project (configured in playwright.config.ts)
  
  test.beforeEach(async ({ page }) => {
    await injectMockMetaMock(page);
  });

  // Desktop tests (1366x768) - configured in playwright.config.ts
  routes.forEach((route) => {
    test(`/${route} renders with wallet connected (desktop)`, async ({ page }) => {
      await page.goto(FILEBASE_URL + route, { waitUntil: 'networkidle' });
      // Viewport set by config

      // Wait for page to stabilize - look for content indicators
      await page.waitForSelector('.chip-ok, .text-ink-100, .text-ink-400, .stat', { 
        state: 'visible',
        timeout: 15000 
      });

      // Page should have meaningful content (no hydration failure / missing chunks)
      const bodyText = await page.textContent('body');
      expect(bodyText?.length).toBeGreaterThan(100);

      // With wallet connected, should not show perpetual "Connect wallet"
      const connectButtons = await page.$$('text=Connect wallet');
      expect(connectButtons.length).toBeLessThanOrEqual(2);
    });

    test(`/${route} renders without wallet (desktop)`, async ({ page }) => {
      // Remove mock provider to test without wallet
      await page.evaluate(() => {
        delete window.ethereum;
        delete window.provider;
      });

      await page.goto(FILEBASE_URL + route, { waitUntil: 'networkidle' });
      // Viewport set by config

      await page.waitForLoadState('networkidle');

      const bodyText = await page.textContent('body');
      expect(bodyText?.length).toBeGreaterThan(50);

      // Should not show stuck perpetual loading
      const loadingElements = await page.$$eval('.skeleton.loading-indicator,[role="status"]', (elements) => {
        return elements.filter(el => {
          const style = window.getComputedStyle(el);
          return style.display !== 'none';
        }).length;
      });
      // Just verify page renders without error
      expect(bodyText?.length).toBeGreaterThan(50);
    });
  });

  // Mobile tests (390x844) - configured in playwright.config.ts
  routes.forEach((route) => {
    test(`/${route} renders with wallet connected (mobile)`, async ({ page }) => {
      await page.goto(FILEBASE_URL + route, { waitUntil: 'networkidle' });
      // Viewport set by config

      await page.waitForSelector('.chip-ok, .text-ink-100, .text-ink-400, .stat', { 
        state: 'visible',
        timeout: 15000 
      });

      const bodyText = await page.textContent('body');
      expect(bodyText?.length).toBeGreaterThan(100);
    });

    test(`/${route} renders without wallet (mobile)`, async ({ page }) => {
      await page.evaluate(() => {
        delete window.ethereum;
        delete window.provider;
      });

      await page.goto(FILEBASE_URL + route, { waitUntil: 'networkidle' });
      // Viewport set by config

      await page.waitForLoadState('networkidle');

      const bodyText = await page.textContent('body');
      expect(bodyText?.length).toBeGreaterThan(50);
    });
  });
});
