# Supabase development setup

The owner-authorized hosted backend is SupaTudo-Staging (xoyavflmiqfdclqbrxox). The original project and all other projects are out of scope. The existing staging schema is already migrated: do not recreate it, reset it or replay seeds.

For an independently owned empty development project:

1. Authenticate locally with npx supabase login. Never send access tokens or database passwords through chat or store them in browser variables.
2. Confirm the exact target, back up existing data and link with npx supabase link --project-ref <DEVELOPMENT_REF>.
3. Review all four supabase/migrations files in timestamp order and npx supabase db push --dry-run before applying. They preserve unowned legacy rows. There are no seed accounts or database dumps.
4. Set exact Site URL/callbacks for the site's origin, including /?auth=verify, /?auth=reset and /?auth=callback. Require email verification, minimum password 12 and secure password changes. Keep anonymous sign-in off. Keep new signup off for restricted hosted testing; email login itself must stay enabled.
5. Configure Gmail SMTP privately as documented in production-smtp.md. Configure Google's client directly in Supabase, with its https://<REF>.supabase.co/auth/v1/callback provider URL. Never include provider secrets in Vercel.
6. Deploy supabase/functions/delete-account with JWT verification enabled. Privately configure exact ALLOWED_ORIGINS. It accepts only the session's verified user after recent authentication and explicit confirmation.
7. Verify all six private-table RLS flags and ownership policies. Use supabase/production/verify.sql as a read-only schema checklist, recognizing that nonempty staging row counts are expected.

The active supabase/config.toml is a safe local reference, not a backup of hosted secrets. Avoid applying the whole file to the existing hosted project: it could overwrite dashboard-only SMTP/provider settings. Any hosted change should be narrow and target-verified.

Optional scripts/staging-*.mjs use ignored .env.staging-test.local for dedicated owner-controlled test accounts. They are explicit integration tools, not automatic CI/deployment steps; some write fixture records or run a 25-minute timer. Review before running. The completed disposable-account deletion script was retired; deletion tests remain in tests/delete-account.test.js.
