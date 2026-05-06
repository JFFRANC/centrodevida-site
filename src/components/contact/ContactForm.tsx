import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ContactMessage, type ContactMessageInput } from '@/lib/contact-schema'
import type { Locale } from '@/lib/i18n'

interface Labels {
  name: string
  email: string
  phone: string
  message: string
  submit: string
  success: string
  errorGeneric: string
  errorEmail: string
  errorMessage: string
}

interface Props {
  /** Reserved for future per-locale client-side behavior; not used today. */
  locale?: Locale
  labels: Labels
  /** Pre-fill ministryKey from `?ministry=...` query param. Read on mount. */
  enableMinistryPrefill?: boolean
}

type FieldErrors = Partial<Record<keyof ContactMessageInput, string>>
type Status = 'idle' | 'submitting' | 'success' | 'error'

export default function ContactForm({ labels, enableMinistryPrefill = true }: Props) {
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [ministryKey, setMinistryKey] = useState<string | undefined>(undefined)
  const formRef = useRef<HTMLFormElement | null>(null)
  const successRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!enableMinistryPrefill || typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    const m = params.get('ministry')
    if (m) setMinistryKey(m)
  }, [enableMinistryPrefill])

  useEffect(() => {
    if (status === 'success') successRef.current?.focus()
  }, [status])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!formRef.current) return
    const fd = new FormData(formRef.current)
    const payload: Record<string, string> = {}
    fd.forEach((v, k) => {
      if (typeof v === 'string') payload[k] = v
    })
    const parsed = ContactMessage.safeParse(payload)
    if (!parsed.success) {
      const fieldErrors: FieldErrors = {}
      for (const issue of parsed.error.issues) {
        const path = issue.path[0]
        if (typeof path === 'string') fieldErrors[path as keyof ContactMessageInput] = issue.message
      }
      setErrors(fieldErrors)
      return
    }
    setErrors({})
    setStatus('submitting')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(parsed.data),
      })
      if (!res.ok) {
        if (res.status === 400) {
          const body = (await res.json()) as { errors?: FieldErrors }
          setErrors(body.errors ?? {})
          setStatus('idle')
        } else {
          setStatus('error')
        }
        return
      }
      setStatus('success')
      formRef.current.reset()
    } catch {
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        aria-live="polite"
        className="rounded-lg bg-warmth-100 border border-warmth-200 p-6 text-wood-900"
      >
        {labels.success}
      </div>
    )
  }

  return (
    <form
      ref={formRef}
      method="POST"
      action="/api/contact"
      onSubmit={onSubmit}
      noValidate
      className="space-y-5"
    >
      {/* Honeypot — visually hidden, hidden from screen readers, never tab-focusable. */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', height: 0, overflow: 'hidden' }}>
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {ministryKey && <input type="hidden" name="ministryKey" value={ministryKey} />}

      <Field
        id="name"
        name="name"
        label={labels.name}
        required
        autoComplete="name"
        error={errors.name}
      />
      <Field
        id="email"
        name="email"
        label={labels.email}
        type="email"
        required
        autoComplete="email"
        error={errors.email}
      />
      <Field
        id="phone"
        name="phone"
        label={labels.phone}
        type="tel"
        autoComplete="tel"
        error={errors.phone}
      />

      <div>
        <label htmlFor="message" className="block text-sm font-medium text-wood-900">
          {labels.message}
        </label>
        <textarea
          id="message"
          name="message"
          required
          minLength={10}
          rows={6}
          aria-invalid={errors.message ? 'true' : undefined}
          aria-describedby={errors.message ? 'message-error' : undefined}
          className="mt-1 block w-full rounded-md border border-warmth-200 bg-surface px-3 py-2 text-base text-ink shadow-sm focus:border-accent focus:outline-none"
        ></textarea>
        {errors.message && (
          <p id="message-error" className="mt-1 text-sm text-red-700">
            {errors.message}
          </p>
        )}
      </div>

      {status === 'error' && (
        <p role="alert" className="text-sm text-red-700">
          {labels.errorGeneric}
        </p>
      )}

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="inline-flex items-center justify-center min-h-touch min-w-touch rounded-md bg-accent px-6 py-3 text-base font-medium text-white hover:bg-accent-hover disabled:opacity-60 transition-colors"
      >
        {labels.submit}
      </button>
    </form>
  )
}

interface FieldProps {
  id: string
  name: keyof ContactMessageInput
  label: string
  type?: string
  required?: boolean
  autoComplete?: string
  error?: string
}

function Field({ id, name, label, type = 'text', required, autoComplete, error }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-wood-900">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="mt-1 block w-full rounded-md border border-warmth-200 bg-surface px-3 py-2 text-base text-ink shadow-sm focus:border-accent focus:outline-none"
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
