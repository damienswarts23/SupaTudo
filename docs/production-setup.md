# Future production setup

No separate production backend is available: the owner confirmed the Supabase Free active-project limit is reached. Do not pause, delete or alter another project, create a paid plan or relabel staging as production. Current availability is owner-protected staging only.

After legal resolution and explicit release approval:

1. Establish a free, separately authorized production target when capacity is available. Confirm its reference differs from original and staging and that Auth and application tables contain no data. Stop if nonempty; never reset it.
2. Review the four ordered migrations and their hashes in supabase/production/migration-manifest.json. Use migrations only: no staging dump, accounts, fixtures, local environment or CLI state.
3. Authenticate/link to that exact target; review the CLI dry run before applying. Run supabase/production/verify.sql to confirm empty tables, six RLS flags, ownership and RPC grants. Review validation of the legacy-compatible task-name constraint on a fresh empty target.
4. Deploy the account-deletion function with JWT verification and exact approved ALLOWED_ORIGINS. Keep privileged credentials server-side.
5. Review supabase/production/config.example.toml: verified email, signup initially off, secure password/email change, minimum password 12, no anonymous login, exact HTTPS Site URL/callbacks and no preview wildcards. Hosted configuration must be checked independently after application.
6. Configure Gmail SMTP privately and assess free sending capacity/processing safeguards. A separate production Google client is recommended; store its secret only in Supabase. Complete any Google public-audience/branding review before promising general Google sign-in.
7. Vercel browser settings are only VITE_SUPABASE_ENVIRONMENT=production, VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY. SUPATUDO_PRODUCTION_REF is the non-browser build guard. No passwords, service-role keys or tokens. Production variables currently remain absent.
8. Test real verification/recovery, two-account isolation, disposable deletion, email delivery, callback refresh and private-file denial on the exact target. Never use an existing user's account for destructive checks.
9. Resolve legal-review.md and obtain owner approval before opening registration, changing noindex/protection or enabling public deployment. Effective legal dates and actual region/retention facts must be accurate.

Production templates are preparation only. The ordinary local build or a synthetic build passing is not evidence that a production environment exists.
