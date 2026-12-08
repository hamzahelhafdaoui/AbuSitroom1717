import { createFileRoute } from "@tanstack/react-router";
import { GROK_PROVIDERS, authEnabled, signIn } from "@/lib/auth/client";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  return (
    <main className="grid min-h-screen place-items-center bg-bg p-6 text-fg">
      <div className="w-full max-w-sm space-y-3">
        <p className="font-[family-name:var(--font-display)] text-sm uppercase tracking-[0.2em] text-accent">
          ORBIT
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold">Sign in</h1>
        <p className="text-sm text-muted">
          Scan and AI brief tools need a signed-in session so quota stays with real users.
        </p>
        {authEnabled ? (
          GROK_PROVIDERS.map((p) => (
            <button
              key={p.providerId}
              type="button"
              onClick={() => signIn(p.providerId, { callbackURL: "/" })}
              className="w-full cursor-pointer rounded-md border border-border bg-panel px-4 py-2.5 text-sm hover:border-accent/50"
            >
              Continue with {p.label}
            </button>
          ))
        ) : (
          <p className="text-sm text-muted">Sign-in is disabled.</p>
        )}
      </div>
    </main>
  );
}
