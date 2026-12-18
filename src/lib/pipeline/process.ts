import { siteById, type WatchSite } from "@/data/sudan-watchlist";
import { readWindow, type BandCube } from "./cog.ts";
import { rejectFind } from "./false-positives.ts";
import {
  markConfirmed,
  markNoChange,
  outputAllowed,
  scheduleNextCheck,
  transition,
} from "./queue.ts";
import {
  changeCues,
  packRgbBase64,
  renderRgb,
  ruleTriage,
  sharedStretch,
  swirKeys,
  trueColorKeys,
} from "./render.ts";
import { cropQuality } from "./scl.ts";
import { pickBeforeAfter, pickHistory, searchScenes, type StacScene } from "./stac.ts";
import type {
  PendingImageryItem,
  ProcessResult,
  RenderedCrop,
  SiteCooldown,
} from "./types.ts";
import { addDaysISO } from "./geo.ts";

function toCrop(cube: BandCube, tc: Uint8Array, swir: Uint8Array): RenderedCrop {
  const q = cropQuality(cube.SCL);
  return {
    sceneId: cube.scene.id,
    datetime: cube.scene.datetime,
    cloud: cube.scene.cloud,
    tile: cube.scene.tile,
    width: cube.width,
    height: cube.height,
    trueColor: packRgbBase64(tc),
    swir: packRgbBase64(swir),
    badPct: q.badPct,
    usable: q.usable,
  };
}

async function loadAndRender(
  scenes: StacScene[],
  lat: number,
  lon: number,
  halfM: number,
  signal?: AbortSignal,
): Promise<{ cubes: BandCube[]; crops: RenderedCrop[] }> {
  const cubes: BandCube[] = [];
  for (const s of scenes) {
    cubes.push(await readWindow(s, lat, lon, halfM, signal));
  }
  const tcStretch = sharedStretch(cubes, trueColorKeys());
  const swirStretch = sharedStretch(cubes, swirKeys());
  const crops = cubes.map((c) =>
    toCrop(
      c,
      renderRgb(c, trueColorKeys(), tcStretch.lo, tcStretch.hi, 0.8),
      renderRgb(c, swirKeys(), swirStretch.lo, swirStretch.hi, 1),
    ),
  );
  return { cubes, crops };
}

