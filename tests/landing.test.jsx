// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";

const state = vi.hoisted(() => ({ result: null, listener: null }));
vi.mock("../src/supabase-client", () => ({
  configured: true,
  default: { auth: { onAuthStateChange: (listener) => {
    state.listener = listener;
    return { data: { subscription: { unsubscribe() {} } } };
  } } },
}));
vi.mock("../src/lib/auth-callback", () => ({ initializeAuth: async () => state.result }));
import App from "../src/App";

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  sessionStorage.clear();
  state.result = { session: null, recovery: false, error: "", callback: false, cleanPath: "/" };
});
afterEach(cleanup);

it("shows the landing page to signed-out visitors with a real existing-account sign-in destination", async () => {
  render(<App />);
  await screen.findByRole("heading", { name: /A little progress/ });
  expect(screen.queryByLabelText("Email")).toBeNull();
  expect(screen.getByRole("link", { name: "Sign in to your workspace" }).getAttribute("href")).toBe("/?auth=signin");
  expect(screen.getByText("Currently open to existing accounts.")).toBeTruthy();
  expect(screen.getByRole("link", { name: "Privacy", exact: true }).getAttribute("href")).toBe("/privacy/");
});
it("opens the existing login form at the explicit sign-in URL", async () => {
  window.history.replaceState(null, "", "/?auth=signin");
  render(<App />);
  await screen.findByRole("heading", { name: "Welcome back." });
  expect(screen.getByLabelText("Email")).toBeTruthy();
  expect(screen.queryByRole("heading", { name: /A little progress/ })).toBeNull();
});
it("keeps a verified recovery callback in password-reset mode even with an authenticated session", async () => {
  window.history.replaceState(null, "", "/?auth=reset&code=fixture");
  state.result = { ...state.result, session: { user: { id: "fictional" } }, callback: true, recovery: true };
  render(<App />);
  await screen.findByRole("heading", { name: "Choose a new password." });
  expect(window.location.search).toBe("");
  expect(sessionStorage.getItem("supatudo.recovery")).toBe("true");
});
it("keeps failed authentication callbacks visible instead of hiding the error behind the landing page", async () => {
  window.history.replaceState(null, "", "/?auth=callback&error=denied");
  state.result = { ...state.result, callback: true, error: "The sign-in link could not be completed." };
  render(<App />);
  await screen.findByRole("alert");
  expect(screen.getByRole("heading", { name: "Welcome back." })).toBeTruthy();
  expect(window.location.search).toBe("");
});
it("does not let a late SDK initial-session event erase a callback error after URL cleanup", async () => {
  window.history.replaceState(null, "", "/?auth=verify&error=access_denied");
  state.result = { ...state.result, callback: true, error: "The link expired." };
  render(<App />);
  await screen.findByRole("alert");
  await act(async () => state.listener("INITIAL_SESSION", null));
  expect(screen.getByRole("alert").textContent).toBe("The link expired.");
  expect(screen.getByRole("heading", { name: "Welcome back." })).toBeTruthy();
});
