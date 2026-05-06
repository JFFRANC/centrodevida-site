import { useEffect, useState } from 'react'
import type { Locale } from '@/lib/i18n'

interface Props {
  locale: Locale
  acceptLabel: string
  declineLabel: string
  message: string
}

const STORAGE_KEY = 'cdv.cookies.consent.v1'

export default function CookieBanner({ acceptLabel, declineLabel, message }: Props) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (import.meta.env.PUBLIC_ANALYTICS_ENABLED !== 'true') return
    if (typeof window === 'undefined') return
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (!stored) setShow(true)
  }, [])

  if (!show) return null

  function record(value: 'accept' | 'decline') {
    window.localStorage.setItem(STORAGE_KEY, value)
    setShow(false)
  }

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed bottom-0 inset-x-0 z-50 bg-wood-900 text-surface px-4 py-3 text-sm flex flex-col sm:flex-row items-center gap-3"
    >
      <p className="flex-1">{message}</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => record('decline')}
          className="min-h-touch px-3 py-2 rounded-md text-wood-100 hover:bg-wood-800"
        >
          {declineLabel}
        </button>
        <button
          type="button"
          onClick={() => record('accept')}
          className="min-h-touch px-3 py-2 rounded-md bg-accent text-white hover:bg-accent-hover"
        >
          {acceptLabel}
        </button>
      </div>
    </div>
  )
}
