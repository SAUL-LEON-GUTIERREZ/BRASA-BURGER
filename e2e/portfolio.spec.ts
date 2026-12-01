import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const output = 'docs/screenshots';
const views = [
  { name: 'inicio', route: '/#/', path: '/' },
  { name: 'carta', route: '/#/menu', path: '/menu' },
  { name: 'administracion', route: '/#/admin', path: '/admin' },
  { name: 'cocina', route: '/#/kds', path: '/kds' },
];

for (const viewport of [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
]) {
  for (const view of views) {
    test(`Portafolio: ${view.name} ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(view.route);
      await expect(page.locator('#root')).toBeVisible();
      await expect(page).toHaveURL(new RegExp('#' + view.path + '$'));
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(Array.from(document.images).filter(img => img.loading !== 'lazy').map(img => img.decode().catch(() => {})));
      });
      await mkdir(output, { recursive: true });
      await page.screenshot({ path: `${output}/${view.name}-${viewport.name}.png`, animations: 'disabled' });
    });
  }
}
