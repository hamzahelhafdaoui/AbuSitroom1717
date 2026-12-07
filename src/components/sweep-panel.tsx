import { useEffect, useState } from "react";
import { INDICATOR_LABEL, SWEEP, SWEEP_META, SWEEP_NEGATIVES, type SweepRecord } from "@/data/sweep";
import { sweepIconUrl } from "@/lib/sweep-icons";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const LEGEND: { icon: Parameters<typeof sweepIconUrl>[0]; label: string; note: string }[] = [
  { icon: "sweep-thermal", label: "Thermal anomaly", note: "Hatched ring. FIRMS VIIRS detection; cause undetermined." },
  { icon: "sweep-human", label: "Humanitarian corroboration", note: "Open square, inner ring. Consistent humanitarian reporting." },
  { icon: "sweep-human-morph", label: "Morphology / damage", note: "Diagonal hatch. Imagery-visible change consistent with damage." },
  { icon: "sweep-thermal-air", label: "Airframe (reported)", note: "Aircraft glyph over thermal ring. Type is a claim in reporting." },
];

const pips = (c: number) => "●".repeat(c) + "○".repeat(5 - c);

function Card({ r }: { r: SweepRecord }) {
  return (
    <div className="mt-2 border-t border-border pt-2 text-[11px] leading-snug text-muted">
      <div className="font-mono text-[10px] tracking-wider text-thermal">{r.id}</div>
      <div className="mt-0.5 text-xs font-medium text-fg">{r.title}</div>
      <div className="mt-1 font-mono text-[10px] text-subtle">
        {r.region} · first seen {r.first_seen}
      </div>
      <div className="mt-0.5 text-[10px] text-subtle">{r.first_seen_note}</div>
      <div className="mt-1.5 text-thermal">
        <span aria-label={`Confidence ${r.confidence} of 5`}>{pips(r.confidence)}</span>{" "}
        <span className="font-mono text-[10px] text-muted">confidence {r.confidence}/5</span>
      </div>
      <div className="mt-1">{r.indicator_types.map((t) => INDICATOR_LABEL[t]).join(" · ")}</div>
      <p className="mt-1.5 text-fg/90">{r.summary}</p>
      <p className="mt-1.5 text-[10px] text-subtle">
        {r.lat.toFixed(3)}°N {r.lon.toFixed(3)}°E · {r.coord_precision}. {r.coord_note}
      </p>
      <p className="mt-1.5 text-[10px] text-subtle">
        {r.status} · {r.sources_note}. Thermal detections are not attribution.
      </p>
    </div>
  );
}

