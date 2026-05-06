import { useEffect, useRef, useState } from 'react'

interface Props {
  closeLabel: string
  prevLabel: string
  nextLabel: string
}

interface Slide {
  src: string
  alt: string
  album: string
}

export default function Lightbox({ closeLabel, prevLabel, nextLabel }: Props) {
  const [slides, setSlides] = useState<Slide[]>([])
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const closeBtn = useRef<HTMLButtonElement | null>(null)

  // Wire up: any photo trigger across any album opens the lightbox.
  useEffect(() => {
    function collectAlbumSlides(album: string): Slide[] {
      const grid = document.querySelector<HTMLElement>(`[data-album-grid="${album}"]`)
      if (!grid) return []
      return Array.from(grid.querySelectorAll<HTMLAnchorElement>('a[data-photo-trigger]')).map(
        (a) => ({
          src: a.getAttribute('href') ?? '',
          alt: a.querySelector('img')?.alt ?? '',
          album,
        }),
      )
    }
    function onClick(e: MouseEvent) {
      const link = (e.target as Element | null)?.closest<HTMLAnchorElement>(
        'a[data-photo-trigger]',
      )
      if (!link) return
      const grid = link.closest<HTMLElement>('[data-album-grid]')
      const album = grid?.dataset.albumGrid
      if (!grid || !album) return
      e.preventDefault()
      const all = collectAlbumSlides(album)
      const startIdx = all.findIndex((s) => s.src === link.getAttribute('href'))
      setSlides(all)
      setIndex(Math.max(0, startIdx))
      setOpen(true)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  // Keyboard handling + body scroll lock while open.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!open) return
      if (e.key === 'Escape') setOpen(false)
      else if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + slides.length) % slides.length)
      else if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % slides.length)
    }
    document.addEventListener('keydown', onKey)
    if (open) {
      document.body.style.overflow = 'hidden'
      closeBtn.current?.focus()
    }
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, slides.length])

  if (!open || slides.length === 0) return null
  const current = slides[index]
  if (!current) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.alt}
      className="fixed inset-0 z-50 bg-wood-900/95 flex flex-col"
    >
      <div className="flex items-center justify-between p-4 text-warmth-50">
        <span className="text-sm">
          {index + 1} / {slides.length}
        </span>
        <button
          ref={closeBtn}
          type="button"
          aria-label={closeLabel}
          onClick={() => setOpen(false)}
          className="inline-flex items-center justify-center min-h-touch min-w-touch rounded-md hover:bg-wood-800"
        >
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <line x1="6" y1="6" x2="18" y2="18" />
            <line x1="18" y1="6" x2="6" y2="18" />
          </svg>
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center px-4">
        <button
          type="button"
          aria-label={prevLabel}
          onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
          className="absolute left-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center min-h-touch min-w-touch rounded-md bg-wood-800/70 text-warmth-50 hover:bg-wood-800"
          style={{ width: '48px', height: '48px' }}
        >
          ‹
        </button>
        <img
          src={current.src}
          alt={current.alt}
          className="max-w-full max-h-[80vh] object-contain"
        />
        <button
          type="button"
          aria-label={nextLabel}
          onClick={() => setIndex((i) => (i + 1) % slides.length)}
          className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center min-h-touch min-w-touch rounded-md bg-wood-800/70 text-warmth-50 hover:bg-wood-800"
          style={{ width: '48px', height: '48px' }}
        >
          ›
        </button>
      </div>

      <p className="text-center text-warmth-100 text-sm pb-4 px-4">{current.alt}</p>
    </div>
  )
}
