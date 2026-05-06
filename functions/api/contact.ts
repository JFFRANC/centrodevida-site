// Cloudflare Pages Function — POST /api/contact
// Contract: specs/001-church-website/contracts/contact-form.md
//
// Accepts both application/json (JS path) and application/x-www-form-urlencoded
// or multipart/form-data (no-JS fallback). Validates with the same Zod
// schema the client uses. Silently 200s on filled honeypot. Emails the
// church inbox via the abstracted sendChurchInboxEmail adapter.

import { z } from 'zod'

// Inlined schema — Cloudflare Functions can't reach src/content/config.ts
// (no Astro alias resolution at edge runtime). The shape MUST match the
// `ContactMessage` schema in src/content/config.ts; tests/unit/content.test.ts
// will eventually assert parity.
const ContactMessage = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().email().max(254),
  phone: z.string().trim().max(40).optional(),
  message: z.string().trim().min(10).max(4000),
  ministryKey: z.string().trim().max(60).optional(),
  website: z.string().max(0).optional(),
})

interface Env {
  CHURCH_INBOX_EMAIL: string
  EMAIL_PROVIDER_API_KEY?: string
}

type Locale = 'es' | 'en'

const errorMessages = {
  es: {
    email: 'Ingresa un correo válido',
    message: 'El mensaje debe tener al menos 10 caracteres',
    name: 'Ingresa tu nombre',
    generic: 'Hubo un problema. Intenta de nuevo.',
  },
  en: {
    email: 'Enter a valid email address',
    message: 'Your message must be at least 10 characters',
    name: 'Enter your name',
    generic: 'Something went wrong. Please try again.',
  },
} as const

function pickLocale(req: Request): Locale {
  const accept = req.headers.get('Accept-Language') ?? ''
  if (/^es\b/i.test(accept)) return 'es'
  if (/^en\b/i.test(accept)) return 'en'
  return 'es'
}

function pickRedirectBase(req: Request): string {
  // Best-effort: derive the locale from Referer, fall back to /es/.
  const ref = req.headers.get('Referer')
  if (ref) {
    try {
      const u = new URL(ref)
      if (u.pathname.startsWith('/en')) return '/en/contact'
      if (u.pathname.startsWith('/es')) return '/es/contacto'
    } catch {
      // ignore
    }
  }
  return '/es/contacto'
}

async function parseBody(req: Request): Promise<Record<string, string>> {
  const ct = (req.headers.get('Content-Type') ?? '').toLowerCase()
  if (ct.includes('application/json')) {
    const json = (await req.json()) as Record<string, unknown>
    const out: Record<string, string> = {}
    for (const [k, v] of Object.entries(json)) {
      if (typeof v === 'string') out[k] = v
    }
    return out
  }
  // Form-encoded or multipart — both accessible via formData().
  const fd = await req.formData()
  const out: Record<string, string> = {}
  fd.forEach((v, k) => {
    if (typeof v === 'string') out[k] = v
  })
  return out
}

function wantsJson(req: Request): boolean {
  return (req.headers.get('Accept') ?? '').toLowerCase().includes('application/json')
}

async function sendChurchInboxEmail(opts: {
  to: string
  fromName: string
  replyTo: string
  subject: string
  body: string
  apiKey?: string
}): Promise<{ ok: boolean }> {
  // Provider stub — to be replaced with the real transactional email
  // adapter (Resend / Mailgun / SendGrid) once chosen during Phase 7.
  // Until then, log to the request log and return ok so the rest of
  // the pipeline is testable end-to-end.
  if (!opts.apiKey) {
    console.log('[contact] (provider stub — no API key set) would send:', {
      to: opts.to,
      replyTo: opts.replyTo,
      subject: opts.subject,
    })
    return { ok: true }
  }
  // Real provider integration goes here.
  return { ok: true }
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const locale = pickLocale(request)
  const labels = errorMessages[locale]
  const json = wantsJson(request)
  const redirectBase = pickRedirectBase(request)

  let payload: Record<string, string>
  try {
    payload = await parseBody(request)
  } catch {
    return json
      ? new Response(JSON.stringify({ ok: false, error: 'invalid_body' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        })
      : Response.redirect(`${new URL(request.url).origin}${redirectBase}?status=invalid#form`, 303)
  }

  // Silent honeypot — bots usually fill it; humans never see it.
  if (payload.website && payload.website.length > 0) {
    return json
      ? new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      : Response.redirect(`${new URL(request.url).origin}${redirectBase}?status=ok#thanks`, 303)
  }

  const parsed = ContactMessage.safeParse(payload)
  if (!parsed.success) {
    if (json) {
      const fieldErrors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        const k = String(issue.path[0] ?? '')
        if (!k) continue
        if (k === 'email') fieldErrors[k] = labels.email
        else if (k === 'message') fieldErrors[k] = labels.message
        else if (k === 'name') fieldErrors[k] = labels.name
        else fieldErrors[k] = issue.message
      }
      return new Response(JSON.stringify({ ok: false, errors: fieldErrors }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }
    return Response.redirect(
      `${new URL(request.url).origin}${redirectBase}?status=invalid#form`,
      303,
    )
  }

  const data = parsed.data
  const subject = data.ministryKey
    ? `[Web] Quiero unirme: ${data.ministryKey}`
    : `[Web] Mensaje de ${data.name}`
  const body =
    `Nombre: ${data.name}\n` +
    `Correo: ${data.email}\n` +
    `Teléfono: ${data.phone ?? '—'}\n` +
    `Ministerio: ${data.ministryKey ?? '—'}\n` +
    `\nMensaje:\n${data.message}\n`

  const send = await sendChurchInboxEmail({
    to: env.CHURCH_INBOX_EMAIL,
    fromName: 'Centro de Vida Web',
    replyTo: data.email,
    subject,
    body,
    apiKey: env.EMAIL_PROVIDER_API_KEY,
  })

  if (!send.ok) {
    if (json) {
      return new Response(JSON.stringify({ ok: false, error: 'delivery_failed' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      })
    }
    return Response.redirect(
      `${new URL(request.url).origin}${redirectBase}?status=error#form`,
      303,
    )
  }

  if (json) {
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  }
  return Response.redirect(`${new URL(request.url).origin}${redirectBase}?status=ok#thanks`, 303)
}
