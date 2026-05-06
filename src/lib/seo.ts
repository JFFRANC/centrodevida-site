import { equivalentPath, otherLocale, type Locale } from './i18n'

export interface PageMetaInput {
  title: string
  description: string
  locale: Locale
  /** Path of the current page on this locale, e.g. `/es/sermones`. */
  path: string
  /** Absolute site origin, e.g. `https://centrodevida.org`. */
  siteUrl: string
  /** Optional OG image URL (absolute). */
  ogImage?: string
}

export interface MetaTag {
  name?: string
  property?: string
  content: string
}

export interface LinkTag {
  rel: string
  href: string
  hreflang?: string
}

export interface PageMeta {
  metas: MetaTag[]
  links: LinkTag[]
  canonical: string
}

function abs(siteUrl: string, path: string): string {
  return new URL(path, siteUrl).toString()
}

export function buildPageMeta(input: PageMetaInput): PageMeta {
  const canonical = abs(input.siteUrl, input.path)
  const otherPath = equivalentPath(input.path, otherLocale(input.locale))
  const metas: MetaTag[] = [
    { name: 'description', content: input.description },
    { property: 'og:title', content: input.title },
    { property: 'og:description', content: input.description },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: canonical },
    { property: 'og:locale', content: input.locale === 'es' ? 'es_US' : 'en_US' },
    {
      property: 'og:locale:alternate',
      content: input.locale === 'es' ? 'en_US' : 'es_US',
    },
    { name: 'twitter:card', content: input.ogImage ? 'summary_large_image' : 'summary' },
  ]
  if (input.ogImage) {
    metas.push({ property: 'og:image', content: input.ogImage })
    metas.push({ name: 'twitter:image', content: input.ogImage })
  }
  const links: LinkTag[] = [
    { rel: 'canonical', href: canonical },
    { rel: 'alternate', hreflang: input.locale, href: canonical },
    { rel: 'alternate', hreflang: otherLocale(input.locale), href: abs(input.siteUrl, otherPath) },
    { rel: 'alternate', hreflang: 'x-default', href: abs(input.siteUrl, otherPath) },
  ]
  return { metas, links, canonical }
}

// JSON-LD ----------------------------------------------------------------

interface ChurchJsonLdInput {
  name: string
  url: string
  telephone: string
  email: string
  address: {
    streetAddress: string
    addressLocality: string
    addressRegion: string
    postalCode: string
    addressCountry: string
  }
  geo?: { latitude: number; longitude: number }
  sameAs?: string[]
}

interface EventJsonLdInput {
  name: string
  startDate: string
  endDate?: string
  location: {
    name: string
    address: string
  }
  description: string
  url: string
}

export type JsonLdInput =
  | { type: 'Church'; data: ChurchJsonLdInput }
  | { type: 'LocalBusiness'; data: ChurchJsonLdInput }
  | { type: 'Event'; data: EventJsonLdInput }

export function buildJsonLd(input: JsonLdInput): Record<string, unknown> {
  const ctx = { '@context': 'https://schema.org' }
  if (input.type === 'Church' || input.type === 'LocalBusiness') {
    const d = input.data
    return {
      ...ctx,
      '@type': input.type,
      name: d.name,
      url: d.url,
      telephone: d.telephone,
      email: d.email,
      address: {
        '@type': 'PostalAddress',
        streetAddress: d.address.streetAddress,
        addressLocality: d.address.addressLocality,
        addressRegion: d.address.addressRegion,
        postalCode: d.address.postalCode,
        addressCountry: d.address.addressCountry,
      },
      ...(d.geo
        ? { geo: { '@type': 'GeoCoordinates', latitude: d.geo.latitude, longitude: d.geo.longitude } }
        : {}),
      ...(d.sameAs && d.sameAs.length ? { sameAs: d.sameAs } : {}),
    }
  }
  const d = input.data
  return {
    ...ctx,
    '@type': 'Event',
    name: d.name,
    startDate: d.startDate,
    ...(d.endDate ? { endDate: d.endDate } : {}),
    location: {
      '@type': 'Place',
      name: d.location.name,
      address: d.location.address,
    },
    description: d.description,
    url: d.url,
  }
}
