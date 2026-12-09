import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ExternalLink, Loader2, MapPin, ScanSearch, Share2 } from "lucide-react";
import { geocodePlacesClient, parseCoord, searchPlaces } from "@/lib/geocode";
import { PAD_CONFIRM_CHECKLIST, geocodePlace, imageryLinks } from "@/lib/orbit-geo";
import { guessFromClaim } from "@/lib/orbit-guess";
import { gibsSafeDate } from "@/lib/gibs";
import { runSatelliteAnalysis } from "@/lib/satellite-service";
import { UserButton } from "@/lib/auth/gates";
import { cn } from "@/lib/utils";

type Pin = { name: string; lat: number; lon: number };

function daysAgo(n: number) {
  return new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
}

export function MobileFindApp() {
  const [claim, setClaim] = useState("");
  const [pin, setPin] = useState<Pin | null>(null);
  const [hits, setHits] = useState<Pin[]>([]);
  const [busy, setBusy] = useState(false);
  const [scanBusy, setScanBusy] = useState(false);
  const [scanNote, setScanNote] = useState("");
  const [checks, setChecks] = useState<Record<number, boolean>>({});
  const guess = useMemo(() => guessFromClaim(claim), [claim]);
  const links = pin ? imageryLinks(pin.lat, pin.lon, 14) : [];
  const checked = Object.values(checks).filter(Boolean).length;

  async function find() {
    setBusy(true);
    setScanNote("");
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
      let remote = await searchPlaces({ data: { q: claim } }).catch(() =>
        geocodePlacesClient(claim).catch(() => []),
      );
      const merged: Pin[] = [];
      if (local) merged.push({ name: local.name, lat: local.lat, lon: local.lon });
      for (const h of remote.slice(0, 5)) {
        if (merged.some((m) => Math.abs(m.lat - h.lat) < 0.015 && Math.abs(m.lon - h.lon) < 0.015))
          continue;
        merged.push({ name: h.name || h.label, lat: h.lat, lon: h.lon });
      }
      setHits(merged);
      setPin(merged[0] ?? null);
      if (!merged.length) setScanNote("No place hit.");
    } finally {
      setBusy(false);
    }
  }

  async function scan() {
    if (!pin) return;
    setScanBusy(true);
    setScanNote("");
    try {
      const after = gibsSafeDate(daysAgo(10));
      const before = gibsSafeDate(daysAgo(24));
      const r = await runSatelliteAnalysis({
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
      setScanNote(
        `${r.candidates.length} change blobs · ${(r.changedFraction * 100).toFixed(1)}% changed · guess ${guess.label}`,
      );
    } catch (err) {
      setScanNote(err instanceof Error ? err.message : "Scan failed");
    } finally {
      setScanBusy(false);
    }
  }

  async function share() {
    if (!pin) return;
    const text = `${pin.name}\n${pin.lat.toFixed(5)}, ${pin.lon.toFixed(5)}\n${guess.label}\n${links[0]?.href ?? ""}`;
    try {
      if (navigator.share) await navigator.share({ title: "ORBIT pin", text });
      else await navigator.clipboard.writeText(text);
    } catch {
      /* cancel */
    }
  }

  return (
    <div className="orbit-shell mx-auto min-h-dvh max-w-lg px-4 py-5 text-fg">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link to="/" className="font-mono text-[11px] tracking-[0.2em] text-orbit-amber uppercase">
            ORBIT
          </Link>
          <h1 className="font-display mt-1 text-2xl font-semibold">Find · scan · guess</h1>
          <p className="mt-1 text-sm text-muted">Same hunt, phone layout. No sitroom extras.</p>
        </div>
        <UserButton />
      </div>

      <textarea
        className="mt-4 min-h-24 w-full rounded-lg border border-border bg-surface p-3 text-sm"
        placeholder="Paste a claim…"
        value={claim}
        onChange={(e) => setClaim(e.target.value)}
      />
      <p className="mt-2 font-mono text-[11px] text-orbit-sky">guess · {guess.label}</p>

      <button
        type="button"
        disabled={busy || !claim.trim()}
        onClick={() => void find()}
        className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-orbit-amber text-sm font-medium text-orbit-ink disabled:opacity-40"
      >
        {busy ? <Loader2 className="size-4 animate-spin" /> : <MapPin className="size-4" />}
        Find where
      </button>

      {hits.length > 1 ? (
        <ul className="mt-3 space-y-2">
          {hits.map((h) => (
            <li key={`${h.name}-${h.lat}`}>
              <button
                type="button"
                onClick={() => setPin(h)}
                className={cn(
                  "w-full rounded-md border px-3 py-2.5 text-left text-sm",
                  pin?.lat === h.lat ? "border-orbit-amber/50 bg-raised" : "border-border",
                )}
              >
                {h.name}
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {pin ? (
        <section className="mt-4 space-y-3">
          <p className="font-mono text-xs text-subtle">
            {pin.name} · {pin.lat.toFixed(4)}, {pin.lon.toFixed(4)}
          </p>
          <div className="grid gap-2">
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
            onClick={() => void scan()}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-orbit-amber/40 bg-raised text-sm disabled:opacity-40"
          >
            {scanBusy ? <Loader2 className="size-4 animate-spin" /> : <ScanSearch className="size-4" />}
            Auto-scan change
          </button>
          {scanNote ? <p className="text-sm text-muted">{scanNote}</p> : null}
          <button
            type="button"
            onClick={() => void share()}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-3 text-sm"
          >
            <Share2 className="size-3.5" />
            Share pin
          </button>
          <div className="rounded-lg border border-border p-3">
            <div className="mb-2 flex justify-between font-mono text-[11px] text-subtle">
              <span>Checklist</span>
              <span>
                {checked}/{PAD_CONFIRM_CHECKLIST.length}
              </span>
            </div>
            <ul className="space-y-2">
              {PAD_CONFIRM_CHECKLIST.map((line, i) => (
                <li key={line}>
                  <label className="flex items-start gap-2 text-sm">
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
          </div>
        </section>
      ) : null}
    </div>
  );
}
