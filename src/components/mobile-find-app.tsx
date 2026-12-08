import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Check,
  ChevronRight,
  ExternalLink,
  MapPin,
  Satellite,
  Search,
  Share2,
} from "lucide-react";
import { geocodePlacesClient, parseCoord, type PlaceHit } from "@/lib/geocode";
import { padBbox } from "@/lib/geo";
import { PAD_CONFIRM_CHECKLIST, imageryLinks } from "@/lib/osint";
import {
  guessPlacesFromClaim,
  packTileArea,
  placeNear,
  type PlaceGuess,
} from "@/lib/tile-assist";
import { cn, snapshotUrl } from "@/lib/utils";

type Picked = { name: string; lat: number; lon: number; why?: string };

function daysAgo(n: number) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

function BrowseShot({ lat, lon, date }: { lat: number; lon: number; date: string }) {
  const [bad, setBad] = useState(false);
  const bbox = padBbox(lat, lon, 0.05);
  useEffect(() => {
    setBad(false);
  }, [lat, lon, date]);
  if (bad) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-xl border border-border bg-raised px-4 text-center text-sm text-subtle">
        No clear Sentinel-2 browse for {date}. Open Copernicus for another day.
      </div>
    );
  }
  return (
    <img
      src={snapshotUrl(date, bbox, "HLS_S30_Nadir_BRDF_Adjusted_Reflectance", 640)}
      alt={`Satellite browse near ${lat.toFixed(3)}, ${lon.toFixed(3)}`}
      className="aspect-[4/3] w-full rounded-xl object-cover outline outline-1 -outline-offset-1 outline-fg/10"
      onError={() => setBad(true)}
    />
  );
}

