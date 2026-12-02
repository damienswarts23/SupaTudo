import { useState } from "react";
import supabase, { configured } from "../supabase-client";
import Icon from "./Icon";
import LegalLinks from "./LegalLinks";
import Brand from "./Brand";
const redirect = (mode) => `${window.location.origin}/?auth=${mode}`;
export default function Auth({ recovery = false, onRecovered }) {
  const [mode, setMode] = useState(recovery ? "reset" : new URLSearchParams(window.location.search).get("auth") === "register" ? "register" : "login");
  const [confirmationEmail, setConfirmationEmail] = useState("");
  const [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  async function perform(action) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const { error } = await action();
      if (error) throw error;
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  const title = {
    login: "Welcome back.",
    register: "Create your workspace.",
    forgot: "Forgot password?",
    reset: "Choose a new password.",
    confirm: "Verify your email.",
  }[mode];
  return (
    <main className="auth-shell">
      <a className="auth-back" href="/">Back to SupaTudo</a>
      <section className="auth-card">
        <Brand />
        <h1>{title}</h1>
        <p className="auth-intro">
          {mode === "forgot"
            ? "We’ll email you a link to reset your password."
            : mode === "reset"
              ? "Use at least 12 characters."
              : "Your personal workspace"}
        </p>
        {!configured ? (
          <p role="alert">
            Connect SupaTudo-Staging using the local setup instructions in
            README. The original database is not connected.
          </p>
        ) : (
          <>
            <form
              className="account-form"
              onSubmit={async (event) => {
                event.preventDefault();
                const values = new FormData(event.currentTarget);
                const email = values.get("email"),
                  password = values.get("password");
                if (mode === "login")
                  await perform(() =>
                    supabase.auth.signInWithPassword({ email, password }),
                  );
                if (
                  mode === "register" &&
                  (await perform(() =>
                    supabase.auth.signUp({
                      email,
                      password,
                      options: { emailRedirectTo: redirect("verify") },
                    }),
                  ))
                ) {
                  setConfirmationEmail(email);
                  setMode("confirm");
                  setNotice(
                    "Check your email to verify your account. Open the link or enter the verification code.",
                  );
                }
                if (mode === "confirm")
                  await perform(() =>
                    supabase.auth.verifyOtp({
                      email,
                      token: values.get("token").trim(),
                      type: "signup",
                    }),
                  );
                if (
                  mode === "forgot" &&
                  (await perform(() =>
                    supabase.auth.resetPasswordForEmail(email, {
                      redirectTo: redirect("reset"),
                    }),
                  ))
                )
                  setNotice(
                    "If that account exists, a password reset link is on its way.",
                  );
                if (
                  mode === "reset" &&
                  (await perform(() => supabase.auth.updateUser({ password })))
                ) {
                  setNotice("Password updated.");
                  onRecovered();
                }
              }}
            >
              {mode !== "reset" && (
                <label>
                  Email
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    defaultValue={confirmationEmail}
                    required
                  />
                </label>
              )}
              {mode === "confirm" && (
                <label>
                  Verification code
                  <input
                    name="token"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6,10}"
                    required
                  />
                </label>
              )}
              {!["forgot", "confirm"].includes(mode) && (
                <label>
                  Password
                  <input
                    type="password"
                    name="password"
                    minLength={mode === "login" ? 1 : 12}
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                    required
                  />
                </label>
              )}
              <button className="primary" disabled={busy}>
                {busy
                  ? "Please wait…"
                  : {
                      login: "Sign in",
                      register: "Create account",
                      forgot: "Send reset link",
                      reset: "Update password",
                      confirm: "Verify email",
                    }[mode]}
              </button>
            </form>
            {import.meta.env.VITE_SUPABASE_ENVIRONMENT !== "production" && ["login", "register"].includes(mode) && (
              <button
                className="secondary google-signin"
                disabled={busy}
                onClick={() =>
                  perform(() =>
                    supabase.auth.signInWithOAuth({
                      provider: "google",
                      options: { redirectTo: redirect("callback") },
                    }),
                  )
                }
              >
                Continue with Google
              </button>
            )}
            {mode === "login" && (
              <button
                className="text-button"
                disabled={busy}
                onClick={() => {
                  setMode("forgot");
                  setError("");
                  setNotice("");
                }}
              >
                Forgot password?
              </button>
            )}
            {mode === "login" && (
              <button
                className="text-button"
                disabled={busy}
                onClick={() => {
                  setMode("confirm");
                  setError("");
                  setNotice("");
                }}
              >
                Verify an existing account
              </button>
            )}
            {mode !== "reset" && (
              <button
                className="text-button"
                disabled={busy}
                onClick={() => {
                  setMode(mode === "login" ? "register" : "login");
                  setError("");
                  setNotice("");
                }}
              >
                {mode === "login" ? "Create an account" : "Back to sign in"}
              </button>
            )}
          </>
        )}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        {notice && <p role="status">{notice}</p>}
        <p className="auth-foot">
          <Icon name="list" /> Private tasks, focus sessions and reflections.
        </p>
        <LegalLinks />
      </section>
    </main>
  );
}
