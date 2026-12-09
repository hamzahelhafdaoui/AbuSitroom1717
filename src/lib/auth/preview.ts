/**
 * Shared LIVE-PREVIEW OAuth client (server-only — NEVER import from the client).
 *
 * The sandbox serves each live preview on a dynamic `https://*.grok-sandbox.com`
 * URL, which can't be pre-registered per app. The broker instead exposes ONE
 * shared "preview" client that accepts any
 * `https://*.grok-sandbox.com/api/auth/oauth2/callback/*`.
 *
 * The client secret must NOT be baked into the repo. Prefer
 * `GROK_AUTH_CLIENT_SECRET` (deploy) or `GROK_PREVIEW_CLIENT_SECRET` (sandbox
 * injection). When neither is set, federated preview sign-in stays off.
 */
export const PREVIEW_CLIENT_ID = "grok_preview";

function envSecret(...keys: string[]): string {
  for (const key of keys) {
    const value = process.env[key]?.trim();
    if (value) return value;
  }
  return "";
}

/** Empty when unset — never ship a live OAuth client secret in source. */
export const PREVIEW_CLIENT_SECRET = envSecret(
  "GROK_AUTH_CLIENT_SECRET",
  "GROK_PREVIEW_CLIENT_SECRET",
);

/** The shared auth broker issuer (OIDC discovery lives under it). */
export const GROK_ISSUER_DEFAULT = "https://auth.grok.me";

/**
 * Host patterns whose callbacks the preview client accepts. Better Auth derives
 * the live preview's real origin from the request host and validates it against
 * this list (wildcard-matched), so the OAuth `redirect_uri` becomes the concrete
 * `https://<preview-host>/api/auth/oauth2/callback/...` the broker allows.
 */
export const PREVIEW_ALLOWED_HOSTS = ["*.grok-sandbox.com"] as const;
