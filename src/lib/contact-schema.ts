import { z } from 'zod'

/**
 * Shared schema for the contact-form payload. Imported by:
 *  - `src/components/contact/ContactForm.tsx` (React island, client-side validation)
 *  - `functions/api/contact.ts` (Cloudflare Pages Function — keeps its own inlined
 *    copy because it can't reach Astro path aliases at edge runtime; the two
 *    MUST stay in sync)
 *  - `tests/unit/*` Vitest suites
 *
 * Lives in `lib/` (not `content/config.ts`) because Astro's `astro:content`
 * module is server-only — bundling it for a client island fails the build.
 */
export const ContactMessage = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().email().max(254),
  phone: z.string().trim().max(40).optional(),
  message: z.string().trim().min(10).max(4000),
  ministryKey: z.string().trim().max(60).optional(),
  /** Honeypot — must be empty. */
  website: z.string().max(0).optional(),
})

export type ContactMessageInput = z.infer<typeof ContactMessage>
