import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  Check,
  Copy,
  Download,
  Eye,
  FileText,
  Flame,
  Focus,
  Plane,
  Plus,
  Search,
  Shield,
  Satellite,
  AlertTriangle,
  Ship,
  X,
} from "lucide-react";
import { ALERTS, CITATIONS, OBSERVATIONS, SITES } from "@/data/catalog";
import { exportBriefing, exportCsv, exportGeoJSON } from "@/lib/export";
import { archiveFlight, archiveSiteScene } from "@/lib/evidence";
import { SEED_REPORTS, imageryLinks, type OsintReport } from "@/lib/osint";
import { LOOK_CUES, LOOK_DATASETS, LOOK_EXAMPLES } from "@/data/osint-lookbook";
import {
  GEOLOCATE_CUES,
  SAT_IMAG_CATALOG,
  SAT_IMAG_SOURCE,
  SPECTRAL_INDEX_CUES,
  spectralEoHref,
} from "@/data/sat-imag-catalog";
import { RSF_WATCH } from "@/data/rsf-watch";
import { mergeFlags, reportsToFlags, alertsToFlags, detectToFlags, type Flag, type ListOrder } from "@/lib/flags";
import { DETECT_KLASS, type DetectHit } from "@/lib/imagery-detect";
import { guessPlacesFromClaim, packTileArea, placeNear, type PlaceGuess } from "@/lib/tile-assist";
import { inspectCam } from "@/lib/inspect-zoom";
import { geocodePlacesClient, parseCoord, type PlaceHit } from "@/lib/geocode";
import { OrbitPipeline } from "@/components/orbit-pipeline";
import type { Sitrep } from "@/lib/sitrep";
import type { BriefingDoc } from "@/lib/briefing";
import type { FuaeRecord } from "@/lib/fuae";
import {
  AddReportForm,
  BriefPanel,
  FeedsPanel,
  FuaePanel,
  VistaPanel,
  NewsPanel,
  ReportDetail,
  ReportsList,
  RsfWatchPanel,
} from "@/components/monitor-panels";
import {
  CONFIDENCE_RUBRIC,
  PARTY_LABEL,
  KIND_GROUP_LABEL,
  IMAGERY,
  type Confidence,
  type FlightEvent,
  type ImagerySource,
  type LiveBundle,
  type NewsFeed,
  type AiBrief,
  type Party,
  type ReviewState,
  type ThermalEvent,
  type WatchBox,
  type FeedItem,
  type LiveMeta,
} from "@/lib/types";
import { useAppStore, useVisibleBoxes, type LayerKey } from "@/lib/store";
import { cn, copyText, formatUtc, PARTY_TONE, snapshotUrl } from "@/lib/utils";
import { padBbox } from "@/lib/geo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export type MobileTab = "news" | "alerts" | "sites" | "layers" | "log" | "brief" | "fuae" | "map" | "docs";

function BrowseFrame({
  date,
  bbox,
  alt,
}: {
  date: string;
  bbox: { west: number; south: number; east: number; north: number };
  alt: string;
}) {
  const imagery = useAppStore((s) => s.imagery);
  const [bad, setBad] = useState(false);
  const layer =
    imagery === "s2"
      ? "HLS_S30_Nadir_BRDF_Adjusted_Reflectance"
      : "VIIRS_NOAA20_CorrectedReflectance_TrueColor";
  useEffect(() => {
    setBad(false);
  }, [date, layer]);
  if (bad) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-lg border border-border bg-raised px-2 text-center text-xs text-subtle">
        No {imagery === "s2" ? "Sentinel-2 L2A / HLS" : "VIIRS"} browse for {date}. Cloudy or a coverage
        gap — do not invent vehicles.
      </div>
    );
  }
  return (
    <img
      src={snapshotUrl(date, bbox, layer)}
      alt={alt}
      className="aspect-[4/3] w-full rounded-lg object-cover outline outline-1 -outline-offset-1 outline-fg/10"
      onError={() => setBad(true)}
    />
  );
}

export function ConfidencePips({ value }: { value: Confidence }) {
  return (
    <span className="inline-flex items-center gap-0.5" title={CONFIDENCE_RUBRIC[value]}>
      {([1, 2, 3, 4, 5] as const).map((n) => (
        <span
          key={n}
          className={cn("h-1.5 w-2.5 rounded-sm", n <= value ? "bg-accent" : "bg-border")}
        />
      ))}
      <span className="ml-1 font-mono text-xs tabular-nums text-muted">c{value}</span>
    </span>
  );
}

