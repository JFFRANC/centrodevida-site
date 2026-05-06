import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('@US1 Servicios y Horarios (P1)', () => {
  test('renders all seeded services on mobile (cards) and desktop (table)', async ({ page }) => {
    // Mobile cards
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/es/servicios')
    await expect(page.getByText(/Servicio dominical/)).toBeVisible()
    await expect(page.getByText(/Reunión de oración/)).toBeVisible()

    // Desktop table
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.reload()
    await expect(page.getByRole('table')).toBeVisible()
    await expect(
      page.getByRole('cell', { name: /Servicio dominical/ }),
    ).toBeVisible()
  })

  test('"qué esperar" guide renders the practical sub-sections', async ({ page }) => {
    await page.goto('/es/servicios')
    const heading = page.getByRole('heading', { level: 2, name: /Qué esperar/i })
    await expect(heading).toBeVisible()
    const guide = page.getByText(/Llegada/)
    await expect(guide).toBeVisible()
    await expect(page.getByText(/Estacionamiento/)).toBeVisible()
  })

  test('live-stream block falls back gracefully when liveStreamUrl missing', async ({ page }) => {
    await page.goto('/es/servicios')
    // The placeholder site/info.json has no liveStreamUrl, so the fallback message must show.
    await expect(page.getByText(/Próximamente/)).toBeVisible()
  })

  test('Servicios passes axe-core', async ({ page }) => {
    await page.goto('/es/servicios')
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    const blocking = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    )
    expect(blocking, JSON.stringify(blocking, null, 2)).toEqual([])
  })
})
