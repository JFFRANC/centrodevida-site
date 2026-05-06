export type Locale = 'es' | 'en'
export const locales: readonly Locale[] = ['es', 'en'] as const
export const defaultLocale: Locale = 'es'

export type RouteKey =
  | 'home'
  | 'about'
  | 'pastors'
  | 'services'
  | 'sermons'
  | 'ministries'
  | 'events'
  | 'gallery'
  | 'giving'
  | 'contact'

export const routeMap: Record<Locale, Record<RouteKey, string>> = {
  es: {
    home: '/es',
    about: '/es/nosotros',
    pastors: '/es/pastores',
    services: '/es/servicios',
    sermons: '/es/sermones',
    ministries: '/es/ministerios',
    events: '/es/eventos',
    gallery: '/es/galeria',
    giving: '/es/donaciones',
    contact: '/es/contacto',
  },
  en: {
    home: '/en',
    about: '/en/about',
    pastors: '/en/pastors',
    services: '/en/services',
    sermons: '/en/sermons',
    ministries: '/en/ministries',
    events: '/en/events',
    gallery: '/en/gallery',
    giving: '/en/giving',
    contact: '/en/contact',
  },
} as const

const routeKeys: readonly RouteKey[] = [
  'home',
  'about',
  'pastors',
  'services',
  'sermons',
  'ministries',
  'events',
  'gallery',
  'giving',
  'contact',
] as const

function trimTrailingSlash(p: string): string {
  return p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p
}

export function getRouteKeyForPath(path: string, locale: Locale): RouteKey | null {
  const normalized = trimTrailingSlash(path)
  const map = routeMap[locale]
  for (const key of routeKeys) {
    if (map[key] === normalized) return key
    // Sub-paths under a route (e.g. /es/sermones/2) belong to the parent key.
    if (key !== 'home' && normalized.startsWith(`${map[key]}/`)) return key
  }
  return null
}

/**
 * Map any path on one locale to its equivalent on the target locale.
 * Falls back to the target locale's home if no equivalent exists.
 */
export function equivalentPath(currentPath: string, targetLocale: Locale): string {
  const normalized = trimTrailingSlash(currentPath)
  for (const sourceLocale of locales) {
    const key = getRouteKeyForPath(normalized, sourceLocale)
    if (key) {
      const sourceBase = routeMap[sourceLocale][key]
      const targetBase = routeMap[targetLocale][key]
      const remainder = normalized.slice(sourceBase.length)
      return `${targetBase}${remainder}`
    }
  }
  return routeMap[targetLocale].home
}