export function LeftRail(props: {
  overlay?: boolean;
  date: string;
  compareDate: string;
  setDate: (d: string) => void;
  setCompareDate: (d: string) => void;
  swipeOn: boolean;
  setSwipeOn: (v: boolean) => void;
  layers: Record<string, boolean>;
  toggleLayer: (k: LayerKey) => void;
  imagery: ImagerySource;
  setImagery: (i: ImagerySource) => void;
  partyFilter: Party | "all";
  setPartyFilter: (p: Party | "all") => void;
  query: string;
  setQuery: (q: string) => void;
  boxes: WatchBox[];
  boxOpen: boolean;
  setBoxOpen: (v: boolean) => void;
  boxForm: { name: string; west: string; south: string; east: string; north: string };
  setBoxForm: (v: { name: string; west: string; south: string; east: string; north: string }) => void;
  addBox: (b: WatchBox) => void;
  removeBox: (id: string) => void;
  hideDefaultBox: (id: string) => void;
  flights: FlightEvent[];
  firms: ThermalEvent[];
  onExport?: () => void;
}) {
  const {
    overlay, date, compareDate, setDate, setCompareDate, swipeOn, setSwipeOn,
    layers, toggleLayer, imagery, setImagery, partyFilter, setPartyFilter, query, setQuery,
    boxes, boxOpen, setBoxOpen, boxForm, setBoxForm, addBox, removeBox, hideDefaultBox,
    flights, firms,
  } = props;
  const setFocusedBox = useAppStore((s) => s.setFocusedBox);
  const kindFilter = useAppStore((s) => s.kindFilter);
  const setKindFilter = useAppStore((s) => s.setKindFilter);

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-3">
      {overlay ? null : (
        <label className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-subtle" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sites, alerts"
            className="h-10 w-full rounded-lg border border-border bg-raised pl-8 pr-3 text-sm text-fg placeholder:text-subtle"
          />
        </label>
      )}

      <section>
        <h2 className="mb-2 text-xs font-medium uppercase tracking-wider text-subtle">Layers</h2>
        <p className="mb-2 text-[11px] leading-snug text-subtle">Choose what to draw.</p>
        <div className="space-y-0.5">
          {(
            [
              ["sites", "Sites", Shield],
              ["boxes", "Watch boxes", Eye],
              ["control", "Control areas", Shield],
              ["vista", "Vista control map", Shield],
              ["reports", "OSINT reports", FileText],
              ["news", "News pins", Search],
              ["ai", "AI brief pins", FileText],
              ["gdelt", "GDELT events", AlertTriangle],
              ["osm", "OSM / airfields", Shield],
              ["vessels", "Vessels (AIS)", Ship],
              ["lanes", "Lane markers · NOT LIVE AIS", Ship],
              ["conflict", "Open conflict cites", FileText],
              ["corridors", "Reported corridors", Eye],
              ["rsfWatch", "RSF I&P", Shield],
              ["firms", "FIRMS thermal", Flame],
              ["flights", "Flights", Plane],
              ["thermalRaster", "GIBS thermal raster", Flame],
              ["grid", "1° grid", Satellite],
              ["quakes", "USGS quakes", Flame],
              ["sats", "ISS / sats", Satellite],
              ["eonet", "EONET", AlertTriangle],
              ["launches", "Launches", Plane],
              ["freight", "Freight smear · not a count", Ship],
            ] as const
          ).map(([k, label, Icon]) => (
            <button
              key={k}
              type="button"
              onClick={() => toggleLayer(k)}
              className="flex h-10 w-full items-center gap-2 rounded-lg px-2 text-left text-sm hover:bg-raised"
            >
              <span className={cn("size-2 rounded-full", layers[k] ? "bg-accent" : "bg-border")} />
              <Icon className="size-3.5 text-muted" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-xs font-medium uppercase tracking-wider text-subtle">Party</h2>
        <div className="flex flex-wrap gap-1">
          {(["all", "saf", "rsf", "mixed", "other_armed", "civilian", "unknown"] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPartyFilter(p)}
              className={cn(
                "h-8 rounded-full border px-2.5 text-xs",
                partyFilter === p
                  ? "border-accent bg-accent text-accent-fg"
                  : "border-border text-muted hover:bg-raised",
              )}
            >
              {p === "all" ? "All" : PARTY_LABEL[p]}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-xs font-medium uppercase tracking-wider text-subtle">What to show</h2>
        <div className="flex flex-wrap gap-1">
          {Object.entries(KIND_GROUP_LABEL).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setKindFilter(id)}
              className={cn(
                "h-8 rounded-full border px-2.5 text-xs",
                kindFilter === id
                  ? "border-accent bg-accent text-accent-fg"
                  : "border-border text-muted hover:bg-raised",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {overlay ? null : (
        <section>
          <h2 className="mb-2 text-xs font-medium uppercase tracking-wider text-subtle">Imagery</h2>
          <div className="flex flex-wrap gap-1">
            {(["hires", "gmaps", "s2cloudless", "s2", "s1", "viirs", "dark"] as const).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setImagery(id)}
                className={cn(
                  "h-8 rounded-full border px-2.5 text-xs",
                  imagery === id
                    ? "border-accent bg-accent text-accent-fg"
                    : "border-border text-muted hover:bg-raised",
                )}
              >
                {IMAGERY[id].label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs leading-snug text-subtle">{IMAGERY[imagery].note}</p>
        </section>
      )}

      <section>
        <h2 className="mb-2 text-xs font-medium uppercase tracking-wider text-subtle">Live contacts</h2>
        <ul className="space-y-1">
          {flights.slice(0, 8).map((f) => (
            <li key={f.id} className="flex items-center justify-between rounded-sm border border-border px-2 py-1.5 font-mono text-[11px]">
              <span className={cn(f.military || f.category === "cargo" ? "text-thermal" : "text-fg")}>
                {f.operator !== "unknown" ? f.operator : f.hex}
              </span>
              <span className="text-subtle">
                {f.typeCode}
                {f.altFt ? ` · ${Math.round(f.altFt / 100) * 100}ft` : ""}
              </span>
            </li>
          ))}
          {flights.length === 0 ? (
            <li className="text-[11px] leading-snug text-subtle">
              No live ADS-B this cycle. Coverage gaps are normal. Absence of a track is not absence of a flight.
            </li>
          ) : null}
        </ul>
      </section>

      {overlay ? null : (
        <section>
          <h2 className="mb-2 text-xs font-medium uppercase tracking-wider text-subtle">Browse date</h2>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-10 w-full rounded-lg border border-border bg-raised px-2 text-sm"
          />
          <label className="mt-2 flex items-center gap-2 text-xs text-muted">
            <input type="checkbox" checked={swipeOn} onChange={(e) => setSwipeOn(e.target.checked)} />
            Before / after on map + selected site
          </label>
          {swipeOn ? (
            <input
              type="date"
              value={compareDate}
              onChange={(e) => setCompareDate(e.target.value)}
              className="mt-2 h-10 w-full rounded-lg border border-border bg-raised px-2 text-sm"
            />
          ) : null}
        </section>
      )}

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xs font-medium uppercase tracking-wider text-subtle">Watch boxes</h2>
          <button type="button" onClick={() => setBoxOpen(!boxOpen)} className="text-muted hover:text-fg" aria-label="Add watch box">
            <Plus className="size-4" />
          </button>
        </div>
        {boxOpen ? (
          <form
            className="mb-2 space-y-1.5 rounded-xl border border-border bg-raised p-2"
            onSubmit={(e) => {
              e.preventDefault();
              addBox({
                id: `custom-${Date.now()}`,
                name: boxForm.name || "Custom box",
                region: "Custom",
                west: Number(boxForm.west),
                south: Number(boxForm.south),
                east: Number(boxForm.east),
                north: Number(boxForm.north),
                priority: "primary",
                notes: "Analyst-drawn watch box.",
              });
              setBoxOpen(false);
            }}
          >
            <input
              required
              placeholder="Name"
              value={boxForm.name}
              onChange={(e) => setBoxForm({ ...boxForm, name: e.target.value })}
              className="h-9 w-full rounded-md border border-border bg-bg px-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-1">
              {(["west", "south", "east", "north"] as const).map((k) => (
                <input
                  key={k}
                  value={boxForm[k]}
                  onChange={(e) => setBoxForm({ ...boxForm, [k]: e.target.value })}
                  className="h-8 rounded-md border border-border bg-bg px-2 font-mono text-xs"
                  aria-label={k}
                />
              ))}
            </div>
            <Button
              size="sm"
              variant="outline"
              type="button"
              className="w-full"
              onClick={() => {
                const map = (window as unknown as {
                  __ahsrMap?: { getBounds: () => { getWest: () => number; getSouth: () => number; getEast: () => number; getNorth: () => number } };
                }).__ahsrMap;
                if (!map) return;
                const b = map.getBounds();
                setBoxForm({
                  ...boxForm,
                  west: b.getWest().toFixed(4),
                  south: b.getSouth().toFixed(4),
                  east: b.getEast().toFixed(4),
                  north: b.getNorth().toFixed(4),
                  name: boxForm.name || "Map viewport",
                });
              }}
            >
              Use current map frame
            </Button>
            <Button size="sm" className="w-full" type="submit">Add box</Button>
          </form>
        ) : null}
        <ul className="space-y-0.5">
          {boxes.map((b) => (
            <li key={b.id} className="flex items-center gap-1 rounded-lg pr-1 hover:bg-raised">
              <button
                type="button"
                onClick={() => setFocusedBox(b.id)}
                className="min-w-0 flex-1 rounded-lg px-2 py-2 text-left"
              >
                <span className="block truncate text-sm text-fg">{b.name}</span>
                <span className="text-xs text-subtle">{b.priority === "border" ? "Cross-border" : "Primary"}</span>
              </button>
              <button
                type="button"
                className="relative size-8 text-subtle hover:text-damage after:absolute after:left-1/2 after:top-1/2 after:size-10 after:-translate-x-1/2 after:-translate-y-1/2"
                onClick={() => (b.id.startsWith("custom-") ? removeBox(b.id) : hideDefaultBox(b.id))}
                aria-label={`Hide ${b.name}`}
              >
                <X className="mx-auto size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-auto space-y-1.5 pt-2">
        <Button variant="secondary" size="sm" className="w-full" onClick={() => exportGeoJSON()}>
          <Download className="size-3.5" /> GeoJSON
        </Button>
        <Button variant="secondary" size="sm" className="w-full" onClick={() => exportCsv()}>
          <Download className="size-3.5" /> CSV
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="w-full"
          onClick={() => {
            if (props.onExport) props.onExport();
            else exportBriefing(flights, firms);
          }}
        >
          <FileText className="size-3.5" /> Export / briefing
        </Button>
      </section>
    </div>
  );
}

export function RightRail(props: {
  force?: MobileTab;
  alerts: typeof ALERTS;
  sites: typeof SITES;
  selectedAlert: (typeof ALERTS)[number] | null;
  selectedSite: (typeof SITES)[number] | null;
  siteParty: Party;
  siteObs: typeof OBSERVATIONS;
  reviews: Record<string, { state: ReviewState; note: string; confidence: Confidence; at: string }>;
  note: string;
  setNote: (s: string) => void;
  applyReview: (s: ReviewState) => void;
  setSelectedAlert: (id: string | null) => void;
  setSelectedSite: (id: string | null) => void;
  reviewFilter: ReviewState | "all";
  setReviewFilter: (r: ReviewState | "all") => void;
  overrideParty: (id: string, p: Party, reason: string) => void;
  flights: FlightEvent[];
  live: LiveBundle | null;
  liveError: string | null;
  audit: { id: string; at: string; action: string; target: string; reason: string }[];
  news: NewsFeed | null;
  newsLoading: boolean;
  brief: AiBrief | null;
  briefLoading: boolean;
  onRunBrief: () => void;
  sitrep: Sitrep | null;
  briefingDoc?: BriefingDoc | null;
  onOpenAnno?: (id: string) => void;
  feeds?: FeedItem[];
  feedsMeta?: LiveMeta | null;
  fuae?: FuaeRecord[];
  onOpenFuae?: (r: FuaeRecord) => void;
  detections?: DetectHit[];
  detecting?: boolean;
  onOpenDetect?: (hit: DetectHit) => void;
  onOpenFlag?: (f: Flag) => void;
  firms?: import("@/lib/types").ThermalEvent[];
  gdelt?: import("@/lib/types").GdeltEvent[];
  /** Watch boxes / layer toggles — lived on the map; now a DOCS tab so the sat stays clear. */
  layersPanel?: ReactNode;
  /** Public-feed health + layer counts — lived as floating chrome; now a DOCS tab. */
  statusPanel?: ReactNode;
}) {
  const {
    alerts, sites, selectedAlert, selectedSite, siteParty, siteObs, reviews,
    note, setNote, applyReview, setSelectedAlert, setSelectedSite,
    reviewFilter, setReviewFilter, overrideParty, flights, live, liveError, audit, force,
    news, newsLoading, brief, briefLoading, onRunBrief, sitrep, feeds, feedsMeta, briefingDoc, onOpenAnno,
    fuae, onOpenFuae,
    layersPanel,
    statusPanel,
  } = props;
  const firms = props.firms ?? [];
  const gdelt = props.gdelt ?? [];
  const detections = props.detections ?? [];
  const detecting = props.detecting === true;
  const onOpenDetect = props.onOpenDetect;
  const onOpenFlag = props.onOpenFlag;
  const selectedReportId = useAppStore((s) => s.selectedReportId);
  const addingReport = useAppStore((s) => s.addingReport);
  const customReports = useAppStore((s) => s.customReports);
  const addReport = useAppStore((s) => s.addReport);
  const setSelectedReport = useAppStore((s) => s.setSelectedReport);
  const setAddingReport = useAppStore((s) => s.setAddingReport);
  const allReports: OsintReport[] = [...customReports, ...SEED_REPORTS];
  const selectedReport = allReports.find((r) => r.id === selectedReportId) ?? null;

  if (force === "news") {
    return <NewsPanel data={news} loading={newsLoading} />;
  }

  if (force === "sites") {
    return (
      <div className="p-3">
        <h2 className="mb-2 text-xs font-medium uppercase tracking-wider text-subtle">Sites</h2>
        <ul className="space-y-1">
          {sites.map((s) => (
            <li key={s.id}>
              <button type="button" onClick={() => setSelectedSite(s.id)} className="w-full rounded-lg px-2 py-2 text-left hover:bg-raised">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm">{s.name}</span>
                  <Badge className={PARTY_TONE[s.party]}>{PARTY_LABEL[s.party]}</Badge>
                </span>
                <span className="text-xs text-subtle">{s.kind} · {s.admin1}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (force === "log") {
    return <ChangeLogList />;
  }

  if (force === "brief") {
    return (
      <BriefPanel
        data={brief}
        loading={briefLoading}
        onRun={onRunBrief}
        sitrep={sitrep}
        doc={briefingDoc ?? null}
        onOpenAnno={onOpenAnno}
      />
    );
  }

  if (force === "fuae") {
    return <FuaePanel rows={fuae ?? []} onOpen={onOpenFuae ?? (() => {})} />;
  }

  if (addingReport) {
    return <AddReportForm onAdd={addReport} onCancel={() => setAddingReport(false)} />;
  }
  if (selectedReport) {
    return <ReportDetail report={selectedReport} onBack={() => setSelectedReport(null)} />;
  }

  if (selectedAlert) {
    const state = reviews[selectedAlert.id]?.state ?? selectedAlert.review;
    return (
      <div className="flex h-full flex-col overflow-y-auto p-4">
        <div className="mb-2 flex items-center justify-between">
          <button type="button" className="text-xs text-muted hover:text-fg" onClick={() => setSelectedAlert(null)}>Queue</button>
          <ConfidencePips value={reviews[selectedAlert.id]?.confidence ?? selectedAlert.confidence} />
        </div>
        <Badge className="w-fit capitalize">{selectedAlert.type.replace("_", " ")}</Badge>
        <h2 className="mt-2 font-display text-2xl font-medium leading-snug tracking-tight">{selectedAlert.title}</h2>
        <p className="mt-1 font-mono text-xs tabular-nums text-subtle">{formatUtc(selectedAlert.datetime)}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted">{selectedAlert.body}</p>
        {selectedAlert.negativeEvidence ? (
          <p className="mt-3 rounded-lg border border-civilian/30 bg-civilian/10 p-2 text-xs text-civilian">
            Negative evidence: {selectedAlert.negativeEvidence}
          </p>
        ) : null}
        <div className="mt-3 flex flex-wrap gap-1">
          {selectedAlert.families.map((f) => <Badge key={f}>{f}</Badge>)}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-subtle">{CONFIDENCE_RUBRIC[selectedAlert.confidence]}</p>
        <div className="mt-3 space-y-1">
          {selectedAlert.siteIds.map((id) => {
            const s = SITES.find((x) => x.id === id);
            if (!s) return null;
            return (
              <button
                key={id}
                type="button"
                onClick={() => { setSelectedAlert(null); setSelectedSite(id); }}
                className="block w-full rounded-lg border border-border px-3 py-2.5 text-left text-sm hover:bg-raised"
              >
                Open {s.name}
              </button>
            );
          })}
        </div>
        <p className="mt-4 text-xs text-subtle">Review state: {state}. Nothing is confirmed without a human click.</p>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Observational note. No perpetrator. No cargo claim."
          className="mt-2 min-h-20 w-full rounded-lg border border-border bg-raised p-2 text-sm"
        />
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => applyReview("confirmed")}>
            <Check className="size-3.5" /> Confirm
          </Button>
          <Button size="sm" variant="secondary" onClick={() => applyReview("rejected")}>
            <X className="size-3.5" /> Reject
          </Button>
          <Button size="sm" variant="outline" className="col-span-2" onClick={() => applyReview("needs_imagery")}>
            Needs imagery
          </Button>
        </div>
      </div>
    );
  }

  if (selectedSite) {
    const token = (selectedSite.name.split(" ")[0] ?? "___").toLowerCase();
    return (
      <SiteDetail
        site={selectedSite}
        party={siteParty}
        obs={siteObs}
        flights={flights.filter((f) => f.nearestAirfield.toLowerCase().includes(token))}
        onClose={() => setSelectedSite(null)}
        overrideParty={overrideParty}
      />
    );
  }

  return (
    <QueueOrLog
      alerts={alerts}
      reviews={reviews}
      reviewFilter={reviewFilter}
      setReviewFilter={setReviewFilter}
      setSelectedAlert={setSelectedAlert}
      setSelectedSite={setSelectedSite}
      news={news}
      newsLoading={newsLoading}
      brief={brief}
      briefLoading={briefLoading}
      onRunBrief={onRunBrief}
      sitrep={sitrep}
      reports={allReports}
      onSelectReport={setSelectedReport}
      onAddReport={() => setAddingReport(true)}
      feeds={feeds ?? live?.feeds ?? []}
      feedsMeta={feedsMeta ?? live?.feedsMeta ?? null}
      briefingDoc={briefingDoc ?? null}
      onOpenAnno={onOpenAnno}
      fuae={fuae ?? []}
      onOpenFuae={onOpenFuae}
      detections={detections}
      detecting={detecting}
      onOpenDetect={onOpenDetect}
      onOpenFlag={onOpenFlag}
      firms={firms}
      gdelt={gdelt}
      layersPanel={layersPanel}
      statusPanel={statusPanel}
    />
  );
}

function QueueOrLog({
  alerts, reviews, reviewFilter, setReviewFilter, setSelectedAlert, setSelectedSite,
  news, newsLoading, brief, briefLoading, onRunBrief, sitrep, reports, onSelectReport, onAddReport,
  feeds, feedsMeta, briefingDoc, onOpenAnno, fuae, onOpenFuae, detections, detecting, onOpenDetect, onOpenFlag,
  firms = [],
  gdelt = [],
  layersPanel,
  statusPanel,
}: {
  alerts: typeof ALERTS;
  reviews: Record<string, { state: ReviewState; note: string; confidence: Confidence; at: string }>;
  reviewFilter: ReviewState | "all";
  setReviewFilter: (r: ReviewState | "all") => void;
  setSelectedAlert: (id: string | null) => void;
  setSelectedSite: (id: string | null) => void;
  news: NewsFeed | null;
  newsLoading: boolean;
  brief: AiBrief | null;
  briefLoading: boolean;
  onRunBrief: () => void;
  sitrep: Sitrep | null;
  reports: OsintReport[];
  onSelectReport: (id: string) => void;
  onAddReport: () => void;
  feeds: FeedItem[];
  feedsMeta: LiveMeta | null;
  briefingDoc: BriefingDoc | null;
  onOpenAnno?: (id: string) => void;
  fuae: FuaeRecord[];
  onOpenFuae?: (r: FuaeRecord) => void;
  detections: DetectHit[];
  detecting?: boolean;
  onOpenDetect?: (hit: DetectHit) => void;
  onOpenFlag?: (f: Flag) => void;
  firms?: ThermalEvent[];
  gdelt?: import("@/lib/types").GdeltEvent[];
  layersPanel?: ReactNode;
  statusPanel?: ReactNode;
}) {
  const customReports = useAppStore((s) => s.customReports);
  const rightTab = useAppStore((s) => s.rightTab);
  const setRightTab = useAppStore((s) => s.setRightTab);
  const listOrder = useAppStore((s) => s.listOrder);
  const setListOrder = useAppStore((s) => s.setListOrder);
  const reviewAlert = useAppStore((s) => s.reviewAlert);
  const trainModel = useAppStore((s) => s.trainModel);
  const setImagery = useAppStore((s) => s.setImagery);
  const [kind, setKind] = useState<"all" | "published" | "auto" | "archive">("all");
  const tileFlags = detectToFlags(detections);
  const flags = mergeFlags(
    [reportsToFlags(reports), tileFlags, alertsToFlags(alerts)],
    listOrder,
  ).filter((f) => {
    if (kind !== "all" && f.kind !== kind) return false;
    if (reviewFilter === "all") return true;
    const state = reviews[f.id]?.state ?? f.review;
    return state === reviewFilter;
  });
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-1 px-3 pt-3">
        {([
          ["find", "Find"],
          ["layers", "Layers"],
          ["status", "Status"],
          ["news", "News"],
          ["tiles", "Tiles"],
          ["fuae", "FUAE"],
          ["rsf", "RSF"],
          ["vista", "Vista"],
          ["log", "Log"],
          ["audit", "Audit"],
          ["queue", "Flags"],
          ["brief", "Brief"],
          ["reports", "Reports"],
          ["feeds", "Feeds"],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setRightTab(id);
              if (id === "brief") {
                setSelectedAlert(null);
                setSelectedSite(null);
              }
            }}
            className={cn("h-8 rounded-lg px-2.5 text-xs", rightTab === id ? "bg-accent text-accent-fg" : "text-muted hover:bg-raised")}
          >
            {label}
            {id === "news" && news?.items.length ? (
              <span className="ml-1 font-mono tabular-nums text-[10px] opacity-80">{news.items.length}</span>
            ) : null}
            {id === "rsf" ? (
              <span className="ml-1 font-mono tabular-nums text-[10px] opacity-80">{RSF_WATCH.length}</span>
            ) : null}
            {id === "tiles" && tileFlags.length ? (
              <span className="ml-1 font-mono tabular-nums text-[10px] opacity-80">{tileFlags.length}</span>
            ) : null}
            {id === "queue" && flags.length ? (
              <span className="ml-1 font-mono tabular-nums text-[10px] opacity-80">{flags.length}</span>
            ) : null}
          </button>
        ))}
      </div>
      {rightTab === "layers" ? (
        <div className="min-h-0 flex-1 overflow-y-auto">{layersPanel}</div>
      ) : rightTab === "status" ? (
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">{statusPanel}</div>
      ) : rightTab === "log" ? (
        <ChangeLogList />
      ) : rightTab === "audit" ? (
        <AuditLogPanel />
      ) : rightTab === "find" ? (
        <FindConfirmPanel
          firms={firms}
          news={news}
          gdelt={gdelt}
          customReports={customReports}
          detections={detections}
          onOpenDetect={(hit) => onOpenDetect?.(hit)}
        />
      ) : rightTab === "news" ? (
        <NewsPanel data={news} loading={newsLoading} />
      ) : rightTab === "tiles" ? (
        <FlaggedTilesPanel
          detections={detections}
          detecting={detecting === true}
          onOpen={(hit) => onOpenDetect?.(hit)}
          firms={firms}
          news={news}
          gdelt={gdelt}
          customReports={customReports}
        />
      ) : rightTab === "brief" ? (
        <BriefPanel data={brief} loading={briefLoading} onRun={onRunBrief} sitrep={sitrep} doc={briefingDoc} onOpenAnno={onOpenAnno} />
      ) : rightTab === "reports" ? (
        <ReportsList reports={reports} onSelect={onSelectReport} onAdd={onAddReport} />
      ) : rightTab === "feeds" ? (
        <FeedsPanel items={feeds} meta={feedsMeta} />
      ) : rightTab === "fuae" ? (
        <FuaePanel rows={fuae} onOpen={onOpenFuae ?? (() => {})} />
      ) : rightTab === "rsf" ? (
        <RsfWatchPanel
          onOpen={(w) => {
            onOpenFlag?.({
              id: w.id,
              title: w.name,
              body: w.note,
              lat: w.lat,
              lon: w.lon,
              date: `${w.lastSeen}T00:00:00Z`,
              type: "change",
              kind: "published",
              sourceLabel: w.sourceLabel,
              url: w.sourceUrl,
              confidence: 2,
              families: ["reporting"],
              siteId: w.siteId,
              review: "unreviewed",
            });
            if (w.siteId) setSelectedSite(w.siteId);
          }}
        />
      ) : rightTab === "vista" ? (
        <VistaPanel />
      ) : (
        <div className="flex min-h-0 flex-1 flex-col">
          <p className="px-3 pt-2 text-[11px] leading-snug text-subtle">
            Searcher flags: published OSINT first (@AfriMEOSINT and archive posts), then auto chips. Newest on top. Observation, not identification.
          </p>
          <div className="flex flex-wrap items-center gap-1 px-3 pt-2">
            <OrderToggle order={listOrder} onChange={setListOrder} />
            {(["all", "published", "auto", "archive"] as const).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setKind(id)}
                className={cn(
                  "h-7 rounded-full border px-2 text-[11px]",
                  kind === id ? "border-accent bg-accent text-accent-fg" : "border-border text-muted",
                )}
              >
                {id === "all" ? "All" : id === "published" ? "Published" : id === "auto" ? "Auto chips" : "Archive"}
              </button>
            ))}
            <select
              value={reviewFilter}
              onChange={(e) => setReviewFilter(e.target.value as ReviewState | "all")}
              className="ml-auto h-7 rounded-md border border-border bg-raised px-2 text-[11px]"
            >
              <option value="all">All review</option>
              <option value="unreviewed">Unreviewed</option>
              <option value="confirmed">Confirmed</option>
              <option value="rejected">Rejected</option>
              <option value="needs_imagery">Needs imagery</option>
            </select>
          </div>
          <ul className="flex-1 overflow-y-auto px-3 py-2">
            {flags.length === 0 ? (
              <li className="p-3 text-sm text-muted">Nothing in this filter.</li>
            ) : (
              flags.map((f) => (
                <li key={f.id}>
                  <button
                    type="button"
                    onClick={() => {
                onOpenFlag?.(f);
                if (ALERTS.some((a) => a.id === f.id)) {
                  setSelectedAlert(f.id);
                }
              }}
                    className="mb-1.5 w-full rounded-xl border border-border bg-surface/60 p-3 text-left hover:bg-raised"
                  >
                    <span className="flex items-start justify-between gap-2">
                      <span className="font-medium leading-snug">{f.title}</span>
                      <span className={cn(
                        "shrink-0 rounded-sm px-1.5 py-0.5 font-mono text-[9px] tracking-wide",
                        f.kind === "published" ? "bg-accent text-accent-fg" : f.kind === "auto" ? "bg-raised text-fg" : "text-subtle",
                      )}>
                        {f.kind === "published" ? "PUB" : f.kind === "auto" ? "AUTO" : "ARC"}
                      </span>
                    </span>
                    <span className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{f.body}</span>
                    <span className="mt-1.5 flex items-center gap-2 text-xs text-subtle">
                      <span className="font-mono tabular-nums">{f.date.slice(0, 10)}</span>
                      <span>{f.sourceLabel}</span>
                      <span className="capitalize">{String(f.type).replace("_", " ")}</span>
                    </span>
                    <span className="mt-2 flex flex-wrap gap-1">
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          reviewAlert(f.id, "confirmed", "human verify", f.confidence);
                          if (f.features && f.modelKlass) trainModel(f.features, f.modelKlass, true);
                        }}
                        className="rounded-md border border-border px-1.5 py-0.5 font-mono text-[10px] text-fg hover:bg-raised"
                      >
                        Confirm
                      </span>
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          reviewAlert(f.id, "rejected", "human reject", f.confidence);
                          if (f.features && f.modelKlass) trainModel(f.features, f.modelKlass, false);
                        }}
                        className="rounded-md border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted hover:bg-raised"
                      >
                        Reject
                      </span>
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenFlag?.(f);
                          setImagery("hires");
                        }}
                        className="rounded-md border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted hover:bg-raised"
                      >
                        Esri
                      </span>
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenFlag?.(f);
                          setImagery("gmaps");
                        }}
                        className="rounded-md border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted hover:bg-raised"
                      >
                        Google
                      </span>
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

function OrderToggle({ order, onChange }: { order: ListOrder; onChange: (o: ListOrder) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(order === "newest" ? "oldest" : "newest")}
      className="h-7 rounded-full border border-border px-2.5 font-mono text-[11px] text-fg"
      title="Toggle newest / oldest"
    >
      {order === "newest" ? "Newest first" : "Oldest first"}
    </button>
  );
}

function LookbookStrip() {
  const [tab, setTab] = useState<"patterns" | "datasets" | "satlab" | "geolocate">("patterns");
  return (
    <div className="mt-3 rounded-xl border border-border bg-surface/50 p-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <p className="mr-auto font-mono text-[10px] tracking-widest text-accent">LOOKBOOK</p>
        {(
          [
            ["patterns", "Patterns"],
            ["datasets", "Datasets"],
            ["satlab", "Sat lab"],
            ["geolocate", "Geolocate"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "h-7 rounded-md px-2 text-[10px]",
              tab === id ? "bg-accent text-accent-fg" : "text-muted hover:bg-raised",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "patterns" ? (
        <ul className="mt-2 max-h-48 space-y-2 overflow-y-auto">
          {LOOK_EXAMPLES.map((ex) => (
            <li key={ex.id} className="rounded-lg border border-border/80 bg-bg/40 p-2">
              <p className="text-xs font-medium text-fg">{ex.title}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-muted">{ex.pattern}</p>
              <ul className="mt-1 space-y-0.5 text-[10px] text-subtle">
                {ex.lookFor.map((line) => (
                  <li key={line}>· {line}</li>
                ))}
              </ul>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {ex.refs.map((r) => (
                  <a
                    key={r.href}
                    href={r.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[10px] text-accent hover:underline"
                  >
                    {r.label}
                  </a>
                ))}
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      {tab === "datasets" ? (
        <ul className="mt-2 max-h-48 space-y-2 overflow-y-auto">
          {LOOK_DATASETS.map((d) => (
            <li key={d.id} className="rounded-lg border border-border/80 bg-bg/40 p-2">
              <a
                href={d.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-fg hover:underline"
              >
                {d.name}
              </a>
              <p className="mt-0.5 text-[11px] leading-snug text-muted">{d.use}</p>
              <p className="mt-1 font-mono text-[10px] text-subtle">{d.license}</p>
            </li>
          ))}
        </ul>
      ) : null}
      {tab === "satlab" ? (
        <div className="mt-2 space-y-2">
          <p className="text-[11px] leading-snug text-muted">
            Integration map for{" "}
            <a href={SAT_IMAG_SOURCE} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
              sat-imag
            </a>
            : viewers and indices wired into Find; models stay Colab/offline.
          </p>
          <ul className="max-h-52 space-y-1.5 overflow-y-auto">
            {SAT_IMAG_CATALOG.map((e) => (
              <li key={e.id} className="rounded-lg border border-border/80 bg-bg/40 px-2 py-1.5">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <a
                    href={e.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-medium text-fg hover:underline"
                  >
                    {e.repo}
                  </a>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-subtle">
                    {e.wire} · {e.kind}
                  </span>
                </div>
                <p className="mt-0.5 text-[10px] leading-snug text-muted">{e.use}</p>
                {e.note ? <p className="mt-0.5 text-[10px] leading-snug text-subtle">{e.note}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {tab === "geolocate" ? (
        <ul className="mt-2 max-h-48 space-y-2 overflow-y-auto">
          {GEOLOCATE_CUES.map((c) => (
            <li key={c.id} className="rounded-lg border border-border/80 bg-bg/40 p-2">
              <p className="text-xs font-medium text-fg">{c.label}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-muted">{c.why}</p>
              <p className="mt-1 font-mono text-[10px] text-subtle">from {c.source}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function ImageryHuntCard({
  lat,
  lon,
  label,
  date,
  area,
  onFlyFirms,
}: {
  lat: number;
  lon: number;
  label: string;
  date: string;
  area: ReturnType<typeof packTileArea>;
  onFlyFirms?: () => void;
}) {
  const setImagery = useAppStore((s) => s.setImagery);
  const setFlyTarget = useAppStore((s) => s.setFlyTarget);
  const toggleLayer = useAppStore((s) => s.toggleLayer);
  const layers = useAppStore((s) => s.layers);
  const links = area.links.length ? area.links : imageryLinks(lat, lon, 14, date);
  const copernicus = links.find((l) => /copernicus/i.test(l.label)) ?? links[0];
  const landviewer =
    links.find((l) => /landviewer|eos/i.test(l.label)) ??
    imageryLinks(lat, lon, 14, date).find((l) => /landviewer/i.test(l.label));
  const worldview =
    links.find((l) => /worldview · viirs/i.test(l.label)) ??
    imageryLinks(lat, lon, 14, date).find((l) => /worldview · viirs/i.test(l.label));
  const bbox = padBbox(lat, lon, 0.06);
  const spectralChips = SPECTRAL_INDEX_CUES.filter((s) => s.eoLayerId);

  return (
    <div className="space-y-2 rounded-xl border border-accent/40 bg-accent/10 p-3">
      <div>
        <p className="font-mono text-[10px] tracking-widest text-accent">IMAGERY HUNT · {label}</p>
        <p className="mt-1 font-mono text-[11px] tabular-nums text-muted">
          {lat.toFixed(4)}, {lon.toFixed(4)}
        </p>
      </div>
      <BrowseFrame date={date} bbox={bbox} alt={`Satellite browse near ${label}`} />
      <div className="flex flex-wrap gap-1.5">
        {copernicus ? (
          <a
            href={copernicus.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3 text-xs font-medium text-accent-fg"
          >
            <Satellite className="size-3.5" />
            Latest in Copernicus Browser
          </a>
        ) : null}
        {landviewer ? (
          <a
            href={landviewer.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-accent/50 bg-bg/50 px-3 text-xs font-medium text-fg hover:bg-raised"
          >
            <ExternalLinkIcon />
            EOS LandViewer snapshot
          </a>
        ) : null}
        {worldview ? (
          <a
            href={worldview.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-accent/50 bg-bg/50 px-3 text-xs font-medium text-fg hover:bg-raised"
          >
            <ExternalLinkIcon />
            NASA Worldview
          </a>
        ) : null}
        {links
          .filter((l) => /EO Browser · (false color|NDVI)$/i.test(l.label))
          .map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-bg/40 px-2.5 text-xs text-fg hover:bg-raised"
            >
              {/false color/i.test(l.label) ? "False color (burn / scrape)" : "NDVI (clearing)"}
            </a>
          ))}
        <button
          type="button"
          className="h-9 rounded-lg border border-accent/40 bg-accent/10 px-2.5 text-xs text-fg hover:bg-accent/20"
          onClick={() => {
            setImagery("s2");
            setFlyTarget(inspectCam({ lat, lon, zoom: 13.6, label, date }));
          }}
        >
          Live S2 on map
        </button>
        <button
          type="button"
          className="h-9 rounded-lg border border-border px-2.5 text-xs text-fg hover:bg-raised"
          onClick={() => {
            setImagery("s2");
            if (!layers.firms) toggleLayer("firms");
            if (!layers.news) toggleLayer("news");
            onFlyFirms?.();
            setFlyTarget(inspectCam({ lat, lon, zoom: 13.6, label, date }));
          }}
        >
          FIRMS + news on map
        </button>
      </div>
      <div>
        <p className="font-mono text-[10px] tracking-wider text-muted">SPECTRAL · awesome-spectral-indices</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {spectralChips.map((s) => (
            <a
              key={s.id}
              href={spectralEoHref(lat, lon, 13, s.eoLayerId!)}
              target="_blank"
              rel="noopener noreferrer"
              title={`${s.long} · ${s.formula}`}
              className="inline-flex h-8 items-center rounded-md border border-border bg-bg/40 px-2 font-mono text-[10px] text-fg hover:bg-raised"
            >
              {s.short}
              <span className="ml-1 text-subtle">{s.domain}</span>
            </a>
          ))}
          <a
            href="https://custom-scripts.sentinel-hub.com/custom-scripts/sentinel-2/nbr/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center rounded-md border border-border bg-bg/40 px-2 font-mono text-[10px] text-muted hover:bg-raised hover:text-fg"
          >
            NBR script
          </a>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-1">
        {links.map((l) => (
          <a
            key={l.label}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-9 items-center justify-between rounded-lg border border-border bg-bg/40 px-2.5 text-xs hover:bg-raised"
          >
            {l.label}
            <ExternalLinkIcon />
          </a>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2 font-mono text-[10px] tabular-nums text-muted">
        <span>{area.firms.length} FIRMS ≤40 km</span>
        <span>{area.headlines.length} headlines</span>
        <span>{area.reports.length} archive</span>
      </div>
      {area.firms.length ? (
        <ul className="max-h-24 space-y-1 overflow-y-auto text-[11px] text-muted">
          {area.firms.slice(0, 5).map((f) => (
            <li key={f.id}>
              <button
                type="button"
                className="text-left hover:text-fg"
                onClick={() =>
                  setFlyTarget(inspectCam({ lat: f.lat, lon: f.lon, zoom: 14.2, label: `FIRMS FRP ${f.frp}` }))
                }
              >
                FRP {f.frp.toFixed(1)} · {f.klass} · {f.km.toFixed(1)} km · {f.acq}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[11px] text-subtle">No FIRMS in 40 km this window — still open Copernicus for a clear day.</p>
      )}
      {area.headlines.length ? (
        <ul className="max-h-28 space-y-1.5 overflow-y-auto">
          {area.headlines.slice(0, 6).map((h) => (
            <li key={h.id} className="text-xs leading-snug">
              {h.url ? (
                <a href={h.url} target="_blank" rel="noreferrer" className="text-fg hover:underline">
                  {h.title}
                </a>
              ) : (
                <span className="text-fg">{h.title}</span>
              )}
              <span className="mt-0.5 block font-mono text-[10px] text-subtle">
                {h.source}
                {h.km != null ? ` · ${h.km.toFixed(0)} km` : ""} · {h.why}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {area.reports.length ? (
        <ul className="max-h-24 space-y-1 overflow-y-auto text-[11px] text-muted">
          {area.reports.slice(0, 5).map((r) => (
            <li key={`${r.kind}-${r.id}`}>
              {r.sourceUrl ? (
                <a href={r.sourceUrl} target="_blank" rel="noreferrer" className="hover:text-fg hover:underline">
                  {r.title}
                </a>
              ) : (
                r.title
              )}{" "}
              · {r.kind} · {r.km.toFixed(1)} km
            </li>
          ))}
        </ul>
      ) : null}
      <div>
        <p className="font-mono text-[10px] tracking-wider text-muted">LOOK FOR · AfriMEOSINT-style cues</p>
        <ul className="mt-1 max-h-44 space-y-1.5 overflow-y-auto text-[11px] leading-snug text-muted">
          {LOOK_CUES.map((c) => (
            <li key={c.id} className="flex gap-1.5">
              <span className="mt-1.5 size-1 shrink-0 rounded-full bg-accent/70" aria-hidden />
              <span>
                <span className="text-fg">{c.label}</span>
                <span className="mt-0.5 block text-[10px] text-subtle">{c.why}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <p className="text-[11px] leading-snug text-subtle">
        You write the post. This desk finds the place, packs cues, and opens sat browsers — 10 m cannot ID cars or people.
      </p>
    </div>
  );
}

function ExternalLinkIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5 text-subtle" aria-hidden>
      <path
        fill="currentColor"
        d="M6.5 3a.75.75 0 0 0 0 1.5h3.69L3.22 11.47a.75.75 0 1 0 1.06 1.06L11.25 5.56V9.25a.75.75 0 0 0 1.5 0V3.75A.75.75 0 0 0 12 3H6.5Z"
      />
    </svg>
  );
}

function FindConfirmPanel({
  firms = [],
  news = null,
  gdelt = [],
  customReports = [],
  detections = [],
  onOpenDetect,
}: {
  firms?: import("@/lib/types").ThermalEvent[];
  news?: NewsFeed | null;
  gdelt?: import("@/lib/types").GdeltEvent[];
  customReports?: OsintReport[];
  detections?: DetectHit[];
  onOpenDetect?: (hit: DetectHit) => void;
}) {
  const date = useAppStore((s) => s.date);
  const setRightTab = useAppStore((s) => s.setRightTab);
  const [claim, setClaim] = useState("");
  const [guesses, setGuesses] = useState<PlaceGuess[]>([]);
  const [extraHits, setExtraHits] = useState<PlaceHit[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [picked, setPicked] = useState<{ name: string; lat: number; lon: number } | null>(null);

  const area = picked
    ? packTileArea({
        hit: { lat: picked.lat, lon: picked.lon, title: picked.name },
        firms,
        news,
        gdelt,
        customReports,
        date,
      })
    : null;

  const nearDet = picked
    ? detections
        .map((h) => ({ h, km: Math.hypot(h.lat - picked.lat, h.lon - picked.lon) * 111 }))
        .filter((x) => x.km <= 45)
        .sort((a, b) => a.km - b.km)
        .slice(0, 6)
    : [];

  async function runFind() {
    const text = claim.trim();
    if (!text) {
      setErr("Paste a claim, tweet, or place name");
      return;
    }
    setBusy(true);
    setErr(null);
    setExtraHits([]);
    try {
      const coord = parseCoord(text);
      if (coord) {
        const name = placeNear(coord.lat, coord.lon);
        setGuesses([{ name, lat: coord.lat, lon: coord.lon, precise: true, why: "Parsed coordinates" }]);
        pickPlace(name, coord.lat, coord.lon);
        return;
      }
      const local = guessPlacesFromClaim(text);
      setGuesses(local);
      if (local[0]) {
        pickPlace(local[0].name, local[0].lat, local[0].lon);
      } else {
        // Fall back to geocoder on the first line / whole paste
        const q = text.split(/[\n.!?]/)[0]!.trim().slice(0, 80) || text.slice(0, 80);
        const hits = await geocodePlacesClient(q);
        setExtraHits(hits.slice(0, 6));
        if (!hits.length) setErr("No place match — try a town name (Nyala, Gondar, El Fasher…)");
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Find failed");
    } finally {
      setBusy(false);
    }
  }

  function pickPlace(name: string, lat: number, lon: number) {
    setPicked({ name, lat, lon });
    // Defer map/layer updates so we don't setState in a parent while this panel is still committing.
    queueMicrotask(() => {
      const st = useAppStore.getState();
      st.setImagery("s2");
      if (!st.layers.firms) st.toggleLayer("firms");
      if (!st.layers.news) st.toggleLayer("news");
      st.setFlyTarget(inspectCam({ lat, lon, zoom: 12.8, label: name, date }));
    });
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-4 pt-2">
      <p className="text-[11px] leading-snug text-subtle">
        Paste a report or social claim. The desk pulls place names, flies the map, packs nearby FIRMS / news / archive, and opens the newest sat browsers — you write the post. Cues below mirror what public East Africa OSINT accounts (e.g. @AfriMEOSINT) tend to confirm on imagery.
      </p>
      <LookbookStrip />
      <label className="mt-3 block">
        <span className="font-mono text-[10px] tracking-wider text-muted">CLAIM OR PLACE</span>
        <textarea
          value={claim}
          onChange={(e) => setClaim(e.target.value)}
          rows={4}
          placeholder="e.g. RSF convoy west of Nyala last night / fighting near El Fasher / 13.45, 22.44"
          className="mt-1 w-full resize-y rounded-lg border border-border bg-raised px-3 py-2 text-sm text-fg placeholder:text-subtle"
        />
      </label>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <button
          type="button"
          disabled={busy}
          onClick={() => void runFind()}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3 text-xs font-medium text-accent-fg disabled:opacity-60"
        >
          <Search className="size-3.5" />
          {busy ? "Hunting…" : "Find place + imagery"}
        </button>
        {picked ? (
          <button
            type="button"
            className="h-9 rounded-lg border border-border px-2.5 text-xs text-muted hover:text-fg"
            onClick={() => {
              setPicked(null);
              setGuesses([]);
              setExtraHits([]);
              setErr(null);
            }}
          >
            Clear
          </button>
        ) : null}
      </div>
      {err ? <p className="mt-2 text-[11px] text-damage">{err}</p> : null}

      {guesses.length > 1 ? (
        <ul className="mt-3 space-y-1">
          <li className="font-mono text-[10px] tracking-wider text-muted">MATCHED PLACES</li>
          {guesses.map((g) => (
            <li key={`${g.name}-${g.lat}`}>
              <button
                type="button"
                onClick={() => pickPlace(g.name, g.lat, g.lon)}
                className={cn(
                  "w-full rounded-lg border px-3 py-2 text-left text-sm",
                  picked?.name === g.name ? "border-accent bg-accent/15" : "border-border hover:bg-raised",
                )}
              >
                <span className="font-medium">{g.name}</span>
                <span className="mt-0.5 block font-mono text-[10px] text-subtle">
                  {g.why}
                  {!g.precise ? " · coarse" : ""}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {extraHits.length ? (
        <ul className="mt-3 space-y-1">
          <li className="font-mono text-[10px] tracking-wider text-muted">GEOCODER</li>
          {extraHits.map((h) => (
            <li key={h.id}>
              <button
                type="button"
                onClick={() => pickPlace(h.name, h.lat, h.lon)}
                className="w-full rounded-lg border border-border px-3 py-2 text-left text-sm hover:bg-raised"
              >
                <span className="font-medium">{h.name}</span>
                <span className="mt-0.5 block font-mono text-[10px] text-subtle">{h.label}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {picked && area ? (
        <div className="mt-3">
          <ImageryHuntCard lat={picked.lat} lon={picked.lon} label={picked.name} date={date} area={area} />
        </div>
      ) : null}

      <div className="mt-4 border-t border-border pt-3">
        <p className="mb-2 font-mono text-[10px] tracking-wider text-muted">SUDAN IMAGERY PIPELINE</p>
        <OrbitPipeline claim={claim} pin={picked} />
      </div>

      {nearDet.length ? (
        <div className="mt-3">
          <p className="font-mono text-[10px] tracking-wider text-muted">NEARBY DET FLAGS</p>
          <ul className="mt-1 space-y-1">
            {nearDet.map(({ h, km }) => (
              <li key={h.id}>
                <button
                  type="button"
                  className="w-full rounded-lg border border-border px-3 py-2 text-left text-xs hover:bg-raised"
                  onClick={() => {
                    onOpenDetect?.(h);
                    setRightTab("tiles");
                  }}
                >
                  <span className="font-medium text-fg">{h.title}</span>
                  <span className="mt-0.5 block font-mono text-[10px] text-subtle">
                    {km.toFixed(1)} km · {DETECT_KLASS[h.klass]?.label ?? h.klass}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function FlaggedTilesPanel({
  detections,
  detecting,
  onOpen,
  firms = [],
  news = null,
  gdelt = [],
  customReports = [],
}: {
  detections: DetectHit[];
  detecting: boolean;
  onOpen: (hit: DetectHit) => void;
  firms?: import("@/lib/types").ThermalEvent[];
  news?: NewsFeed | null;
  gdelt?: import("@/lib/types").GdeltEvent[];
  customReports?: OsintReport[];
}) {
  const lastSweepAt = useAppStore((s) => s.lastSweepAt);
  const focusedDetectId = useAppStore((s) => s.focusedDetectId);
  const focusedBoxId = useAppStore((s) => s.focusedBoxId);
  const boxes = useVisibleBoxes();
  const listOrder = useAppStore((s) => s.listOrder);
  const setListOrder = useAppStore((s) => s.setListOrder);
  const setFocusedDetect = useAppStore((s) => s.setFocusedDetect);
  const toggleLayer = useAppStore((s) => s.toggleLayer);
  const layers = useAppStore((s) => s.layers);
  const date = useAppStore((s) => s.date);
  const setRightTab = useAppStore((s) => s.setRightTab);

  const flags = detectToFlags(detections);
  const byId = new Map(detections.map((h) => [h.id, h]));
  const focusedBox = boxes.find((b) => b.id === focusedBoxId) ?? null;
  let rows = flags
    .map((f) => {
      const hitId = f.id.startsWith("flag-") ? f.id.slice("flag-".length) : f.id;
      return { flag: f, hit: byId.get(hitId) };
    })
    .filter((r): r is { flag: Flag; hit: DetectHit } => Boolean(r.hit));
  if (focusedBox) {
    rows = rows.filter(
      ({ hit }) =>
        hit.lon >= focusedBox.west &&
        hit.lon <= focusedBox.east &&
        hit.lat >= focusedBox.south &&
        hit.lat <= focusedBox.north,
    );
  }
  if (listOrder === "oldest") rows = [...rows].reverse();

  const focusedHit = focusedDetectId ? byId.get(focusedDetectId) ?? null : null;
  const area = focusedHit
    ? packTileArea({ hit: focusedHit, firms, news, gdelt, customReports, date })
    : null;

  useEffect(() => {
    if (!focusedDetectId) return;
    const el = document.getElementById(`tile-row-${focusedDetectId}`);
    el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [focusedDetectId, rows.length]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="space-y-1.5 px-3 pt-2">
        <p className="text-[11px] leading-snug text-subtle">
          DET flags pads that might be something. Click to zoom — confirm cues pack nearby FIRMS, headlines, and archive, then open Copernicus for the latest clear pass. You write the post.
        </p>
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-wide text-muted">
          <span className={cn(detecting && "text-accent")}>{detecting ? "Sweep running…" : "Sweep idle"}</span>
          <span>·</span>
          <span>{rows.length} flagged</span>
          {lastSweepAt ? (
            <>
              <span>·</span>
              <span>Updated {lastSweepAt.slice(0, 16).replace("T", " ")}Z</span>
            </>
          ) : null}
          {focusedBox ? (
            <>
              <span>·</span>
              <span className="text-accent">In {focusedBox.name}</span>
            </>
          ) : null}
          <OrderToggle order={listOrder} onChange={setListOrder} />
          <button
            type="button"
            className="rounded-md border border-border px-1.5 py-0.5 text-[10px] text-muted hover:text-fg"
            onClick={() => setRightTab("find")}
          >
            Paste a claim → Find
          </button>
        </div>
      </div>

      {focusedHit && area ? (
        <div className="mx-3 mt-2 shrink-0">
          <div className="mb-2">
            <p className="text-sm font-medium leading-snug">{focusedHit.title}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">
              {DETECT_KLASS[focusedHit.klass]?.label ?? focusedHit.klass} · c{focusedHit.confidence}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">{focusedHit.explain || focusedHit.body}</p>
            <button
              type="button"
              className="mt-1 text-[10px] text-muted hover:text-fg"
              onClick={() => setFocusedDetect(null)}
            >
              Clear focus
            </button>
          </div>
          <ImageryHuntCard
            lat={focusedHit.lat}
            lon={focusedHit.lon}
            label={area.placeLabel}
            date={focusedHit.date || date}
            area={area}
            onFlyFirms={() => {
              if (!layers.firms) toggleLayer("firms");
              if (!layers.news) toggleLayer("news");
              onOpen(focusedHit);
            }}
          />
        </div>
      ) : null}

      <ul className="mt-2 flex-1 overflow-y-auto px-3 pb-3">
        {rows.length === 0 ? (
          <li className="rounded-xl border border-border bg-surface/40 p-3 text-sm text-muted">
            {detecting
              ? "Waiting for the first flagged tiles from this sweep…"
              : focusedBox
                ? `No flagged tiles inside ${focusedBox.name} yet. Turn DET on or wait for the next cycle.`
                : "No flagged tiles yet. Keep DET on — the desk re-sweeps about every 75 seconds. Or open Find and paste a claim."}
          </li>
        ) : (
          rows.map(({ flag, hit }) => {
            const active = focusedDetectId === hit.id;
            return (
              <li key={hit.id} id={`tile-row-${hit.id}`}>
                <button
                  type="button"
                  onClick={() => {
                    setFocusedDetect(hit.id);
                    onOpen(hit);
                  }}
                  className={cn(
                    "mb-1.5 w-full rounded-xl border p-3 text-left transition-colors",
                    active
                      ? "border-accent bg-accent/15"
                      : "border-border bg-surface/60 hover:bg-raised",
                  )}
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="font-medium leading-snug">{flag.title}</span>
                    <span className="shrink-0 rounded-sm bg-raised px-1.5 py-0.5 font-mono text-[9px] tracking-wide text-fg">
                      {hit.id.startsWith("det-scan-") ? "TILE" : "CHIP"}
                    </span>
                  </span>
                  <span className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{flag.body}</span>
                  <span className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-subtle">
                    <span className="font-mono tabular-nums">{hit.date}</span>
                    <span>{flag.sourceLabel}</span>
                    <span className="capitalize">{String(flag.type).replace("_", " ")}</span>
                    <span>c{hit.confidence}</span>
                    <span className="font-mono tabular-nums">
                      {hit.lat.toFixed(3)}, {hit.lon.toFixed(3)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}

function ChangeLogList() {
  const rows = useAppStore((s) => s.changeLog);
  const lastSweepAt = useAppStore((s) => s.lastSweepAt);
  const listOrder = useAppStore((s) => s.listOrder);
  const setListOrder = useAppStore((s) => s.setListOrder);
  const setFlyTarget = useAppStore((s) => s.setFlyTarget);
  const [fam, setFam] = useState<"all" | "vehicles" | "flight" | "corridor" | "damage" | "morphology" | "thermal" | "reporting">("all");
  const filtered = fam === "all" ? rows : rows.filter((e) => e.families.includes(fam));
  const shown = listOrder === "newest" ? filtered : [...filtered].reverse();
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <p className="px-4 pt-2 text-[11px] leading-snug text-subtle">
        {shown.length} records · {listOrder === "newest" ? "newest" : "oldest"} first. Public archive, not live occupancy.
        {lastSweepAt ? ` Sweep ${lastSweepAt.slice(0, 16).replace("T", " ")}Z.` : ""}
      </p>
      <div className="flex flex-wrap gap-1 px-3 pt-2">
        <OrderToggle order={listOrder} onChange={setListOrder} />
        {(["all", "vehicles", "flight", "corridor", "morphology", "damage", "thermal", "reporting"] as const).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setFam(id)}
            className={cn(
              "h-7 rounded-full border px-2 text-[11px]",
              fam === id ? "border-accent bg-accent text-accent-fg" : "border-border text-muted",
            )}
          >
            {id === "all" ? "All" : id === "flight" ? "Air / cargo" : id === "vehicles" ? "Vehicles" : id === "corridor" ? "Movement" : id === "reporting" ? "News / OSINT" : id}
          </button>
        ))}
      </div>
      <ul className="flex-1 overflow-y-auto px-3 py-2">
        {shown.map((e) => (
          <li key={e.id}>
            <button
              type="button"
              onClick={() => {
                setFlyTarget({
                  lat: e.lat,
                  lon: e.lon,
                  zoom: 15.2,
                  label: e.title,
                  inspect: true,
                  date: e.firstSeen.slice(0, 10),
                });
              }}
              className="mb-1.5 w-full rounded-xl border border-border bg-surface/60 p-3 text-left hover:bg-raised"
            >
              <span className="font-mono text-[10px] tabular-nums text-subtle">{e.firstSeen.slice(0, 10)}</span>
              <span className="mt-0.5 block font-medium leading-snug">{e.title}</span>
              <span className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{e.body}</span>
              <span className="mt-1.5 flex flex-wrap gap-1 text-[10px] uppercase tracking-wide text-subtle">
                <span>{e.source}</span>
                {e.negative ? <span className="text-civilian">negative</span> : null}
                {e.families.map((f) => (
                  <span key={f}>{f}</span>
                ))}
                {e.siteName ? <span>{e.siteName}</span> : null}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AuditLogPanel() {
  const audit = useAppStore((s) => s.audit);
  return (
    <div className="flex h-full flex-col overflow-y-auto p-3">
      <h2 className="text-xs font-medium uppercase tracking-wider text-subtle">Audit log</h2>
      <p className="mt-1 text-[11px] leading-snug text-subtle">
        Party labels, review clicks, watch-box edits, and evidence archives. Who / when / why. Local analyst id until desk sign-in.
      </p>
      {audit.length === 0 ? (
        <p className="mt-4 text-sm text-muted">No audit rows yet. Change a party label or confirm a flag to open the trail.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {audit.map((a) => (
            <li key={a.id} className="rounded-xl border border-border bg-raised/40 px-3 py-2">
              <p className="font-mono text-[10px] tabular-nums text-subtle">
                {formatUtc(a.at)} · {a.actor}
              </p>
              <p className="mt-0.5 text-sm font-medium">{a.action}</p>
              <p className="text-xs text-muted">
                {a.target} — {a.reason}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SiteDetail({
  site, party, obs, flights, onClose, overrideParty,
}: {
  site: (typeof SITES)[number];
  party: Party;
  obs: typeof OBSERVATIONS;
  flights: FlightEvent[];
  onClose: () => void;
  overrideParty: (id: string, p: Party, reason: string) => void;
}) {
  const date = useAppStore((s) => s.date);
  const compareDate = useAppStore((s) => s.compareDate);
  const swipeOn = useAppStore((s) => s.swipeOn);
  const setSwipeOn = useAppStore((s) => s.setSwipeOn);
  const requestYardsZoom = useAppStore((s) => s.requestYardsZoom);
  const bbox = padBbox(site.lat, site.lon, 0.08);
  const [reason, setReason] = useState("");
  const [copied, setCopied] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [archiveNote, setArchiveNote] = useState<string | null>(null);
  const coords = `${site.lat.toFixed(5)}, ${site.lon.toFixed(5)}`;

  return (
    <div className="flex h-full flex-col overflow-y-auto p-4">
      <div className="mb-2 flex items-center justify-between">
        <button type="button" className="text-xs text-muted hover:text-fg" onClick={onClose}>Close</button>
        <ConfidencePips value={site.confidence} />
      </div>
      <h2 className="font-display text-2xl font-medium leading-snug tracking-tight">{site.name}</h2>
      <p className="mt-1 text-xs text-subtle">{site.kind} · {site.admin1} / {site.admin2} · {site.status}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Badge className={PARTY_TONE[party]}>{PARTY_LABEL[party]}</Badge>
        <button
          type="button"
          className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-muted hover:text-fg"
          onClick={async () => {
            const ok = await copyText(coords);
            if (ok) {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1200);
            }
          }}
        >
          <Copy className="size-3" />
          {copied ? "Copied" : coords}
        </button>
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {imageryLinks(site.lat, site.lon).map((l) => (
          <a
            key={l.label}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            className="h-8 rounded-full border border-border px-2.5 text-[11px] leading-8 text-muted hover:text-fg"
          >
            {l.label}
          </a>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-1.5">
        <Button size="sm" onClick={() => requestYardsZoom()}>
          <Focus className="size-3.5" /> Zoom to yards
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setSwipeOn(!swipeOn)}>
          {swipeOn ? "Hide compare" : "Before / after"}
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="col-span-2"
          disabled={archiving}
          onClick={() => {
            setArchiving(true);
            setArchiveNote(null);
            void archiveSiteScene({ siteId: site.id, date, compareDate })
              .then((b) => setArchiveNote(`Archived ${b.id} · JSON + HTML downloaded`))
              .catch((e) => setArchiveNote(e instanceof Error ? e.message : "Archive failed"))
              .finally(() => setArchiving(false));
          }}
        >
          <Download className="size-3.5" /> {archiving ? "Archiving…" : "Screenshot + archive"}
        </Button>
      </div>
      {archiveNote ? <p className="mt-1 text-[11px] text-accent">{archiveNote}</p> : null}

      <div className="mt-3">
        {swipeOn ? (
          <SwipeCompare date={date} compareDate={compareDate} lat={site.lat} lon={site.lon} name={site.name} />
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <figure>
              <BrowseFrame date={compareDate} bbox={bbox} alt={`${site.name} on ${compareDate}`} />
              <figcaption className="mt-1 font-mono text-xs text-subtle">{compareDate}</figcaption>
            </figure>
            <figure>
              <BrowseFrame date={date} bbox={bbox} alt={`${site.name} on ${date}`} />
              <figcaption className="mt-1 font-mono text-xs text-subtle">{date}</figcaption>
            </figure>
          </div>
        )}
      </div>

      <p className="mt-3 text-sm leading-relaxed text-muted">{site.notes}</p>
      <p className="mt-2 rounded-lg border border-border bg-raised p-2 text-xs leading-relaxed text-muted">
        Civilian baseline: {site.civilianBaseline}
      </p>
      <h3 className="mt-4 text-xs font-medium uppercase tracking-wider text-subtle">Party assessment</h3>
      <p className="mt-1 text-xs text-subtle">Changing a party label writes an audit row. Reason required.</p>
      <div className="mt-2 flex flex-wrap gap-1">
        {(["saf", "rsf", "mixed", "other_armed", "civilian", "unknown"] as const).map((p) => (
          <button
            key={p}
            type="button"
            className={cn("h-8 rounded-full border px-2.5 text-xs", party === p ? "border-accent bg-accent text-accent-fg" : "border-border")}
            onClick={() => {
              const r = reason.trim();
              if (!r || r.startsWith("State why")) {
                setReason("");
                return;
              }
              overrideParty(site.id, p, r);
            }}
          >
            {PARTY_LABEL[p]}
          </button>
        ))}
      </div>
      <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why this party label?" className="mt-2 h-10 w-full rounded-lg border border-border bg-raised px-2 text-sm" />
      <h3 className="mt-4 text-xs font-medium uppercase tracking-wider text-subtle">Forced questions (airlift)</h3>
      <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-muted">
        <li>Where did the aircraft arrive? — unknown unless a ground event is in ADS-B or a clear scene.</li>
        <li>What ground vehicles met it? — not visible at 10 m unless a later scene shows them.</li>
        <li>Where did those vehicles go? — do not invent an answer if the next image is cloudy.</li>
      </ul>
      <h3 className="mt-4 text-xs font-medium uppercase tracking-wider text-subtle">Timeline</h3>
      <ol className="mt-2 space-y-2">
        {obs.map((o) => (
          <li key={o.id} className="rounded-xl border border-border p-2">
            <p className="font-mono text-xs text-subtle">{formatUtc(o.datetime)} · {o.sensor} · cloud {o.cloudPct}%</p>
            <p className="mt-1 text-sm leading-relaxed">{o.notes}</p>
            <p className="mt-1 text-xs text-subtle">scene {o.sceneId}</p>
          </li>
        ))}
        {obs.length === 0 ? <li className="text-sm text-muted">No archived observations yet.</li> : null}
      </ol>
      {flights.length > 0 ? (
        <>
          <h3 className="mt-4 text-xs font-medium uppercase tracking-wider text-subtle">Nearby airframes</h3>
          <ul className="mt-2 space-y-1 text-xs">
            {flights.slice(0, 5).map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-2 rounded-lg border border-border px-2 py-1.5">
                <span>{f.typeCode} · {f.hex} · {f.category} · {f.operator || "unknown"}</span>
                <button
                  type="button"
                  className="shrink-0 text-[10px] uppercase tracking-wide text-accent hover:underline"
                  onClick={() => {
                    void archiveFlight({ flight: f }).catch(() => undefined);
                  }}
                >
                  Archive
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <h3 className="mt-4 text-xs font-medium uppercase tracking-wider text-subtle">Corroboration</h3>
      <ul className="mt-1 space-y-1 text-xs text-muted">
        {CITATIONS.slice(0, 3).map((c) => (
          <li key={c.id}><a href={c.url} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">{c.publisher}: {c.title}</a></li>
        ))}
      </ul>
    </div>
  );
}

export function SwipeCompare({ date, compareDate, lat, lon, name }: { date: string; compareDate: string; lat: number; lon: number; name: string }) {
  const [pct, setPct] = useState(50);
  const bbox = padBbox(lat, lon, 0.1);
  const imagery = useAppStore((s) => s.imagery);
  const layer =
    imagery === "s2"
      ? "HLS_S30_Nadir_BRDF_Adjusted_Reflectance"
      : "VIIRS_NOAA20_CorrectedReflectance_TrueColor";
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-bg">
      <p className="px-2 py-1.5 text-xs text-muted">Before / after · {name}</p>
      <div className="relative aspect-[4/3]">
        <img src={snapshotUrl(compareDate, bbox, layer)} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <img src={snapshotUrl(date, bbox, layer)} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: `inset(0 0 0 ${pct}%)` }} />
        <input type="range" min={0} max={100} value={pct} onChange={(e) => setPct(Number(e.target.value))} className="absolute inset-x-2 bottom-2" aria-label="Swipe compare" />
      </div>
      <div className="flex justify-between px-2 py-1 font-mono text-[10px] text-subtle">
        <span>{compareDate}</span>
        <span>{date}</span>
      </div>
    </div>
  );
}