export function MobileFindApp() {
  const [claim, setClaim] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [guesses, setGuesses] = useState<PlaceGuess[]>([]);
  const [extra, setExtra] = useState<PlaceHit[]>([]);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [shareNote, setShareNote] = useState<string | null>(null);
  const date = daysAgo(4);

  const area = picked
    ? packTileArea({
        hit: { lat: picked.lat, lon: picked.lon, title: picked.name },
        firms: [],
        news: null,
        gdelt: [],
        customReports: [],
        date,
      })
    : null;
  const links = picked ? imageryLinks(picked.lat, picked.lon, 14, date) : [];
  const copernicus = links.find((l) => /copernicus/i.test(l.label)) ?? links[0];

  function pick(p: Picked) {
    setPicked(p);
    setChecked({});
    setErr(null);
  }

  async function runFind() {
    const text = claim.trim();
    if (!text) {
      setErr("Paste a claim or type a place");
      return;
    }
    setBusy(true);
    setErr(null);
    setExtra([]);
    try {
      const coord = parseCoord(text);
      if (coord) {
        const name = placeNear(coord.lat, coord.lon);
        const g = { name, lat: coord.lat, lon: coord.lon, precise: true, why: "Parsed coordinates" };
        setGuesses([g]);
        pick(g);
        return;
      }
      const local = guessPlacesFromClaim(text);
      setGuesses(local);
      if (local[0]) {
        pick({ name: local[0].name, lat: local[0].lat, lon: local[0].lon, why: local[0].why });
      } else {
        const q = text.split(/[\n.!?]/)[0]!.trim().slice(0, 80) || text.slice(0, 80);
        const hits = await geocodePlacesClient(q);
        setExtra(hits.slice(0, 6));
        if (hits[0]) {
          pick({ name: hits[0].name, lat: hits[0].lat, lon: hits[0].lon, why: hits[0].label });
        } else {
          setErr("No place match — try Nyala, El Fasher, Gondar…");
        }
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Find failed");
    } finally {
      setBusy(false);
    }
  }

  async function shareHunt() {
    if (!picked) return;
    const url = typeof window !== "undefined" ? window.location.href : "";
    const body = [
      `AHSR Find · ${picked.name}`,
      `${picked.lat.toFixed(4)}, ${picked.lon.toFixed(4)}`,
      copernicus?.href ?? "",
      url,
    ]
      .filter(Boolean)
      .join("\n");
    try {
      if (navigator.share) {
        await navigator.share({ title: `Find · ${picked.name}`, text: body, url });
        setShareNote("Shared");
      } else {
        await navigator.clipboard.writeText(body);
        setShareNote("Copied pin + Copernicus");
      }
    } catch {
      setShareNote(null);
    }
    window.setTimeout(() => setShareNote(null), 1800);
  }

  const checkedCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="mobile-find relative min-h-dvh bg-bg text-fg">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[42dvh] bg-[radial-gradient(ellipse_at_20%_0%,color-mix(in_oklab,var(--color-accent)_18%,transparent),transparent_55%),linear-gradient(180deg,color-mix(in_oklab,var(--color-raised)_80%,transparent),var(--color-bg))]"
      />

      <header className="relative z-10 flex items-center justify-between gap-3 px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] text-accent">AHSR · FIND</p>
          <h1 className="mt-0.5 font-display text-xl font-semibold tracking-tight text-fg">Pad hunt</h1>
        </div>
        <Link
          to="/"
          className="inline-flex h-11 items-center rounded-lg border border-border px-3 text-xs text-muted hover:bg-raised hover:text-fg"
        >
          Full sitroom
        </Link>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-lg flex-col gap-4 px-4 pb-[max(6rem,env(safe-area-inset-bottom))] pt-2">
        <p className="text-sm leading-relaxed text-muted">
          Paste a report. We pin the place, open latest sat browsers, and hand you a checklist — you
          write the post.
        </p>

        <label className="block">
          <span className="font-mono text-[10px] tracking-wider text-subtle">CLAIM OR PLACE</span>
          <textarea
            value={claim}
            onChange={(e) => setClaim(e.target.value)}
            rows={4}
            enterKeyHint="search"
            placeholder="Fighting west of Nyala… smoke near El Fasher… or 12.05, 24.88"
            className="mt-1.5 min-h-[7.5rem] w-full resize-y rounded-xl border border-border bg-surface px-3.5 py-3 text-base leading-relaxed text-fg placeholder:text-subtle focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          />
        </label>

        <button
          type="button"
          disabled={busy}
          onClick={() => void runFind()}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent text-sm font-semibold text-accent-fg shadow-hud transition enabled:active:scale-[0.99] disabled:opacity-60"
        >
          <Search className="size-4" />
          {busy ? "Hunting…" : "Find place + imagery"}
        </button>
        {err ? <p className="text-sm text-damage">{err}</p> : null}

        {guesses.length > 1 || extra.length ? (
          <section className="space-y-2">
            <p className="font-mono text-[10px] tracking-wider text-subtle">MATCHES</p>
            <ul className="space-y-1.5">
              {guesses.map((g) => (
                <li key={`${g.name}-${g.lat}`}>
                  <button
                    type="button"
                    onClick={() => pick({ name: g.name, lat: g.lat, lon: g.lon, why: g.why })}
                    className={cn(
                      "flex h-14 w-full items-center justify-between gap-3 rounded-xl border px-3.5 text-left",
                      picked?.name === g.name
                        ? "border-accent bg-accent/15"
                        : "border-border bg-surface active:bg-raised",
                    )}
                  >
                    <span>
                      <span className="block text-sm font-medium">{g.name}</span>
                      <span className="block font-mono text-[10px] text-subtle">{g.why}</span>
                    </span>
                    <ChevronRight className="size-4 text-subtle" />
                  </button>
                </li>
              ))}
              {extra.map((h) => (
                <li key={h.id}>
                  <button
                    type="button"
                    onClick={() => pick({ name: h.name, lat: h.lat, lon: h.lon, why: h.label })}
                    className="flex h-14 w-full items-center justify-between gap-3 rounded-xl border border-border bg-surface px-3.5 text-left active:bg-raised"
                  >
                    <span>
                      <span className="block text-sm font-medium">{h.name}</span>
                      <span className="block font-mono text-[10px] text-subtle">{h.label}</span>
                    </span>
                    <ChevronRight className="size-4 text-subtle" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {picked && area ? (
          <section className="space-y-3 rounded-2xl border border-accent/35 bg-accent/10 p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] tracking-[0.18em] text-accent">IMAGERY HUNT</p>
                <h2 className="mt-0.5 flex items-center gap-1.5 text-lg font-semibold">
                  <MapPin className="size-4 text-accent" />
                  {picked.name}
                </h2>
                <p className="mt-1 font-mono text-[11px] tabular-nums text-muted">
                  {picked.lat.toFixed(4)}, {picked.lon.toFixed(4)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void shareHunt()}
                className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs text-muted active:bg-raised"
              >
                <Share2 className="size-3.5" />
                {shareNote ?? "Share"}
              </button>
            </div>

            <BrowseShot lat={picked.lat} lon={picked.lon} date={date} />

            {copernicus ? (
              <a
                href={copernicus.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent text-sm font-semibold text-accent-fg"
              >
                <Satellite className="size-4" />
                Latest in Copernicus Browser
              </a>
            ) : null}

            <div className="grid gap-1.5">
              {links.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-12 items-center justify-between rounded-xl border border-border bg-bg/50 px-3.5 text-sm active:bg-raised"
                >
                  {l.label}
                  <ExternalLink className="size-3.5 text-subtle" />
                </a>
              ))}
            </div>

            <div className="rounded-xl border border-border bg-bg/40 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[10px] tracking-wider text-muted">PAD CHECKLIST</p>
                <span className="font-mono text-[10px] tabular-nums text-subtle">
                  {checkedCount}/{PAD_CONFIRM_CHECKLIST.length}
                </span>
              </div>
              <ul className="mt-2 space-y-1">
                {PAD_CONFIRM_CHECKLIST.map((line, i) => {
                  const on = Boolean(checked[i]);
                  return (
                    <li key={line}>
                      <button
                        type="button"
                        onClick={() => setChecked((c) => ({ ...c, [i]: !c[i] }))}
                        className={cn(
                          "flex w-full items-start gap-2.5 rounded-lg px-2 py-2.5 text-left text-[13px] leading-snug",
                          on ? "bg-accent/15 text-fg" : "text-muted active:bg-raised",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border",
                            on ? "border-accent bg-accent text-accent-fg" : "border-border",
                          )}
                        >
                          {on ? <Check className="size-3" strokeWidth={3} /> : null}
                        </span>
                        {line}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <p className="text-[11px] leading-snug text-subtle">
              Archive near pin: {area.reports.length}. Observation only — you write the post.
            </p>
          </section>
        ) : (
          <section className="rounded-2xl border border-dashed border-border bg-surface/40 p-4">
            <p className="text-sm text-muted">
              Tips: paste a tweet/claim with a town name, or drop coordinates. Works offline for the
              theater gazetteer; geocoder needs network for unknown places.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {["Nyala", "El Fasher", "Port Sudan", "Kurmuk"].map((p) => (
                <button
                  key={p}
                  type="button"
                  className="h-10 rounded-full border border-border px-3 text-xs text-muted active:bg-raised"
                  onClick={() => {
                    setClaim(p);
                    const local = guessPlacesFromClaim(p);
                    if (local[0]) {
                      setGuesses(local);
                      pick({
                        name: local[0].name,
                        lat: local[0].lat,
                        lon: local[0].lon,
                        why: local[0].why,
                      });
                    }
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      <p className="pointer-events-none fixed inset-x-0 bottom-2 z-20 text-center font-mono text-[9px] tracking-wider text-subtle">
        DOCUMENTATION ONLY · NO TARGETING
      </p>
    </div>
  );
}
