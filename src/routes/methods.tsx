import { createFileRoute } from "@tanstack/react-router";
import { DocPage } from "@/components/doc-page";

export const Route = createFileRoute("/methods")({ component: Methods });

function Methods() {
  return (
    <DocPage kicker="Methods appendix" title="How this archive sees, and what it cannot see">
      <p>
        Abu Hureirah Situation Room uses only publicly available satellite browse, thermal anomaly feeds, and
        unfiltered-or-public ADS-B aggregators. It is a documentation workbench for journalists,
        researchers, human-rights archivists, and humanitarian analysts. It is not a fire-control
        system.
      </p>

      <h2>God's Eye View layers</h2>
      <p>
        On top of the Sudan desk: MapLibre globe projection (GLOBE), a spy-telescope HUD, CARTO Dark
        Matter OSM streets, NASA Black Marble night lights, USGS M2.5+ quakes, ISS via Where The ISS
        At / CelesTrak, NASA EONET natural events, and Launch Library 2 upcoming pads. Same public-source
        idea as bilawalsidhu/gods-eye-view. No Google 3D tiles, no CCTV, no ALPR, no TeleGeography
        (non-commercial). Contacts within 250 km of the camera are a roster, not a track file.
      </p>
      <h2>Civilian change scan + DrishX freight</h2>
      <p>
        <strong>AUTO CHANGE SCAN</strong> pulls real Sentinel-2 L2A COGs from Element 84 Earth Search
        (no upload, no key), pairs before/after on the same MGRS tile, masks SCL cloud/shadow/water,
        and surfaces at most 30 land-change candidates for human review. IndexedDB stores reviews.
        That is change screening, not a damage inventory.
      </p>
      <p>
        <strong>FREIGHT SCAN</strong> is the DrishX / Fisser 2022 B02–B04 motion-smear extractor on
        OSM motorway/trunk/primary buffers. It counts large-vehicle smear candidates, with speed and
        heading from smear geometry. It cannot ID cars, cargo, or military vs civilian trucks. The
        original RF pickle is not in the browser; this is the spectral object extractor on public COGs.
      </p>
      <h2 id="sat-imag">sat-imag integration</h2>
      <p>
        Find desk and lookbook absorb{" "}
        <a href="https://github.com/stars/hamzahelhafdaoui/lists/sat-imag" target="_blank" rel="noopener noreferrer">
          hamzahelhafdaoui/lists/sat-imag
        </a>{" "}
        browser-first: NASA Worldview (VIIRS + HLS) deep links, STAC Browser + Element84 Earth Search,
        Planetary Computer explore, EO Browser spectral chips (NDVI / NDWI / SWIR-burn / urban /
        moisture) from awesome-spectral-indices, and GEOLOCATE cues adapted from Aleph / geo-sleuth.
        ChangeFormer, TorchGeo, Tessera, RoboSat, GeoIntel, felicette, sentinelsat, and sentinelhub-py
        stay lookbook or offline-ref — no new Python/torch deps in the client. Full wiring map: Find →
        Lookbook → Sat lab.
      </p>

      <h2>Optical browse</h2>
      <p>
        Public stacks in the workspace: <strong>Sentinel-2 live L2A</strong> (Copernicus
        Sentinel-2 L2A true color via Planetary Computer mosaic for the selected date ±7 days,
        ~10 m — same product family as Copernicus Browser; zoom past ~9), with NASA{" "}
        <strong>HLS</strong> as dated fallback if the mosaic is down, <strong>VIIRS daily</strong>{" "}
        (NOAA-20 true color, ~250 m), <strong>Sentinel-2 cloudless</strong> (EOX 2024 mosaic —
        morphology only, not a dated overpass), and <strong>high-res</strong> (Esri World Imagery
        for yards and roofs). Cloudy L2A / HLS tiles stay empty. Commercial Maxar/Airbus/Planet is
        not scraped. Outbound dated browse also opens NASA Worldview and EOS LandViewer on the pin.
      </p>
      <p>
        Object counting at 10 m is an estimate band, not a census. The interface stores ranges
        (for example 12–25 large vehicles) and states that pickups, technicals, and civilian 4x4s
        are not separable at this resolution.
      </p>

      <h2>Thermal / FIRMS</h2>
      <p>
        NASA FIRMS VIIRS 375 m (NOAA-20 and NOAA-21 public CSVs, 24 h / 48 h / 7 d, MODIS if VIIRS
        is empty) is ingested server-side, clipped to the Sudan-plus-corridors box, and deduped at
        about 375 m. No FIRMS_MAP_KEY is required for those CSVs. If the host is unreachable, the
        CSV has no header, or the box contains no rows, the health chip turns red and states the
        reason. A quiet zero while other feeds move is a desk failure, not a result. FIRMS is a
        thermal-anomaly feed, not a strike feed. Each point is classified agricultural, industrial,
        urban structure fire, possible explosive/combat-related, or unknown. Combat-related does not
        exceed “possible” without optical follow-up. Agricultural burning, oil flares, brick kilns,
        and gas flares are first-class negative evidence.
      </p>

      <h2>Flights</h2>
      <p>
        Live positions are requested from public ADS-B aggregators (adsb.lol, then adsb.fi) with
        OpenSky Network as a last-resort anonymous bbox query — the same public-source cascade
        documented by open dashboards such as World Monitor, reimplemented here without copying
        their code. We log registration, ICAO hex, type, operator if known, time over the AOI, and
        nearest airfield. We never claim cargo. Category (pax / cargo / bizjet / tanker / unknown)
        is typical for the airframe.
      </p>
      <p>
        ADS-B coverage in Darfur, Kordofan, Blue Nile, and the Libya desert tracks is sparse.
        Absence of a track is not absence of a flight. Coverage gaps are marked on the health
        chips. Scheduled passenger services are low priority unless they divert to unusual fields.
      </p>

      <h2>Ships — live AIS versus lane markers</h2>
      <p>
        Two layers, on purpose. <strong>Vessels (AIS)</strong> are positions from a public feed
        with an update age. The only keyless live feed wired today is the Strait of Hormuz Ship
        Monitor (Persian Gulf, Hormuz, Gulf of Oman). Those contacts are not Red Sea ships.
        Named corridors — Port Sudan, Suakin, Tokar, Trinkitat, Jeddah, Yanbu, Bab el-Mandeb —
        stay an <strong>AIS gap</strong> until a licensed public stream (AISStream or equivalent)
        is configured. The desk says “AIS not configured” rather than inventing hulls. Kufra is
        land; freight smear and ADS-B cover it, not drawings of ships.
      </p>
      <p>
        <strong>Lane markers</strong> crawl along documented corridors so the sea is not a blank.
        They are labeled NOT LIVE AIS. Category on a real AIS contact is typical-for-type
        (tanker, cargo, other). It is never a claim about cargo contents or arms.
      </p>

      <h2>Sentinel-1</h2>
      <p>
        Sentinel-1 RTC browse (public Planetary Computer scene, not a commercial SAR stack) sits
        next to optical in the basemap row. It is there for cloud gaps over Darfur and Kordofan.
        A cloudy Sentinel-2 granule is a coverage gap, not a negative, and the cloud chip says so.
        S1 does not identify vehicles, does not prove a damage type, and speckle is not wreckage.
        DET boxes do not run on this layer. One scene is not a mosaic.
      </p>

      <h2 id="colab">Three training paths (do not collapse them)</h2>
      <p>
        This sitroom has <strong>two live scoring loops</strong> and <strong>one Colab/YOLO loop</strong>.
        Do not claim YOLO is running in the browser until ONNX is actually wired.
      </p>

      <h3>Path 0 — always on (weak chip classifier)</h3>
      <p>
        File: <code>src/lib/chip-model.ts</code>. Features in order:{" "}
        <code>blobs, hv, edge, exg, red, delta, meanL</code>. Argmax over eight morphology classes:{" "}
        <code>none camp veh berm burn wreck_air wreck_bldg cargo</code>. Confirm / Reject in the queue
        calls <code>trainChip</code> (LR = 0.04) and persists weights + the last 400 samples in Zustand{" "}
        <code>ahsr-sudan-v2</code>. Party (SAF/RSF) is never trained from a chip — only from public
        reporting / the watchlist. Export <code>ahsr-chip-samples.json</code> and{" "}
        <code>ahsr-chip-weights.json</code> from the Imagery sweep panel. Need ≥20 labeled chips
        (50+ better, stratified) before Path A is worth running.
      </p>

      <h3>Path A — Colab logistic on the 7 features (fast, sits in the live app today)</h3>
      <ol>
        <li>Export labels from Imagery sweep → download <a href="/sudan-chip-train.ipynb">sudan-chip-train.ipynb</a>.</li>
        <li>Open <a href="https://colab.research.google.com/">Google Colab</a> → Upload notebook. CPU is fine for Path A.</li>
        <li><code>pip: scikit-learn numpy</code>. Upload <code>ahsr-chip-samples.json</code>.</li>
        <li>label 0 → class <code>none</code>. If n &lt; 8, synthesize 40 samples/class from the published priors (PRIOR-FIT, not HITL) — do not crash.</li>
        <li>Pipeline: StandardScaler + LogisticRegression(max_iter=800, solver=lbfgs, class_weight=balanced). 80/20 stratified if n≥40.</li>
        <li>Unscale coef back to sitroom space; every one of the 8 classes must appear; blend 70% fitted + 30% priors.</li>
        <li>Download <code>ahsr-chip-weights.json</code> → <strong>Import Colab JSON</strong> in the sitroom. Do not emit ONNX from Path A.</li>
      </ol>

      <h3>Path B — Mozilla.ai OSM-AI-helper Blueprint (real CV model)</h3>
      <p>
        Official notebooks:{" "}
        <a href="https://colab.research.google.com/github/mozilla-ai/osm-ai-helper/blob/main/demo/create_dataset.ipynb" target="_blank" rel="noopener noreferrer">create_dataset</a>,{" "}
        <a href="https://colab.research.google.com/github/mozilla-ai/osm-ai-helper/blob/main/demo/finetune_model.ipynb" target="_blank" rel="noopener noreferrer">finetune_model</a>,{" "}
        <a href="https://colab.research.google.com/github/mozilla-ai/osm-ai-helper/blob/main/demo/run_inference_point.ipynb" target="_blank" rel="noopener noreferrer">run_inference_point</a>.
        Train area and val area must not geographically overlap (preferred: Chad / South Sudan). Six OSM classes:{" "}
        aerodrome, helipad, military_landuse, storage_tank, warehouse_yard, apron. Finetune YOLO11m → export{" "}
        <code>best.onnx</code>. Store under <code>/public</code> or <code>models/</code>; document the 6 names;
        do <em>not</em> pretend it runs in the sitroom until a worker/wasm path exists. Yellow “new” is a
        mapping gap / morphology cue — not “we found a base.” We never auto-upload to OSM. Path B does
        <em>not</em> supervise burn_scar, wreck_air, wreck_bldg, tent camp, convoy, RSF/SAF, weapons, or cargo contents.
      </p>

      <h3>Path C — optional Sentinel-2 HLS chips (offline CNN)</h3>
      <p>
        Only after Path A has real HITL samples with lat/lon. Pull NASA GIBS HLS_S30 tiles at z12–14.
        Tiny CNN or frozen MobileNet, 8 morphology classes. May export ONNX, but the sitroom cannot load
        ONNX until onnxruntime-web is wired (next — not fake). Public HLS / Mapbox / Esri browse only —
        no Maxar / Airbus / Planet scrape.
      </p>
      <p>
        After training: Path A JSON imports immediately. Live sweep keeps using chip-model + tile
        heuristics until ONNX is wired. Detection click still inspects at yard scale on Esri/Google.
        Confirm/Reject continues to write chipSamples so Path A can be retrained next week.
      </p>

      <h2>What was borrowed from the other workbenches</h2>
      <p>
        Public-code ideas only — not their brand, not their keys, not targeting:
      </p>
      <ul>
        <li><strong>War-Probability-OSINT</strong> — multi-domain fusion of weak signals (airlift, tankers, thermal, GDELT, headlines, UAE→Africa tracks) as a coincidence meter, not a war forecast.</li>
        <li><strong>IRONSIGHT</strong> — theater-scoped public RSS + ADS-B.lol + FIRMS, no keys. Already how this desk ingest works.</li>
        <li><strong>OSINT-War-Room</strong> — GDELT pulse + OSM military as observation layers.</li>
        <li><strong>aegis-osint-map / Shadowbroker / velocity</strong> — live flights/ships/bases on one dark map; inspect-to-yard zoom; human HITL before any claim.</li>
      </ul>
      <h2>Six-hour analytical engine</h2>
      <p>
        Every sweep compiles a commander one-pager in the Brief tab from the live ingest and the
        change log. The engine is a civilian OSINT curriculum: observation is not identification,
        identification is not assessment, assessment is not judgment. Ten recrawls of one Telegram
        clip remain one origin. Official statements are evidence that an actor claimed X.
        Confidence (quality of the judgment) is not probability (how likely an event is).
      </p>
      <p>
        Academic vocabulary is drawn from public teaching texts — US joint levels of war
        (tactical / operational / strategic) as in Jordan et al., <em>Understanding Modern Warfare</em>,
        and unclassified FM 3-90 (May 2023, unlimited distribution) labels for offensive types
        (movement to contact, attack, exploitation, pursuit) and the note that offense typically
        costs more sustainment than defense. Those words are descriptive labels for publicly
        reported activity. They are not employment guidance. Terrain discussion stays conceptual.
        The product still refuses targeting, fire-control, and kill-chain language.
      </p>
      <p>
        Pressing <strong>AI 48h</strong> is optional: a Grok pass over public reporting that may
        overlay the bottom line. The one-pager does not wait on that button. Actor profiles
        (SAF, RSF, neighbors) persist and update only when public evidence changes.
      </p>

      <h2>Open reporting & control</h2>
      <p>
        Google News RSS (Sudan + RSF/SAF/Darfur/Kordofan query, last 4 days) is geocoded against a
        town gazetteer. Pins are named-place centroids — not incident coordinates. The news panel
        says so. A Grok analyst brief runs only when you press the button; it is a lead list, not
        confirmation. Territorial control polygons are a coarse regional snapshot with an as-of
        date and a source list. They are not a live frontline.
      </p>
      <p>
        Open conflict cites are a shipped citation file of already-published points (dataset id,
        date, type, source URL). They are corroboration only — not live ACLED or UCDP, not
        verified by AHSR, and they cannot open a confirmed alert by themselves. If an official
        public token is later configured it may replace the file; a blocked API is not scraped.
      </p>
      <p>
        Seeded OSINT reports (Asosa IL-76, ENDF compound change detection, Bahir Dar shelters,
        Wadi Sayyidna hangar damage, El Fasher, Zamzam, Kurmuk) are published posts by named
        accounts, ingested as documentation — not original assessments by this archive. The card,
        the map popup, and the export say “ingested published post — not an AHSR assessment.”
      </p>

      <h2>Alerts</h2>
      <p>
        An alert card opens only when two or more indicator families co-occur, or when change
        exceeds a threshold the analyst set. Auto-text stays observational. Nothing is labelled
        “confirmed” without a human click. Default new detections to confidence 1 or 2.
      </p>

      <h2>Confidence rubric</h2>
      <ol className="list-decimal space-y-1 pl-5">
        <li>Single weak indicator.</li>
        <li>Repeated same indicator, no corroboration.</li>
        <li>Two indicator families, same site, multi-date.</li>
        <li>Three families plus consistent open-source reporting.</li>
        <li>High-res or ground media + multi-date satellite + reporting + movement chain.</li>
      </ol>

      <h2 id="rsf-ip">RSF indicators-and-patterns (I&amp;P)</h2>
      <p>
        The RSF desk is an <strong>indicators-and-patterns</strong> effort: use public satellite browse
        to identify and monitor RSF facilities, supply routes, equipment movements, and possible
        launch or support sites in Sudan and neighboring border areas — and to distinguish
        RSF-linked activity from SAF positions, civilian logistics, and normal commercial traffic.
        No single image proves ownership or intent. Confidence rises only when multiple signs
        (vehicle morphology, security layouts, convoy movement, construction, repeated flight
        activity, corroborating reporting) line up over time. Auto flags stay confidence 1–2 until
        a human Confirm.
      </p>
      <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted">
        <li>
          <span className="text-fg">RSF sites inside Sudan</span> — non-SAF compounds near roads,
          airports, warehouses, borders; newly occupied sites with berms/checkpoints; converted
          yards/farms; technical/transport parks; rapid expansion; shuttles to airfields and fronts.
        </li>
        <li>
          <span className="text-fg">Potential armories / storage</span> — secured warehouses, berms,
          blast walls, container stacks, dispersed/revetted parking.{" "}
          <em>Containers alone are not evidence of arms transfers</em> without military security,
          escort, movement into a known RSF area, or a consistent link to armed-vehicle concentrations.
        </li>
        <li>
          <span className="text-fg">Flights / air resupply</span> — key question: where do aircraft
          arrive, what ground vehicles meet them, and where do those vehicles go afterward?
        </li>
        <li>
          <span className="text-fg">Drones / EW cues</span> — open pads with light logistics,
          antenna/generator clusters. Suspected jamming stays low–moderate without identifiable
          gear or reliable reporting.
        </li>
        <li>
          <span className="text-fg">Vehicle movements</span> — inventory surges and the chain:
          arrival → staging → hub → RSF operational area. Log first-seen, count band, route, later
          front movement.
        </li>
        <li>
          <span className="text-fg">Damage</span> — prefer “damage consistent with an air or drone
          strike” or “recent explosive damage of undetermined origin.” Do not attribute to SAF
          solely from damage patterns.
        </li>
        <li>
          <span className="text-fg">Kurmuk / Ethiopia</span> — unofficial compounds are{" "}
          <em>not</em> automatically RSF-linked (ENDF, regional, militia, commercial, humanitarian
          remain baselines) until movement into Sudan or corroboration.
        </li>
        <li>
          <span className="text-fg">Libya–Sudan corridor</span> — map Libyan staging → desert
          transit → Sudan entry → Darfur hub → RSF-controlled area.
        </li>
      </ol>

      <h2>Automated finding (DET) — autonomous journalist desk</h2>
      <p>
        With <strong>DET</strong> on, the sitroom runs that I&amp;P checklist alone: it rotates
        blank-tile hunts across Ethiopia (Asosa / Menge / Kurmuk / Blue Nile), SE Libya / Kufra,
        Chad border (Adré–Amdjarass), Darfur, Kordofan, and Nile BDA theaters every ~75 seconds.
        It always re-chips the RSF watchlist pins and look-around rings, fuses non-ag FIRMS with
        scrape/burn morphology, and surfaces camp/build-up, unlisted-pad, yard, berm, and hangar/roof
        damage <em>candidates</em>. Each hit carries stacked I&amp;P family tags. Party tags come from
        public reporting / watchlist geography — never from a chip alone. Confirm / Reject is the
        training step.
      </p>
      <p>
        Pipeline adapted from the public playbook{" "}
        <a href="https://github.com/satellite-image-deep-learning/techniques" target="_blank" rel="noopener noreferrer">
          satellite-image-deep-learning/techniques
        </a>
        — tiling, cloud gates, bitemporal difference, RGB stand-ins for NDVI/NBR, OSM weak labels,
        multimodal fusion with FIRMS / ADS-B / AIS / news / GDELT. YOLO/ONNX is Path B (Colab) and is
        <em> not</em> claimed to run in the browser yet. Default confidence is 1–2.
      </p>
      <p>
        Resolution gate: HLS is ~30 m. Compact bright pixels are labelled unresolved objects, never
        a vehicle or aircraft census. High-res Esri is morphology only and is not a dated scene.
        Sentinel-1 is available as a separate cloud-gap layer and is not used for vehicle census
        or DET boxes. Freight smear on OSM roads is “possible moving vehicles · not a count.”
        Agricultural FIRMS is negative evidence. Confirm / reject / needs-imagery is the
        active-learning loop. Auto boxes stay confidence 1 or 2 until a human confirms.
      </p>

      <h2>Reproducibility</h2>
      <p>
        Each observation stores sensor, scene ID, time, cloud percentage, notes, indicator
        families, and confidence. Exports (GeoJSON, CSV, briefing) print a limitations footer on
        every page. Party-label changes write an audit row with reason.
      </p>

      <h2>Free public feeds (no paid keys)</h2>
      <p>
        Live desk ingest uses keyless public sources by default: NASA FIRMS global CSV, adsb.lol /
        adsb.fi (OpenSky fallback), Hormuz Ship Monitor AIS (Gulf), Google News / Guardian / BBC /
        Al Jazeera / NYT Africa RSS, USGS / EONET where enabled, and NASA GIBS browse. AI leads
        cascade xAI → Groq → Gemini → OpenRouter → Pollinations → news-compiled so a Grok quota miss
        does not blank the Brief tab.
      </p>

      <h2>What we pulled from open dashboards</h2>
      <p>
        World Monitor (koala73/worldmonitor, AGPL) is a useful map of public sources: NASA FIRMS,
        ADS-B aggregators, OpenSky, GIBS-class browse, ACLED/UCDP as corroboration. This archive
        reuses those public contracts — gold-standard server-side ingest, freshness metadata,
        coverage-gap warnings — and does not copy their application code or targeting-adjacent
        language. Their military-flight seeder is intentionally not reproduced; we classify
        airframes, we do not hunt a party.
      </p>
    </DocPage>
  );
}
