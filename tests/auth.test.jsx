// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
const auth = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
  signInWithOAuth: vi.fn(),
  verifyOtp: vi.fn(),
}));
vi.mock("../src/supabase-client", () => ({
  configured: true,
  default: { auth },
}));
import Auth from "../src/components/Auth";
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});
it("registers with an email verification callback without bypassing confirmation", async () => {
  auth.signUp.mockResolvedValue({});
  render(<Auth />);
  await userEvent.click(
    screen.getByRole("button", { name: "Create an account" }),
  );
  await userEvent.type(screen.getByLabelText("Email"), "alice@example.test");
  await userEvent.type(screen.getByLabelText("Password"), "test-only-password");
  await userEvent.click(screen.getByRole("button", { name: "Create account" }));
  expect(auth.signUp).toHaveBeenCalledWith({
    email: "alice@example.test",
    password: "test-only-password",
    options: { emailRedirectTo: `${window.location.origin}/?auth=verify` },
  });
  expect((await screen.findByRole("status")).textContent).toContain(
    "verify your account",
  );
});
it("shows login errors and retains credentials for retry", async () => {
  auth.signInWithPassword.mockResolvedValue({
    error: { message: "Email not confirmed" },
  });
  render(<Auth />);
  await userEvent.type(screen.getByLabelText("Email"), "alice@example.test");
  await userEvent.type(screen.getByLabelText("Password"), "test-only-password");
  await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
  expect((await screen.findByRole("alert")).textContent).toBe(
    "Email not confirmed",
  );
  expect(screen.getByLabelText("Email").value).toBe("alice@example.test");
});
it("requests password recovery with the reset callback", async () => {
  auth.resetPasswordForEmail.mockResolvedValue({});
  render(<Auth />);
  await userEvent.click(
    screen.getByRole("button", { name: "Forgot password?" }),
  );
  await userEvent.type(screen.getByLabelText("Email"), "alice@example.test");
  await userEvent.click(
    screen.getByRole("button", { name: "Send reset link" }),
  );
  expect(auth.resetPasswordForEmail).toHaveBeenCalledWith(
    "alice@example.test",
    { redirectTo: `${window.location.origin}/?auth=reset` },
  );
});
it("updates passwords only after the provider succeeds", async () => {
  auth.updateUser
    .mockResolvedValueOnce({ error: { message: "Expired recovery session" } })
    .mockResolvedValueOnce({});
  const onRecovered = vi.fn();
  render(<Auth recovery onRecovered={onRecovered} />);
  await userEvent.type(
    screen.getByLabelText("Password"),
    "test-only-new-password",
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Update password" }),
  );
  expect(onRecovered).not.toHaveBeenCalled();
  await userEvent.click(
    screen.getByRole("button", { name: "Update password" }),
  );
  expect(onRecovered).toHaveBeenCalled();
});
it("starts Google OAuth with the same-origin callback", async () => {
  auth.signInWithOAuth.mockResolvedValue({});
  render(<Auth />);
  await userEvent.click(
    screen.getByRole("button", { name: "Continue with Google" }),
  );
  expect(auth.signInWithOAuth).toHaveBeenCalledWith({
    provider: "google",
    options: { redirectTo: `${window.location.origin}/?auth=callback` },
  });
});

it("verifies an emailed signup code through Supabase rather than bypassing confirmation", async () => {
  auth.verifyOtp.mockResolvedValue({});
  render(<Auth />);
  await userEvent.click(
    screen.getByRole("button", { name: "Verify an existing account" }),
  );
  await userEvent.type(screen.getByLabelText("Email"), "alice@example.test");
  await userEvent.type(screen.getByLabelText("Verification code"), "12345678");
  await userEvent.click(
    screen.getByRole("button", { name: "Verify email", exact: true }),
  );
  expect(auth.verifyOtp).toHaveBeenCalledWith({
    email: "alice@example.test",
    token: "12345678",
    type: "signup",
  });
});
