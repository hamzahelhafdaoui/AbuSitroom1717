import { useEffect, useMemo, useState, useTransition } from "react";
import { Link } from "@tanstack/react-router";
import {
  Satellite,
  Crosshair,
  Aperture,
  GitCompare,
  ScanSearch,
  Library,
  BookOpen,
  Download,
  ExternalLink,
  MapPin,
  ChevronRight,
  Radio,
} from "lucide-react";
import {
  ORBIT_DESKS,
  SAT_IMAG_STARS,
  githubUrl,
  type OrbitDeskId,
} from "@/data/sat-imag-catalog";
import { SPECTRAL_INDICES } from "@/lib/spectral-indices";
import { GIBS_LAYERS, worldviewUrl } from "@/lib/gibs";
import { searchSentinel2Stac, type StacFeature } from "@/lib/stac-search";
import { geocodePlace, imageryLinks, PAD_CONFIRM_CHECKLIST } from "@/lib/osint";
import { TECHNIQUES } from "@/lib/techniques";
import { OrbitBrowseMap } from "@/components/orbit-browse-map";
import { cn } from "@/lib/utils";

const DESK_ICON: Record<OrbitDeskId, typeof Satellite> = {
  browse: Satellite,
  locate: Crosshair,
  indices: Aperture,
  change: GitCompare,
  detect: ScanSearch,
  catalog: Library,
  techniques: BookOpen,
  acquire: Download,
};

const DETECT_CLASSES = [
  { id: "building", label: "Buildings", from: "robosat", note: "Footprints / densification — morphology only here." },
  { id: "road", label: "Roads", from: "robosat", note: "Access spurs, graded tracks into compounds." },
  { id: "water", label: "Water", from: "robosat", note: "Standing water / canal fill; pair with NDWI." },
  { id: "cloud", label: "Clouds", from: "robosat", note: "QA gate — cloudy chips skip change." },
  { id: "ship", label: "Ships", from: "ship datasets", note: "Optical/SAR ship lists in Catalog; no detector weights." },
  { id: "vehicle", label: "Vehicles / AFVs", from: "GeoIntel SAHI", note: "Needs HR + sliding window; 30 m cannot resolve." },
];

const DATASET_CARDS = [
  {
    title: "SpaceNet / xView / DOTA families",
    source: "awesome-satellite-imagery-datasets · torchgeo",
    task: "Detection / segmentation / OBB",
    href: "https://github.com/chrieke/awesome-satellite-imagery-datasets",
  },
  {
    title: "Ship detection corpora (optical + SAR)",
    source: "jasonmanesis ship datasets",
    task: "Ship detect / classify / segment",
    href: "https://github.com/jasonmanesis/Satellite-Imagery-Datasets-Containing-Ships",
  },
  {
    title: "Open EO catalogs (AWS, PC, EE, CMR, STAC)",
    source: "opengeos/geospatial-data-catalogs",
    task: "Discovery endpoints",
    href: "https://github.com/opengeos/geospatial-data-catalogs",
  },
  {
    title: "DL datasets shelf",
    source: "satellite-image-deep-learning/datasets",
    task: "Training data index",
    href: "https://github.com/satellite-image-deep-learning/datasets",
  },
];

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function daysAgoISO(n: number) {
  return new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
}

