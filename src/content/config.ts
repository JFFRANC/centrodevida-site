import { defineCollection, z } from 'astro:content'
import { glob } from 'astro/loaders'

// Shared enums
const Locale = z.enum(['en', 'es'])
const ServiceLanguage = z.enum(['en', 'es', 'bilingual'])
const DonationCategory = z.enum(['tithe', 'general', 'missions', 'special'])

const HHMM = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)

// 1. services — JSON files per service, organized by locale subdir
const services = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/services' }),
  schema: z.object({
    id: z.string(),
    dayOfWeek: z.enum([
      'sunday',
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
    ]),
    startTime: HHMM,
    endTime: HHMM.optional(),
    name: z.string().min(1),
    language: ServiceLanguage,
    description: z.string().optional(),
    order: z.number().int().nonnegative(),
  }).refine(
    (s) => !s.endTime || s.endTime > s.startTime,
    { message: 'endTime must be after startTime', path: ['endTime'] },
  ),
})

// 2. sermons — MDX/MD per sermon, locale subdir
const sermons = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/sermons' }),
  schema: z.object({
    id: z.string(),
    title: z.string().min(1),
    date: z.coerce.date().refine((d) => d.getTime() <= Date.now() + 24 * 60 * 60 * 1000, {
      message: 'Sermon date may not be in the future at build time',
    }),
    preacher: z.string().min(1),
    series: z.string().optional(),
    bibleBook: z.string().optional(),
    bibleReference: z.string().optional(),
    durationSeconds: z.number().int().positive(),
    mediaKind: z.enum(['video', 'audio']),
    mediaUrl: z
      .string()
      .url()
      .refine(
        (url) => {
          try {
            const host = new URL(url).hostname.replace(/^www\./, '')
            return [
              'youtube.com',
              'youtu.be',
              'soundcloud.com',
              'spotify.com',
              'open.spotify.com',
              'example.invalid',
            ].includes(host)
          } catch {
            return false
          }
        },
        {
          message:
            'mediaUrl host must be one of: youtube.com, youtu.be, soundcloud.com, spotify.com, open.spotify.com (or example.invalid for placeholders)',
        },
      ),
    thumbnailUrl: z.string().url().optional(),
    downloadUrl: z.string().url().optional(),
    language: Locale,
    draft: z.boolean().default(false),
  }),
})

// 3. events — MDX, locale subdir
const events = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/events' }),
  schema: z
    .object({
      id: z.string(),
      title: z.string().min(1),
      startsAt: z.coerce.date(),
      endsAt: z.coerce.date().optional(),
      location: z.string().min(1),
      imageUrl: z.string().url().optional(),
      imageAlt: z.string().optional(),
      shortDescription: z.string().max(280),
      registrationUrl: z.string().url().optional(),
      recurring: z.boolean().default(false),
      recurringNote: z.string().optional(),
      draft: z.boolean().default(false),
    })
    .refine((e) => !e.endsAt || e.endsAt > e.startsAt, {
      message: 'endsAt must be after startsAt',
      path: ['endsAt'],
    })
    .refine((e) => !e.imageUrl || (e.imageAlt && e.imageAlt.length > 0), {
      message: 'imageAlt is required when imageUrl is provided',
      path: ['imageAlt'],
    })
    .refine((e) => !e.recurring || (e.recurringNote && e.recurringNote.length > 0), {
      message: 'recurringNote is required when recurring=true',
      path: ['recurringNote'],
    }),
})

// 4. ministries — MD, locale subdir
const ministries = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/ministries' }),
  schema: z
    .object({
      id: z.string(),
      name: z.string().min(1),
      shortDescription: z.string().max(160),
      leaderName: z.string().min(1),
      meetingSchedule: z.string().min(1),
      iconKey: z.string().optional(),
      imageUrl: z.string().url().optional(),
      imageAlt: z.string().optional(),
      contactPrefillKey: z.string().min(1),
      order: z.number().int().nonnegative(),
      active: z.boolean().default(true),
    })
    .refine((m) => !m.imageUrl || (m.imageAlt && m.imageAlt.length > 0), {
      message: 'imageAlt is required when imageUrl is provided',
      path: ['imageAlt'],
    }),
})

