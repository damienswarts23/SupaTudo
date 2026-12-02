# Transactional email

SupaTudo-Staging uses the dedicated Gmail account supatudo.app@gmail.com with Supabase custom SMTP. Delivery and password recovery were tested successfully; verification remains required. The authorized disposable recovery/deletion test is complete. Do not send additional test emails or recreate that account as part of routine deployment.

Free low-volume configuration:

- Host smtp.gmail.com, port 587 with STARTTLS.
- Dedicated sender/username supatudo.app@gmail.com, display name SupaTudo.
- Enable Google's two-step verification and create an application password in the account owner session. Save it only in Supabase's SMTP dashboard; never in frontend variables, Git or chat.
- Supabase reference rate: 30 Auth emails/hour, positive resend interval and existing confirmation/recovery limits. Gmail also imposes account-level quotas; separate app passwords do not give separate quotas. No unlimited or guaranteed delivery is promised.

supabase/production-smtp.example.toml and supabase/templates contain inactive templates. Preserve Supabase ConfirmationURL so code handling and recovery remain correct. Branded templates must be tested after any future application; prepared files do not prove hosted activation. SPF/DKIM/DMARC passed for the actual staging test delivery.

For future production, review Gmail's cross-border processing and retention suitability, combined sending capacity and recovery reliability before opening registration. Do not substitute Brevo, a paid provider or an invented organization/residential address. Local Mailpit is an optional isolated development inbox when a supported local Supabase container runtime exists; it does not validate hosted Gmail delivery.
