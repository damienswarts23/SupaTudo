import { describe, expect, it, vi } from "vitest";
import { initializeAuth } from "../src/lib/auth-callback";
describe("authentication callbacks", () => {
  it("exchanges a verification code once even when initialization runs twice", async () => {
    const session = { user: { id: "verified-user" } };
    const client = {
      auth: {
        exchangeCodeForSession: vi
          .fn()
          .mockResolvedValue({ data: { session } }),
      },
    };
    const url = "http://localhost:5173/?auth=verify&code=one-time-test-code";
    const results = await Promise.all([
      initializeAuth(client, url),
      initializeAuth(client, url),
    ]);
    expect(client.auth.exchangeCodeForSession).toHaveBeenCalledTimes(1);
    expect(client.auth.exchangeCodeForSession).toHaveBeenCalledWith(
      "one-time-test-code",
    );
    for (const result of results) {
      expect(result.session).toEqual(session);
      expect(result.cleanPath).toBe("/");
      expect(result.error).toBe("");
    }
  });
  it("uses the same code exchange for Google callbacks", async () => {
    const session = { user: { id: "google-user" } };
    const client = {
      auth: {
        exchangeCodeForSession: vi
          .fn()
          .mockResolvedValue({ data: { session } }),
      },
    };
    expect(
      (
        await initializeAuth(
          client,
          "http://localhost:5173/?auth=callback&code=google-test-code",
        )
      ).session,
    ).toEqual(session);
  });
  it("explains a missing verifier or expired code and removes it from the URL", async () => {
    const client = {
      auth: {
        exchangeCodeForSession: vi
          .fn()
          .mockResolvedValue({
            error: { code: "pkce_code_verifier_not_found" },
          }),
      },
    };
    const result = await initializeAuth(
      client,
      "http://localhost:5173/?auth=verify&code=private-test-code",
    );
    expect(result.session).toBeNull();
    expect(result.error).toContain("browser where you started");
    expect(result.error).not.toContain("private-test-code");
    expect(result.cleanPath).toBe("/");
  });
  it("opens the reset screen only after a successful recovery exchange", async () => {
    const client = {
      auth: {
        exchangeCodeForSession: vi
          .fn()
          .mockResolvedValue({
            data: {
              session: { user: { id: "one" } },
              redirectType: "recovery",
            },
          }),
      },
    };
    expect(
      (
        await initializeAuth(
          client,
          "http://localhost:5173/?auth=reset&code=recovery-test-code",
        )
      ).recovery,
    ).toBe(true);
  });
  it("rejects OAuth errors and unexpected implicit tokens without exposing them", async () => {
    const client = { auth: { exchangeCodeForSession: vi.fn() } };
    for (const href of [
      "http://localhost:5173/?error=access_denied&error_description=private-detail",
      "http://localhost:5173/#access_token=private-token",
    ]) {
      const result = await initializeAuth(client, href);
      expect(result.session).toBeNull();
      expect(result.error).not.toContain("private-");
      expect(result.cleanPath).toBe("/");
    }
    expect(client.auth.exchangeCodeForSession).not.toHaveBeenCalled();
  });
  it("restores an existing session without a callback exchange", async () => {
    const session = { user: { id: "existing" } };
    const client = {
      auth: { getSession: vi.fn().mockResolvedValue({ data: { session } }) },
    };
    expect(
      (await initializeAuth(client, "http://localhost:5173/")).session,
    ).toEqual(session);
  });
});
