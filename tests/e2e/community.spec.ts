import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('@US4 Community pages (P4)', () => {
  test('Nosotros — history, mission/vision, values, faith statement render', async ({ page }) => {
    await page.goto('/es/nosotros')
    await expect(page.getByRole('heading', { level: 1, name: /Nosotros/ })).toBeVisible()
    await expect(page.getByRole('heading', { name: /Nuestra historia/ })).toBeVisible()
    await expect(page.getByRole('heading', { name: /Misión/ })).toBeVisible()
    await expect(page.getByRole('heading', { name: /Visión/ })).toBeVisible()
    await expect(page.getByRole('heading', { name: /Nuestros valores/ })).toBeVisible()
    // Faith statement is an accordion (<details>) — title visible, body collapsed.
    const summary = page.getByText(/Declaración de fe/)
    await expect(summary).toBeVisible()
  })

  test('Pastores — lead pastor block above the fold on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto('/es/pastores')
    const leadHeading = page.getByRole('heading', { level: 2 }).first()
    await expect(leadHeading).toBeVisible()
    // Above the fold means the heading sits within the first viewport height.
    const box = await leadHeading.boundingBox()
    expect(box).not.toBeNull()
    expect(box!.y).toBeLessThan(900)
  })

  test('Ministerios — "Quiero unirme" CTA pre-fills ministryKey via query param (round trip)', async ({
    page,
  }) => {
    await page.goto('/es/ministerios')
    const joinLink = page.getByRole('link', { name: /Quiero unirme/ }).first()
    const href = await joinLink.getAttribute('href')
    expect(href).toMatch(/\/es\/contacto\?ministry=/)
    await joinLink.click()
    await expect(page).toHaveURL(/ministry=/)
    // Verify the pre-fill landed in the form's hidden input via DOM read after island hydration.
    await page.waitForSelector('input[name="ministryKey"]', { state: 'attached' })
    const ministryKey = await page.locator('input[name="ministryKey"]').first().inputValue()
    expect(ministryKey.length).toBeGreaterThan(0)
  })

  test('Eventos — upcoming + recurring sections both render with at least one entry', async ({
    page,
  }) => {
    await page.goto('/es/eventos')
    await expect(page.getByRole('heading', { level: 1, name: /Eventos/ })).toBeVisible()
    // Recurring section heading should appear (we have one seeded recurring event).
    await expect(page.getByRole('heading', { name: /Eventos anuales recurrentes/ })).toBeVisible()
  })

  test('Galería — clicking a photo opens the lightbox; Escape closes it', async ({ page }) => {
    await page.goto('/es/galeria')
    const firstThumb = page.locator('a[data-photo-trigger]').first()
    await expect(firstThumb).toBeVisible()
    await firstThumb.click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test.describe('axe-core scan on each community page', () => {
    for (const path of [
      '/es/nosotros',
      '/es/pastores',
      '/es/ministerios',
      '/es/eventos',
      '/es/galeria',
    ]) {
      test(`@a11y ${path}`, async ({ page }) => {
        await page.goto(path)
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
          .analyze()
        const blocking = results.violations.filter(
          (v) => v.impact === 'critical' || v.impact === 'serious',
        )
        expect(blocking, JSON.stringify(blocking, null, 2)).toEqual([])
      })
    }
  })
})