export function OrbitStudio() {
  const [desk, setDesk] = useState<OrbitDeskId>("browse");
  const [lat, setLat] = useState(15.5);
  const [lon, setLon] = useState(32.56);
  const [placeLabel, setPlaceLabel] = useState("Khartoum");
  const [date, setDate] = useState(daysAgoISO(10));
  const [layerId, setLayerId] = useState(GIBS_LAYERS[0]!.id);
  const [claim, setClaim] = useState("");
  const [checks, setChecks] = useState<Record<number, boolean>>({});
  const [scenes, setScenes] = useState<StacFeature[]>([]);
  const [stacNote, setStacNote] = useState("Pick a pin, then search STAC.");
  const [stacBusy, setStacBusy] = useState(false);
  const [indexId, setIndexId] = useState(SPECTRAL_INDICES[0]!.id);
  const [pairA, setPairA] = useState(daysAgoISO(24));
  const [pairB, setPairB] = useState(daysAgoISO(10));
  const [, startTransition] = useTransition();

  const layer = GIBS_LAYERS.find((l) => l.id === layerId) ?? GIBS_LAYERS[0]!;
  const index = SPECTRAL_INDICES.find((i) => i.id === indexId) ?? SPECTRAL_INDICES[0]!;
  const links = useMemo(() => imageryLinks(lat, lon, 14), [lat, lon]);
  const deskMeta = ORBIT_DESKS.find((d) => d.id === desk)!;
  const starsForDesk = SAT_IMAG_STARS.filter((s) => s.desks.includes(desk));

  useEffect(() => {
    let cancelled = false;
    setStacBusy(true);
    searchSentinel2Stac({ data: { lat, lon, days: 28 } })
      .then((r) => {
        if (cancelled) return;
        setScenes(r.features);
        setStacNote(r.note);
      })
      .catch((err) => {
        if (cancelled) return;
        setScenes([]);
        setStacNote(err instanceof Error ? err.message : "STAC error");
      })
      .finally(() => {
        if (!cancelled) setStacBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [lat, lon]);

  function pinFromClaim() {
    const hit = geocodePlace(claim, placeLabel);
    if (!hit) {
      setPlaceLabel("No gazetteer hit — try a known place or lat,lon");
      return;
    }
    startTransition(() => {
      setLat(hit.lat);
      setLon(hit.lon);
      setPlaceLabel(hit.name + (hit.precise ? "" : " (region)"));
      setChecks({});
    });
  }

  function toggleCheck(i: number) {
    setChecks((c) => ({ ...c, [i]: !c[i] }));
  }

  const checkedCount = Object.values(checks).filter(Boolean).length;

  return (
    <div className="orbit-shell min-h-dvh bg-bg text-fg">
      <header className="orbit-header border-b border-border px-4 py-3 md:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-orbit-amber uppercase">
              ORBIT · EO workbench
            </p>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-fg md:text-3xl">
              Satellite imagery, end to end
            </h1>
            <p className="mt-1 max-w-xl text-sm text-muted">
              Built from your{" "}
              <a
                className="text-orbit-sky underline-offset-2 hover:underline"
                href="https://github.com/stars/hamzahelhafdaoui/lists/sat-imag"
                target="_blank"
                rel="noreferrer"
              >
                sat-imag
              </a>{" "}
              star list — Browse, Locate, Indices, Change, Detect, Catalog, Techniques, Acquire.
              Open stacks only; no GPU weights shipped.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/go"
              className="inline-flex h-10 items-center gap-1.5 rounded-md border border-border bg-raised px-3 text-sm text-fg hover:border-orbit-amber/50"
            >
              Phone Locate
              <ChevronRight className="size-3.5 opacity-60" />
            </Link>
            <Link
              to="/sitroom"
              className="inline-flex h-10 items-center gap-1.5 rounded-md border border-border px-3 text-sm text-muted hover:text-fg"
            >
              Sitroom archive
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-4 px-4 py-4 md:grid-cols-[220px_1fr] md:px-6 md:py-6">
        <nav className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible" aria-label="ORBIT desks">
          {ORBIT_DESKS.map((d) => {
            const Icon = DESK_ICON[d.id];
            const on = desk === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setDesk(d.id)}
                className={cn(
                  "flex min-w-[8.5rem] shrink-0 items-start gap-2 rounded-md border px-3 py-2.5 text-left transition-colors md:min-w-0",
                  on
                    ? "border-orbit-amber/40 bg-raised text-fg"
                    : "border-transparent bg-transparent text-muted hover:border-border hover:bg-surface",
                )}
              >
                <Icon className={cn("mt-0.5 size-4 shrink-0", on ? "text-orbit-amber" : "text-subtle")} />
                <span>
                  <span className="block text-sm font-medium">{d.label}</span>
                  <span className="hidden font-mono text-[10px] tracking-wide text-subtle uppercase md:block">
                    {d.tag}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        <main className="min-w-0 space-y-4">
          <section className="rounded-lg border border-border bg-surface/80 p-4 md:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl text-fg">{deskMeta.label}</h2>
                <p className="mt-1 text-sm text-muted">{deskMeta.summary}</p>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-subtle">
                <Radio className="size-3.5 text-orbit-amber" />
                {placeLabel} · {lat.toFixed(3)}, {lon.toFixed(3)}
              </div>
            </div>

            {(desk === "browse" ||
              desk === "locate" ||
              desk === "change" ||
              desk === "acquire") && (
              <div className="mt-4 flex flex-wrap gap-2">
                <label className="flex flex-col gap-1 text-[11px] text-subtle">
                  Lat
                  <input
                    className="h-10 w-28 rounded-md border border-border bg-bg px-2 font-mono text-sm text-fg"
                    value={lat}
                    onChange={(e) => setLat(Number(e.target.value) || 0)}
                    type="number"
                    step="0.001"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] text-subtle">
                  Lon
                  <input
                    className="h-10 w-28 rounded-md border border-border bg-bg px-2 font-mono text-sm text-fg"
                    value={lon}
                    onChange={(e) => setLon(Number(e.target.value) || 0)}
                    type="number"
                    step="0.001"
                  />
                </label>
                {desk === "browse" || desk === "change" ? (
                  <label className="flex flex-col gap-1 text-[11px] text-subtle">
                    Date
                    <input
                      className="h-10 rounded-md border border-border bg-bg px-2 font-mono text-sm text-fg"
                      type="date"
                      max={todayISO()}
                      value={date}
                      onChange={(e) => setDate(e.target.value || daysAgoISO(2))}
                    />
                  </label>
                ) : null}
              </div>
            )}
          </section>

          {desk === "browse" && (
            <section className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {GIBS_LAYERS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLayerId(l.id)}
                    className={cn(
                      "rounded-md border px-3 py-1.5 text-xs",
                      layerId === l.id
                        ? "border-orbit-amber/50 bg-raised text-fg"
                        : "border-border text-muted hover:text-fg",
                    )}
                  >
                    {l.title.replace("Corrected Reflectance", "CR")}
                  </button>
                ))}
              </div>
              <OrbitBrowseMap
                lat={lat}
                lon={lon}
                date={date}
                layer={layer}
                className="h-[42vh] min-h-[240px] w-full overflow-hidden rounded-lg border border-border md:h-[52vh]"
              />
              <p className="text-xs text-muted">
                {layer.note} · NASA GIBS / Worldview stack. Daily layers lag about a week — blank tiles usually
                mean pick an earlier date.
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  className="inline-flex h-10 items-center gap-1.5 rounded-md bg-orbit-amber px-3 text-sm font-medium text-orbit-ink"
                  href={worldviewUrl(lat, lon, date)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open NASA Worldview
                  <ExternalLink className="size-3.5" />
                </a>
              </div>
              <StacPanel busy={stacBusy} note={stacNote} scenes={scenes} />
            </section>
          )}

          {desk === "locate" && (
            <section className="space-y-4">
              <p className="text-sm text-muted">
                geo-sleuth-inspired pad hunt: claim → gazetteer pin → imagery → checklist. Full phone UI
                at <Link to="/go" className="text-orbit-sky underline-offset-2 hover:underline">/go</Link>.
              </p>
              <textarea
                className="min-h-24 w-full rounded-lg border border-border bg-bg p-3 text-sm text-fg placeholder:text-subtle"
                placeholder="Paste a claim or place name (e.g. convoy near El Fasher…)"
                value={claim}
                onChange={(e) => setClaim(e.target.value)}
              />
              <button
                type="button"
                onClick={pinFromClaim}
                className="inline-flex h-11 items-center gap-2 rounded-md bg-orbit-amber px-4 text-sm font-medium text-orbit-ink"
              >
                <MapPin className="size-4" />
                Pin from claim
              </button>
              <div className="grid gap-2 sm:grid-cols-2">
                {links.slice(0, 6).map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-md border border-border bg-raised px-3 py-2.5 text-sm text-fg hover:border-orbit-amber/40"
                  >
                    {l.label}
                    <ExternalLink className="size-3.5 text-subtle" />
                  </a>
                ))}
              </div>
              <div className="rounded-lg border border-border bg-raised/60 p-3">
                <div className="mb-2 flex items-center justify-between text-xs text-muted">
                  <span>Pad confirm checklist</span>
                  <span className="font-mono">
                    {checkedCount}/{PAD_CONFIRM_CHECKLIST.length}
                  </span>
                </div>
                <ul className="space-y-2">
                  {PAD_CONFIRM_CHECKLIST.map((line, i) => (
                    <li key={line}>
                      <label className="flex cursor-pointer items-start gap-2 text-sm">
                        <input
                          type="checkbox"
                          className="mt-1"
                          checked={!!checks[i]}
                          onChange={() => toggleCheck(i)}
                        />
                        <span className={checks[i] ? "text-muted line-through" : "text-fg"}>{line}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {desk === "indices" && (
            <section className="grid gap-4 md:grid-cols-[200px_1fr]">
              <div className="flex flex-row gap-1 overflow-x-auto md:flex-col">
                {SPECTRAL_INDICES.map((i) => (
                  <button
                    key={i.id}
                    type="button"
                    onClick={() => setIndexId(i.id)}
                    className={cn(
                      "rounded-md border px-3 py-2 text-left font-mono text-xs",
                      indexId === i.id
                        ? "border-orbit-amber/40 bg-raised text-fg"
                        : "border-border text-muted",
                    )}
                  >
                    {i.short}
                  </button>
                ))}
              </div>
              <div className="rounded-lg border border-border bg-raised/50 p-4">
                <h3 className="font-display text-lg text-fg">
                  {index.short} · {index.name}
                </h3>
                <p className="mt-3 font-mono text-sm text-orbit-amber">{index.formula}</p>
                <p className="mt-2 text-xs text-subtle">{index.bands}</p>
                <p className="mt-4 text-sm text-fg">{index.use}</p>
                <p className="mt-2 text-sm text-muted">Trap: {index.trap}</p>
                {index.eoBrowserHint ? (
                  <a
                    className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-md border border-border px-3 text-sm hover:border-orbit-amber/40"
                    href={
                      links.find((l) => /NDVI/i.test(l.label))?.href ??
                      links.find((l) => /EO Browser/i.test(l.label))?.href
                    }
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open EO Browser layer
                    <ExternalLink className="size-3.5" />
                  </a>
                ) : null}
              </div>
            </section>
          )}

          {desk === "change" && (
            <section className="space-y-4">
              <p className="text-sm text-muted">
                ChangeFormer / sits inspired pairing — two dates, same pin. Classical Δ only; no Siamese
                transformer weights.
              </p>
              <div className="flex flex-wrap gap-3">
                <label className="flex flex-col gap-1 text-[11px] text-subtle">
                  Before
                  <input
                    type="date"
                    className="h-10 rounded-md border border-border bg-bg px-2 font-mono text-sm"
                    value={pairA}
                    max={pairB}
                    onChange={(e) => setPairA(e.target.value)}
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] text-subtle">
                  After
                  <input
                    type="date"
                    className="h-10 rounded-md border border-border bg-bg px-2 font-mono text-sm"
                    value={pairB}
                    max={todayISO()}
                    onChange={(e) => setPairB(e.target.value)}
                  />
                </label>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <p className="mb-1 font-mono text-[10px] tracking-wide text-subtle uppercase">Before · GIBS</p>
                  <OrbitBrowseMap
                    lat={lat}
                    lon={lon}
                    date={pairA}
                    layer={GIBS_LAYERS[0]!}
                    className="h-48 w-full overflow-hidden rounded-lg border border-border md:h-56"
                  />
                </div>
                <div>
                  <p className="mb-1 font-mono text-[10px] tracking-wide text-subtle uppercase">After · GIBS</p>
                  <OrbitBrowseMap
                    lat={lat}
                    lon={lon}
                    date={pairB}
                    layer={GIBS_LAYERS[0]!}
                    className="h-48 w-full overflow-hidden rounded-lg border border-border md:h-56"
                  />
                </div>
              </div>
              <ul className="space-y-2 text-sm text-muted">
                <li>Phenology, flood, harvest, and new metal roofs all light up as Δ.</li>
                <li>Change ≠ damage ≠ strike. Promote only with a second evidence family.</li>
                <li>Foundation models (TESSERA) stay listed under Techniques — not loaded here.</li>
              </ul>
            </section>
          )}

          {desk === "detect" && (
            <section className="grid gap-3 sm:grid-cols-2">
              {DETECT_CLASSES.map((c) => (
                <article key={c.id} className="rounded-lg border border-border bg-raised/40 p-4">
                  <h3 className="font-display text-base text-fg">{c.label}</h3>
                  <p className="mt-1 font-mono text-[10px] tracking-wide text-orbit-sky uppercase">
                    {c.from}
                  </p>
                  <p className="mt-2 text-sm text-muted">{c.note}</p>
                </article>
              ))}
            </section>
          )}

          {desk === "catalog" && (
            <section className="space-y-3">
              {DATASET_CARDS.map((d) => (
                <a
                  key={d.title}
                  href={d.href}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-lg border border-border bg-raised/40 p-4 hover:border-orbit-amber/40"
                >
                  <h3 className="font-display text-base text-fg">{d.title}</h3>
                  <p className="mt-1 text-xs text-subtle">{d.source}</p>
                  <p className="mt-2 text-sm text-muted">{d.task}</p>
                </a>
              ))}
            </section>
          )}

          {desk === "techniques" && (
            <section className="space-y-3">
              <p className="text-sm text-muted">
                Mapped from{" "}
                <a
                  className="text-orbit-sky underline-offset-2 hover:underline"
                  href="https://github.com/satellite-image-deep-learning/techniques"
                  target="_blank"
                  rel="noreferrer"
                >
                  satellite-image-deep-learning/techniques
                </a>
                . Honest about what runs locally.
              </p>
              {TECHNIQUES.map((t) => (
                <article key={t.id} className="rounded-lg border border-border bg-raised/40 p-4">
                  <h3 className="font-mono text-xs tracking-wide text-orbit-amber uppercase">{t.id}</h3>
                  <p className="mt-1 text-sm text-fg">{t.playbook}</p>
                  <p className="mt-2 text-sm text-muted">
                    <span className="text-subtle">We run:</span> {t.weRun}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    <span className="text-subtle">Limit:</span> {t.limit}
                  </p>
                </article>
              ))}
            </section>
          )}

          {desk === "acquire" && (
            <section className="space-y-4">
              <p className="text-sm text-muted">
                sentinelsat / sentinelhub / felicette path without CDSE login — deep links + live STAC.
              </p>
              <ol className="list-decimal space-y-2 pl-5 text-sm text-fg">
                <li>Pin the AOI (lat/lon above or Locate desk).</li>
                <li>Search Element84 Earth Search (STAC) for Sentinel-2 L2A.</li>
                <li>Open Copernicus Browser or EO Browser on the same pin to pull/export.</li>
                <li>For LLM context packs (Aleph-style), copy pin + links + checklist.</li>
              </ol>
              <div className="grid gap-2 sm:grid-cols-2">
                {links.map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-md border border-border bg-raised px-3 py-2.5 text-sm hover:border-orbit-amber/40"
                  >
                    {l.label}
                    <ExternalLink className="size-3.5 text-subtle" />
                  </a>
                ))}
              </div>
              <StacPanel busy={stacBusy} note={stacNote} scenes={scenes} />
            </section>
          )}

          <section className="rounded-lg border border-dashed border-border/80 p-4">
            <h3 className="font-mono text-[11px] tracking-[0.18em] text-subtle uppercase">
              Star sources on this desk
            </h3>
            <ul className="mt-3 space-y-2">
              {starsForDesk.map((s) => (
                <li key={`${s.owner}/${s.repo}`} className="text-sm">
                  <a
                    href={githubUrl(s)}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-orbit-sky underline-offset-2 hover:underline"
                  >
                    {s.owner}/{s.repo}
                  </a>
                  <span className="text-muted"> — {s.how}</span>
                </li>
              ))}
            </ul>
          </section>
        </main>
      </div>
    </div>
  );
}

function StacPanel({
  busy,
  note,
  scenes,
}: {
  busy: boolean;
  note: string;
  scenes: StacFeature[];
}) {
  return (
    <div className="rounded-lg border border-border bg-bg/60 p-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-mono text-[11px] tracking-wide text-subtle uppercase">
          STAC · Element84 Earth Search
        </h3>
        {busy ? <span className="text-xs text-orbit-amber">searching…</span> : null}
      </div>
      <p className="mt-1 text-xs text-muted">{note}</p>
      <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto">
        {scenes.map((s) => (
          <li
            key={s.id}
            className="flex items-center justify-between gap-2 rounded-md border border-border/70 px-2 py-2 text-xs"
          >
            <div className="min-w-0">
              <p className="truncate font-mono text-fg">{s.id}</p>
              <p className="text-subtle">
                {s.datetime?.slice(0, 10) ?? "—"}
                {s.cloud != null ? ` · cloud ${s.cloud.toFixed(0)}%` : ""}
              </p>
            </div>
            {s.thumbnail ? (
              <img
                src={s.thumbnail}
                alt=""
                className="size-12 shrink-0 rounded object-cover"
                loading="lazy"
              />
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
