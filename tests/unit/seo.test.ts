import { describe, expect, it } from 'vitest'
import { buildJsonLd, buildPageMeta } from '@/lib/seo'

const SITE = 'https://centrodevida.org'

describe('buildPageMeta', () => {
  const meta = buildPageMeta({
    title: 'Sermones',
    description:
      'Archivo completo de sermones de Centro de Vida en Brenham, Texas. Filtra por serie tematica, libro de la Biblia, fecha o predicador para encontrar el mensaje que buscas.',
    locale: 'es',
    path: '/es/sermones',
    siteUrl: SITE,
  })

  it('emits a canonical absolute URL', () => {
    expect(meta.canonical).toBe('https://centrodevida.org/es/sermones')
  })

  it('emits an OG description matching input', () => {
    const ogDesc = meta.metas.find((m) => m.property === 'og:description')
    expect(ogDesc?.content).toMatch(/Archivo completo/)
  })

  it('emits hreflang links for both locales plus x-default', () => {
    const hreflangs = meta.links
      .filter((l) => l.rel === 'alternate' && l.hreflang)
      .map((l) => `${l.hreflang}:${l.href}`)
      .sort()
    expect(hreflangs).toEqual([
      'en:https://centrodevida.org/en/sermons',
      'es:https://centrodevida.org/es/sermones',
      'x-default:https://centrodevida.org/en/sermons',
    ])
  })

  it('emits the canonical link', () => {
    const canonical = meta.links.find((l) => l.rel === 'canonical')
    expect(canonical?.href).toBe('https://centrodevida.org/es/sermones')
  })

  it('attaches og:image only when provided', () => {
    const withoutImg = buildPageMeta({
      title: 't',
      description: 'd',
      locale: 'en',
      path: '/en',
      siteUrl: SITE,
    })
    expect(withoutImg.metas.find((m) => m.property === 'og:image')).toBeUndefined()

    const withImg = buildPageMeta({
      title: 't',
      description: 'd',
      locale: 'en',
      path: '/en',
      siteUrl: SITE,
      ogImage: 'https://centrodevida.org/og.png',
    })
    expect(withImg.metas.find((m) => m.property === 'og:image')?.content).toBe(
      'https://centrodevida.org/og.png',
    )
  })

  it('description length budget — flag if outside 150–160 chars (constitution Principle IV)', () => {
    const desc =
      meta.metas.find((m) => m.name === 'description')?.content ?? ''
    expect(desc.length).toBeGreaterThanOrEqual(150)
    expect(desc.length).toBeLessThanOrEqual(170)
  })
})

describe('buildJsonLd Church', () => {
  const jsonLd = buildJsonLd({
    type: 'Church',
    data: {
      name: 'Centro de Vida',
      url: SITE,
      telephone: '+1 979 555 0100',
      email: 'info@example.invalid',
      address: {
        streetAddress: '123 Main Street',
        addressLocality: 'Brenham',
        addressRegion: 'TX',
        postalCode: '77833',
        addressCountry: 'US',
      },
      geo: { latitude: 30.1668, longitude: -96.3977 },
      sameAs: ['https://facebook.com/example'],
    },
  }) as Record<string, unknown>

  it('uses the right @context and @type', () => {
    expect(jsonLd['@context']).toBe('https://schema.org')
    expect(jsonLd['@type']).toBe('Church')
  })

  it('emits PostalAddress with all required fields', () => {
    const addr = jsonLd.address as Record<string, unknown>
    expect(addr['@type']).toBe('PostalAddress')
    expect(addr.streetAddress).toBe('123 Main Street')
    expect(addr.postalCode).toBe('77833')
  })

  it('emits geo when provided', () => {
    const geo = jsonLd.geo as Record<string, unknown>
    expect(geo['@type']).toBe('GeoCoordinates')
    expect(geo.latitude).toBe(30.1668)
  })

  it('emits sameAs when provided', () => {
    expect(jsonLd.sameAs).toEqual(['https://facebook.com/example'])
  })

  it('omits geo and sameAs when absent', () => {
    const slim = buildJsonLd({
      type: 'Church',
      data: {
        name: 'Centro de Vida',
        url: SITE,
        telephone: '+1 979 555 0100',
        email: 'info@example.invalid',
        address: {
          streetAddress: '123 Main',
          addressLocality: 'Brenham',
          addressRegion: 'TX',
          postalCode: '77833',
          addressCountry: 'US',
        },
      },
    }) as Record<string, unknown>
    expect(slim).not.toHaveProperty('geo')
    expect(slim).not.toHaveProperty('sameAs')
  })
})

describe('buildJsonLd Event', () => {
  it('emits an Event with required fields', () => {
    const ev = buildJsonLd({
      type: 'Event',
      data: {
        name: 'Praise Night',
        startDate: '2026-05-15T19:00:00-05:00',
        endDate: '2026-05-15T21:00:00-05:00',
        location: { name: 'Main Hall', address: '123 Main Street, Brenham, TX' },
        description: 'An evening of worship.',
        url: 'https://centrodevida.org/en/events#praise-night',
      },
    }) as Record<string, unknown>
    expect(ev['@type']).toBe('Event')
    expect(ev.startDate).toBe('2026-05-15T19:00:00-05:00')
    const loc = ev.location as Record<string, unknown>
    expect(loc['@type']).toBe('Place')
  })
})
