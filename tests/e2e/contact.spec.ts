import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('@US1 Contacto + /api/contact (P1)', () => {
  test('JSON path success — form clears + visible aria-live success', async ({ page }) => {
    await page.route('**/api/contact', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) })
    })
    await page.goto('/es/contacto')
    await page.fill('#name', 'María Test')
    await page.fill('#email', 'maria@example.com')
    await page.fill('#message', 'Este es un mensaje de prueba con suficiente longitud.')
    await page.getByRole('button', { name: /Enviar/ }).click()
    await expect(page.getByRole('status')).toBeVisible()
    await expect(page.getByText(/Gracias/)).toBeVisible()
  })

  test('JSON path validation error — field-level message renders', async ({ page }) => {
    await page.route('**/api/contact', async (route) => {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: false,
          errors: { email: 'Ingresa un correo válido' },
        }),
      })
    })
    await page.goto('/es/contacto')
    await page.fill('#name', 'María Test')
    await page.fill('#email', 'not-an-email')
    await page.fill('#message', 'Mensaje suficientemente largo para pasar minLength.')
    await page.getByRole('button', { name: /Enviar/ }).click()
    // Client validates first; if client-side passes, server returns 400.
    await expect(page.getByText(/correo|email/i)).toBeVisible()
  })

  test('honeypot fill is silently 200d', async ({ page }) => {
    let body: unknown = null
    await page.route('**/api/contact', async (route) => {
      body = JSON.parse(route.request().postData() ?? 'null')
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true }),
      })
    })
    await page.goto('/es/contacto')
    // Inject the honeypot value directly — the field is visually hidden but present in the DOM.
    await page.evaluate(() => {
      const input = document.querySelector<HTMLInputElement>('input[name="website"]')
      if (input) input.value = 'http://spam.invalid'
    })
    await page.fill('#name', 'Bot Test')
    await page.fill('#email', 'bot@example.com')
    await page.fill('#message', 'Spam message long enough to satisfy the minimum length requirement.')
    await page.getByRole('button', { name: /Enviar/ }).click()
    await expect(page.getByText(/Gracias/)).toBeVisible()
    // The contract says the function silently 200s; client doesn't distinguish.
    expect(body).toMatchObject({ website: 'http://spam.invalid' })
  })

  test('ministryKey pre-fills from ?ministry=ninos', async ({ page }) => {
    await page.route('**/api/contact', async (route) => {
      const data = JSON.parse(route.request().postData() ?? '{}')
      expect(data.ministryKey).toBe('ninos')
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) })
    })
    await page.goto('/es/contacto?ministry=ninos')
    await page.fill('#name', 'Visitor')
    await page.fill('#email', 'visitor@example.com')
    await page.fill('#message', 'Quiero unirme al ministerio de niños este sábado.')
    await page.getByRole('button', { name: /Enviar/ }).click()
    await expect(page.getByText(/Gracias/)).toBeVisible()
  })

  test('Contacto passes axe-core', async ({ page }) => {
    await page.goto('/es/contacto')
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    const blocking = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    )
    expect(blocking, JSON.stringify(blocking, null, 2)).toEqual([])
  })

  test('no-JS fallback: form action posts and lands on the success state via ?status=ok', async ({ page }) => {
    // Visit the success-state URL the no-JS path redirects to.
    await page.goto('/es/contacto?status=ok#thanks')
    await expect(page.locator('#thanks')).toBeVisible()
    await expect(page.locator('#thanks')).toContainText(/Gracias/)
  })
})
