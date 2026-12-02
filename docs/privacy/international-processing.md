# International processing and provider review

Reviewed 2 December 2026. Factual service map for the existing real application, not an assertion that every POPIA section 72 obligation is satisfied. The operator is Damien Swarts in South Africa; the applicable transfer basis and outstanding contact/Information Officer requirements need owner/regulator review before public registration.

| Provider/service | Application information involved | Verified location/contract facts and limits |
| --- | --- | --- |
| Supabase | Account/authentication information; tasks, lists, profiles, reflections and focus history | Existing project is in AWS eu-west-1 (Ireland). Its DPA supplements the service agreement and describes processing/transfer safeguards. Database residency does not mean all support/service metadata processing stays in that region |
| Vercel Hobby | Static website requests, IP/browser/security/callback metadata and deployment assets | Frontend hosting uses Vercel's infrastructure. Current published processor DPA describes Pro/Enterprise coverage; do not assert it supplies an equivalent Hobby-specific agreement. Platform/service-generated processing still exists without optional analytics |
| Google Gmail SMTP | Transactional email address/account-action message; support correspondence when sent by a user | Dedicated supatudo.app@gmail.com account. No task/reflection content is intentionally included in transactional mail. Google's privacy/retention policies govern its processing; no South-Africa-only location or fixed universal deletion deadline is promised |
| Google OAuth | Basic selected sign-in identity and authentication metadata | Used only when selected. The app requests no Gmail-message, contact or calendar access. General audience/publishing/branding status remains to be confirmed in the owner's Google console |
| Recipient email provider | Delivered verification/recovery/security message | Depends on the user's email provider; delivery involves that additional service, not just Supabase and Gmail |

## Data flow and minimization

The browser talks directly to Supabase for workspace/authentication operations. SupaTudo has no Vercel application server that receives task/reflection form submissions. Static hosting still sees website requests, and authentication codes appear briefly in callback URLs before SDK exchange/URL cleanup; do not claim the hosting layer sees no personal/security metadata at all. Photos and product images are served locally rather than fetched from a stock-photo host on each visit. Optional analytics/tracking packages are not installed; the Vercel Preview toolbar is disabled for this project.

Do not put personal workspace contents in paths, analytics events, Git commits, screenshots, support tickets or emails. Do not add a log drain, third-party CAPTCHA, error recorder or other recipient without updating the service map, privacy notice and relevant security/CSP review. No new provider or paid service has been added.

## Contract/source review

- [Supabase DPA](https://supabase.com/legal/customer-resources/data-processing-addendum) includes processing and international-transfer provisions. Its [residency/transfer FAQ](https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq) distinguishes regional core services from other support/metadata processing. The active region was also independently confirmed through the authenticated project inventory.
- [Vercel DPA](https://vercel.com/legal/dpa), especially scope/roles, and [privacy notice](https://vercel.com/legal/privacy-notice) must be evaluated for the actual Hobby static-hosting use. Do not claim an Enterprise contractual or regional feature is enabled on a free account.
- [Google privacy policy](https://policies.google.com/privacy) and [retention explanation](https://policies.google.com/technologies/retention) describe Google's processing. Local deletion of support mail or an Auth user cannot guarantee immediate erasure from all recipients/provider recovery systems.

## Owner decisions before publication

Record the applicable POPIA transfer justification and any necessary provider clarification; neither an EU database location nor a generic consent checkbox automatically settles this. Approve the factual recipients/locations disclosure and adopted retention practices. Confirm Google public OAuth status and replace any prelaunch wording/effective dates only when accurate. Recheck provider terms when the service/plan changes. No private residential address, private email, phone number, privileged credential or claimed registration number is included here.
