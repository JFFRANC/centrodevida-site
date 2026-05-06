import {
  defaultLocale,
  equivalentPath,
  locales,
  routeMap,
  type Locale,
  type RouteKey,
} from '@/i18n/routes'
import { ui, type UIKey } from '@/i18n/ui'

export { equivalentPath, defaultLocale, locales, routeMap }
export type { Locale, RouteKey, UIKey }

export function getLocaleFromPath(path: string): Locale {
  const segment = path.split('/').filter(Boolean)[0]
  if (segment === 'en' || segment === 'es') return segment
  return defaultLocale
}

export function prefixWithLocale(locale: Locale, segments: string): string {
  const base = `/${locale}`
  if (!segments || segments === '/') return base
  return segments.startsWith('/') ? `${base}${segments}` : `${base}/${segments}`
}

export function t(locale: Locale, key: UIKey): string {
  return ui[locale][key]
}

export function otherLocale(locale: Locale): Locale {
  return locale === 'es' ? 'en' : 'es'
}
