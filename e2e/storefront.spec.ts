import { expect, test } from '@playwright/test';

test.describe('BRASA BURGER E2E Flujo Completo', () => {
  test('permite navegar, agregar producto, completar checkout demo y ver en KDS', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('BRASA BURGER').first()).toBeVisible();

    // Ir a la carta
    await page.getByRole('link', { name: /Carta/i }).first().click();
    await expect(page).toHaveURL(/#\/menu/);

    // Agregar primer producto al carrito
    await page.getByRole('button', { name: /Agregar/i }).first().click();

    // Abrir carrito
    await page.getByRole('button', { name: /Abrir carrito/i }).click();
    await expect(page.getByText('Tu Pedido')).toBeVisible();

    // Ir a checkout
    await page.getByRole('button', { name: /Continuar al pago/i }).click();
    await expect(page).toHaveURL(/#\/checkout/);

    // Confirmar pedido demostrativo
    await page.getByRole('button', { name: /Confirmar pedido demostrativo/i }).click();
    await expect(page).toHaveURL(/#\/pedido\//);
    await expect(page.getByText(/Pedido BB-/)).toBeVisible();

    // Verificar en KDS
    await page.goto('/#/kds');
    await expect(page.getByText(/Pantalla de Cocina \(KDS\)/)).toBeVisible();
  });
});
