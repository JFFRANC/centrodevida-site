import { describe, expect, it } from 'vitest'
import {
  buildSermonIndex,
  paginateSermons,
} from '@/lib/content'
import type { CollectionEntry } from 'astro:content'

// Synthetic sermon entries — we mock the Astro CollectionEntry shape
// just enough for the helpers we test. The real getCollection-backed
// helpers are exercised by the e2e suite at build time.
function mkSermon(opts: {
  id: string
  date: string
  preacher: string
  series?: string
  bibleBook?: string
}): CollectionEntry<'sermons'> {
  return {
    id: opts.id,
    body: '',
    collection: 'sermons',
    data: {
      id: opts.id.split('/').pop()!,
      title: `Sermon ${opts.id}`,
      date: new Date(opts.date),
      preacher: opts.preacher,
      ...(opts.series ? { series: opts.series } : {}),
      ...(opts.bibleBook ? { bibleBook: opts.bibleBook } : {}),
      durationSeconds: 1800,
      mediaKind: 'video',
      mediaUrl: 'https://youtu.be/test',
      language: opts.id.startsWith('en/') ? 'en' : 'es',
      draft: false,
    },
  } as unknown as CollectionEntry<'sermons'>
}

describe('paginateSermons', () => {
  const sermons = Array.from({ length: 25 }, (_, i) =>
    mkSermon({
      id: `es/sermon-${String(i + 1).padStart(2, '0')}`,
      date: `2026-04-${String((i % 28) + 1).padStart(2, '0')}`,
      preacher: 'Pastor Test',
    }),
  )

  it('paginates to page 1 by default with 12 items', () => {
    const result = paginateSermons(sermons, 1)
    expect(result.page).toBe(1)
    expect(result.pageSize).toBe(12)
    expect(result.totalPages).toBe(3)
    expect(result.items).toHaveLength(12)
  })

  it('paginates the middle page', () => {
    const result = paginateSermons(sermons, 2)
    expect(result.page).toBe(2)
    expect(result.items).toHaveLength(12)
  })

  it('paginates the last page with the remainder', () => {
    const result = paginateSermons(sermons, 3)
    expect(result.page).toBe(3)
    expect(result.items).toHaveLength(1)
  })

  it('clamps a page request above totalPages to the last page', () => {
    const result = paginateSermons(sermons, 99)
    expect(result.page).toBe(3)
  })

  it('clamps a page request at or below 0 to page 1', () => {
    const result = paginateSermons(sermons, 0)
    expect(result.page).toBe(1)
  })

  it('respects a custom pageSize', () => {
    const result = paginateSermons(sermons, 1, 5)
    expect(result.pageSize).toBe(5)
    expect(result.totalPages).toBe(5)
    expect(result.items).toHaveLength(5)
  })

  it('returns one page with all items when sermons fit', () => {
    const small = sermons.slice(0, 4)
    const result = paginateSermons(small, 1)
    expect(result.totalPages).toBe(1)
    expect(result.items).toHaveLength(4)
  })
})

describe('buildSermonIndex', () => {
  it('produces compact entries with optional fields preserved', () => {
    const sermons = [
      mkSermon({
        id: 'es/a',
        date: '2026-04-26',
        preacher: 'Pastor A',
        series: 'Hope',
        bibleBook: 'Romans',
      }),
      mkSermon({ id: 'es/b', date: '2026-04-19', preacher: 'Pastor B' }),
    ]
    const index = buildSermonIndex(sermons)
    expect(index).toHaveLength(2)
    expect(index[0]).toMatchObject({
      id: 'a',
      slug: 'es/a',
      preacher: 'Pastor A',
      series: 'Hope',
      bibleBook: 'Romans',
    })
    // The second entry has neither series nor bibleBook set — they should be absent.
    expect(index[1]).not.toHaveProperty('series')
    expect(index[1]).not.toHaveProperty('bibleBook')
  })
})
