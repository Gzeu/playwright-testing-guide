// tests/utils/helpers.js

/**
 * Helper class pentru autentificare
 */
class AuthHelper {
  /**
   * Autentificare utilizator
   * @param {Page} page - Pagina Playwright
   * @param {string} email - Email utilizator
   * @param {string} password - Parola utilizator
   */
  static async login(page, email = 'test@example.com', password = 'password123') {
    await page.goto('/login');
    await page.fill('[data-testid="email"]', email);
    await page.fill('[data-testid="password"]', password);
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard');
  }

  /**
   * Deautentificare utilizator
   * @param {Page} page - Pagina Playwright
   */
  static async logout(page) {
    await page.click('[data-testid="user-menu"]');
    await page.click('[data-testid="logout"]');
    await page.waitForURL('/login');
  }

  /**
   * Verifică dacă utilizatorul este autentificat
   * @param {Page} page - Pagina Playwright
   * @returns {boolean}
   */
  static async isLoggedIn(page) {
    try {
      await page.locator('[data-testid="user-menu"]').waitFor({ timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Helper class pentru date de test
 */
class DataHelper {
  /**
   * Generează utilizator fake pentru teste
   * @returns {Object} Obiect cu datele utilizatorului
   */
  static generateUser() {
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substr(2, 9);
    
    return {
      email: `test${timestamp}@example.com`,
      name: `Test User ${randomId}`,
      password: 'TestPassword123!',
      firstName: `Test${randomId}`,
      lastName: `User${timestamp}`,
      phone: `+4074${Math.floor(Math.random() * 10000000)}`
    };
  }

  /**
   * Așteaptă răspuns API
   * @param {Page} page - Pagina Playwright
   * @param {string} url - URL-ul API-ului de așteptat
   * @returns {Response} Răspunsul API-ului
   */
  static async waitForApiResponse(page, url) {
    return await page.waitForResponse(response => 
      response.url().includes(url) && response.status() === 200
    );
  }

  /**
   * Mock răspuns API
   * @param {Page} page - Pagina Playwright
   * @param {string} url - URL-ul de interceptat
   * @param {Object} data - Datele de returnat
   */
  static async mockApiResponse(page, url, data) {
    await page.route(url, route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(data)
      });
    });
  }

  /**
   * Mock eroare API
   * @param {Page} page - Pagina Playwright
   * @param {string} url - URL-ul de interceptat
   * @param {number} status - Status code eroare
   * @param {string} message - Mesajul de eroare
   */
  static async mockApiError(page, url, status = 500, message = 'Server Error') {
    await page.route(url, route => {
      route.fulfill({
        status: status,
        contentType: 'application/json',
        body: JSON.stringify({ error: message })
      });
    });
  }
}

/**
 * Helper class pentru Web3/Blockchain
 */
class Web3Helper {
  /**
   * Mock MetaMask wallet
   * @param {Page} page - Pagina Playwright
   * @param {string} address - Adresa wallet-ului
   * @param {string} chainId - Chain ID (default: 0x1 pentru Ethereum Mainnet)
   */
  static async mockMetaMask(page, address = '0x742d35Cc6634C0532925a3b8D098408e9179b7e2', chainId = '0x1') {
    await page.addInitScript((mockAddress, mockChainId) => {
      window.ethereum = {
        isMetaMask: true,
        selectedAddress: mockAddress,
        chainId: mockChainId,
        request: async ({ method, params }) => {
          switch (method) {
            case 'eth_requestAccounts':
              return [mockAddress];
            case 'eth_accounts':
              return [mockAddress];
            case 'eth_chainId':
              return mockChainId;
            case 'personal_sign':
              return '0x' + '0'.repeat(130); // Mock signature
            case 'eth_sendTransaction':
              return '0x' + Math.random().toString(16).substr(2, 64); // Mock tx hash
            default:
              throw new Error(`Unsupported method: ${method}`);
          }
        },
        on: (event, callback) => {},
        removeListener: (event, callback) => {}
      };
    }, address, chainId);
  }

  /**
   * Mock MultiversX wallet
   * @param {Page} page - Pagina Playwright
   * @param {string} address - Adresa wallet-ului MVX
   */
  static async mockMultiversXWallet(page, address = 'erd1qyu5wthldzr8wx5c9ucg8kjagg0jfs53s8nr3zpz3hypefsdd8ssycr6th') {
    await page.addInitScript((mockAddress) => {
      window.elrondWallet = {
        address: mockAddress,
        isConnected: true,
        connect: async () => ({ address: mockAddress }),
        disconnect: async () => {},
        signTransaction: async (tx) => ({ ...tx, signature: '0x' + '0'.repeat(128) })
      };
    }, address);
  }
}

/**
 * Helper class pentru performanță
 */
class PerformanceHelper {
  /**
   * Măsoară timpul de încărcare a paginii
   * @param {Page} page - Pagina Playwright
   * @param {string} url - URL-ul de testat
   * @returns {number} Timpul în milisecunde
   */
  static async measurePageLoadTime(page, url) {
    const startTime = Date.now();
    await page.goto(url);
    await page.waitForLoadState('networkidle');
    return Date.now() - startTime;
  }

  /**
   * Verifică Core Web Vitals
   * @param {Page} page - Pagina Playwright
   * @returns {Object} Metrici Web Vitals
   */
  static async getCoreWebVitals(page) {
    return await page.evaluate(() => {
      return new Promise((resolve) => {
        new PerformanceObserver((list) => {
          const vitals = {};
          
          list.getEntries().forEach((entry) => {
            if (entry.entryType === 'navigation') {
              vitals.FCP = entry.responseStart - entry.fetchStart;
              vitals.LCP = entry.loadEventEnd - entry.fetchStart;
            }
          });
          
          resolve(vitals);
        }).observe({ entryTypes: ['navigation'] });
      });
    });
  }
}

/**
 * Helper class pentru accessibility
 */
class AccessibilityHelper {
  /**
   * Verifică contrastul culorilor
   * @param {Page} page - Pagina Playwright
   * @param {string} selector - Selector CSS
   * @returns {Object} Informații despre contrast
   */
  static async checkColorContrast(page, selector) {
    return await page.evaluate((sel) => {
      const element = document.querySelector(sel);
      if (!element) return null;
      
      const styles = window.getComputedStyle(element);
      return {
        color: styles.color,
        backgroundColor: styles.backgroundColor,
        fontSize: styles.fontSize
      };
    }, selector);
  }

  /**
   * Verifică structura heading-urilor
   * @param {Page} page - Pagina Playwright
   * @returns {Array} Lista heading-urilor
   */
  static async checkHeadingStructure(page) {
    return await page.evaluate(() => {
      const headings = [];
      document.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach(h => {
        headings.push({
          level: parseInt(h.tagName[1]),
          text: h.textContent.trim(),
          hasContent: h.textContent.trim().length > 0
        });
      });
      return headings;
    });
  }
}

/**
 * Helper class pentru formulâre
 */
class FormHelper {
  /**
   * Umple un formular cu date
   * @param {Page} page - Pagina Playwright
   * @param {Object} formData - Datele formularului
   */
  static async fillForm(page, formData) {
    for (const [field, value] of Object.entries(formData)) {
      const selector = `[name="${field}"], [data-testid="${field}"], #${field}`;
      await page.fill(selector, value.toString());
    }
  }

  /**
   * Verifică validările formularului
   * @param {Page} page - Pagina Playwright
   * @param {Object} invalidData - Date invalide pentru test
   */
  static async testFormValidation(page, invalidData) {
    const results = {};
    
    for (const [field, value] of Object.entries(invalidData)) {
      await page.fill(`[name="${field}"]`, value);
      await page.blur(`[name="${field}"]`);
      
      // Verifică dacă apare mesaj de eroare
      const errorMessage = await page.locator(`[data-testid="${field}-error"]`).textContent().catch(() => null);
      results[field] = {
        value,
        hasError: !!errorMessage,
        errorMessage
      };
    }
    
    return results;
  }
}

module.exports = {
  AuthHelper,
  DataHelper,
  Web3Helper,
  PerformanceHelper,
  AccessibilityHelper,
  FormHelper
};