export function SweepPanel() {
  const on = useAppStore((s) => s.layers.sweep);
  const [open, setOpen] = useState(true);
  const [sel, setSel] = useState<string | null>("SR-2026-1206-01");
  const [icons, setIcons] = useState<string[]>([]);
  useEffect(() => setIcons(LEGEND.map((l) => sweepIconUrl(l.icon))), []);

  useEffect(() => {
    const h = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (id) {
        setSel(id);
        setOpen(true);
      }
    };
    window.addEventListener("sweep-select", h);
    return () => window.removeEventListener("sweep-select", h);
  }, []);

  if (!on) return null;
  const fly = (t: { lat: number; lon: number; zoom: number; label?: string }) =>
    useAppStore.getState().setFlyTarget({ ...t, flat: true });
  const selected = SWEEP.find((r) => r.id === sel) ?? null;

  return (
    <div className="hud-panel pointer-events-auto max-h-[calc(100dvh-25rem)] w-64 max-w-[78vw] overflow-y-auto p-2.5">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-between text-xs font-medium">
        <span className="text-left">
          {SWEEP_META.title}
          <span className="block font-mono text-[9px] font-normal tracking-wider text-subtle">PUBLIC DATA · CIVILIAN DOCUMENTATION</span>
        </span>
        <span className="text-subtle">{open ? "–" : "+"}</span>
      </button>
      {open ? (
        <>
          <div className="mt-2 flex gap-1">
            <button
              type="button"
              className="h-7 flex-1 rounded-full border border-border bg-bg/80 px-2 text-[11px] text-muted hover:text-fg"
              onClick={() => fly({ lat: 12.4, lon: 27.4, zoom: 5.8, label: "Darfur · Kordofan · Blue Nile" })}
            >
              Darfur · Kordofan
            </button>
            <button
              type="button"
              className="h-7 flex-1 rounded-full border border-border bg-bg/80 px-2 text-[11px] text-muted hover:text-fg"
              onClick={() => fly({ lat: 12.04, lon: 24.915, zoom: 11.4, label: "Nyala (approximate)" })}
            >
              Nyala
            </button>
          </div>

          <ul className="mt-2 space-y-0.5" aria-label="Sweep records">
            {SWEEP.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  aria-pressed={sel === r.id}
                  onClick={() => {
                    setSel(sel === r.id ? null : r.id);
                    fly({ lat: r.lat, lon: r.lon, zoom: r.short.startsWith("03") ? 8.5 : 12.2, label: `${r.id} (approximate)` });
                  }}
                  className={cn(
                    "flex w-full items-baseline gap-2 rounded px-1.5 py-1 text-left text-[11px] hover:bg-raised",
                    sel === r.id ? "bg-raised text-fg" : "text-muted",
                  )}
                >
                  <span className="shrink-0 font-mono text-[10px] text-thermal">{r.short}</span>
                  <span className="min-w-0 flex-1 leading-tight">{r.title}</span>
                  <span className="shrink-0 font-mono text-[9px] text-subtle">{r.confidence}/5</span>
                </button>
              </li>
            ))}
          </ul>
          {selected ? <Card r={selected} /> : null}

          <p className="mb-1 mt-2 border-t border-border pt-2 text-[10px] font-medium uppercase tracking-wider text-subtle">Legend</p>
          <ul className="space-y-1.5">
            {LEGEND.map((l, i) => (
              <li key={l.label} className="flex items-start gap-2 text-[11px] text-muted">
                {icons[i] ? <img src={icons[i]} alt="" width={22} height={22} className="mt-px shrink-0" /> : <span className="size-[22px] shrink-0" />}
                <span className="leading-tight">
                  <span className="text-fg">{l.label}</span>
                  <span className="block text-[10px] text-subtle">{l.note}</span>
                </span>
              </li>
            ))}
            <li className="flex items-start gap-2 text-[11px] text-muted">
              <span className="mt-1 flex size-[22px] shrink-0 items-center justify-center">
                <span className="size-3 rounded-full border border-muted" />
              </span>
              <span className="leading-tight">
                <span className="text-fg">No new finding</span>
                <span className="block text-[10px] text-subtle">Place checked this sweep. Larger icon = higher confidence (1–5).</span>
              </span>
            </li>
          </ul>

          <p className="mb-1 mt-2 border-t border-border pt-2 text-[10px] font-medium uppercase tracking-wider text-subtle">Negative results</p>
          <ul className="list-disc space-y-0.5 pl-4 text-[10px] leading-snug text-muted">
            {SWEEP_NEGATIVES.map((n) => (
              <li key={n.id}>{n.text}</li>
            ))}
          </ul>

          <p className="mb-1 mt-2 border-t border-border pt-2 text-[10px] font-medium uppercase tracking-wider text-subtle">Caveats</p>
          <p className="text-[10px] leading-snug text-subtle">
            Positions are approximate. Records 01, 03 and 04 sit at locality reference points, not at any facility or aircraft. FIRMS detections are thermal anomalies, not attribution. Confidence rates the quality of the judgment, not probability. Preliminary; not independently verified.
          </p>
          <ol className="mt-1 list-decimal pl-4 text-[10px] leading-snug text-subtle">
            {Object.entries(SWEEP_META.confidence_rubric).map(([k, v]) => (
              <li key={k}>{v}</li>
            ))}
          </ol>
        </>
      ) : null}
    </div>
  );
}
