// tests/examples/homepage.spec.js
const { test, expect } = require('@playwright/test');

test.describe('Homepage Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('exemplu test homepage', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await expect(page).toHaveTitle(/My App/i);
  });

  test('verifică elementele principale', async ({ page }) => {
    // Verifică header-ul
    await expect(page.locator('header')).toBeVisible();
    
    // Verifică navigation
    await expect(page.locator('nav')).toBeVisible();
    
    // Verifică conținutul principal
    await expect(page.locator('main')).toBeVisible();
    
    // Verifică footer-ul
    await expect(page.locator('footer')).toBeVisible();
  });

  test('testează link-urile de navigare', async ({ page }) => {
    // Click pe link-ul About
    await page.click('a[href*="about"]');
    await expect(page.url()).toContain('about');
    
    // Întoarce-te la homepage
    await page.click('a[href*="/"]');
    await expect(page.url()).toBe('http://localhost:3000/');
  });

  test('verifică responsive design', async ({ page }) => {
    // Testează pe mobile
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('body')).toBeVisible();
    
    // Testează pe tablet
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.locator('body')).toBeVisible();
    
    // Testează pe desktop
    await page.setViewportSize({ width: 1920, height: 1080 });
    await expect(page.locator('body')).toBeVisible();
  });

  test('verifică performanța paginii', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;
    
    // Pagina ar trebui să se încarce în mai puțin de 3 secunde
    expect(loadTime).toBeLessThan(3000);
  });

  test('verifică accesibilitatea de bază', async ({ page }) => {
    // Verifică că există un title
    const title = await page.textContent('title');
    expect(title).toBeTruthy();
    
    // Verifică că există heading-uri
    const h1Count = await page.locator('h1').count();
    expect(h1Count).toBeGreaterThan(0);
    
    // Verifică că imaginile au atribut alt
    const images = await page.locator('img').all();
    for (const img of images) {
      const alt = await img.getAttribute('alt');
      expect(alt).toBeTruthy();
    }
  });
});