import { x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as signIn } from "./client-C1DBrTrR.mjs";
import { t as GROK_PROVIDERS } from "./server-Nxd7Jrw9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/login-DPhstibT.js
var import_jsx_runtime = require_jsx_runtime();
function Login() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-screen place-items-center bg-bg p-6 text-fg",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-[family-name:var(--font-display)] text-sm uppercase tracking-[0.2em] text-accent",
					children: "ORBIT"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-[family-name:var(--font-display)] text-2xl font-semibold",
					children: "Sign in"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Place search and Sentinel auto-scan need a signed-in session."
				}),
				GROK_PROVIDERS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => signIn(p.providerId, { callbackURL: "/" }),
					className: "w-full cursor-pointer rounded-md border border-border bg-panel px-4 py-2.5 text-sm hover:border-accent/50",
					children: ["Continue with ", p.label]
				}, p.providerId))
			]
		})
	});
}
//#endregion
export { Login as component };
