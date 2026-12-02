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

Stable protected testing URL: https://supatudo-testing.vercel.app. Deployment ID, source commit and final hosted smoke-test outcomes will be recorded after the authorized update. All Deployments protection, closed registration, email verification and RLS must remain unchanged. The application target remains Preview, not Production. No public release is authorized.

GitHub integration connection was attempted using the existing authenticated Vercel session; Vercel refused repository access. Safe automatic-deployment policy is prepared: only the approved preview branch may build, main/production and other branches are skipped. The owner may need to grant the existing Vercel GitHub app access to this one repository. CLI deployment remains available without that app permission.

## Genuine public-release blockers

See legal-review.md: responsible-party address disclosure without exposing a residential address; actual provider region/cross-border/retention facts and privacy processes; applicable Information Officer/PAIA responsibilities and final legal publication review. Supabase Free capacity is full: a separate empty production backend is unavailable without a separately approved free-capacity plan. No staging users or records may be copied to future production. Public OAuth branding/audience requirements must be completed for general availability. Public registration and unrestricted access remain blocked.
