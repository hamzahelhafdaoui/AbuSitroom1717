import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { t as DocPage } from "./doc-page-CHcT7Jif.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/methods-DVoJYAFo.js
var import_jsx_runtime = require_jsx_runtime();
function Methods() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DocPage, {
		kicker: "Methods appendix",
		title: "How this archive sees, and what it cannot see",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Abu Hureirah Situation Room uses only publicly available satellite browse, thermal anomaly feeds, and unfiltered-or-public ADS-B aggregators. It is a documentation workbench for journalists, researchers, human-rights archivists, and humanitarian analysts. It is not a fire-control system." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "God's Eye View layers" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "On top of the Sudan desk: MapLibre globe projection (GLOBE), a spy-telescope HUD, CARTO Dark Matter OSM streets, NASA Black Marble night lights, USGS M2.5+ quakes, ISS via Where The ISS At / CelesTrak, NASA EONET natural events, and Launch Library 2 upcoming pads. Same public-source idea as bilawalsidhu/gods-eye-view. No Google 3D tiles, no CCTV, no ALPR, no TeleGeography (non-commercial). Contacts within 250 km of the camera are a roster, not a track file." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Civilian change scan + DrishX freight" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "AUTO CHANGE SCAN" }), " pulls real Sentinel-2 L2A COGs from Element 84 Earth Search (no upload, no key), pairs before/after on the same MGRS tile, masks SCL cloud/shadow/water, and surfaces at most 30 land-change candidates for human review. IndexedDB stores reviews. That is change screening, not a damage inventory."] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "FREIGHT SCAN" }), " is the DrishX / Fisser 2022 B02–B04 motion-smear extractor on OSM motorway/trunk/primary buffers. It counts large-vehicle smear candidates, with speed and heading from smear geometry. It cannot ID cars, cargo, or military vs civilian trucks. The original RF pickle is not in the browser; this is the spectral object extractor on public COGs."] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "sat-imag",
				children: "sat-imag integration"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Find desk and lookbook absorb",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: "https://github.com/stars/hamzahelhafdaoui/lists/sat-imag",
					target: "_blank",
					rel: "noopener noreferrer",
					children: "hamzahelhafdaoui/lists/sat-imag"
				}),
				" ",
				"browser-first: NASA Worldview (VIIRS + HLS) deep links, STAC Browser + Element84 Earth Search, Planetary Computer explore, EO Browser spectral chips (NDVI / NDWI / SWIR-burn / urban / moisture) from awesome-spectral-indices, and GEOLOCATE cues adapted from Aleph / geo-sleuth. ChangeFormer, TorchGeo, Tessera, RoboSat, GeoIntel, felicette, sentinelsat, and sentinelhub-py stay lookbook or offline-ref — no new Python/torch deps in the client. Full wiring map: Find → Lookbook → Sat lab."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Optical browse" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Public stacks in the workspace: ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Sentinel-2 live L2A" }),
				" (Copernicus Sentinel-2 L2A true color via Planetary Computer mosaic for the selected date ±7 days, ~10 m — same product family as Copernicus Browser; zoom past ~9), with NASA",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "HLS" }),
				" as dated fallback if the mosaic is down, ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "VIIRS daily" }),
				" ",
				"(NOAA-20 true color, ~250 m), ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Sentinel-2 cloudless" }),
				" (EOX 2024 mosaic — morphology only, not a dated overpass), and ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "high-res" }),
				" (Esri World Imagery for yards and roofs). Cloudy L2A / HLS tiles stay empty. Commercial Maxar/Airbus/Planet is not scraped. Outbound dated browse also opens NASA Worldview and EOS LandViewer on the pin."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Object counting at 10 m is an estimate band, not a census. The interface stores ranges (for example 12–25 large vehicles) and states that pickups, technicals, and civilian 4x4s are not separable at this resolution." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Thermal / FIRMS" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "NASA FIRMS VIIRS 375 m (NOAA-20 and NOAA-21 public CSVs, 24 h / 48 h / 7 d, MODIS if VIIRS is empty) is ingested server-side, clipped to the Sudan-plus-corridors box, and deduped at about 375 m. No FIRMS_MAP_KEY is required for those CSVs. If the host is unreachable, the CSV has no header, or the box contains no rows, the health chip turns red and states the reason. A quiet zero while other feeds move is a desk failure, not a result. FIRMS is a thermal-anomaly feed, not a strike feed. Each point is classified agricultural, industrial, urban structure fire, possible explosive/combat-related, or unknown. Combat-related does not exceed “possible” without optical follow-up. Agricultural burning, oil flares, brick kilns, and gas flares are first-class negative evidence." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Flights" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Live positions are requested from public ADS-B aggregators (adsb.lol, then adsb.fi) with OpenSky Network as a last-resort anonymous bbox query — the same public-source cascade documented by open dashboards such as World Monitor, reimplemented here without copying their code. We log registration, ICAO hex, type, operator if known, time over the AOI, and nearest airfield. We never claim cargo. Category (pax / cargo / bizjet / tanker / unknown) is typical for the airframe." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "ADS-B coverage in Darfur, Kordofan, Blue Nile, and the Libya desert tracks is sparse. Absence of a track is not absence of a flight. Coverage gaps are marked on the health chips. Scheduled passenger services are low priority unless they divert to unusual fields." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Ships — live AIS versus lane markers" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Two layers, on purpose. ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Vessels (AIS)" }),
				" are positions from a public feed with an update age. The only keyless live feed wired today is the Strait of Hormuz Ship Monitor (Persian Gulf, Hormuz, Gulf of Oman). Those contacts are not Red Sea ships. Named corridors — Port Sudan, Suakin, Tokar, Trinkitat, Jeddah, Yanbu, Bab el-Mandeb — stay an ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "AIS gap" }),
				" until a licensed public stream (AISStream or equivalent) is configured. The desk says “AIS not configured” rather than inventing hulls. Kufra is land; freight smear and ADS-B cover it, not drawings of ships."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Lane markers" }), " crawl along documented corridors so the sea is not a blank. They are labeled NOT LIVE AIS. Category on a real AIS contact is typical-for-type (tanker, cargo, other). It is never a claim about cargo contents or arms."] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Sentinel-1" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Sentinel-1 RTC browse (public Planetary Computer scene, not a commercial SAR stack) sits next to optical in the basemap row. It is there for cloud gaps over Darfur and Kordofan. A cloudy Sentinel-2 granule is a coverage gap, not a negative, and the cloud chip says so. S1 does not identify vehicles, does not prove a damage type, and speckle is not wreckage. DET boxes do not run on this layer. One scene is not a mosaic." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "colab",
				children: "Three training paths (do not collapse them)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"This sitroom has ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "two live scoring loops" }),
				" and ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "one Colab/YOLO loop" }),
				". Do not claim YOLO is running in the browser until ONNX is actually wired."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Path 0 — always on (weak chip classifier)" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"File: ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "src/lib/chip-model.ts" }),
				". Features in order:",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "blobs, hv, edge, exg, red, delta, meanL" }),
				". Argmax over eight morphology classes:",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "none camp veh berm burn wreck_air wreck_bldg cargo" }),
				". Confirm / Reject in the queue calls ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "trainChip" }),
				" (LR = 0.04) and persists weights + the last 400 samples in Zustand",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "ahsr-sudan-v2" }),
				". Party (SAF/RSF) is never trained from a chip — only from public reporting / the watchlist. Export ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "ahsr-chip-samples.json" }),
				" and",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "ahsr-chip-weights.json" }),
				" from the Imagery sweep panel. Need ≥20 labeled chips (50+ better, stratified) before Path A is worth running."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Path A — Colab logistic on the 7 features (fast, sits in the live app today)" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"Export labels from Imagery sweep → download ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/sudan-chip-train.ipynb",
						children: "sudan-chip-train.ipynb"
					}),
					"."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"Open ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "https://colab.research.google.com/",
						children: "Google Colab"
					}),
					" → Upload notebook. CPU is fine for Path A."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "pip: scikit-learn numpy" }),
					". Upload ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "ahsr-chip-samples.json" }),
					"."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"label 0 → class ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "none" }),
					". If n < 8, synthesize 40 samples/class from the published priors (PRIOR-FIT, not HITL) — do not crash."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Pipeline: StandardScaler + LogisticRegression(max_iter=800, solver=lbfgs, class_weight=balanced). 80/20 stratified if n≥40." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Unscale coef back to sitroom space; every one of the 8 classes must appear; blend 70% fitted + 30% priors." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"Download ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "ahsr-chip-weights.json" }),
					" → ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Import Colab JSON" }),
					" in the sitroom. Do not emit ONNX from Path A."
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Path B — Mozilla.ai OSM-AI-helper Blueprint (real CV model)" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Official notebooks:",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: "https://colab.research.google.com/github/mozilla-ai/osm-ai-helper/blob/main/demo/create_dataset.ipynb",
					target: "_blank",
					rel: "noopener noreferrer",
					children: "create_dataset"
				}),
				",",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: "https://colab.research.google.com/github/mozilla-ai/osm-ai-helper/blob/main/demo/finetune_model.ipynb",
					target: "_blank",
					rel: "noopener noreferrer",
					children: "finetune_model"
				}),
				",",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: "https://colab.research.google.com/github/mozilla-ai/osm-ai-helper/blob/main/demo/run_inference_point.ipynb",
					target: "_blank",
					rel: "noopener noreferrer",
					children: "run_inference_point"
				}),
				". Train area and val area must not geographically overlap (preferred: Chad / South Sudan). Six OSM classes:",
				" ",
				"aerodrome, helipad, military_landuse, storage_tank, warehouse_yard, apron. Finetune YOLO11m → export",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "best.onnx" }),
				". Store under ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "/public" }),
				" or ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "models/" }),
				"; document the 6 names; do ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: "not" }),
				" pretend it runs in the sitroom until a worker/wasm path exists. Yellow “new” is a mapping gap / morphology cue — not “we found a base.” We never auto-upload to OSM. Path B does",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: "not" }),
				" supervise burn_scar, wreck_air, wreck_bldg, tent camp, convoy, RSF/SAF, weapons, or cargo contents."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Path C — optional Sentinel-2 HLS chips (offline CNN)" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Only after Path A has real HITL samples with lat/lon. Pull NASA GIBS HLS_S30 tiles at z12–14. Tiny CNN or frozen MobileNet, 8 morphology classes. May export ONNX, but the sitroom cannot load ONNX until onnxruntime-web is wired (next — not fake). Public HLS / Mapbox / Esri browse only — no Maxar / Airbus / Planet scrape." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "After training: Path A JSON imports immediately. Live sweep keeps using chip-model + tile heuristics until ONNX is wired. Detection click still inspects at yard scale on Esri/Google. Confirm/Reject continues to write chipSamples so Path A can be retrained next week." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "What was borrowed from the other workbenches" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Public-code ideas only — not their brand, not their keys, not targeting:" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "War-Probability-OSINT" }), " — multi-domain fusion of weak signals (airlift, tankers, thermal, GDELT, headlines, UAE→Africa tracks) as a coincidence meter, not a war forecast."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "IRONSIGHT" }), " — theater-scoped public RSS + ADS-B.lol + FIRMS, no keys. Already how this desk ingest works."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "OSINT-War-Room" }), " — GDELT pulse + OSM military as observation layers."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "aegis-osint-map / Shadowbroker / velocity" }), " — live flights/ships/bases on one dark map; inspect-to-yard zoom; human HITL before any claim."] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Six-hour analytical engine" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Every sweep compiles a commander one-pager in the Brief tab from the live ingest and the change log. The engine is a civilian OSINT curriculum: observation is not identification, identification is not assessment, assessment is not judgment. Ten recrawls of one Telegram clip remain one origin. Official statements are evidence that an actor claimed X. Confidence (quality of the judgment) is not probability (how likely an event is)." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Academic vocabulary is drawn from public teaching texts — US joint levels of war (tactical / operational / strategic) as in Jordan et al., ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: "Understanding Modern Warfare" }),
				", and unclassified FM 3-90 (May 2023, unlimited distribution) labels for offensive types (movement to contact, attack, exploitation, pursuit) and the note that offense typically costs more sustainment than defense. Those words are descriptive labels for publicly reported activity. They are not employment guidance. Terrain discussion stays conceptual. The product still refuses targeting, fire-control, and kill-chain language."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Pressing ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "AI 48h" }),
				" is optional: a Grok pass over public reporting that may overlay the bottom line. The one-pager does not wait on that button. Actor profiles (SAF, RSF, neighbors) persist and update only when public evidence changes."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Open reporting & control" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Google News RSS (Sudan + RSF/SAF/Darfur/Kordofan query, last 4 days) is geocoded against a town gazetteer. Pins are named-place centroids — not incident coordinates. The news panel says so. A Grok analyst brief runs only when you press the button; it is a lead list, not confirmation. Territorial control polygons are a coarse regional snapshot with an as-of date and a source list. They are not a live frontline." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Open conflict cites are a shipped citation file of already-published points (dataset id, date, type, source URL). They are corroboration only — not live ACLED or UCDP, not verified by AHSR, and they cannot open a confirmed alert by themselves. If an official public token is later configured it may replace the file; a blocked API is not scraped." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Seeded OSINT reports (Asosa IL-76, ENDF compound change detection, Bahir Dar shelters, Wadi Sayyidna hangar damage, El Fasher, Zamzam, Kurmuk) are published posts by named accounts, ingested as documentation — not original assessments by this archive. The card, the map popup, and the export say “ingested published post — not an AHSR assessment.”" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Alerts" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "An alert card opens only when two or more indicator families co-occur, or when change exceeds a threshold the analyst set. Auto-text stays observational. Nothing is labelled “confirmed” without a human click. Default new detections to confidence 1 or 2." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Confidence rubric" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
				className: "list-decimal space-y-1 pl-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Single weak indicator." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Repeated same indicator, no corroboration." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Two indicator families, same site, multi-date." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Three families plus consistent open-source reporting." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "High-res or ground media + multi-date satellite + reporting + movement chain." })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "rsf-ip",
				children: "RSF indicators-and-patterns (I&P)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"The RSF desk is an ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "indicators-and-patterns" }),
				" effort: use public satellite browse to identify and monitor RSF facilities, supply routes, equipment movements, and possible launch or support sites in Sudan and neighboring border areas — and to distinguish RSF-linked activity from SAF positions, civilian logistics, and normal commercial traffic. No single image proves ownership or intent. Confidence rises only when multiple signs (vehicle morphology, security layouts, convoy movement, construction, repeated flight activity, corroborating reporting) line up over time. Auto flags stay confidence 1–2 until a human Confirm."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
				className: "list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-fg",
						children: "RSF sites inside Sudan"
					}), " — non-SAF compounds near roads, airports, warehouses, borders; newly occupied sites with berms/checkpoints; converted yards/farms; technical/transport parks; rapid expansion; shuttles to airfields and fronts."] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-fg",
							children: "Potential armories / storage"
						}),
						" — secured warehouses, berms, blast walls, container stacks, dispersed/revetted parking.",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: "Containers alone are not evidence of arms transfers" }),
						" without military security, escort, movement into a known RSF area, or a consistent link to armed-vehicle concentrations."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-fg",
						children: "Flights / air resupply"
					}), " — key question: where do aircraft arrive, what ground vehicles meet them, and where do those vehicles go afterward?"] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-fg",
						children: "Drones / EW cues"
					}), " — open pads with light logistics, antenna/generator clusters. Suspected jamming stays low–moderate without identifiable gear or reliable reporting."] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-fg",
						children: "Vehicle movements"
					}), " — inventory surges and the chain: arrival → staging → hub → RSF operational area. Log first-seen, count band, route, later front movement."] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-fg",
						children: "Damage"
					}), " — prefer “damage consistent with an air or drone strike” or “recent explosive damage of undetermined origin.” Do not attribute to SAF solely from damage patterns."] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-fg",
							children: "Kurmuk / Ethiopia"
						}),
						" — unofficial compounds are",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: "not" }),
						" automatically RSF-linked (ENDF, regional, militia, commercial, humanitarian remain baselines) until movement into Sudan or corroboration."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-fg",
						children: "Libya–Sudan corridor"
					}), " — map Libyan staging → desert transit → Sudan entry → Darfur hub → RSF-controlled area."] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Automated finding (DET) — autonomous journalist desk" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"With ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "DET" }),
				" on, the sitroom runs that I&P checklist alone: it rotates blank-tile hunts across Ethiopia (Asosa / Menge / Kurmuk / Blue Nile), SE Libya / Kufra, Chad border (Adré–Amdjarass), Darfur, Kordofan, and Nile BDA theaters every ~75 seconds. It always re-chips the RSF watchlist pins and look-around rings, fuses non-ag FIRMS with scrape/burn morphology, and surfaces camp/build-up, unlisted-pad, yard, berm, and hangar/roof damage ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: "candidates" }),
				". Each hit carries stacked I&P family tags. Party tags come from public reporting / watchlist geography — never from a chip alone. Confirm / Reject is the training step."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Pipeline adapted from the public playbook",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: "https://github.com/satellite-image-deep-learning/techniques",
					target: "_blank",
					rel: "noopener noreferrer",
					children: "satellite-image-deep-learning/techniques"
				}),
				"— tiling, cloud gates, bitemporal difference, RGB stand-ins for NDVI/NBR, OSM weak labels, multimodal fusion with FIRMS / ADS-B / AIS / news / GDELT. YOLO/ONNX is Path B (Colab) and is",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: " not" }),
				" claimed to run in the browser yet. Default confidence is 1–2."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Resolution gate: HLS is ~30 m. Compact bright pixels are labelled unresolved objects, never a vehicle or aircraft census. High-res Esri is morphology only and is not a dated scene. Sentinel-1 is available as a separate cloud-gap layer and is not used for vehicle census or DET boxes. Freight smear on OSM roads is “possible moving vehicles · not a count.” Agricultural FIRMS is negative evidence. Confirm / reject / needs-imagery is the active-learning loop. Auto boxes stay confidence 1 or 2 until a human confirms." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Reproducibility" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Each observation stores sensor, scene ID, time, cloud percentage, notes, indicator families, and confidence. Exports (GeoJSON, CSV, briefing) print a limitations footer on every page. Party-label changes write an audit row with reason." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Free public feeds (no paid keys)" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Live desk ingest uses keyless public sources by default: NASA FIRMS global CSV, adsb.lol / adsb.fi (OpenSky fallback), Hormuz Ship Monitor AIS (Gulf), Google News / Guardian / BBC / Al Jazeera / NYT Africa RSS, USGS / EONET where enabled, and NASA GIBS browse. AI leads cascade xAI → Groq → Gemini → OpenRouter → Pollinations → news-compiled so a Grok quota miss does not blank the Brief tab." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "What we pulled from open dashboards" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "World Monitor (koala73/worldmonitor, AGPL) is a useful map of public sources: NASA FIRMS, ADS-B aggregators, OpenSky, GIBS-class browse, ACLED/UCDP as corroboration. This archive reuses those public contracts — gold-standard server-side ingest, freshness metadata, coverage-gap warnings — and does not copy their application code or targeting-adjacent language. Their military-flight seeder is intentionally not reproduced; we classify airframes, we do not hunt a party." })
		]
	});
}
//#endregion
export { Methods as component };