// 5. leaders — MD, locale subdir
const leaders = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/leaders' }),
  schema: z
    .object({
      id: z.string(),
      fullName: z.string().min(1),
      role: z.string().min(1),
      isLeadPastor: z.boolean().default(false),
      photoUrl: z.string().url(),
      photoAlt: z.string().min(1),
      personalVerse: z.string().optional(),
      personalVerseReference: z.string().optional(),
      order: z.number().int().nonnegative(),
    })
    .refine((l) => !l.personalVerse || (l.personalVerseReference && l.personalVerseReference.length > 0), {
      message: 'personalVerseReference is required when personalVerse is set',
      path: ['personalVerseReference'],
    }),
})

// 6. donation-methods — JSON, discriminated union on `kind`
const WebFlowMethod = z.object({
  id: z.string(),
  kind: z.literal('web-flow'),
  name: z.string().min(1),
  iconKey: z.string(),
  url: z.string().url(),
  categoryDeepLinks: z.record(DonationCategory, z.string().url()).optional(),
  acceptedCategories: z.array(DonationCategory).nonempty(),
  order: z.number().int().nonnegative(),
})

const HandleMethod = z.object({
  id: z.string(),
  kind: z.literal('handle'),
  name: z.string().min(1),
  iconKey: z.string(),
  handle: z.string().min(1),
  instructionsKey: z.string().min(1),
  acceptedCategories: z.array(DonationCategory).nonempty(),
  order: z.number().int().nonnegative(),
})

const donationMethods = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/donation-methods' }),
  schema: z
    .discriminatedUnion('kind', [WebFlowMethod, HandleMethod])
    .refine(
      (m) => {
        if (m.kind !== 'web-flow' || !m.categoryDeepLinks) return true
        return Object.keys(m.categoryDeepLinks).every((cat) =>
          m.acceptedCategories.includes(cat as z.infer<typeof DonationCategory>),
        )
      },
      {
        message:
          'Every key in categoryDeepLinks must also appear in acceptedCategories',
        path: ['categoryDeepLinks'],
      },
    ),
})

// 7. albums — JSON
const albums = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/albums' }),
  schema: z
    .object({
      id: z.string(),
      title: z.string().min(1),
      date: z.coerce.date().optional(),
      description: z.string().optional(),
      coverPhoto: z.string().min(1),
      photos: z
        .array(
          z.object({
            file: z.string().min(1),
            alt: z.string().min(1),
            caption: z.string().optional(),
          }),
        )
        .min(1),
      order: z.number().int().nonnegative(),
    })
    .refine((a) => a.photos.some((p) => p.file === a.coverPhoto), {
      message: 'coverPhoto must match one of photos[].file',
      path: ['coverPhoto'],
    })
    .refine(
      (a) => new Set(a.photos.map((p) => p.file)).size === a.photos.length,
      { message: 'Photo filenames must be unique within the album', path: ['photos'] },
    ),
})

// 8. pages — MDX page-block prose
const pages = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/pages' }),
  schema: z.object({
    id: z.string(),
    title: z.string().optional(),
  }),
})

// Note on the site singleton: Astro's `file()` loader expects an
// array or object-of-entries, neither of which fits a single info
// object cleanly. We export the Zod schema here for shared use and
// `lib/content.ts` imports the JSON directly via Vite — runtime parse
// at build time, validation errors fail the build.
export const SiteInfoSchema = z.object({
  churchName: z.string().min(1),
  tagline: z.object({ en: z.string(), es: z.string() }),
  address: z.object({
    streetLines: z.array(z.string()).nonempty(),
    city: z.string(),
    region: z.string(),
    postalCode: z.string(),
    country: z.string(),
  }),
  geo: z
    .object({
      latitude: z.number(),
      longitude: z.number(),
    })
    .optional(),
  phone: z.string().min(1),
  email: z.string().email(),
  officeHours: z.object({ en: z.string(), es: z.string() }).optional(),
  socialLinks: z.array(
    z.object({
      platform: z.enum([
        'facebook',
        'instagram',
        'youtube',
        'tiktok',
        'twitter',
        'whatsapp',
        'spotify',
      ]),
      url: z.string().url(),
      label: z.string().min(1),
    }),
  ),
  liveStreamUrl: z.string().url().optional(),
  primaryDonationUrl: z.string().url().optional(),
})
export type SiteInfo = z.infer<typeof SiteInfoSchema>

// Note: the shared `ContactMessage` schema lives at `src/lib/contact-schema.ts`.
// Keeping it out of this file avoids pulling the server-only `astro:content`
// module into the React island bundle.

export const collections = {
  services,
  sermons,
  events,
  ministries,
  leaders,
  'donation-methods': donationMethods,
  albums,
  pages,
}
