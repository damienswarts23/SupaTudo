# Release security audit

Reviewed 2 December 2026. Scope: the existing SupaTudo repository, all reachable Git history after fetching remote refs, local release files, the browser bundle and SupaTudo-Staging. No other backend was modified.

## Credentials

Gitleaks 8.30.1 scanned all reachable historical commits through the application release commit and the current tree including ignored root/Vercel environments. Historical findings: two Supabase publishable keys in old .env and src/.env revisions, classified from actual contents. No service-role key or privileged credential was identified. History was not rewritten: public connection keys are not private secrets.

The seven local-only findings were expected ignored values: public connection keys, two rotated dedicated test passwords and platform OIDC state. These files remain excluded from Git and deployment. Exact-value checks against 157 historical blobs, release-source candidates and the browser bundle found no current private test password or local token. No real staging test email is included in release source. Test fixtures use fictional identities and deliberately nonfunctional values.

.env, .env.local, .env.staging-test.local, .vercel, .reference and Supabase .temp/.branches state are ignored. Only .env.example contains safe placeholders. The two screenshot-exposed staging passwords were already rotated; old-password rejection, new-password acceptance and session revocation were verified. They are not rotated again unnecessarily.

## Backend boundaries

Live non-destructive checks: both retained verified test accounts authenticate; all six private tables deny cross-account and anonymous reads. Registration remains disabled; email verification and email/Google login remain enabled. Invalid account-deletion confirmation is denied without deleting records. Anonymous deletion is denied; allowed-origin preflights pass and unapproved origins fail. Unit/database tests cover ownership writes, foreign keys, timer RPCs, recent authentication and guarded self-deletion. The prior authorized disposable-account recovery/deletion passed; it was not repeated on another account.

Only exact stable testing Site URL/callbacks and deletion CORS origins were added. Before/after row hashes and counts matched for every private table and all Auth user identities. Six RLS flags remain true. No migrations/data changes occurred during final deployment preparation.

## Supply chain and output

npm audit reported zero vulnerabilities for the lockfile. Distributed runtime notices match installed upstream notices; migration hashes are preserved. Photographs retain source/licence documentation. No unlicensed legacy artwork, new framework or new application dependency was added. The approved workspace function, CSS and Focus/Review sources match the previously deployed implementation.

Vite exposes only VITE_SUPABASE_ settings. Strict guards reject secret/legacy keys, unknown browser variables, mismatched targets and staging-as-production. Synthetic production validation contains no staging/original identities or real test values; it is not a real production deployment. Preview builds independently check hosted signup closure and verification.

## Limitations and remaining administrator review

A clean scan is not proof that no secret ever existed in unreachable/deleted Git objects, external screenshots, mail, prior downloads or remote artifacts unavailable to this session. No privileged secret was found requiring issuer rotation. Review GitHub account MFA, collaborators/apps, push protection and security alerts in the owner's account; connector/CLI access does not certify every account-level setting. The owner authorized the existing Vercel GitHub app for this repository; the exact project/repository connection was independently verified. No deployment token was added to GitHub or source.

Only protected staging is being updated. No claim of POPIA/public-production compliance is made; legal-review.md remains the release gate. Final hosted outcomes are recorded in verification.md.
