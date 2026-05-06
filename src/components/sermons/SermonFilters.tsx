import { useEffect, useMemo, useState } from 'react'
import type { Locale } from '@/lib/i18n'

interface Labels {
  series: string
  book: string
  preacher: string
  year: string
  any: string
  reset: string
  empty: string
}

interface Props {
  locale: Locale
  labels: Labels
  /** Series, books, preachers, and years harvested at build time from the
   *  full collection (across all paginated pages). */
  options: {
    series: string[]
    books: string[]
    preachers: string[]
    years: string[]
  }
}

interface CardEl extends HTMLElement {
  dataset: DOMStringMap & {
    series?: string
    book?: string
    preacher?: string
    date?: string
  }
}

const PARAM_KEYS = ['series', 'book', 'preacher', 'year'] as const
type ParamKey = (typeof PARAM_KEYS)[number]
type Filters = Record<ParamKey, string>

function readUrlFilters(): Filters {
  if (typeof window === 'undefined') {
    return { series: '', book: '', preacher: '', year: '' }
  }
  const u = new URLSearchParams(window.location.search)
  return {
    series: u.get('series') ?? '',
    book: u.get('book') ?? '',
    preacher: u.get('preacher') ?? '',
    year: u.get('year') ?? '',
  }
}

function writeUrlFilters(f: Filters) {
  if (typeof window === 'undefined') return
  const u = new URL(window.location.href)
  for (const k of PARAM_KEYS) {
    if (f[k]) u.searchParams.set(k, f[k])
    else u.searchParams.delete(k)
  }
  window.history.replaceState({}, '', u.toString())
}

function applyFilters(filters: Filters): number {
  const cards = Array.from(
    document.querySelectorAll<CardEl>('[data-sermon-card]'),
  )
  let visible = 0
  for (const card of cards) {
    const matchSeries = !filters.series || card.dataset.series === filters.series
    const matchBook = !filters.book || card.dataset.book === filters.book
    const matchPreacher = !filters.preacher || card.dataset.preacher === filters.preacher
    const matchYear =
      !filters.year || (card.dataset.date ?? '').startsWith(filters.year)
    const show = matchSeries && matchBook && matchPreacher && matchYear
    card.style.display = show ? '' : 'none'
    if (show) visible++
  }
  return visible
}

export default function SermonFilters({ labels, options }: Props) {
  const [filters, setFilters] = useState<Filters>(() => readUrlFilters())
  const [emptyVisible, setEmptyVisible] = useState(false)

  useEffect(() => {
    const visible = applyFilters(filters)
    writeUrlFilters(filters)
    setEmptyVisible(visible === 0)
    // Toggle a sibling empty-state element if the page provides one.
    const emptyEl = document.getElementById('sermon-empty-state')
    if (emptyEl) emptyEl.style.display = visible === 0 ? '' : 'none'
  }, [filters])

  const hasAny = useMemo(
    () => Object.values(filters).some(Boolean),
    [filters],
  )

  function update(key: ParamKey, value: string) {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  function reset() {
    setFilters({ series: '', book: '', preacher: '', year: '' })
  }

  return (
    <div className="rounded-lg bg-warmth-50 border border-warmth-100 p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
      <Select
        id="filter-series"
        label={labels.series}
        anyLabel={labels.any}
        value={filters.series}
        options={options.series}
        onChange={(v) => update('series', v)}
      />
      <Select
        id="filter-book"
        label={labels.book}
        anyLabel={labels.any}
        value={filters.book}
        options={options.books}
        onChange={(v) => update('book', v)}
      />
      <Select
        id="filter-preacher"
        label={labels.preacher}
        anyLabel={labels.any}
        value={filters.preacher}
        options={options.preachers}
        onChange={(v) => update('preacher', v)}
      />
      <Select
        id="filter-year"
        label={labels.year}
        anyLabel={labels.any}
        value={filters.year}
        options={options.years}
        onChange={(v) => update('year', v)}
      />
      <button
        type="button"
        onClick={reset}
        disabled={!hasAny}
        className="inline-flex items-center justify-center min-h-touch rounded-md bg-warmth-200 text-wood-900 px-4 py-2 text-sm font-medium hover:bg-warmth-300 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {labels.reset}
      </button>
      {emptyVisible && (
        <p
          role="status"
          className="lg:col-span-5 text-sm text-wood-700"
        >
          {labels.empty}
        </p>
      )}
    </div>
  )
}

interface SelectProps {
  id: string
  label: string
  anyLabel: string
  value: string
  options: string[]
  onChange: (v: string) => void
}

function Select({ id, label, anyLabel, value, options, onChange }: SelectProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium uppercase tracking-wider text-wood-700">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 block w-full min-h-touch rounded-md border border-warmth-200 bg-surface px-3 py-2 text-base text-ink shadow-sm focus:border-accent focus:outline-none"
      >
        <option value="">{anyLabel}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  )
}
