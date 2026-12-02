import { useState } from "react";
import Modal from "./Modal";
import supabase from "../supabase-client";
import { clearDrafts } from "../hooks/useDraft";
import LegalLinks from "./LegalLinks";
export default function Settings({
  user,
  data,
  busy,
  onSave,
  onClose,
  onLogout,
}) {
  const [name, setName] = useState(data.profile.display_name),
    [motion, setMotion] = useState(data.profile.reduce_motion),
    [remember, setRemember] = useState(data.profile.remember_drafts);
  const [email, setEmail] = useState(user.email || ""),
    [password, setPassword] = useState(""),
    [confirmation, setConfirmation] = useState("");
  const [working, setWorking] = useState(false),
    [message, setMessage] = useState(""),
    [error, setError] = useState("");
  async function perform(fn) {
    setWorking(true);
    setError("");
    setMessage("");
    try {
      await fn();
    } catch (err) {
      setError(err.message);
    } finally {
      setWorking(false);
    }
  }
  const disabled = busy || working;
  return (
    <Modal label="Account settings" onClose={onClose} busy={disabled}>
      <h2>Account settings</h2>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (
            await onSave({
              display_name: name.trim(),
              reduce_motion: motion,
              remember_drafts: remember,
            })
          ) {
            if (!remember) clearDrafts(user.id);
            setMessage("Profile and preferences saved.");
          }
        }}
      >
        <label htmlFor="displayName">Display name</label>
        <input
          id="displayName"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={80}
        />
        <fieldset className="preference-group">
          <legend>Appearance and privacy</legend>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={motion}
              onChange={(e) => setMotion(e.target.checked)}
            />
            Reduce interface motion
          </label>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            Keep unsaved drafts on this browser
          </label>
          <p>
            The approved light appearance is used. Saved data is private to your
            account.
          </p>
        </fieldset>
        <div className="modal-footer">
          <button className="primary" disabled={disabled}>
            Save profile
          </button>
        </div>
      </form>
      <details className="history">
        <summary>Email and password</summary>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            perform(async () => {
              const { error } = await supabase.auth.updateUser({ email });
              if (error) throw error;
              setMessage(
                "Check your email inboxes to confirm the address change.",
              );
            });
          }}
        >
          <label htmlFor="accountEmail">Email</label>
          <input
            id="accountEmail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <div className="modal-footer">
            <button className="secondary" disabled={disabled}>
              Change email
            </button>
          </div>
        </form>
        <button
          className="text-button"
          disabled={disabled}
          onClick={() =>
            perform(async () => {
              const { error } = await supabase.auth.resetPasswordForEmail(
                user.email,
                { redirectTo: `${window.location.origin}/?auth=reset` },
              );
              if (error) throw error;
              setMessage("Password reset email sent.");
            })
          }
        >
          Send password reset email
        </button>
      </details>
      <details className="history">
        <summary>Your data</summary>
        <p>
          Download your tasks, lists, reflections, sessions and preferences.
        </p>
        <button
          className="secondary"
          disabled={disabled}
          onClick={() => {
            const blob = new Blob(
              [
                JSON.stringify(
                  {
                    exported_at: new Date().toISOString(),
                    tasks: data.tasks,
                    lists: data.lists,
                    reflections: data.reflections,
                    sessions: data.sessions,
                    profile: data.profile,
                  },
                  null,
                  2,
                ),
              ],
              { type: "application/json" },
            );
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "supatudo-data.json";
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          }}
        >
          Export my data
        </button>
        <button
          className="text-button"
          onClick={() => {
            clearDrafts(user.id);
            setMessage("Unsaved local drafts cleared.");
          }}
        >
          Clear local drafts
        </button>
      </details>
      <details className="history">
        <summary>Delete account</summary>
        <p>
          Permanently delete this account and its private records. The original
          shared database is not affected. Sign in again immediately before
          deleting.
        </p>
        {user.app_metadata?.providers?.includes("email") && (
          <>
            <label htmlFor="delete-password">Confirm your password</label>
            <input
              id="delete-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </>
        )}
        {user.app_metadata?.providers?.includes("google") && (
          <button
            className="secondary"
            disabled={disabled}
            onClick={() =>
              perform(async () => {
                const { error } = await supabase.auth.signInWithOAuth({
                  provider: "google",
                  options: {
                    redirectTo: `${window.location.origin}/?auth=callback`,
                    queryParams: { prompt: "select_account" },
                  },
                });
                if (error) throw error;
              })
            }
          >
            Sign in again with Google
          </button>
        )}
        <label htmlFor="delete-confirm">Type DELETE to confirm</label>
        <input
          id="delete-confirm"
          value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)}
          autoComplete="off"
        />
        <div className="modal-footer">
          <button
            className="primary danger"
            disabled={disabled || confirmation !== "DELETE"}
            onClick={() =>
              perform(async () => {
                if (password) {
                  const { error } = await supabase.auth.signInWithPassword({
                    email: user.email,
                    password,
                  });
                  if (error) throw error;
                }
                const { error } = await supabase.functions.invoke(
                  "delete-account",
                  { body: { confirmation } },
                );
                if (error)
                  throw new Error(
                    "Account deletion failed. Verify the Edge Function setup and sign in again before retrying.",
                  );
                clearDrafts(user.id);
                await supabase.auth.signOut({ scope: "local" });
                onClose();
              })
            }
          >
            Permanently delete account
          </button>
        </div>
      </details>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {message && <p role="status">{message}</p>}
      <div className="modal-footer">
        <button className="secondary" disabled={disabled} onClick={onLogout}>
          Sign out
        </button>
        <button className="primary" disabled={disabled} onClick={onClose}>
          Close
        </button>
      </div>
      <LegalLinks />
    </Modal>
  );
}
