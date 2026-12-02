import { expect, it, vi } from "vitest";
import { createDeletionHandler } from "../supabase/functions/delete-account/handler";
function fixture({
  user = { id: "alice", last_sign_in_at: "2026-12-02T12:00:00Z" },
  error = null,
  authenticatedAt,
} = {}) {
  const deleteUser = vi.fn().mockResolvedValue({}),
    getUser = vi.fn().mockResolvedValue({ data: { user }, error });
  const createClient = vi.fn(() => ({
    auth: { getUser, admin: { deleteUser } },
  }));
  const handler = createDeletionHandler({
    createClient,
    env: (name) =>
      name === "ALLOWED_ORIGINS"
        ? "https://staging.example.test"
        : "server-only",
    now: () => Date.parse("2026-12-02T12:01:00Z"),
  });
  const tokenPayload = btoa(
    JSON.stringify({
      sub: user?.id,
      amr: [
        {
          method: "password",
          timestamp:
            authenticatedAt ?? Date.parse(user?.last_sign_in_at || "") / 1000,
        },
      ],
    }),
  );
  const request = (
    body = { confirmation: "DELETE" },
    origin = "https://staging.example.test",
    token = `Bearer test.${tokenPayload}.signature`,
  ) =>
    new Request("https://project.supabase.co/functions/v1/delete-account", {
      method: "POST",
      headers: {
        origin,
        ...(token ? { authorization: token } : {}),
        "content-type": "application/json",
      },
      body: JSON.stringify(body),
    });
  return { handler, request, deleteUser };
}
it("requires an allowed origin, valid authentication and explicit deletion confirmation", async () => {
  const f = fixture();
  expect(
    (await f.handler(f.request({}, "https://evil.example.test"))).status,
  ).toBe(403);
  expect((await f.handler(f.request({}, undefined, ""))).status).toBe(401);
  expect((await f.handler(f.request({ confirmation: "no" }))).status).toBe(400);
  expect(f.deleteUser).not.toHaveBeenCalled();
});
it("rejects expired or invalid authentication and old sign-in sessions", async () => {
  const invalid = fixture({ user: null, error: { message: "invalid" } });
  expect((await invalid.handler(invalid.request())).status).toBe(401);
  const stale = fixture({
    user: { id: "alice", last_sign_in_at: "2026-12-01T12:00:00Z" },
  });
  expect((await stale.handler(stale.request())).status).toBe(403);
  expect(stale.deleteUser).not.toHaveBeenCalled();
});
it("derives the deletion target exclusively from the verified user UUID", async () => {
  const f = fixture();
  expect(
    (await f.handler(f.request({ confirmation: "DELETE", user_id: "bob" })))
      .status,
  ).toBe(200);
  expect(f.deleteUser).toHaveBeenCalledWith("alice");
});

it("rejects an old bearer session even when the account was freshly signed in on another device", async () => {
  const f = fixture({
    authenticatedAt: Date.parse("2026-12-01T12:00:00Z") / 1000,
  });
  expect((await f.handler(f.request())).status).toBe(403);
  expect(f.deleteUser).not.toHaveBeenCalled();
});
it("rejects malformed and missing authentication-method claims", async () => {
  const f = fixture();
  for (const token of [
    "Bearer malformed",
    "Bearer test." + btoa(JSON.stringify({ sub: "alice" })) + ".signature",
  ]) {
    expect(
      (await f.handler(f.request({ confirmation: "DELETE" }, undefined, token)))
        .status,
    ).toBe(403);
  }
  expect(f.deleteUser).not.toHaveBeenCalled();
});
