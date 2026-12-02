Owner adoption: authorized 2 December 2026. Procedures are operator-maintained; no automatic purge, notification or backup service is claimed.

# Security incident response - adopted operating process

Owner/operator: Damien Swarts. Public contact: supatudo.app@gmail.com. Prepared 2 December 2026 for adoption before public launch. Information Officer registration/applicability is pending regulator clarification; this document does not claim that registration exists. No incident is asserted by preparing this process.

## Detect and contain

Treat reports of cross-account access, leaked privileged keys, unexpected account deletion, authentication redirect changes, provider alerts or exposed backups as urgent. Record when the issue was discovered and what is actually known. A suspicious report is not automatically a confirmed breach, but avoid waiting for perfect certainty before investigating reasonable grounds.

Use the existing provider accounts and least-privilege access. Close new signup if needed. If exposure persists, restrict the affected public site/API paths while preserving records. Revoke a leaked credential at its issuer and rotate affected secrets privately; never solve an incident by printing credentials, dropping tables or deleting another project. Review active sessions and affected provider settings. Do not weaken RLS or email verification to test a report.

## Investigate and preserve evidence

Maintain a redacted timeline, relevant configuration/deployment revisions, affected UUIDs/categories/counts and actions taken. Secure necessary logs before their short free-tier availability expires. Keep evidence encrypted with access limited to the operator and necessary authorized advisers/providers. Exclude passwords, full bearer/recovery tokens, SMTP app passwords, raw callback URLs and unnecessary workspace content from routine reports.

Determine which service and time period are affected, whether unauthorized access/acquisition is reasonably suspected, what was exposed, and whether other people/provider systems are involved. Check RLS/ownership and the deletion endpoint. Ask providers for facts through their authenticated channels where necessary; record uncertainty instead of guessing. Preserve unaffected personal/user data throughout containment.

## Assess and notify

POPIA section 22 requires notification to the Regulator and affected people when the statutory conditions apply, as soon as reasonably possible. Do not import a blanket 72-hour deadline from a different law. Record any permitted basis for delay and obtain qualified/regulator guidance where needed. Notifications should explain the consequences, containment and practical protective steps, and known unauthorized recipient information where applicable. Avoid exposing additional people's data in the notice.

The Regulator's [7 April 2025 notice](https://inforegulator.org.za/wp-content/uploads/2025/04/MEDIA-STATEMENT-INVITATION-TO-REPORT-SECURITY-COMPROMISES-THROUGH-THE-eSERVICES-PORTAL-.pdf) directs security-compromise reporting through its eServices portal from 1 April 2025. Use the current [official reporting portal](https://eservices.inforegulator.org.za/compromises/default.aspx), check its current instructions, and retain the submission acknowledgement. Do not rely on an old email-only reporting workflow. Do not submit a real report or message users merely to test this procedure.

## Recover and review

Repair the cause, verify deployment/private-file exclusion, restore verification/RLS/origin protections, and test with specifically authorized disposable accounts. Validate that any restore does not resurrect previously erased users. Do not reopen registration or unrestricted access while the compromise remains unresolved. Record an explicit operator decision, corrective actions and how affected people can obtain support.

Afterward, review access rights, credential handling, backup restoration and whether the privacy notice needs a material update. Run a non-destructive tabletop exercise before adopting this process: unexpected cross-user read, exposed SMTP credential, and accidental public backup are suitable scenarios. No live compromise was introduced and no external incident notifications were sent.

Primary references: [POPIA section 22](https://inforegulator.org.za/wp-content/uploads/2025/08/PROTECTION-OF-PERSONAL-INFORMATION-ACT-4-OF-2013.pdf), the official reporting notice above and [Regulator POPIA resources](https://inforegulator.org.za/popia/). Owner approval/operational adoption and the outstanding officer determination remain necessary.
