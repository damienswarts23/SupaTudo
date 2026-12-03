<img src="public/brand/symbol.svg" width="44" alt="SupaTudo double-chevron symbol" />

# SupaTudo

A free, independent productivity application by [Damien Swarts](https://damien-swarts.pages.dev/). Plan your day, make time for focused work and reflect on what mattered.

**[Hosted website — restricted testing](https://supatudo-testing.vercel.app)** · [Repository](https://github.com/damienswarts23/SupaTudo)

The hosted site requires the owner's Vercel authentication and an existing SupaTudo account. Public registration is closed. The permanent [supatudo.vercel.app](https://supatudo.vercel.app) address is reserved but also remains protected pending [public-launch closeout](docs/public-launch.md). The existing backend is approved for assessment for production reuse, preserving personal data without requiring another project. This is not yet an unrestricted production release; [legal release requirements](docs/legal-review.md) remain outstanding.

![SupaTudo landing page](docs/images/landing.webp)

## The application

- Create, edit, schedule, complete and restore tasks, with private lists, search and history.
- Run 25-minute focus sessions with pause, resume and persistence across refreshes.
- Save daily reflections and revisit previous entries.
- Sign in with verified email/password or Google, recover a password, export data and delete an account securely.
- Use a responsive workspace with keyboard-friendly native dialogs and reduced-motion preferences.

Screenshots show the actual application with fictional example data.

![Daily workspace](public/images/product-plan.webp)

| Focus session | Daily review |
| --- | --- |
| ![Focus session](public/images/product-focus.webp) | ![Daily review](public/images/product-reflect.webp) |

## Stack

React 19, Vite 8 and the Supabase JavaScript SDK. Supabase provides PostgreSQL, authentication and the account-deletion Edge Function. Static hosting uses Vercel Hobby. Tests use Vitest, Testing Library and an isolated PostgreSQL-compatible PGlite database. No additional application framework or paid service is required.

## Run locally

Use Node.js 24 and npm.

```sh
git clone https://github.com/damienswarts23/SupaTudo.git
cd SupaTudo
npm ci
cp .env.example .env.local
```

On Windows, use `Copy-Item .env.example .env.local`. Set your development project's public connection settings:

```dotenv
VITE_SUPABASE_ENVIRONMENT=staging
VITE_SUPABASE_URL=https://YOUR_DEVELOPMENT_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLIC_PUBLISHABLE_KEY
```

```sh
npm run dev -- --host 127.0.0.1
```

Open `http://127.0.0.1:5173/`. Signed-out visitors see the landing page; `/?auth=signin` opens sign-in. Restart Vite after changing environment variables. A new checkout does not include credentials or test accounts.

Only public Supabase connection settings belong in browser variables. Never put service-role keys, SMTP passwords, OAuth secrets or CLI tokens in a `VITE_` variable. Local environment files and CLI state are ignored by Git and excluded from deployment uploads.

## Database and authentication

Follow [Supabase setup](docs/staging-setup.md) for the four ordered migrations, verified email/password and Google authentication, exact callback URLs and the deletion function. Migrations are additive: they preserve existing legacy rows without assigning their ownership. Review and back up an existing database before applying them; never reset it or import staging records into production.

The current hosted project uses only SupaTudo-Staging, with new registrations disabled, verification required and RLS enabled. Gmail SMTP supplies low-volume transactional mail. Provider secrets stay in Supabase. The current [production cutover](docs/production-setup.md) reuses this backend in place, preserving personal data; its inactive reference is in `supabase/reuse-production/`. Older fresh-database templates under `supabase/production/` are alternatives, not instructions to empty this database.

## Checks and deployment

```sh
npm test
npm run lint
npm audit
npm run build
```

Vercel installs with `npm ci`, runs `npm run build:vercel` and serves `dist`. The deployment guard accepts only an explicitly restricted Preview against the approved staging backend, or an explicitly reviewed production backend, including the existing project only after the reuse/data-review opt-ins. Public Vercel builds additionally require completed legal/data/release acknowledgements. A production build against the existing backend fails without the explicit reuse/data-review acknowledgements. Ordinary `npm run build` is a local check, not public-release authorization.

See [deployment instructions](docs/deployment.md) for CLI deployment, the protected stable URL, exact redirects and the approved `preview` branch workflow. Production-branch automatic deployments are disabled; the ignored-build policy also blocks unapproved branches and production environments. GitHub connection status and any remaining account-level setup are recorded in the [release report](docs/verification.md).

## Security and privacy

Every private table uses row-level security and authenticated ownership checks. Foreign keys prevent cross-account list/task references; server-side focus controls validate timer actions. Account deletion requires a verified session, recent authentication, an allowed origin and explicit confirmation; privileged access stays in the Edge Function.

Authentication callbacks exchange codes once, remove sensitive URL parameters and retain recovery/error states. Optional local drafts are scoped to a user. Supabase stores saved records; there are no embedded demo accounts or bundled database records. The service does not claim end-to-end encryption. [Security audit](docs/security-audit.md) · [Privacy policy](privacy/index.html) · [Terms](terms/index.html).

## Source structure

```text
src/                  React application, components, hooks and data layer
public/               Optimized imagery, brand assets and licence texts
privacy/ terms/       Static legal pages
licenses/             Public third-party notices page
supabase/             Ordered migrations, deletion function and setup templates
tests/                Interaction, authentication, database and security tests
scripts/              Build guards and explicit staging verification tools
docs/                 Setup, release evidence, legal gates and asset provenance
```

## Licensing and credits

SupaTudo's name, identity and application are independently developed. This repository does not grant an open-source licence to SupaTudo's own code or branding. Third-party packages retain their MIT/0BSD and other applicable upstream licences; full notices remain in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and `public/licenses/`.

Photography by [Yusuf Çelik](https://www.pexels.com/photo/opened-notebook-with-blank-pages-18677608/) and [Karolis Samuolis](https://www.pexels.com/photo/desk-by-window-12020986/), used under the [Pexels Licence](https://www.pexels.com/license/). Images are locally optimized photographs, not AI-generated artwork. [Asset sources, processing and hashes](docs/landing-assets.md).

Privacy and support: [supatudo.app@gmail.com](mailto:supatudo.app@gmail.com).

Privacy operations prepared for approval: [PAIA draft](docs/privacy/paia-manual-draft.md), [retention](docs/privacy/retention-procedure.md), [incident response](docs/privacy/incident-response.md) and [international processing](docs/privacy/international-processing.md). These drafts do not resolve the outstanding address/Information Officer guidance or make the protected site a public release.
