import { getCollection, getEntry, type CollectionEntry } from 'astro:content'
import type { Locale } from './i18n'
import siteInfoJson from '@/content/site/info.json'
import { SiteInfoSchema, type SiteInfo } from '@/content/config'

type Coll =
  | 'services'
  | 'sermons'
  | 'events'
  | 'ministries'
  | 'leaders'
  | 'pages'

function startsWithLocale<T extends Coll>(
  entry: CollectionEntry<T>,
  locale: Locale,
): boolean {
  return entry.id.startsWith(`${locale}/`)
}

export async function getServicesSorted(locale: Locale): Promise<CollectionEntry<'services'>[]> {
  const all = await getCollection('services')
  return all
    .filter((e) => startsWithLocale(e, locale))
    .sort((a, b) => a.data.order - b.data.order)
}

export async function getSermonsByLocale(locale: Locale): Promise<CollectionEntry<'sermons'>[]> {
  const all = await getCollection('sermons', (e) => !e.data.draft)
  return all
    .filter((e) => startsWithLocale(e, locale))
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
}

export interface SermonIndexEntry {
  id: string
  slug: string
  date: string
  preacher: string
  series?: string
  bibleBook?: string
}

export function buildSermonIndex(sermons: CollectionEntry<'sermons'>[]): SermonIndexEntry[] {
  return sermons.map((s) => ({
    id: s.data.id,
    slug: s.id,
    date: s.data.date.toISOString(),
    preacher: s.data.preacher,
    ...(s.data.series ? { series: s.data.series } : {}),
    ...(s.data.bibleBook ? { bibleBook: s.data.bibleBook } : {}),
  }))
}

export interface PaginatedSermons {
  page: number
  totalPages: number
  pageSize: number
  items: CollectionEntry<'sermons'>[]
}

export function paginateSermons(
  sermons: CollectionEntry<'sermons'>[],
  page: number,
  pageSize = 12,
): PaginatedSermons {
  const totalPages = Math.max(1, Math.ceil(sermons.length / pageSize))
  const safePage = Math.min(Math.max(page, 1), totalPages)
  const start = (safePage - 1) * pageSize
  return {
    page: safePage,
    totalPages,
    pageSize,
    items: sermons.slice(start, start + pageSize),
  }
}

export async function getUpcomingEvents(
  locale: Locale,
  limit?: number,
): Promise<CollectionEntry<'events'>[]> {
  const all = await getCollection('events', (e) => !e.data.draft)
  const now = Date.now()
  const filtered = all
    .filter((e) => startsWithLocale(e, locale))
    .filter((e) => e.data.startsAt.getTime() >= now)
    .sort((a, b) => a.data.startsAt.getTime() - b.data.startsAt.getTime())
  return typeof limit === 'number' ? filtered.slice(0, limit) : filtered
}

export async function getRecurringEvents(
  locale: Locale,
): Promise<CollectionEntry<'events'>[]> {
  const all = await getCollection('events', (e) => !e.data.draft)
  return all
    .filter((e) => startsWithLocale(e, locale))
    .filter((e) => e.data.recurring)
    .sort((a, b) => a.data.startsAt.getTime() - b.data.startsAt.getTime())
}

export async function getActiveMinistries(
  locale: Locale,
): Promise<CollectionEntry<'ministries'>[]> {
  const all = await getCollection('ministries', (e) => e.data.active)
  return all
    .filter((e) => startsWithLocale(e, locale))
    .sort((a, b) => a.data.order - b.data.order)
}

export async function getLeadPastor(
  locale: Locale,
): Promise<CollectionEntry<'leaders'> | undefined> {
  const all = await getCollection('leaders')
  return all.find((e) => startsWithLocale(e, locale) && e.data.isLeadPastor)
}

export async function getOtherLeaders(
  locale: Locale,
): Promise<CollectionEntry<'leaders'>[]> {
  const all = await getCollection('leaders')
  return all
    .filter((e) => startsWithLocale(e, locale) && !e.data.isLeadPastor)
    .sort((a, b) => a.data.order - b.data.order)
}

export async function getDonationMethodsSorted(): Promise<
  CollectionEntry<'donation-methods'>[]
> {
  const all = await getCollection('donation-methods')
  return all.sort((a, b) => a.data.order - b.data.order)
}

export async function getAlbumsSorted(): Promise<CollectionEntry<'albums'>[]> {
  const all = await getCollection('albums')
  return all.sort((a, b) => a.data.order - b.data.order)
}

export async function getPageBlock(
  locale: Locale,
  id: string,
): Promise<CollectionEntry<'pages'> | undefined> {
  return getEntry('pages', `${locale}/${id.replace(/\./g, '-')}`)
}

// Singleton site info — parsed at build time, throws if invalid.
let _siteInfo: SiteInfo | null = null
export function getSiteInfo(): SiteInfo {
  if (_siteInfo) return _siteInfo
  _siteInfo = SiteInfoSchema.parse(siteInfoJson)
  return _siteInfo
}
