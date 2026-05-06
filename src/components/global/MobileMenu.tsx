import { useEffect, useRef, useState } from 'react'
import type { Locale, RouteKey } from '@/lib/i18n'

interface NavItem {
  key: RouteKey
  label: string
  href: string
}

interface Props {
  locale: Locale
  activeKey: RouteKey | null
  items: NavItem[]
  openLabel: string
  closeLabel: string
  donateLabel: string
  donateHref: string
}

export default function MobileMenu({
  activeKey,
  items,
  openLabel,
  closeLabel,
  donateLabel,
  donateHref,
}: Props) {
  const [open, setOpen] = useState(false)
  const closeBtn = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (open) closeBtn.current?.focus()
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        className="lg:hidden inline-flex items-center justify-center min-h-touch min-w-touch rounded-md text-wood-800 hover:bg-warmth-100"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={openLabel}
        onClick={() => setOpen(true)}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="18" x2="20" y2="18" />
        </svg>
      </button>

      {open && (
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-surface flex flex-col"
        >
          <div className="flex h-16 items-center justify-end px-4">
            <button
              ref={closeBtn}
              type="button"
              aria-label={closeLabel}
              className="inline-flex items-center justify-center min-h-touch min-w-touch rounded-md text-wood-800 hover:bg-warmth-100"
              onClick={() => setOpen(false)}
            >
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <line x1="6" y1="6" x2="18" y2="18" />
                <line x1="18" y1="6" x2="6" y2="18" />
              </svg>
            </button>
          </div>
          <nav aria-label="Main" className="flex-1 overflow-y-auto px-6 pb-6">
            <ul className="space-y-2">
              {items.map((item) => (
                <li key={item.key}>
                  <a
                    href={item.href}
                    className={
                      'block px-3 py-3 rounded-md text-lg min-h-touch ' +
                      (item.key === activeKey
                        ? 'bg-warmth-100 text-wood-900 font-medium'
                        : 'text-wood-700 hover:bg-warmth-50')
                    }
                    aria-current={item.key === activeKey ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <a
              href={donateHref}
              className="mt-6 inline-flex w-full items-center justify-center min-h-touch rounded-md bg-accent px-4 py-3 text-base font-medium text-white hover:bg-accent-hover"
              onClick={() => setOpen(false)}
            >
              {donateLabel}
            </a>
          </nav>
        </div>
      )}
    </>
  )
}
