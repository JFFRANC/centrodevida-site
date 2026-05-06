import type { APIRoute, GetStaticPaths } from 'astro'
import { buildSermonIndex, getSermonsByLocale } from '@/lib/content'
import type { Locale } from '@/lib/i18n'
import { locales } from '@/lib/i18n'

// Static endpoint: writes one JSON index per locale into dist/.
// Consumed by the SermonFilters island for cross-page metadata when
// the archive grows enough to need it. Today the on-page filter works
// directly off DOM data attributes, but this index ships now so a
// future v2 (full search, "X matches on other pages") doesn't need
// a build pipeline change.

export const getStaticPaths: GetStaticPaths = () =>
  locales.map((lang) => ({ params: { lang } }))

export const GET: APIRoute = async ({ params }) => {
  const lang = params.lang as Locale
  const sermons = await getSermonsByLocale(lang)
  const index = buildSermonIndex(sermons)
  return new Response(JSON.stringify(index), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300, must-revalidate',
    },
  })
}
