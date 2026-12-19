import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { a as FACTION_META } from "./osint-C1__TnYd.mjs";
import { t as createSsrRpc } from "./createSsrRpc-B2Izd0c7.mjs";
import { r as signIn, t as authClient } from "./client-C1DBrTrR.mjs";
import { t as authMiddleware } from "./middleware-BIkDyDKx.mjs";
import { g as seedZoneEdits, r as CONTROL_CITIES } from "./control-bKsyImHS.mjs";
import { t as GROK_PROVIDERS } from "./server-o0pJjqN3.mjs";
import { c as useAppStore } from "./store-D1QG3_Ia.mjs";
import { n as useCurrentUserState, t as UserButton } from "./gates-C1dC_6k7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/control-desk-fcpPhThY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var FACTIONS = /* @__PURE__ */ new Set([
	"saf",
	"rsf",
	"splm-n",
	"contested"
]);
var CONFS = /* @__PURE__ */ new Set([
	"high",
	"moderate",
	"low"
]);
function asFaction(v) {
	return FACTIONS.has(v) ? v : "contested";
}
function asConf(v) {
	return CONFS.has(v) ? v : "low";
}
function cleanCities(rows) {
	return rows.slice(0, 80).map((c) => ({
		id: String(c.id || "").slice(0, 80) || `cc-${c.lat.toFixed(3)}-${c.lon.toFixed(3)}`,
		name: String(c.name || "Unnamed").slice(0, 80),
		lat: Number(c.lat),
		lon: Number(c.lon),
		faction: asFaction(String(c.faction)),
		asOf: String(c.asOf || "").slice(0, 10) || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		confidence: asConf(String(c.confidence)),
		note: String(c.note || "").slice(0, 400),
		source: String(c.source || "Desk admin").slice(0, 120)
	})).filter((c) => Number.isFinite(c.lat) && Number.isFinite(c.lon) && Math.abs(c.lat) <= 90 && Math.abs(c.lon) <= 180);
}
function cleanZones(rows) {
	const allowed = new Set(seedZoneEdits().map((z) => z.id));
	return rows.filter((z) => allowed.has(z.id)).map((z) => ({
		id: z.id,
		faction: asFaction(String(z.faction)),
		label: String(z.label || z.id).slice(0, 80),
		note: String(z.note || "").slice(0, 400),
		confidence: asConf(String(z.confidence))
	}));
}
var getDesk = createServerFn({ method: "GET" }).handler(createSsrRpc("27eea1047ca4f567dbfa6ca2ef3ee69285ddee2fa8e5f68bd3f061a3c1931f7a"));
var deskRole = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("965211bce2b967de6cc0a0bc76fd95a2a6bb44d3de5585b8d0176515f97256f7"));
var claimDesk = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("ad0526d30eb6b94e90d94a73b4004d482613d3c72975d3b679dac1833152db51"));
var saveDesk = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((data) => ({
	cities: cleanCities(Array.isArray(data?.cities) ? data.cities : []),
	zones: cleanZones(Array.isArray(data?.zones) ? data.zones : [])
})).handler(createSsrRpc("25694659f57d8cb1dab129277585d925fdc6da5ea215e03c8718552dfbf761b1"));
var FACTION_IDS = Object.keys(FACTION_META);
function ControlDeskLoader() {
	const setDeskCities = useAppStore((s) => s.setDeskCities);
	const setDeskZones = useAppStore((s) => s.setDeskZones);
	(0, import_react.useEffect)(() => {
		getDesk().then((d) => {
			setDeskCities(d.cities);
			setDeskZones(d.zones);
		}).catch(() => {});
	}, [setDeskCities, setDeskZones]);
	return null;
}
function AccountSignIn() {
	const [mode, setMode] = (0, import_react.useState)("in");
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [name, setName] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function submit(e) {
		e.preventDefault();
		setBusy(true);
		setErr(null);
		try {
			const res = mode === "up" ? await authClient.signUp.email({
				email,
				password,
				name: name || email,
				callbackURL: "/"
			}) : await authClient.signIn.email({
				email,
				password,
				callbackURL: "/"
			});
			if (res.error) throw new Error(res.error.message || "Sign-in failed");
		} catch (error) {
			setErr(error instanceof Error ? error.message : "Sign-in failed");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] leading-snug text-muted",
				children: "Researchers can look without an account. Editing needs a sign-in, and only the account that locks the desk can save."
			}),
			GROK_PROVIDERS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => signIn(p.providerId, { callbackURL: "/" }),
				className: "h-9 w-full border border-border text-xs hover:bg-raised",
				children: ["Continue with ", p.label]
			}, p.providerId)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: (e) => void submit(e),
				className: "space-y-2 border-t border-border pt-2",
				children: [
					mode === "up" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: name,
						onChange: (e) => setName(e.target.value),
						placeholder: "Name",
						className: "h-9 w-full border border-border bg-transparent px-2 text-sm"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "email",
						required: true,
						value: email,
						onChange: (e) => setEmail(e.target.value),
						placeholder: "Email",
						autoComplete: "email",
						className: "h-9 w-full border border-border bg-transparent px-2 text-sm"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "password",
						required: true,
						minLength: 8,
						value: password,
						onChange: (e) => setPassword(e.target.value),
						placeholder: "Password (8+ characters)",
						autoComplete: mode === "up" ? "new-password" : "current-password",
						className: "h-9 w-full border border-border bg-transparent px-2 text-sm"
					}),
					err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-damage",
						children: err
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: busy,
						className: "h-9 w-full bg-accent text-xs font-medium text-accent-fg disabled:opacity-60",
						children: busy ? "Working…" : mode === "up" ? "Create admin account" : "Sign in with email"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-[11px] text-muted underline-offset-2 hover:underline",
						onClick: () => setMode(mode === "up" ? "in" : "up"),
						children: mode === "up" ? "Already have an account? Sign in" : "No account yet? Create one"
					})
				]
			})
		]
	});
}
function ControlDesk({ onClose }) {
	const { user, isPending } = useCurrentUserState();
	const cities = useAppStore((s) => s.deskCities);
	const zones = useAppStore((s) => s.deskZones);
	const setDeskCities = useAppStore((s) => s.setDeskCities);
	const setDeskZones = useAppStore((s) => s.setDeskZones);
	const searchPin = useAppStore((s) => s.searchPin);
	const [role, setRole] = (0, import_react.useState)(null);
	const [roleErr, setRoleErr] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [town, setTown] = (0, import_react.useState)("");
	const list = cities ?? CONTROL_CITIES;
	const zoneList = zones ?? seedZoneEdits();
	(0, import_react.useEffect)(() => {
		if (!user) {
			setRole(null);
			return;
		}
		deskRole().then((r) => {
			setRole(r);
			setRoleErr(null);
		}).catch(() => setRoleErr("Could not check the admin lock."));
	}, [user]);
	function patchCity(id, patch) {
		setDeskCities(list.map((c) => c.id === id ? {
			...c,
			...patch
		} : c));
	}
	function patchZone(id, patch) {
		setDeskZones(zoneList.map((z) => z.id === id ? {
			...z,
			...patch
		} : z));
	}
	async function lock() {
		setBusy(true);
		setMsg(null);
		try {
			await claimDesk();
			setRole({
				isAdmin: true,
				claimed: true
			});
			setMsg("This account is now the only one that can edit. Do this again on the published site — the preview lock does not carry over.");
		} catch (error) {
			setMsg(error instanceof Error ? error.message : "Could not lock editing.");
		} finally {
			setBusy(false);
		}
	}
	async function save() {
		setBusy(true);
		setMsg(null);
		try {
			const saved = await saveDesk({ data: {
				cities: list,
				zones: zoneList
			} });
			setDeskCities(saved.cities);
			setDeskZones(saved.zones);
			setMsg("Saved. Anyone who opens the desk sees this. Only this account can change it.");
		} catch (error) {
			setMsg(error instanceof Error ? error.message : "Save failed.");
		} finally {
			setBusy(false);
		}
	}
	function addTown() {
		if (!searchPin) {
			setMsg("Search a town or paste coordinates first. Then add that place.");
			return;
		}
		const row = {
			id: `cc-${Date.now()}`,
			name: town.trim() || searchPin.label,
			lat: searchPin.lat,
			lon: searchPin.lon,
			faction: "saf",
			asOf: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
			confidence: "low",
			note: "Marked by the desk admin from open reporting. Not a survey.",
			source: "Desk admin"
		};
		setDeskCities([row, ...list]);
		setTown("");
		setMsg(`Added ${row.name}. Save to publish it.`);
	}
	const canEdit = Boolean(role?.isAdmin);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hud-panel pointer-events-auto flex max-h-[min(34rem,calc(100dvh-10rem))] flex-col overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start justify-between gap-2 border-b border-border px-3 py-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-[10px] tracking-[0.16em] text-accent",
				children: "CONTROL DESK"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] leading-snug text-muted",
				children: "Open-source sketch, not a live front. Colored fills stay on the dark map. Town dots and outlines stay on satellite."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onClose,
				className: "text-xs text-muted hover:text-fg",
				children: "Close"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-2",
			children: [
				isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted",
					children: "Checking account…"
				}) : null,
				!isPending && !user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccountSignIn, {}) : null,
				user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {}),
						roleErr ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-damage",
							children: roleErr
						}) : null,
						role && !role.claimed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busy,
							onClick: () => void lock(),
							className: "h-9 w-full bg-accent text-xs font-medium text-accent-fg",
							children: "Lock editing to this account"
						}) : null,
						role?.claimed && !role.isAdmin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] leading-snug text-muted",
							children: "Read only. Another account already locked map edits."
						}) : null,
						canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 border border-border p-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-mono text-[10px] tracking-wider text-muted",
									children: "ADD A TOWN"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-muted",
									children: searchPin ? `Using search pin: ${searchPin.label}` : "Search a place first so the pin is the town you mean."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: town,
									onChange: (e) => setTown(e.target.value),
									placeholder: "Town name",
									className: "h-8 w-full border border-border bg-transparent px-2 text-sm"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: addTown,
									className: "h-8 w-full border border-border text-xs hover:bg-raised",
									children: "Add the searched place"
								})
							]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-mono text-[10px] tracking-wider text-muted",
							children: "TOWNS"
						}),
						list.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-[1fr_auto] gap-1 border-b border-border py-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-sm",
										children: c.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-mono text-[10px] text-subtle",
										children: [
											c.lat.toFixed(2),
											", ",
											c.lon.toFixed(2)
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									disabled: !canEdit,
									value: c.faction,
									onChange: (e) => patchCity(c.id, { faction: e.target.value }),
									className: "h-8 border border-border bg-bg text-xs",
									children: FACTION_IDS.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: id,
										children: FACTION_META[id].label.split("—")[0]?.trim()
									}, id))
								}),
								canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "date",
									value: c.asOf,
									onChange: (e) => patchCity(c.id, { asOf: e.target.value }),
									className: "col-span-2 h-8 border border-border bg-transparent px-2 text-xs"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "col-span-2 text-[10px] text-subtle",
									children: [
										c.asOf,
										" · ",
										c.confidence
									]
								})
							]
						}, c.id)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-mono text-[10px] tracking-wider text-muted",
							children: "REGIONS"
						}),
						zoneList.map((z) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block space-y-1 border-b border-border py-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm",
								children: z.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								disabled: !canEdit,
								value: z.faction,
								onChange: (e) => patchZone(z.id, {
									faction: e.target.value,
									confidence: "low"
								}),
								className: "h-8 w-full border border-border bg-bg text-xs",
								children: FACTION_IDS.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: id,
									children: id
								}, id))
							})]
						}, z.id)),
						canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busy,
							onClick: () => void save(),
							className: "h-9 w-full bg-accent text-xs font-medium text-accent-fg disabled:opacity-60",
							children: busy ? "Saving…" : "Save control"
						}) : null,
						msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] leading-snug text-muted",
							children: msg
						}) : null
					]
				}) : null
			]
		})]
	});
}
//#endregion
export { ControlDesk as n, ControlDeskLoader as r, AccountSignIn as t };
