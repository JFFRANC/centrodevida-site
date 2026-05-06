# Centro de Vida — Sitio web

Sitio web institucional bilingüe (Español + Inglés) para una iglesia
cristiana en Brenham, Texas. Estático, generado con Astro, desplegado
en Cloudflare Pages.

## Stack

- **Astro 5** + React 19 (sólo en islas interactivas) + TailwindCSS 3
- **TypeScript estricto**
- **Cloudflare Pages** + una **Cloudflare Pages Function** (`/api/contact`)
- Sin CMS, sin base de datos, sin backend — el contenido es markdown +
  JSON versionado en Git

## Documentación viva

| Documento | Para qué sirve |
|---|---|
| [Constitución](.specify/memory/constitution.md) | Principios no negociables (mobile-first, WCAG AA, performance, SEO, voz) |
| [Spec del sitio](specs/001-church-website/spec.md) | Requisitos funcionales + criterios de éxito medibles |
| [Plan de implementación](specs/001-church-website/plan.md) | Stack, justificaciones, gates |
| [Modelo de datos](specs/001-church-website/data-model.md) | Schemas Zod de las 9 colecciones de contenido |
| [Contrato del formulario](specs/001-church-website/contracts/contact-form.md) | API del único endpoint del sitio |
| [Quickstart](specs/001-church-website/quickstart.md) | Ciclo de desarrollo local + deploy |
| [Tasks](specs/001-church-website/tasks.md) | Trazabilidad completa (97 tareas) |

## Empezar

```bash
pnpm install
cp .env.example .env   # editar CHURCH_INBOX_EMAIL si vas a probar el form
pnpm dev               # http://localhost:4321
```

## Comandos del día a día

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Servidor de desarrollo con HMR |
| `pnpm build` | Build estático a `./dist/` |
| `pnpm preview` | Sirve el build local |
| `pnpm lint` | ESLint con `--max-warnings 0` |
| `pnpm typecheck` | `astro check && tsc --noEmit` |
| `pnpm test:unit` | Vitest (helpers de i18n / content / seo) |
| `pnpm test:e2e` | Playwright + axe-core (con JS) |
| `pnpm test:e2e:nojs` | Playwright sin JS (gate de progressive enhancement) |
| `pnpm test:lighthouse` | Lighthouse CI sobre las 20 rutas (perf ≥ 90 / a11y ≥ 95) |
| `pnpm placeholders` | Reporte de placeholders pendientes de reemplazo |
| `pnpm verify` | Cadena completa: lint → typecheck → unit → e2e → lighthouse |

## El gate `pnpm verify`

Es la cadena de calidad que CI ejecuta y que cada PR debe pasar.
Equivale al gate de la constitución (a11y, performance, progressive
enhancement, SEO). Si pasa local, pasa en CI.

## Estructura de archivos

```
centrodevida/
├── astro.config.mjs       # Config + i18n (es default, /es/* y /en/*)
├── tailwind.config.mjs    # Tokens "Cálido y familiar" + breakpoints exactos
├── functions/api/         # Cloudflare Pages Function (contact form)
├── src/
│   ├── content/           # Las 9 colecciones (sermons, events, ministries, leaders, donation-methods, albums, services, pages, site)
│   ├── i18n/              # routes.ts (es ↔ en mapping) + ui.ts (etiquetas)
│   ├── lib/               # i18n / seo / content / contact-schema helpers
│   ├── components/global/ # Navbar, Footer, MobileMenu, LanguageSwitcher, FloatingDonate, BackToTop, LazyEmbed
│   ├── components/<page>/ # Componentes específicos por página
│   ├── layouts/           # BaseLayout + PageLayout
│   ├── pages/es/          # Rutas en español
│   ├── pages/en/          # Rutas en inglés
│   └── styles/global.css  # Reset + @font-face + tokens base
├── public/                # Estáticos (fonts, _redirects, favicon, gallery)
├── tests/unit/            # Vitest (33 casos)
└── tests/e2e/             # Playwright (US1, US2, US3, US4, a11y, language-switcher, seo, no-JS)
```

## Workflow del cliente — handoff

Antes de lanzar, todo el contenido de placeholder debe reemplazarse con
el contenido real de la iglesia. El proceso:

1. `pnpm placeholders` → genera `placeholder-report.md` con cada string
   pendiente (ordenado por colección y archivo)
2. La iglesia llena los campos reales: nombre, dirección, teléfono,
   correo, biografías de pastores, fotos, plataformas de donación,
   sermones, eventos, etc.
3. Cada cambio es un PR con la línea **Constitution Check**
   confirmando que no se viola ningún principio
4. `pnpm verify` queda verde
5. Merge a `master` → Cloudflare Pages despliega automáticamente

## Despliegue

Git-driven. `master` → producción. Cualquier otra rama → preview en
`<branch>.<project>.pages.dev`. Sin pasos manuales más allá del push.

## Filosofía

> Si Tailwind no tiene el token, la constitución lo prohíbe.
> Si la página no rinde sin JavaScript, no rinde.
> Si una imagen no tiene `alt`, no se mergea.

(Constitución v1.0.0, ratificada el 2026-05-02.)
