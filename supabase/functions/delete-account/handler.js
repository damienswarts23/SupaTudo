// Dependency-injected for isolated security tests; deployment supplies Supabase clients.
export function createDeletionHandler({ createClient, env, now = Date.now }) {
  return async (request) => {
    const allowed = (env("ALLOWED_ORIGINS") || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const origin = request.headers.get("origin") || "";
    const headers = {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : "null",
      "Access-Control-Allow-Headers":
        "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      Vary: "Origin",
    };
    const respond = (status, message) =>
      new Response(JSON.stringify({ message }), { status, headers });
    if (!allowed.includes(origin)) return respond(403, "Origin not allowed");
    if (request.method === "OPTIONS")
      return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return respond(405, "Method not allowed");
    const token = request.headers
      .get("authorization")
      ?.replace(/^Bearer\s+/i, "");
    if (!token) return respond(401, "Authentication required");
    try {
      const client = createClient(
        env("SUPABASE_URL"),
        env("SUPABASE_ANON_KEY"),
        { auth: { persistSession: false } },
      );
      const {
        data: { user },
        error,
      } = await client.auth.getUser(token);
      if (error || !user) return respond(401, "Authentication required");
      // getUser above validates this exact bearer token before its claims are read.
      // AMR records this session's authentication, and survives token refresh.
      let authenticatedAt = NaN;
      try {
        const claims = JSON.parse(
          atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
        );
        if (claims.sub === user.id && Array.isArray(claims.amr)) {
          authenticatedAt = Math.max(
            ...claims.amr
              .filter(
                (entry) =>
                  [
                    "password",
                    "oauth",
                    "otp",
                    "recovery",
                    "magiclink",
                    "totp",
                  ].includes(entry.method) && Number.isFinite(entry.timestamp),
              )
              .map((entry) => entry.timestamp * 1000),
          );
        }
      } catch {
        /* Reject missing or malformed authentication claims. */
      }
      if (
        !Number.isFinite(authenticatedAt) ||
        now() - authenticatedAt > 300000 ||
        authenticatedAt > now() + 60000
      )
        return respond(403, "Sign in again before deleting your account");
      let body;
      try {
        body = await request.json();
      } catch {
        return respond(400, "Invalid request");
      }
      if (body.confirmation !== "DELETE")
        return respond(400, "Confirmation required");
      const admin = createClient(
        env("SUPABASE_URL"),
        env("SUPABASE_SERVICE_ROLE_KEY"),
        { auth: { persistSession: false } },
      );
      const { error: deletionError } = await admin.auth.admin.deleteUser(
        user.id,
      );
      return deletionError
        ? respond(500, "Account could not be deleted")
        : respond(200, "Account deleted");
    } catch {
      return respond(500, "Account could not be deleted");
    }
  };
}
