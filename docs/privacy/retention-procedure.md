Owner adoption: authorized 2 December 2026. Procedures are operator-maintained; no automatic purge, notification or backup service is claimed.

# Retention and erasure procedure - adopted operating policy

Prepared 2 December 2026. Current application behaviour is distinguished from proposed operator practices. Proposed periods below need owner approval and any required legal adjustment; no new purge job or background service has been installed. None of these proposed periods is represented as a statutory retention rule.

| Record | Current behaviour | Proposed owner procedure / unresolved decision |
| --- | --- | --- |
| Active account/workspace | Supabase stores records persistently under the owning UUID | Keep while needed for the user's account; handle verified correction/erasure requests promptly |
| Soft-deleted tasks | Hidden from the normal workspace but retained for undo/export; no automatic age purge | Decide whether a bounded trash period is needed. Until implemented, disclose actual retention until account erasure; do not promise automatic expiry |
| Deleted account's live application records | Reviewed Auth deletion cascades to owned records; session/user validation then fails | Verify owned records are absent and preserve no unrelated deletion. Keep a minimal private deletion entry only as needed for backup suppression/accountability |
| Browser sessions/drafts | Essential authentication storage; optional user-scoped drafts cleared at sign-out/deletion | Explain local-device behaviour; do not assert server deletion clears every browser/device automatically |
| Operator-held backups | Windows-user-encrypted personal-application snapshot and an Auth/public logical archive with an isolated restore check exist; no automatic schedule | Proposed maximum 30 days per rotating backup, with earlier disposal when no longer needed; owner approval and an off-device recovery/key arrangement remain outstanding |
| Closed support correspondence | Dedicated Gmail mailbox; no automatic policy has been applied | Proposed deletion review 12 months after closure, sooner if no longer needed; explicitly flag necessary open cases/holds |
| Routine privacy-request/incident evidence | Case-dependent private operator records | Minimize contents, review at closure and at least every 12 months; justify any continued retention/hold instead of claiming an invented legal period |
| Provider-managed logs/backups | Controlled by provider/service/plan | Record applicable terms and limits; do not promise a universal expiry or immediate erasure from all infrastructure |

## Proposed operating checklist

1. Maintain an encrypted backup inventory with scope, creation time, owner/device, expiry and last restore result. Do not store backups in Git, Vercel assets, public cloud folders or unencrypted mail. A locally decryptable snapshot is not an off-site full restore test.
2. On an approved account erasure, establish the exact authenticated UUID and recent authentication. Erase only its live account/owned data. Record minimal UUID/date/scope evidence privately without passwords, tokens or a copy of all deleted content.
3. Suppress deleted users when restoring a pre-erasure backup: apply the deletion record before re-opening access. Never restore an entire old database over newer live users as a routine rollback. Test in isolation first.
4. Review and remove expired backups/support records at the adopted cadence. Keep a minimal completion record. If a lawful hold applies, document its purpose, authority, restricted access and review date; do not silently retain everything indefinitely.
5. After secure disposal, check temporary exports and duplicate copies under operator control. Use verified encryption/key management; do not claim filesystem deletion guarantees forensic overwrite on every SSD/provider.
6. Review this procedure when the schema, providers, purpose or legal guidance changes. Update the public privacy policy only with adopted, supportable practices.

## Actual authorized test cleanup

The owner authorized only the two known test accounts and their 30 application records. They were erased through the existing guarded endpoint; all personal/unrelated hashes and six RLS flags matched before/after. Deleted-account passwords were removed from ignored local configuration. The temporary encrypted pre-deletion snapshot containing test rows was removed after a separately encrypted, roundtrip-verified personal-only application snapshot was retained. It contains application data and non-credential account metadata, not a complete Auth/schema/roles disaster-recovery backup. The aliases may be reused only for the authorized final tests once registration can lawfully open.

Provider references: [Supabase retention/transfer FAQ](https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq), [Supabase backup guidance](https://supabase.com/docs/guides/platform/backups), [Google retention policy](https://policies.google.com/technologies/retention). Provider-specific retention cannot be replaced by a locally written schedule. Owner approval is still needed for the proposed 30-day backup and 12-month correspondence practices.

A subsequent native Auth/public logical archive and encrypted manifest were successfully restored in memory. Stable data hashes and owner isolation matched; live session/recovery/challenge tokens are excluded. This expands recovery beyond the initial application snapshot but does not include provider secrets/global service configuration or establish off-device recovery. The local CurrentUser encryption requires the operator to plan a recoverable off-device arrangement.
