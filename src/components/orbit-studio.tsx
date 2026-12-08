import { useMemo, useState, useTransition } from "react";
import { Link } from "@tanstack/react-router";
import {
  Crosshair,
  ExternalLink,
  Loader2,
  MapPin,
  Radar,
  ScanSearch,
  Sparkles,
} from "lucide-react";
import { GIBS_LAYERS, gibsSafeDate } from "@/lib/gibs";
import { geocodePlacesClient, parseCoord, searchPlaces, type PlaceHit } from "@/lib/geocode";
import { PAD_CONFIRM_CHECKLIST, geocodePlace, imageryLinks } from "@/lib/orbit-geo";
import { guessForChange, guessFromClaim } from "@/lib/orbit-guess";
import { briefOrbitPin } from "@/lib/orbit-brief";
import { runSatelliteAnalysis, type SatelliteScanResult } from "@/lib/satellite-service";
import { OrbitBrowseMap } from "@/components/orbit-browse-map";
import { UserButton } from "@/lib/auth/gates";
import { cn } from "@/lib/utils";

function daysAgo(n: number) {
  return new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
}

type Pin = { name: string; lat: number; lon: number };

function rgbPreview(b64: string, w: number, h: number) {
  return (
    <canvas
      ref={(node) => {
        if (!node) return;
        node.width = w;
        node.height = h;
        const ctx = node.getContext("2d");
        if (!ctx) return;
        const raw = atob(b64);
        const rgb = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; i++) rgb[i] = raw.charCodeAt(i);
        const img = ctx.createImageData(w, h);
        for (let i = 0, p = 0; i < w * h; i++, p += 4) {
          img.data[p] = rgb[i * 3] ?? 0;
          img.data[p + 1] = rgb[i * 3 + 1] ?? 0;
          img.data[p + 2] = rgb[i * 3 + 2] ?? 0;
          img.data[p + 3] = 255;
        }
        ctx.putImageData(img, 0, 0);
      }}
      className="h-auto w-full rounded-md border border-border"
    />
  );
}

