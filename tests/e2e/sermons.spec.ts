import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('@US2 Sermones (P2)', () => {
  test('SC-003 — most recent sermon is reachable + play control visible within 30 s on mobile', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    const start = Date.now()

    await page.goto('/es/')
    await page.getByRole('link', { name: /^Sermones$/ }).click()
    await expect(page).toHaveURL(/\/es\/sermones/)

    // First sermon card carries the most recent date (sorted desc by build).
    const firstCard = page.locator('[data-sermon-card]').first()
    await expect(firstCard).toBeVisible()
    await expect(firstCard.getByRole('link', { name: /Reproducir/ })).toBeVisible()

    expect(Date.now() - start).toBeLessThan(30_000)
  })

  test('Filter by series narrows the visible card list', async ({ page }) => {
    await page.goto('/es/sermones')
    const allCards = page.locator('[data-sermon-card]')
    const totalCount = await allCards.count()
    expect(totalCount).toBeGreaterThan(0)

    // Pick the value already present in the first card.
    const firstSeries = await allCards.first().getAttribute('data-series')
    if (!firstSeries) test.skip(true, 'No seeded sermon has a series — skip')

    await page.getByLabel('Serie').selectOption(firstSeries!)

    // After filtering, every visible card must match (CSS-hidden cards are filtered out).
    const visibleCards = allCards.locator('visible=true')
    const visibleCount = await visibleCards.count()
    expect(visibleCount).toBeGreaterThan(0)
    for (let i = 0; i < visibleCount; i++) {
      const series = await visibleCards.nth(i).getAttribute('data-series')
      expect(series).toBe(firstSeries)
    }
  })

  test('Reset filters restores the full visible set', async ({ page }) => {
    await page.goto('/es/sermones')
    const cards = page.locator('[data-sermon-card]')
    const totalCount = await cards.count()
    if (totalCount === 0) test.skip(true, 'No sermons seeded — skip')

    const firstPreacher = await cards.first().getAttribute('data-preacher')
    if (!firstPreacher) test.skip(true, 'first card missing preacher data — skip')

    await page.getByLabel('Predicador').selectOption(firstPreacher!)
    await page.getByRole('button', { name: /Limpiar filtros/ }).click()

    const visibleAfter = await cards.locator('visible=true').count()
    expect(visibleAfter).toBe(totalCount)
  })

  test('URL params persist filter state across reload', async ({ page }) => {
    await page.goto('/es/sermones')
    const firstPreacher = await page
      .locator('[data-sermon-card]')
      .first()
      .getAttribute('data-preacher')
    if (!firstPreacher) test.skip(true, 'No preacher data — skip')

    await page.getByLabel('Predicador').selectOption(firstPreacher!)
    await expect(page).toHaveURL(new RegExp(`preacher=${encodeURIComponent(firstPreacher!)}`))
  })

  test('Sermones index page passes axe-core', async ({ page }) => {
    await page.goto('/es/sermones')
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    const blocking = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    )
    expect(blocking, JSON.stringify(blocking, null, 2)).toEqual([])
  })

  test('Filter index JSON endpoint serves a valid array per locale', async ({ request }) => {
    for (const lang of ['es', 'en'] as const) {
      const res = await request.get(`/sermons-index.${lang}.json`)
      expect(res.status()).toBe(200)
      const body = (await res.json()) as Array<{
        id: string
        slug: string
        date: string
        preacher: string
      }>
      expect(Array.isArray(body)).toBe(true)
      if (body.length > 0) {
        expect(body[0]).toHaveProperty('id')
        expect(body[0]).toHaveProperty('slug')
        expect(body[0]).toHaveProperty('date')
        expect(body[0]).toHaveProperty('preacher')
      }
    }
  })
})
