# Self-hosted fonts

Per constitution Principle III, the site MUST NOT load fonts from
third-party CDNs. Both font files live here and are referenced via
`@font-face` in `src/styles/global.css`.

| File | Family | Use | Source / license |
|---|---|---|---|
| `Inter-Variable.woff2` | Inter | Body (`font-sans`) | [Inter](https://github.com/rsms/inter), SIL OFL 1.1 |
| `Fraunces-Variable.woff2` *(not yet committed — see below)* | Fraunces | Titles (`font-serif`) | [Fraunces](https://github.com/undercase/Fraunces), SIL OFL 1.1 |

## Action required: add Fraunces

Until `Fraunces-Variable.woff2` is added, titles fall back to the
system serif stack (`Georgia`, etc.) declared in `tailwind.config.mjs`.
That works but does not match the **Cálido y familiar** direction
confirmed during clarification Q4.

To add it:

1. Download the latest variable build from
   <https://fonts.google.com/specimen/Fraunces> ("Download family"),
   pick `Fraunces[SOFT,WONK,opsz,wght].ttf`, and convert to woff2 with
   `pyftsubset` or an online tool.
2. Place the resulting file at `public/fonts/Fraunces-Variable.woff2`.
3. The existing `@font-face` rule in `src/styles/global.css` already
   points at this path — no code change required.
