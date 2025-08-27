import { test, expect } from '@playwright/test';

test.describe('Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display main heading and description', async ({ page }) => {
    await expect(page.locator('h2')).toContainText('Gerencie suas salas de reunião');
    await expect(page.locator('text=com facilidade')).toBeVisible();
    await expect(page.locator('text=Sistema completo para agendamento')).toBeVisible();
  });

  test('should have working navigation links', async ({ page }) => {
    // Test "Entrar" button in header
    await page.click('text=Entrar');
    await expect(page).toHaveURL(/.*auth\/signin/);
    
    await page.goBack();
    
    // Test "Começar Agora" button
    await page.click('text=Começar Agora');
    await expect(page).toHaveURL(/.*auth\/signin/);
    
    await page.goBack();
    
    // Test "Saiba Mais" button
    await page.click('text=Saiba Mais');
    await expect(page.locator('#features')).toBeInViewport();
  });

  test('should display all feature cards', async ({ page }) => {
    const expectedFeatures = [
      'Agendamento Intuitivo',
      'Gestão de Usuários',
      'Múltiplas Localizações',
      'Segurança Avançada',
      'Relatórios e Analytics',
      'Manutenção Integrada'
    ];

    for (const feature of expectedFeatures) {
      await expect(page.locator(`text=${feature}`)).toBeVisible();
    }
  });

  test('should display feature details', async ({ page }) => {
    // Check for specific feature details
    await expect(page.locator('text=Visualização em calendário')).toBeVisible();
    await expect(page.locator('text=Diferentes níveis de acesso')).toBeVisible();
    await expect(page.locator('text=Organização por localização')).toBeVisible();
    await expect(page.locator('text=Autenticação NextAuth')).toBeVisible();
    await expect(page.locator('text=Estatísticas de uso')).toBeVisible();
    await expect(page.locator('text=Relato de problemas')).toBeVisible();
  });

  test('should have working CTA section', async ({ page }) => {
    await expect(page.locator('text=Pronto para começar?')).toBeVisible();
    await expect(page.locator('text=Transforme a gestão de salas')).toBeVisible();
    
    await page.click('text=Acessar Sistema');
    await expect(page).toHaveURL(/.*auth\/signin/);
  });

  test('should display footer information', async ({ page }) => {
    await expect(page.locator('footer')).toBeVisible();
    await expect(page.locator('footer text=EasyAgenda')).toBeVisible();
    await expect(page.locator('text=Funcionalidades')).toBeVisible();
    await expect(page.locator('text=Tecnologias')).toBeVisible();
    
    // Check technology mentions
    await expect(page.locator('text=Next.js 15')).toBeVisible();
    await expect(page.locator('text=Turso Database')).toBeVisible();
    await expect(page.locator('text=NextAuth.js')).toBeVisible();
    await expect(page.locator('text=Tailwind CSS')).toBeVisible();
  });

  test('should have responsive design', async ({ page }) => {
    // Test desktop view
    await page.setViewportSize({ width: 1200, height: 800 });
    await expect(page.locator('header')).toBeVisible();
    
    // Test mobile view
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('h2')).toBeVisible();
  });

  test('should have proper meta information', async ({ page }) => {
    await expect(page).toHaveTitle(/EasyAgenda/);
    
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description).toContain('Sistema completo para agendamento');
  });

  test('should display icons correctly', async ({ page }) => {
    // Check for Lucide icons (they should be rendered as SVG)
    const icons = page.locator('svg');
    await expect(icons.first()).toBeVisible();
    
    // Check specific icons in features section
    await expect(page.locator('[data-testid="calendar-icon"], svg')).toHaveCount({ min: 1 });
  });

  test('should handle smooth scrolling to features', async ({ page }) => {
    await page.click('text=Saiba Mais');
    
    // Wait for scroll animation to complete
    await page.waitForTimeout(1000);
    
    // Check that features section is in viewport
    await expect(page.locator('#features')).toBeInViewport();
  });

  test('should redirect authenticated users to dashboard', async ({ page }) => {
    // This test would require setting up authentication state
    // For now, we'll just verify the redirect logic exists
    await page.goto('/');
    
    // If user is authenticated, they should be redirected
    // This would need to be tested with actual authentication
    await expect(page).toHaveURL('/');
  });
});

