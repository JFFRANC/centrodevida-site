# Contract — Contact Form Submission

The site has exactly one server-side surface: a Cloudflare Pages
Function that accepts contact-form submissions and emails them to the
church's designated inbox. This document is its full contract.

- **Function source**: `functions/api/contact.ts`
- **Public path**: `POST /api/contact`
- **Caller**: `ContactForm.tsx` (React island) when JS is enabled;
  the form's HTML `action="/api/contact"` POST when JS is disabled
  (progressive enhancement; FR-032 / SC-010)
- **Storage**: none. The function emails the message and forgets it.
  No database, no queue, no log of message body content.

## Request

### Headers

| Header | Required | Notes |
|---|---|---|
| `Content-Type` | yes | `application/json` (JS path) or `application/x-www-form-urlencoded` / `multipart/form-data` (no-JS fallback) |
| `Accept` | recommended | `application/json` for the JS path |

The function MUST accept both content types. JSON is the preferred
path; form-encoded is the fallback for the no-JS case.

### Body schema

Same `ContactMessage` Zod schema defined in `data-model.md` §10:

```ts
{
  name:        string  // 1–120 chars, trimmed
  email:       string  // RFC 5322, ≤ 254 chars
  phone?:      string  // ≤ 40 chars, trimmed (optional)
  message:     string  // 10–4000 chars, trimmed
  ministryKey?: string // ≤ 60 chars, optional, set when arriving from a Ministerios "Quiero unirme" CTA
  website?:    string  // honeypot — MUST be empty or absent
}
```

### Honeypot field

The form renders a `<label class="visually-hidden">Website<input
name="website" tabindex="-1" autocomplete="off"></label>`. Legitimate
users never fill it; most bots do. The function silently rejects any
submission where `website` is non-empty (returns `200 { ok: true }` so
the bot believes it succeeded), per FR-022 and the spec edge case
"Form spam".

### Example — JSON path

```http
POST /api/contact HTTP/1.1
Content-Type: application/json
Accept: application/json

{
  "name": "María González",
  "email": "maria@example.com",
  "phone": "+1 555 555 0123",
  "message": "Me gustaría unirme al ministerio de niños este sábado.",
  "ministryKey": "ninos"
}
```

### Example — no-JS fallback

```http
POST /api/contact HTTP/1.1
Content-Type: application/x-www-form-urlencoded

name=Mar%C3%ADa+Gonz%C3%A1lez&email=maria%40example.com&message=Me+gustar%C3%ADa+unirme+...
```

The no-JS fallback redirects (303) to a thank-you page after the
function processes the submission (see Responses §B).

## Responses

### A. JS path — `Accept: application/json`

#### 200 OK — message accepted

```json
{ "ok": true }
```

The form clears its inputs, replaces itself with a visible success
banner ("Gracias, recibimos tu mensaje y te responderemos pronto.")
that is announced by an `aria-live="polite"` region (FR-023).

#### 400 Bad Request — validation failed

```json
{
  "ok": false,
  "errors": {
    "email": "Ingresa un correo válido",
    "message": "El mensaje debe tener al menos 10 caracteres"
  }
}
```

The form re-renders with field-level errors next to the affected
inputs (FR-020). Error keys match the field names in the schema.
Error messages are returned in the **request locale** (the function
inspects the `Accept-Language` header, falling back to `es` if
neither `es` nor `en` is preferred).

#### 200 OK — silently ignored honeypot

When `website` is non-empty, the function returns `200 { ok: true }`
without sending the email and without logging body content. This
mimics success so the bot infrastructure marks the target as "live"
and moves on, while keeping the legitimate inbox clean.

#### 429 Too Many Requests — rate-limited

Cloudflare's built-in rate-limiting rules cap the endpoint at
**10 requests per IP per minute** (configured at the Pages project
level, not in code). The function does not implement application-level
rate-limiting beyond honeypot.

```json
{ "ok": false, "error": "rate_limited" }
```

#### 5xx — upstream email provider failure

If the transactional email send fails (provider 5xx, network),
the function returns:

```json
{ "ok": false, "error": "delivery_failed" }
```

The form shows a "No pudimos enviar tu mensaje. Intenta de nuevo o
escríbenos directamente a {email}." message and surfaces the
church's email address as a fallback link.

### B. No-JS fallback path — no `Accept: application/json`

| Outcome | Status | Action |
|---|---|---|
| Success | 303 See Other | `Location: /<lang>/contact?status=ok#thanks` |
| Validation error | 303 See Other | `Location: /<lang>/contact?status=invalid#form` (the page renders error summary based on the query param) |
| Rate-limited / delivery failed | 303 See Other | `Location: /<lang>/contact?status=error#form` |

The Contacto page reads `?status` on render and shows the corresponding
banner — same wording as the JS path. This satisfies FR-023 and
SC-010 simultaneously.

## Side effects

The function:

1. Validates the parsed body against the `ContactMessage` Zod schema.
2. If `website` is non-empty → return success without sending.
3. Composes an email:
   - **From**: `Centro de Vida Web <noreply@<chosen-mail-domain>>`
   - **Reply-To**: the submitter's `email`
   - **To**: the church's designated inbox (configured via the
     `CHURCH_INBOX_EMAIL` Pages env var; never hard-coded)
   - **Subject**: `[Web] Mensaje de <name>` (or `[Web] Quiero unirme:
     <Ministry name>` when `ministryKey` is present and resolves)
   - **Body**: plain text — fields formatted as
     `Nombre: <name>\nCorreo: <email>\nTeléfono: <phone or "—">\n
     Ministerio: <resolved name or "—">\nMensaje:\n<message>`
4. Sends via the configured transactional email provider (R11 in
   `research.md`; provider choice deferred to `/speckit-implement`).
5. Returns the appropriate response.

## Security & privacy

- No persistence of message content. No logs that include `email`,
  `phone`, or `message` body. Application logs (Cloudflare's request
  log) capture method, path, status, and a request ID only.
- Cloudflare's default DDoS / WAF protections apply.
- No CORS configured beyond same-origin (the only legitimate caller is
  the site itself).
- Secrets (`CHURCH_INBOX_EMAIL`, `EMAIL_PROVIDER_API_KEY`) live in
  Cloudflare Pages env vars; never in source.

## Test coverage

`tests/e2e/contact.spec.ts` covers:

- JSON path success → success banner appears, form clears
- JSON path validation error → field-level messages render
- No-JS path success → 303 redirect → success banner from query param
- Honeypot filled → 200 with no email sent (mocked provider)
- Empty `message` → 400 with `errors.message`
- Pre-filled `ministryKey` from Ministerios CTA flows through correctly

`tests/unit/content.test.ts` covers schema parsing edge cases
(boundary lengths, optional fields, malformed email).
