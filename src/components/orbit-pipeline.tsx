import { useState } from "react";
import { ClipboardList, Flame, Loader2, Play, Radar, RefreshCw } from "lucide-react";
import { matchWatchlist } from "@/data/sudan-watchlist";
import { dueItems } from "@/lib/pipeline/queue";
import {
  buildLeadsFromClaim,
  buildRoutineSweep,
  fetchFirmsLeads,
  processOneQueueItem,
  runPipelineScan,
} from "@/lib/pipeline/service";
import { usePipelineStore } from "@/lib/pipeline/store";
import type { ProcessResult } from "@/lib/pipeline/types";
import { createQueueItem } from "@/lib/pipeline/queue";
import { gibsSafeDate } from "@/lib/gibs";
import { cn } from "@/lib/utils";

function daysAgo(n: number) {
  return new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
}

function rgbPreview(b64: string, w: number, h: number, label: string) {
  return (
    <div>
      <p className="mb-1 font-mono text-[10px] uppercase text-subtle">{label}</p>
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
    </div>
  );
}

export function OrbitPipeline({
  claim,
  pin,
}: {
  claim: string;
  pin: { name: string; lat: number; lon: number } | null;
}) {
  const items = usePipelineStore((s) => s.items);
  const enqueue = usePipelineStore((s) => s.enqueue);
  const setItems = usePipelineStore((s) => s.setItems);
  const cooldown = usePipelineStore((s) => s.cooldown);
  const setCooldown = usePipelineStore((s) => s.setCooldown);
  const firmsCursor = usePipelineStore((s) => s.firmsCursor);
  const setFirmsCursor = usePipelineStore((s) => s.setFirmsCursor);
  const lastResult = usePipelineStore((s) => s.lastResult);
  const setLastResult = usePipelineStore((s) => s.setLastResult);

  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [firmsNote, setFirmsNote] = useState("");

  const due = dueItems(items);
  const confirmed = items.filter((i) => i.status === "confirmed");
  const eventDate = gibsSafeDate(daysAgo(3));

  async function queueFromClaim() {
    setBusy("queue");
    setNote("");
    try {
      const local = matchWatchlist(claim);
      if (local.length) {
        for (const s of local) {
          enqueue(
            createQueueItem({
              siteId: s.id,
              siteName: `${s.name}, ${s.state}`,
              lat: s.lat,
              lon: s.lon,
              halfSizeM: s.halfSizeM,
              eventType: /strike|bombed|drone|قصف/i.test(claim) ? "strike" : "other",
              eventDate,
              lead: {
                source: "claim",
                textExcerpt: claim.slice(0, 280),
                reportedAt: new Date().toISOString(),
              },
            }),
          );
        }
        setNote(`Queued ${local.length} watchlist site(s) from claim.`);
      } else {
        const remote = await buildLeadsFromClaim({ data: { text: claim, eventDate } });
        for (const it of remote.items) enqueue(it);
        setNote(
          remote.items.length
            ? `Queued ${remote.items.length} site(s).`
            : "No watchlist match — pin a place and run SWIR pipeline, or name a known airfield.",
        );
      }
    } catch (e) {
      setNote(e instanceof Error ? e.message : "Queue failed");
    } finally {
      setBusy(null);
    }
  }

  async function queueRoutine() {
    setBusy("routine");
    setNote("");
    try {
      const sweep = await buildRoutineSweep();
      let n = 0;
      for (const it of sweep) {
        const r = enqueue(it);
        if (r.ok) n++;
      }
      setNote(`Routine sweep: ${n} new priority-1/2 sites queued.`);
    } catch (e) {
      setNote(e instanceof Error ? e.message : "Sweep failed — sign in if required.");
    } finally {
      setBusy(null);
    }
  }

  async function pullFirms() {
    setBusy("firms");
    setFirmsNote("");
    try {
      const r = await fetchFirmsLeads({ data: { cursor: firmsCursor } });
      setFirmsCursor(r.cursor);
      let n = 0;
      for (const h of r.hotspots) {
        const siteId = h.nearSites[0];
        if (!siteId) continue; // high-FRP without site stays logged only
        const siteName = siteId;
        const item = createQueueItem({
          siteId,
          siteName,
          lat: h.lat,
          lon: h.lon,
          eventType: "burn",
          eventDate: h.acqDate,
          lead: {
            source: "firms",
            postId: `${h.sat}:${h.key}`,
            textExcerpt: `FIRMS ${h.sat} FRP ${h.frp.toFixed(1)} near ${siteId}`,
            reportedAt: `${h.acqDate}T${h.acqTime.slice(0, 2)}:${h.acqTime.slice(2)}:00Z`,
          },
        });
        if (enqueue(item).ok) n++;
      }
      setFirmsNote(
        `FIRMS: ${r.hotspots.length} hotspot(s) after cursor; ${n} queued near watchlist.`,
      );
    } catch (e) {
      setFirmsNote(e instanceof Error ? e.message : "FIRMS fetch failed");
    } finally {
      setBusy(null);
    }
  }

  async function processDue() {
    setBusy("due");
    setNote("");
    try {
      const batch = dueItems(usePipelineStore.getState().items).slice(0, 3);
      if (!batch.length) {
        setNote("No due queue items.");
        return;
      }
      let last: ProcessResult | null = null;
      let nextItems = [...usePipelineStore.getState().items];
      let nextCd = usePipelineStore.getState().cooldown;
      for (const it of batch) {
        const r = await processOneQueueItem({ data: { item: it, cooldown: nextCd } });
        nextCd = r.cooldown;
        nextItems = nextItems.map((x) => (x.id === it.id ? r.item : x));
        last = r.result;
        // Never leave "no_change" / non-find as a surfaced alert — result already silent
      }
      setCooldown(nextCd);
      setItems(nextItems);
      setLastResult(last);
      setNote(
        last
          ? `Processed ${batch.length}. Last: ${last.status} · ${last.reason}${last.find ? ` · ${last.find.category}` : ""}`
          : "Done.",
      );
    } catch (e) {
      setNote(e instanceof Error ? e.message : "Process failed");
    } finally {
      setBusy(null);
    }
  }

  async function runSwirAtPin() {
    if (!pin) return;
    setBusy("swir");
    setNote("");
    try {
      const result = await runPipelineScan({
        data: {
          lat: pin.lat,
          lon: pin.lon,
          eventDate,
          halfSizeM: 3000,
          leadText: claim || pin.name,
          eventType: /strike|bombed|drone/i.test(claim) ? "strike" : "other",
        },
      });
      setLastResult(result);
      setNote(
        result.find
          ? `FIND · ${result.find.category} (conf ${result.find.confidence})`
          : `No alert · ${result.reason} (silent if no_change)`,
      );
    } catch (e) {
      setNote(e instanceof Error ? e.message : "SWIR pipeline failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="rounded-lg border border-orbit-amber/30 bg-surface/80 p-4">
      <div className="mb-2 flex items-center gap-2 text-sm font-medium">
        <Radar className="size-4 text-orbit-amber" />
        Sudan OSINT pipeline
      </div>
      <p className="text-xs text-muted">
        Leads → pending-imagery queue → STAC S2 L2A COG windows (true colour + SWIR) → SCL crop check
        → dNBR cues. Never alerts on “no visible change.” Savanna burns filtered unless near a
        watchlist site or strike report.
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!!busy || !claim.trim()}
          onClick={() => void queueFromClaim()}
          className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-raised px-3 text-xs font-medium disabled:opacity-40"
        >
          {busy === "queue" ? <Loader2 className="size-3.5 animate-spin" /> : <ClipboardList className="size-3.5" />}
          Queue from claim
        </button>
        <button
          type="button"
          disabled={!!busy}
          onClick={() => void queueRoutine()}
          className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-raised px-3 text-xs font-medium disabled:opacity-40"
        >
          {busy === "routine" ? <Loader2 className="size-3.5 animate-spin" /> : <RefreshCw className="size-3.5" />}
          Routine watchlist sweep
        </button>
        <button
          type="button"
          disabled={!!busy}
          onClick={() => void pullFirms()}
          className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-raised px-3 text-xs font-medium disabled:opacity-40"
        >
          {busy === "firms" ? <Loader2 className="size-3.5 animate-spin" /> : <Flame className="size-3.5" />}
          Pull FIRMS leads
        </button>
        <button
          type="button"
          disabled={!!busy || due.length === 0}
          onClick={() => void processDue()}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-orbit-amber px-3 text-xs font-medium text-orbit-ink disabled:opacity-40"
        >
          {busy === "due" ? <Loader2 className="size-3.5 animate-spin" /> : <Play className="size-3.5" />}
          Process due ({due.length})
        </button>
        <button
          type="button"
          disabled={!!busy || !pin}
          onClick={() => void runSwirAtPin()}
          className="inline-flex h-10 items-center gap-2 rounded-md border border-orbit-amber/40 bg-raised px-3 text-xs font-medium disabled:opacity-40"
        >
          {busy === "swir" ? <Loader2 className="size-3.5 animate-spin" /> : <Radar className="size-3.5" />}
          SWIR pipeline at pin
        </button>
      </div>

      {note ? <p className="mt-2 text-sm text-muted">{note}</p> : null}
      {firmsNote ? <p className="mt-1 text-xs text-subtle">{firmsNote}</p> : null}

      <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[10px] text-subtle">
        <span>{items.length} queued total</span>
        <span>{due.length} due</span>
        <span>{confirmed.length} confirmed finds</span>
      </div>

      {items.length ? (
        <ul className="mt-3 max-h-40 space-y-1 overflow-y-auto text-xs">
          {items.slice(0, 12).map((it) => (
            <li
              key={it.id}
              className={cn(
                "rounded border border-border/80 px-2 py-1.5",
                it.status === "confirmed" && "border-orbit-amber/40 bg-raised",
                it.status === "no_change" && "opacity-50",
              )}
            >
              <span className="font-medium text-fg">{it.siteName}</span>
              <span className="ml-2 font-mono text-[10px] text-subtle">
                {it.status} · {it.eventDate} · {it.eventType}
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      {lastResult?.before && lastResult.after ? (
        <div className="mt-4 space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-wider text-orbit-amber">
            Last pipeline result · {lastResult.status} · {lastResult.reason}
          </p>
          {lastResult.find ? (
            <p className="text-sm text-fg">
              <span className="font-medium">{lastResult.find.category}</span>
              <span className="mt-1 block text-xs text-muted">{lastResult.find.whatChanged}</span>
            </p>
          ) : (
            <p className="text-xs text-muted">No find surfaced (silent close / waiting / rejected).</p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {rgbPreview(
              lastResult.before.trueColor,
              lastResult.before.width,
              lastResult.before.height,
              `Before TC · ${lastResult.before.datetime.slice(0, 10)}`,
            )}
            {rgbPreview(
              lastResult.after.trueColor,
              lastResult.after.width,
              lastResult.after.height,
              `After TC · ${lastResult.after.datetime.slice(0, 10)}`,
            )}
            {rgbPreview(
              lastResult.before.swir,
              lastResult.before.width,
              lastResult.before.height,
              "Before SWIR B12/B8A/B04",
            )}
            {rgbPreview(
              lastResult.after.swir,
              lastResult.after.width,
              lastResult.after.height,
              "After SWIR B12/B8A/B04",
            )}
          </div>
          {lastResult.history?.length ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {lastResult.history.map((h) =>
                rgbPreview(h.trueColor, h.width, h.height, `History TC · ${h.datetime.slice(0, 10)}`),
              )}
            </div>
          ) : null}
          {lastResult.cues?.length ? (
            <p className="font-mono text-[10px] text-subtle">
              {lastResult.cues.length} dNBR/brightness cue block(s); top{" "}
              {lastResult.cues[0]!.px}px @ {lastResult.cues[0]!.dxMEast}m E /{" "}
              {lastResult.cues[0]!.dyMNorth}m N
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
