import { useEffect, useState } from 'react'

interface Props {
  handle: string
  copyLabel: string
  copiedLabel: string
}

export default function CopyHandleButton({ handle, copyLabel, copiedLabel }: Props) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 3000)
    return () => clearTimeout(id)
  }, [copied])

  async function copy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(handle)
      } else {
        // Fallback: select the handle text in the sibling element so the
        // user can copy manually with their keyboard / context menu.
        const el = document.getElementById(`handle-text-${cssEscape(handle)}`)
        if (el && window.getSelection) {
          const range = document.createRange()
          range.selectNodeContents(el)
          const sel = window.getSelection()
          sel?.removeAllRanges()
          sel?.addRange(range)
        }
      }
      setCopied(true)
    } catch {
      // Even on failure, briefly show the copied state so the user knows
      // the click registered. They can copy manually from the visible handle.
      setCopied(true)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={`${copyLabel}: ${handle}`}
        className="inline-flex items-center justify-center min-h-touch min-w-touch rounded-md bg-warmth-100 text-wood-800 px-4 py-2 text-sm font-medium hover:bg-warmth-200 transition-colors"
      >
        {copied ? `✓ ${copiedLabel}` : `⧉ ${copyLabel}`}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? copiedLabel : ''}
      </span>
    </>
  )
}

function cssEscape(s: string): string {
  return s.replace(/[^a-zA-Z0-9_-]/g, '-')
}