export function OrbitStudio() {
  const [claim, setClaim] = useState("");
  const [pin, setPin] = useState<Pin | null>(null);
  const [hits, setHits] = useState<Pin[]>([]);
  const [finding, setFinding] = useState(false);
  const [findNote, setFindNote] = useState("");
  const [scanBusy, setScanBusy] = useState(false);
  const [scanError, setScanError] = useState("");
  const [scan, setScan] = useState<SatelliteScanResult | null>(null);
  const [checks, setChecks] = useState<Record<number, boolean>>({});
  const [brief, setBrief] = useState("");
  const [briefBusy, setBriefBusy] = useState(false);
  const [, startTransition] = useTransition();

  const after = gibsSafeDate(daysAgo(10));
  const before = gibsSafeDate(daysAgo(24));
  const claimGuess = useMemo(() => guessFromClaim(claim), [claim]);
  const links = pin ? imageryLinks(pin.lat, pin.lon, 14) : [];
  const layer = GIBS_LAYERS[0]!;

  async function findPlace() {
    setFinding(true);
    setFindNote("");
    setScan(null);
    setScanError("");
    setBrief("");
    setChecks({});
    try {
      const coord = parseCoord(claim);
      if (coord) {
        const p = { name: `${coord.lat.toFixed(4)}, ${coord.lon.toFixed(4)}`, ...coord };
        setHits([p]);
        setPin(p);
        return;
      }
      const local = geocodePlace(claim);
      let remote: PlaceHit[] = [];
      try {
        remote = await searchPlaces({ data: { q: claim } });
      } catch {
        remote = await geocodePlacesClient(claim).catch(() => []);
      }
      const merged: Pin[] = [];
      if (local) merged.push({ name: local.name, lat: local.lat, lon: local.lon });
      for (const h of remote.slice(0, 6)) {
        if (merged.some((m) => Math.abs(m.lat - h.lat) < 0.015 && Math.abs(m.lon - h.lon) < 0.015))
          continue;
        merged.push({ name: h.name || h.label, lat: h.lat, lon: h.lon });
      }
      setHits(merged);
      setPin(merged[0] ?? null);
      if (!merged.length) setFindNote("No place hit — try a city, landmark, or lat, lon.");
    } finally {
      setFinding(false);
    }
  }

  async function runScan() {
    if (!pin) return;
    setScanBusy(true);
    setScanError("");
    setScan(null);
    try {
      const result = await runSatelliteAnalysis({
        data: {
          lon: pin.lon,
          lat: pin.lat,
          sizeKm: 4,
          before,
          after,
          windowDays: 12,
          maxCloud: 45,
        },
      });
      startTransition(() => setScan(result));
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Scan failed";
      setScanError(/unauth/i.test(msg) ? "Sign in to run Sentinel auto-scan." : msg);
    } finally {
      setScanBusy(false);
    }
  }

  async function askBrief() {
    if (!pin) return;
    setBriefBusy(true);
    try {
      const r = await briefOrbitPin({
        data: {
          claim,
          place: pin.name,
          lat: pin.lat,
          lon: pin.lon,
          guess: claimGuess.label,
          changeCount: scan?.candidates.length ?? 0,
        },
      });
      setBrief(r.text);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Brief failed";
      setBrief(/unauth/i.test(msg) ? "Sign in to request an AI brief." : msg);
    } finally {
      setBriefBusy(false);
    }
  }

  const checked = Object.values(checks).filter(Boolean).length;

  return (
    <div className="orbit-shell min-h-dvh text-fg">
      <header className="orbit-header border-b border-border px-4 py-4 md:px-6">
        <div className="mx-auto flex max-w-3xl flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-orbit-amber uppercase">
              ORBIT
            </p>
            <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
              Find the place. Scan the change. Guess what it is.
            </h1>
            <p className="mt-1 max-w-xl text-sm text-muted">
              Claim → pin → Sentinel auto-scan → morphology guess. No sitroom clutter.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <UserButton />
            <Link
              to="/go"
              className="inline-flex h-10 items-center rounded-md border border-border bg-raised px-3 text-sm"
            >
              Phone layout
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-5 px-4 py-5 md:px-6">
        {/* 1 · Claim */}
        <section className="rounded-lg border border-border bg-surface/80 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium">
            <Crosshair className="size-4 text-orbit-amber" />
            1 · Event / claim
          </div>
          <textarea
            className="min-h-28 w-full rounded-md border border-border bg-bg p-3 text-sm"
            placeholder="e.g. new berms and vehicle park west of El Fasher after shelling…"
            value={claim}
            onChange={(e) => setClaim(e.target.value)}
          />
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="rounded border border-border px-2 py-1 font-mono text-orbit-sky">
              guess · {claimGuess.label}
            </span>
            <span>{claimGuess.why}</span>
          </div>
          <button
            type="button"
            disabled={finding || !claim.trim()}
            onClick={() => void findPlace()}
            className="mt-3 inline-flex h-11 items-center gap-2 rounded-md bg-orbit-amber px-4 text-sm font-medium text-orbit-ink disabled:opacity-40"
          >
            {finding ? <Loader2 className="size-4 animate-spin" /> : <MapPin className="size-4" />}
            Find where
          </button>
          {findNote ? <p className="mt-2 text-sm text-muted">{findNote}</p> : null}
        </section>

        {/* 2 · Place */}
        {hits.length > 0 ? (
          <section className="rounded-lg border border-border bg-surface/80 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium">
              <MapPin className="size-4 text-orbit-amber" />
              2 · Place
            </div>
            <ul className="space-y-2">
              {hits.map((h) => (
                <li key={`${h.name}-${h.lat}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setPin(h);
                      setScan(null);
                      setBrief("");
                      setChecks({});
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-md border px-3 py-2.5 text-left text-sm",
                      pin?.lat === h.lat && pin?.lon === h.lon
                        ? "border-orbit-amber/50 bg-raised"
                        : "border-border hover:border-orbit-amber/30",
                    )}
                  >
                    <span>
                      {h.name}
                      <span className="ml-2 font-mono text-[11px] text-subtle">
                        {h.lat.toFixed(3)}, {h.lon.toFixed(3)}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* 3 · Imagery */}
        {pin ? (
          <section className="rounded-lg border border-border bg-surface/80 p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Radar className="size-4 text-orbit-amber" />
                3 · Imagery at pin
              </div>
              <span className="font-mono text-[11px] text-subtle">
                GIBS · {after}
              </span>
            </div>
            <OrbitBrowseMap
              lat={pin.lat}
              lon={pin.lon}
              date={after}
              layer={layer}
              className="h-[38vh] min-h-[220px] w-full overflow-hidden rounded-md border border-border"
            />
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {links.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-md border border-border bg-raised px-3 py-2.5 text-sm"
                >
                  {l.label}
                  <ExternalLink className="size-3.5 text-subtle" />
                </a>
              ))}
            </div>
            <button
              type="button"
              disabled={scanBusy}
              onClick={() => void runScan()}
              className="mt-4 inline-flex h-11 items-center gap-2 rounded-md border border-orbit-amber/40 bg-raised px-4 text-sm font-medium text-fg disabled:opacity-40"
            >
              {scanBusy ? (
                <Loader2 className="size-4 animate-spin text-orbit-amber" />
              ) : (
                <ScanSearch className="size-4 text-orbit-amber" />
              )}
              {scanBusy ? "Scanning Sentinel-2 pair…" : "Auto-scan change (S2)"}
            </button>
            <p className="mt-2 text-xs text-muted">
              Pair window ≈ {before} → {after}, 4 km chip, cloud &lt; 45%. Classical Δ — not a strike
              call.
            </p>
            {scanError ? <p className="mt-2 text-sm text-damage">{scanError}</p> : null}
          </section>
        ) : null}

        {/* 4 · Scan results + guess */}
        {scan ? (
          <section className="rounded-lg border border-border bg-surface/80 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium">
              <ScanSearch className="size-4 text-orbit-amber" />
              4 · Auto-scan · {scan.candidates.length} blobs
            </div>
            <p className="text-xs text-muted">
              Valid land {(scan.validFraction * 100).toFixed(0)}% · changed{" "}
              {(scan.changedFraction * 100).toFixed(1)}% · scenes {scan.before.id.slice(0, 28)}… →{" "}
              {scan.after.id.slice(0, 28)}…
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <p className="mb-1 font-mono text-[10px] text-subtle uppercase">Before</p>
                {rgbPreview(scan.before.rgb, scan.width, scan.height)}
              </div>
              <div>
                <p className="mb-1 font-mono text-[10px] text-subtle uppercase">After</p>
                {rgbPreview(scan.after.rgb, scan.width, scan.height)}
              </div>
            </div>
            <ul className="mt-4 space-y-2">
              {scan.candidates.slice(0, 8).map((c, i) => {
                const g = guessForChange(claim, c.score, c.pixels);
                return (
                  <li
                    key={`${c.x}-${c.y}-${i}`}
                    className="rounded-md border border-border bg-raised/50 px-3 py-2.5 text-sm"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-medium text-fg">
                        #{i + 1} · {g.label}
                      </span>
                      <span className="font-mono text-[11px] text-subtle">
                        Δ{c.score} · {c.pixels}px · {g.confidence}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted">{g.why}</p>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        {/* 5 · Checklist + AI brief */}
        {pin ? (
          <section className="rounded-lg border border-border bg-surface/80 p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Sparkles className="size-4 text-orbit-amber" />
                5 · Confirm / brief
              </div>
              <span className="font-mono text-[11px] text-subtle">
                {checked}/{PAD_CONFIRM_CHECKLIST.length}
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
                      onChange={() => setChecks((c) => ({ ...c, [i]: !c[i] }))}
                    />
                    <span className={checks[i] ? "text-muted line-through" : ""}>{line}</span>
                  </label>
                </li>
              ))}
            </ul>
            <button
              type="button"
              disabled={briefBusy}
              onClick={() => void askBrief()}
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-md border border-border px-3 text-sm disabled:opacity-40"
            >
              {briefBusy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
              Ask Grok what to look for
            </button>
            {brief ? (
              <pre className="mt-3 whitespace-pre-wrap rounded-md border border-border bg-bg p-3 text-xs text-muted">
                {brief}
              </pre>
            ) : null}
          </section>
        ) : null}
      </main>
    </div>
  );
}
