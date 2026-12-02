# Production cutover using the existing backend

Current owner direction supersedes the earlier separate-project requirement. Reuse the existing SupaTudo-Staging project (xoyavflmiqfdclqbrxox) for the real application at R0. This is technically viable and requires no new database, data copy, reset, schema migration or paid plan. Preserve the personal account and all records unless an exact cleanup is approved. The original project gnfqjzysgsvhphslzdur and all other projects remain forbidden targets.

## Verified target and current gate

The approved backend is ACTIVE_HEALTHY in eu-west-1 (Ireland). After the specifically authorized cleanup, one personal/non-test account remains, the two known test accounts are absent, and there are no unowned legacy tasks. Database size including system data is approximately 12 MB. All six private tables retain RLS. Gmail SMTP remains enabled at smtp.gmail.com:587; confirmation is required, password minimum is 12, secure password changes are on, resend interval is one minute and the hosted email cap remains 30/hour. A conservative 10/hour setting is prepared but the CLI reports this field as unmanaged; it requires the dashboard.

The existing Vercel Hobby project remains supatudo-testing. https://supatudo.vercel.app is reserved on that same project and remains protected; https://supatudo-testing.vercel.app continues to work. Neither address is an unrestricted public launch. New signup and main-branch deployment remain disabled. No demo application/project was created.

## Completed authorized test cleanup

The owner explicitly authorized deletion of supatest1 and supatest2 and their 16 and 14 application rows respectively: 30 total. Both accounts were deleted through the existing guarded endpoint after fresh authentication and exact ownership/count checks. The previous third disposable account is also absent. Do not infer that every task with a test-like name belongs to a test account. Never delete the preserved personal account or filter its records by text/date.

Before deletion, application data was encrypted with Windows CurrentUser protection and a decryption roundtrip was verified. All non-test Auth identity and private-table hashes/counts matched afterward; six RLS flags stayed true. The temporary backup containing test records was removed, preserving a separately encrypted personal-only application snapshot. Deleted-account passwords were removed from ignored local configuration. That initial snapshot is not a full backup. A separate encrypted Auth/public logical archive and manifest have now been restored and checked in memory, including stable row hashes and RLS; provider/global configuration and off-device recovery still need an owner-controlled operating arrangement. The owner permits reusing the same aliases for final registration/recovery/deletion checks, but registration stays closed until legal/OAuth prerequisites are satisfied.

## Prepared configuration

- docs/public-release.env.example: non-secret Production variable reference. Reuse requires SUPATUDO_REUSE_EXISTING_PROJECT=true and SUPATUDO_DATA_REVIEW_APPROVED=true.
- scripts/check-public-release.mjs: requires explicit legal/data/public-release acknowledgements, main, the existing Vercel project ID, the permanent origin and live verified email/Google provider settings. These flags are attestations of completed review, not a substitute for legal compliance.
- supabase/reuse-production/auth.example.toml: inactive cutover reference. Signups stay off by default. Provider/SMTP secrets are not in the file. Existing authenticated users and database records are preserved.
- The three exact permanent-origin verification/reset/OAuth callbacks and deletion CORS origin can be added while the site remains protected. Keep necessary existing callbacks during transition; use exact URLs rather than wildcards.
- The older supabase/production templates/empty-target query apply only to a fresh alternative database. Their zero-row requirement does not apply to this intentional in-place reuse. The actual schema, ownership constraints and migration hashes remain unchanged.

## Cutover sequence after outstanding decisions

1. Resolve legal-review.md and public-launch.md. Insert a lawful authorized non-residential contact address or obtain specific applicable guidance; never invent an address. Confirm privacy retention/transfer/Information Officer and PAIA responsibilities.
2. Make and verify an encrypted offline backup, preserve the personal account; the specifically authorized test cleanup is already complete. No staging database dump is imported anywhere.
3. Set the existing project's Production variables from the prepared example using only its matching public publishable key. Set acknowledgement flags only after the corresponding facts are resolved. Vercel generates VERCEL_ENV, VERCEL_PROJECT_ID and VERCEL_GIT_COMMIT_REF; do not set them manually.
4. Change Site URL to https://supatudo.vercel.app, retain exact required callbacks, and set exact deletion origins. Keep verification/RLS/provider checks enabled. Use a narrowly declared CLI configuration and inspect its diff; never push secret-less provider templates over dashboard settings.
5. Prepare the actual legal publication date, public metadata/canonical sharing origin, truthful landing account-access copy and final registration policy. Preserve every layout/font/photo/component. Keep optional analytics, toolbar and tracking disabled.
6. Enable main in vercel.json only after approvals; the ignored-build and public-build guards still require all release gates. Deploy the first production artifact while protection remains on, check correct backend/assets/private-file denial and existing-account login before assigning the permanent alias to it.
7. If Google requires public pages for review, expose the legally complete landing/legal pages with new signup still closed, complete the Google public-audience/branding requirements, then open registration. Do not treat existing-account Google success as proof that arbitrary new Google users are accepted.
8. With all release prerequisites met, switch off protection only for the intended public production site, enable signup, then verify fresh private-browser signup/email verification/Google/recovery/persistence and two-account isolation on the permanent URL. Test deletion only on explicitly authorized new disposable users. Close registration again on a critical failure.
9. Update README to call the permanent URL public only once anonymous browser access and new account registration actually pass. Record CI, release commit, backup/cleanup evidence and operating responsibilities. disable automatic protected-preview builds against the reused live database, and main may then auto-deploy approved future production updates; do not couple database migrations to every frontend push.

## Rollback

Before opening signup, a protected rollback can use the last known-good app without changing database records. After real users exist, never restore an old database snapshot blindly or point production at a different backend. Close signup, preserve new records, investigate and apply a reviewed forward fix. Deleting a project, resetting tables or recreating accounts is not rollback.

After signup opens on the reused backend, the current restricted Preview guard intentionally fails rather than treating it as closed-registration staging. At cutover, disable preview auto-deployment for that backend and enable only the reviewed main production path. Future development should use separately isolated local/free infrastructure, never fixture cleanup against real users.
