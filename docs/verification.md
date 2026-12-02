# Release verification

2 December 2026. Owner approved the final design/functionality and authorized repository cleanup, commit/push and protected Preview update. No redesign, paid service, mobile work or other-project modification.

## Completed before commit

- 57 tests across 14 files passed, including database RLS/ownership, task interactions, focus, auth/recovery/callback errors, deletion and automatic-deployment restrictions.
- ESLint passed. npm audit: zero vulnerabilities. Local production-mode build, restricted live-Auth-checked build and isolated synthetic production-guard build passed.
- Actual Chromium checks passed at 1440/768/390/320-pixel widths: no horizontal overflow or JavaScript errors, responsive images, navigation, sign-in/back and unchanged workspace. Real SDK interaction with isolated fictional transport passed login/logout, recovery, Google-style code exchange and expired callback handling. These fixture checks are distinct from live-provider confirmation.
- Live staging: both verified accounts can sign in, registration is rejected, six-table cross-account/anonymous reads denied, allowed/unapproved CORS checked and invalid deletion confirmation rejected. No record writes/deletions during these checks.
- Earlier hosted Google completion was personally confirmed by the owner. Gmail delivered verification/recovery; the authorized disposable account's recovered password worked, original password failed, account/owned records were erased and other data preserved. Screenshot-exposed retained-account passwords were rotated and old sessions revoked.
- Staging Site URL and three exact stable testing callbacks configured. Existing localhost/immutable Preview callbacks preserved. Deletion's allowed origins include the stable site. Every private-table hash/count and Auth identity hash matched before/after those configuration changes; all six RLS flags true.
- Full source/history/output audit and licence checks completed; see security-audit.md and landing-assets.md. Approved workspace sources/CSS preserved.

## Hosted update

Stable protected testing URL: https://supatudo-testing.vercel.app.

Current automatic GitHub Preview commit: 2bdf80646e04295c0a24af47432c2003275c72f7. Immutable Preview: https://supatudo-testing-gccjv5tyf-damienswarts24.vercel.app. Deployment ID: dpl_5vpaJP6VJFb7M2J9aUXQe9BS4hRj. Vercel reported READY with a Preview target. Application assets are identical to approved implementation commit 0f29eb775b3540de5696a30ac3eb7891740f5456; subsequent changes are documentation only.

Hosted owner-authenticated checks passed for 27 app/legal/brand/image/private paths, plus the legal stylesheet. Deployed JavaScript and CSS match the local build byte-for-byte. Security headers and noindex are present; private local paths return 404. Anonymous stable/immutable app, legal and asset requests are protected. Exact stable deletion CORS succeeds; anonymous deletion returns 401. All Deployments protection and Node 24 were independently reconfirmed. Vercel's injected Preview toolbar was disabled for this project only, preserving the approved design/CSP.

GitHub Actions Checks passed on the application commit: https://github.com/damienswarts23/SupaTudo/actions/runs/46954684993. All Deployments protection, closed registration, email verification and RLS must remain unchanged. The application target remains Preview, not Production. No public release is authorized.

Browser verification rendered the actual deployed responses fetched through the owner-authenticated Vercel CLI in isolated Chromium at 1440/768/390/320 pixels. This transport avoids copying protection bypass credentials into the browser; anonymous edge requests were tested separately. Images, no overflow/errors, sign-in navigation, direct refresh and legal pages passed. Live staging email sign-in, workspace session persistence after refresh, Focus/Review dialogs and logout passed without saving tasks/reflections or deleting data. Full personal Google completion on the new stable alias was not repeated; the previous protected origin was confirmed by the owner, and exact new callbacks are configured.

The owner connected the existing Vercel GitHub app to damienswarts23/SupaTudo. Authenticated project metadata verifies that exact repository, Production Branch main, Node 24, Git fork protection and All Deployments authentication. Only an approved preview branch update may build automatically; main/production and other branches remain blocked. The documentation-only push was verified end to end: exactly one READY automatic deployment from preview, none from main, and no new Production deployment. Both GitHub CI runs passed the full test/lint/audit/build workflow. The automatic Preview passed owner-authenticated HTTP asset/legal/security tests before moving the stable protected alias.

## Genuine public-release blockers

See legal-review.md: responsible-party address disclosure without exposing a residential address; actual provider region/cross-border/retention facts and privacy processes; applicable Information Officer/PAIA responsibilities and final legal publication review. Supabase Free capacity is full: a separate empty production backend is unavailable without a separately approved free-capacity plan. No staging users or records may be copied to future production. Public OAuth branding/audience requirements must be completed for general availability. Public registration and unrestricted access remain blocked.

Automatic-deployment CI evidence: preview: https://github.com/damienswarts23/SupaTudo/actions/runs/46957137735; main: https://github.com/damienswarts23/SupaTudo/actions/runs/46957137618. The stable alias is advanced after smoke checks, not automatically promoted to Production. Registration, verification, RLS and legal gates remain unchanged.