export async function processQueueItem(
  item: PendingImageryItem,
  cooldown: SiteCooldown,
  signal?: AbortSignal,
): Promise<{ result: ProcessResult; item: PendingImageryItem; cooldown: SiteCooldown }> {
  const site: WatchSite | undefined = siteById(item.siteId);
  const halfM = item.halfSizeM;
  const start = addDaysISO(item.eventDate, -40);
  const end = addDaysISO(item.eventDate, 45) + "T23:59:59Z";

  let working = transition(item, { status: "processing", attempts: item.attempts + 1 });

  const scenes = await searchScenes(item.lon, item.lat, `${start}T00:00:00Z`, end, 75, signal);
  const { before, after } = pickBeforeAfter(scenes, item.eventDate);

  if (!after) {
    working = scheduleNextCheck(
      transition(working, {
        status: "waiting_for_after",
        notes: "No after scene in catalogue yet",
      }),
      24,
    );
    return {
      result: { itemId: item.id, status: working.status, reason: "waiting_no_after_scene" },
      item: working,
      cooldown,
    };
  }

  if (
    item.latestCheckedSceneDate &&
    after.date <= item.latestCheckedSceneDate &&
    item.status === "waiting_for_after"
  ) {
    working = scheduleNextCheck(working, 24);
    return {
      result: { itemId: item.id, status: working.status, reason: "no_newer_scene" },
      item: working,
      cooldown,
    };
  }

  if (!before) {
    working = scheduleNextCheck(
      transition(working, {
        beforeSceneId: null,
        notes: "No before scene — waiting for longer archive window",
        latestCheckedSceneId: after.id,
        latestCheckedSceneDate: after.date,
      }),
      24,
    );
    return {
      result: { itemId: item.id, status: working.status, reason: "waiting_no_before_scene" },
      item: working,
      cooldown,
    };
  }

  const historyScenes = pickHistory(scenes, before, after, 2);
  const { cubes, crops } = await loadAndRender(
    [before, after, ...historyScenes],
    item.lat,
    item.lon,
    halfM,
    signal,
  );

  const beforeCrop = crops[0]!;
  const afterCrop = crops[1]!;
  const historyCrops = crops.slice(2);

  working = transition(working, {
    beforeSceneId: before.id,
    beforeSceneDate: before.date,
    latestCheckedSceneId: after.id,
    latestCheckedSceneDate: after.date,
  });

  if (!afterCrop.usable) {
    working = scheduleNextCheck(
      transition(working, { notes: `After crop cloudy (bad ${afterCrop.badPct}%)` }),
      24,
    );
    return {
      result: {
        itemId: item.id,
        status: working.status,
        reason: "after_crop_cloudy",
        before: beforeCrop,
        after: afterCrop,
        history: historyCrops,
      },
      item: working,
      cooldown,
    };
  }
  if (!beforeCrop.usable) {
    working = scheduleNextCheck(
      transition(working, { notes: `Before crop cloudy (bad ${beforeCrop.badPct}%)` }),
      24,
    );
    return {
      result: {
        itemId: item.id,
        status: working.status,
        reason: "before_crop_cloudy",
        before: beforeCrop,
        after: afterCrop,
        history: historyCrops,
      },
      item: working,
      cooldown,
    };
  }

  const cues = changeCues(cubes[0]!, cubes[1]!);
  const triage = ruleTriage(cues, item.eventType, item.lead.textExcerpt);
  const month = Number(after.date.slice(5, 7));
  const reject = triage.find
    ? rejectFind(triage.category, {
        lat: item.lat,
        lon: item.lon,
        eventType: item.eventType,
        leadText: item.lead.textExcerpt,
        nearWatchlist: true,
        siteKind: site?.kind,
        month,
        cuesCount: cues.length,
        geometricHint: cues.length > 0,
      })
    : "no_visible_change";

  if (!triage.find || reject) {
    working = markNoChange(
      transition(working, {
        notes: reject === "no_visible_change" || !triage.find ? "no visible change" : `rejected:${reject}`,
      }),
    );
    return {
      result: {
        itemId: item.id,
        status: working.status,
        reason: reject || "no_visible_change",
        before: beforeCrop,
        after: afterCrop,
        history: historyCrops,
        cues,
      },
      item: working,
      cooldown,
    };
  }

  if (!outputAllowed(working, cooldown)) {
    working = scheduleNextCheck(
      transition(working, {
        notes: `find held for site cooldown · ${triage.category}`,
      }),
      48,
    );
    return {
      result: {
        itemId: item.id,
        status: working.status,
        reason: "cooldown_hold",
        before: beforeCrop,
        after: afterCrop,
        history: historyCrops,
        cues,
        find: {
          category: triage.category,
          whatChanged: triage.whatChanged,
          confidence: triage.confidence,
          sceneBefore: before.id,
          sceneAfter: after.id,
        },
      },
      item: working,
      cooldown,
    };
  }

  const find = {
    category: triage.category,
    whatChanged: triage.whatChanged,
    confidence: triage.confidence,
    firstVisibleDate: after.date,
    sceneBefore: before.id,
    sceneAfter: after.id,
  };
  const marked = markConfirmed(working, find, cooldown);
  return {
    result: {
      itemId: item.id,
      status: "confirmed",
      reason: "visible_change",
      before: beforeCrop,
      after: afterCrop,
      history: historyCrops,
      cues,
      find,
    },
    item: marked.item,
    cooldown: marked.cooldown,
  };
}

/** One-shot pin scan (claim → place) using the same SWIR/dNBR path. */
export async function scanPinPipeline(input: {
  lat: number;
  lon: number;
  eventDate: string;
  halfSizeM?: number;
  leadText?: string;
  eventType?: PendingImageryItem["eventType"];
}): Promise<ProcessResult> {
  const draft: PendingImageryItem = {
    id: "ad_hoc",
    siteId: "ad-hoc",
    siteName: `${input.lat.toFixed(3)}, ${input.lon.toFixed(3)}`,
    lat: input.lat,
    lon: input.lon,
    halfSizeM: input.halfSizeM ?? 3000,
    eventType: input.eventType ?? "other",
    eventDate: input.eventDate,
    lead: {
      source: "claim",
      textExcerpt: input.leadText ?? "",
      reportedAt: new Date().toISOString(),
    },
    beforeSceneId: null,
    beforeSceneDate: null,
    latestCheckedSceneId: null,
    latestCheckedSceneDate: null,
    clearAfterPasses: 0,
    attempts: 0,
    status: "queued",
    nextCheckAt: new Date().toISOString(),
    expiresAt: addDaysISO(input.eventDate, 30) + "T00:00:00Z",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    notes: "",
  };
  const { result } = await processQueueItem(draft, { schema: "site_cooldown/v1", sites: {} });
  return result;
}
