import { describe, expect, it } from 'vitest'
import {
  defaultLocale,
  equivalentPath,
  getRouteKeyForPath,
  locales,
  routeMap,
} from '@/i18n/routes'

describe('i18n route map', () => {
  it('exposes the same RouteKey set on every locale', () => {
    const esKeys = Object.keys(routeMap.es).sort()
    const enKeys = Object.keys(routeMap.en).sort()
    expect(enKeys).toEqual(esKeys)
  })

  it('default locale is "es"', () => {
    expect(defaultLocale).toBe('es')
  })

  it('declares both expected locales', () => {
    expect([...locales]).toEqual(['es', 'en'])
  })
})

describe('getRouteKeyForPath', () => {
  it('matches the language home', () => {
    expect(getRouteKeyForPath('/es', 'es')).toBe('home')
    expect(getRouteKeyForPath('/en', 'en')).toBe('home')
  })

  it('matches a top-level route on each locale', () => {
    expect(getRouteKeyForPath('/es/sermones', 'es')).toBe('sermons')
    expect(getRouteKeyForPath('/en/sermons', 'en')).toBe('sermons')
  })

  it('matches a sub-path under a route', () => {
    expect(getRouteKeyForPath('/es/sermones/2', 'es')).toBe('sermons')
    expect(getRouteKeyForPath('/en/sermons/2', 'en')).toBe('sermons')
  })

  it('returns null for an unknown path on a locale', () => {
    expect(getRouteKeyForPath('/es/something-made-up', 'es')).toBeNull()
  })

  it('handles a trailing slash', () => {
    expect(getRouteKeyForPath('/es/sermones/', 'es')).toBe('sermons')
  })
})

describe('equivalentPath', () => {
  it('round-trips a top-level route across languages', () => {
    expect(equivalentPath('/es/sermones', 'en')).toBe('/en/sermons')
    expect(equivalentPath('/en/sermons', 'es')).toBe('/es/sermones')
  })

  it('round-trips with a sub-path', () => {
    expect(equivalentPath('/es/sermones/2', 'en')).toBe('/en/sermons/2')
  })

  it('preserves Spanish-specific slugs', () => {
    expect(equivalentPath('/es/donaciones', 'en')).toBe('/en/giving')
    expect(equivalentPath('/en/giving', 'es')).toBe('/es/donaciones')
  })

  it('falls back to language home for an unknown path', () => {
    expect(equivalentPath('/es/totally-unknown', 'en')).toBe('/en')
  })

  it('handles language home', () => {
    expect(equivalentPath('/es', 'en')).toBe('/en')
    expect(equivalentPath('/en', 'es')).toBe('/es')
  })
})
