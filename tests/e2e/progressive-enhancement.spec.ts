import { test, expect } from '@playwright/test'

// Run only in the chromium-no-js Playwright project (SC-010).
test.describe('@US1 SC-010 — primary content renders without JavaScript', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'no-JS suite is chromium-only')

  test('Home renders church name + welcome + at least one service time without JS', async ({ page }) => {
    await page.goto('/es/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByText(/Domingo|Servicio/i)).toBeVisible()
    // Footer reachable.
    await expect(page.getByRole('contentinfo')).toContainText('Brenham')
  })

  test('Servicios renders the service list without JS', async ({ page }) => {
    await page.goto('/es/servicios')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByText(/Servicio dominical/)).toBeVisible()
    await expect(page.getByText(/Reunión de oración/)).toBeVisible()
  })

  test('Contacto renders the form fields, address, and direct map link without JS', async ({ page }) => {
    await page.goto('/es/contacto')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    // Form is server-rendered as a real <form action="/api/contact">.
    const form = page.locator('form[action="/api/contact"]')
    await expect(form).toBeVisible()
    await expect(form.locator('input#name')).toBeVisible()
    await expect(form.locator('input#email')).toBeVisible()
    await expect(form.locator('textarea#message')).toBeVisible()
    // Address surfaces inside the page (not just the map iframe).
    await expect(page.getByText('Brenham').first()).toBeVisible()
    // Direct Google Maps link is always present (works without JS).
    await expect(page.getByRole('link', { name: /Abrir en Google Maps/ })).toBeVisible()
  })
})
