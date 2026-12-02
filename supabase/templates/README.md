# Optional email template

`confirmation.html` provides both the normal verification link and an email code using Supabase's own `.Token`. The app supports both, without disabling email confirmation.

The free-tier default email provider rejected applying a custom template to SupaTudo-Staging. It is therefore **not declared in config.toml** and is not currently applied. After a custom SMTP provider is configured privately in the Supabase dashboard, it may be enabled with:

```toml
[auth.email.template.confirmation]
subject = "Verify your SupaTudo email"
content_path = "./supabase/templates/confirmation.html"
```

Review `supabase config diff --remote=<staging-ref>` before applying. Never upgrade a paid plan or add SMTP secrets without the owner's explicit choice. With the default template, users should click the normal link; a verification-code field works only when the delivered email actually provides a code.
