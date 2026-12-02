// Code exchange is explicit so failed/expired callbacks never silently become a login page.
// StrictMode can mount twice; consume each one-time code only once per client.
const exchanges = new WeakMap();
function exchange(client, code) {
  let pending = exchanges.get(client);
  if (!pending || pending.code !== code) {
    pending = { code, promise: client.auth.exchangeCodeForSession(code) };
    exchanges.set(client, pending);
  }
  return pending.promise;
}

export async function initializeAuth(client, href) {
  const url = new URL(href);
  const hash = new URLSearchParams(url.hash.slice(1));
  const code = url.searchParams.get("code");
  const mode = url.searchParams.get("auth");
  const hasError =
    url.searchParams.has("error") ||
    hash.has("error") ||
    hash.has("error_description");
  const hasLegacyTokens = hash.has("access_token") || hash.has("refresh_token");
  const callback = Boolean(code || hasError || hasLegacyTokens);
  for (const key of [
    "code",
    "auth",
    "error",
    "error_code",
    "error_description",
  ])
    url.searchParams.delete(key);
  if (hasError || hasLegacyTokens) url.hash = "";
  const cleanPath = `${url.pathname}${url.search}${url.hash}`;
  try {
    if (hasError) throw new Error("callback_rejected");
    if (hasLegacyTokens) throw new Error("unsupported_callback");
    if (code) {
      const { data, error } = await exchange(client, code);
      if (error) throw error;
      if (!data?.session) throw new Error("missing_session");
      return {
        session: data.session,
        recovery: mode === "reset" || data.redirectType === "recovery",
        callback,
        cleanPath,
        error: "",
      };
    }
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    return {
      session: data?.session || null,
      recovery: false,
      callback,
      cleanPath,
      error: "",
    };
  } catch {
    return {
      session: null,
      recovery: false,
      callback,
      cleanPath,
      error: callback
        ? "Sign-in could not be completed from this link. Open it in the browser where you started, or sign in with your verified email and password. If the link has expired, request a new one."
        : "Your session could not be restored. Please sign in again.",
    };
  }
}
