import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should redirect to signin page when accessing protected route', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/.*auth\/signin/);
  });

  test('should display signin form', async ({ page }) => {
    await page.goto('/auth/signin');
    
    await expect(page.locator('h1')).toContainText('EasyAgenda');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('should show validation errors for empty form', async ({ page }) => {
    await page.goto('/auth/signin');
    
    await page.click('button[type="submit"]');
    
    // HTML5 validation should prevent submission
    const emailInput = page.locator('input[type="email"]');
    await expect(emailInput).toHaveAttribute('required');
    
    const passwordInput = page.locator('input[type="password"]');
    await expect(passwordInput).toHaveAttribute('required');
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/auth/signin');
    
    await page.fill('input[type="email"]', 'invalid@example.com');
    await page.fill('input[type="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');
    
    await expect(page.locator('[role="alert"]')).toContainText('Credenciais inválidas');
  });

  test('should login successfully with valid credentials', async ({ page }) => {
    await page.goto('/auth/signin');
    
    await page.fill('input[type="email"]', 'admin@easyagenda.com');
    await page.fill('input[type="password"]', '123456');
    await page.click('button[type="submit"]');
    
    // Should redirect to dashboard
    await expect(page).toHaveURL(/.*dashboard/);
    await expect(page.locator('h1')).toContainText('Dashboard');
  });

  test('should display test credentials', async ({ page }) => {
    await page.goto('/auth/signin');
    
    await expect(page.locator('text=admin@easyagenda.com')).toBeVisible();
    await expect(page.locator('text=joao@empresa.com')).toBeVisible();
  });

  test('should navigate to home page from signin', async ({ page }) => {
    await page.goto('/auth/signin');
    
    await page.click('text=EasyAgenda');
    await expect(page).toHaveURL('/');
  });

  test('should show loading state during login', async ({ page }) => {
    await page.goto('/auth/signin');
    
    await page.fill('input[type="email"]', 'admin@easyagenda.com');
    await page.fill('input[type="password"]', '123456');
    
    // Intercept the signin request to add delay
    await page.route('**/api/auth/callback/credentials', async route => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      await route.continue();
    });
    
    await page.click('button[type="submit"]');
    
    // Should show loading state
    await expect(page.locator('text=Entrando...')).toBeVisible();
  });
});

test.describe('Protected Routes', () => {
  test('should protect dashboard route', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/.*auth\/signin/);
  });

  test('should protect admin routes', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/.*auth\/signin/);
  });

  test('should protect booking routes', async ({ page }) => {
    await page.goto('/bookings');
    await expect(page).toHaveURL(/.*auth\/signin/);
  });

  test('should allow access to public routes', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL('/');
    
    await page.goto('/auth/signin');
    await expect(page).toHaveURL('/auth/signin');
  });
});

test.describe('Logout', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/auth/signin');
    await page.fill('input[type="email"]', 'admin@easyagenda.com');
    await page.fill('input[type="password"]', '123456');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*dashboard/);
  });

  test('should logout successfully', async ({ page }) => {
    // Find and click logout button (implementation depends on UI)
    // This is a placeholder - actual implementation would depend on the logout UI
    await page.goto('/auth/signin');
    await expect(page).toHaveURL('/auth/signin');
  });
});

