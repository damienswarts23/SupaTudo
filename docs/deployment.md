# Deployment

SupaTudo currently uses the existing Vercel Hobby project **supatudo-testing** and **SupaTudo-Staging** only. Public registration is closed. All deployments require Vercel Authentication. No production database has been provisioned; no other project may be modified.

## Current configuration

- Node.js 24; install: npm ci; build: npm run build:vercel; output: dist.
- Preview variables: SUPATUDO_RESTRICTED_TESTING=true, VITE_SUPABASE_ENVIRONMENT=staging, the staging URL and its public publishable key.
- The build guard queries live Auth settings and refuses open signup, disabled verification or missing email/Google login. Production builds refuse staging/original project references.
- vercel.json preserves legal rewrites, CSP, frame denial, nosniff and restrictive permissions. X-Robots-Tag and page metadata prevent indexing during restricted testing.
- Stable protected testing address: https://supatudo-testing.vercel.app. This aliases a Preview deployment, not a production release. Never promote the staging artifact.

## CLI update

Run tests, lint, npm audit and a restricted build first. From an authenticated, correctly linked checkout, run npx vercel deploy --yes. Do not add --prod. Check the returned deployment reaches READY, verify All Deployments protection before assigning the stable alias, then use npx vercel alias set <PREVIEW_URL> supatudo-testing.vercel.app. Keep the previous protected deployment for rollback.

The upload denylist excludes environments, CLI state, tests, database scripts, documentation and local reference material. Never upload the whole development folder as an archive. Owner-authenticated checks must confirm app, images, legal routes, security headers, private-file denial and the exact built assets; anonymous requests must remain protected.

## Authentication and deletion origins

In SupaTudo-Staging, allow the exact stable HTTPS origin callbacks /?auth=verify, /?auth=reset and /?auth=callback. Preserve needed localhost callbacks and the existing protected immutable Preview. No broad wildcard redirects. Set the deletion function's private ALLOWED_ORIGINS to those exact approved origins. The Google provider callback remains https://xoyavflmiqfdclqbrxox.supabase.co/auth/v1/callback; Google secrets stay in Supabase.

## GitHub integration

The existing repository is https://github.com/damienswarts23/SupaTudo. Connect only that repository to supatudo-testing using the owner's existing GitHub installation. The owner has connected the existing installation for this repository, independently verified through project metadata. No deployment token is stored in the repository.

main is the source/review branch and does not deploy automatically. Only an explicitly approved update to the preview branch may trigger a protected Preview build. vercel.json blocks main and the ignored-build command skips every branch/environment except preview + Preview + the restricted flag. Branch updates still require the owner's approval; do not use GitHub integration to bypass release restrictions. The production environment has no Supabase credentials.

GitHub Actions runs tests, lint, audit and a local build with no deployment token or private environment. It does not publish artifacts or deploy.

## Public-release gate

Do not remove protection, open registration, enable production auto-deployment, change noindex or claim a public launch until docs/legal-review.md is resolved and the owner separately approves release. The owner now requests reusing the existing backend in place, preserving personal accounts/data. This avoids the free-slot constraint; no reset, copy or migration to another project is required. Explicit reuse/data/legal release gates remain. See public-launch.md for the consolidated closeout. See production-setup.md and verification.md.

Official configuration references: [Vercel Git branch policy](https://vercel.com/docs/project-configuration/git-configuration), [CLI aliases](https://vercel.com/docs/cli/alias), and [toolbar controls](https://vercel.com/docs/vercel-toolbar/managing-toolbar).

The GitHub connection and branch policy were exercised with an approved documentation-only push. Only preview produced a READY deployment; main produced none and the existing blank bootstrap remained the sole Production-labelled deployment. Both branch CI runs passed. Keep the stable testing alias on the last smoke-tested Preview; moving it is a routine post-verification action, not a production promotion.
