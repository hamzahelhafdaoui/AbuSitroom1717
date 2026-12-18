import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cropQuality, SCL_BAD } from "./scl.ts";
import {
  createQueueItem,
  dueItems,
  emptyCooldown,
  emptySeen,
  enqueueLead,
  expireStale,
  markConfirmed,
  markNoChange,
  scheduleNextCheck,
  transition,
} from "./queue.ts";
import { rejectFind } from "./false-positives-pure.ts";
import { clusterHotspots, filterFirmsRows, type FirmsHotspot } from "./firms-pure.ts";

describe("SCL crop quality", () => {
  it("accepts a clear crop even when scene cloud would be high", () => {
    const scl = new Uint8Array(100).fill(5); // bare soil
    // sprinkle a few cloud pixels (<10%)
    for (let i = 0; i < 5; i++) scl[i] = 9;
    const q = cropQuality(scl);
    assert.equal(q.usable, true);
    assert.ok(q.badPct < 10);
  });

  it("rejects cloudy crop", () => {
    const scl = new Uint8Array(100).fill(9);
    const q = cropQuality(scl);
    assert.equal(q.usable, false);
    assert.ok(q.badPct > 50);
  });

  it("treats listed classes as bad", () => {
    for (const c of [0, 1, 3, 8, 9, 10]) assert.ok(SCL_BAD.has(c));
    assert.ok(!SCL_BAD.has(4));
    assert.ok(!SCL_BAD.has(5));
  });
});

describe("pending imagery queue", () => {
  it("transitions queued → waiting → processing → confirmed", () => {
    const item = createQueueItem({
      siteId: "nyala-airport",
      siteName: "Nyala Airport",
      lat: 12.05,
      lon: 24.95,
      eventType: "strike",
      eventDate: "2026-12-11",
      lead: { source: "claim", textExcerpt: "strike at Nyala", reportedAt: "2026-12-11T14:00:00Z" },
    });
    assert.equal(item.status, "queued");
    let cur = transition(item, { status: "waiting_for_after" });
    assert.equal(cur.status, "waiting_for_after");
    cur = transition(cur, { status: "processing" });
    const { item: confirmed, cooldown } = markConfirmed(
      cur,
      { category: "strike damage", whatChanged: "scorch on apron", confidence: 2 },
      emptyCooldown(),
    );
    assert.equal(confirmed.status, "confirmed");
    assert.ok(cooldown.sites["nyala-airport"]);
  });

  it("closes no_change after 2 clear passes", () => {
    let item = createQueueItem({
      siteId: "nyala-airport",
      siteName: "Nyala",
      lat: 12,
      lon: 25,
      eventType: "strike",
      eventDate: "2026-12-01",
      lead: { source: "claim", textExcerpt: "x", reportedAt: "2026-12-01T00:00:00Z" },
    });
    item = markNoChange(item);
    assert.equal(item.status, "waiting_for_after");
    assert.equal(item.clearAfterPasses, 1);
    item = markNoChange(item);
    assert.equal(item.status, "no_change");
  });

  it("expires past expires_at", () => {
    const item = createQueueItem({
      siteId: "nyala-airport",
      siteName: "Nyala",
      lat: 12,
      lon: 25,
      eventType: "strike",
      eventDate: "2020-01-01",
      lead: { source: "claim", textExcerpt: "x", reportedAt: "2020-01-01T00:00:00Z" },
    });
    item.expiresAt = "2020-02-01T00:00:00Z";
    const [out] = expireStale([item], new Date("2026-12-18T00:00:00Z"));
    assert.equal(out!.status, "expired");
  });

  it("dedupes seen posts and merges same site ±2d", () => {
    const a = createQueueItem({
      siteId: "nyala-airport",
      siteName: "Nyala",
      lat: 12,
      lon: 25,
      eventType: "strike",
      eventDate: "2026-12-11",
      lead: {
        source: "x",
        postId: "111",
        textExcerpt: "a",
        reportedAt: "2026-12-11T00:00:00Z",
      },
    });
    let { items, seen } = enqueueLead([], emptySeen(), emptyCooldown(), a);
    assert.equal(items.length, 1);
    const again = enqueueLead(
      items,
      seen,
      emptyCooldown(),
      createQueueItem({
        siteId: "nyala-airport",
        siteName: "Nyala",
        lat: 12,
        lon: 25,
        eventType: "strike",
        eventDate: "2026-12-11",
        lead: {
          source: "x",
          postId: "111",
          textExcerpt: "a",
          reportedAt: "2026-12-11T00:00:00Z",
        },
      }),
    );
    assert.equal(again.reason, "already_seen_post");
    const merged = enqueueLead(
      items,
      again.seen,
      emptyCooldown(),
      createQueueItem({
        siteId: "nyala-airport",
        siteName: "Nyala",
        lat: 12,
        lon: 25,
        eventType: "strike",
        eventDate: "2026-12-12",
        lead: {
          source: "news",
          sourceUrl: "https://example.com/1",
          textExcerpt: "b",
          reportedAt: "2026-12-12T00:00:00Z",
        },
      }),
    );
    assert.equal(merged.reason, "merged");
    assert.equal(merged.items.length, 1);
  });

  it("lists due items by next_check_at", () => {
    const item = createQueueItem({
      siteId: "nyala-airport",
      siteName: "Nyala",
      lat: 12,
      lon: 25,
      eventType: "strike",
      eventDate: "2026-12-11",
      lead: { source: "claim", textExcerpt: "x", reportedAt: "2026-12-11T00:00:00Z" },
    });
    const waiting = transition(item, {
      status: "waiting_for_after",
      nextCheckAt: "2026-12-10T00:00:00Z",
    });
    const future = scheduleNextCheck(waiting, 1000, new Date("2026-12-11T00:00:00Z"));
    assert.equal(dueItems([waiting], new Date("2026-12-11T12:00:00Z")).length, 1);
    assert.equal(dueItems([future], new Date("2026-12-11T12:00:00Z")).length, 0);
  });
});

describe("FIRMS cursor", () => {
  const region = { west: 21.5, south: 3, east: 39.5, north: 23.5 };
  const watch = [{ id: "nyala-airport", lat: 12.05, lon: 24.95 }];

  it("skips rows at or before cursor and drops low confidence", () => {
    const rows = [
      {
        latitude: "12.05",
        longitude: "24.95",
        frp: "5",
        confidence: "nominal",
        acq_date: "2026-12-17",
        acq_time: "1000",
      },
      {
        latitude: "12.05",
        longitude: "24.95",
        frp: "5",
        confidence: "low",
        acq_date: "2026-12-17",
        acq_time: "1100",
      },
      {
        latitude: "12.05",
        longitude: "24.95",
        frp: "5",
        confidence: "high",
        acq_date: "2026-12-17",
        acq_time: "1200",
      },
    ];
    const { newRows, latest } = filterFirmsRows(rows, "J1", "2026-12-17T1000", watch, region);
    assert.equal(newRows.length, 1);
    assert.equal(newRows[0]!.acqTime, "1200");
    assert.equal(latest, "2026-12-17T1200");
  });

  it("keeps high-FRP far from watchlist", () => {
    const rows = [
      {
        latitude: "15.0",
        longitude: "30.0",
        frp: "25",
        confidence: "nominal",
        acq_date: "2026-12-17",
        acq_time: "1300",
      },
    ];
    const { newRows } = filterFirmsRows(rows, "J1", "", watch, region);
    assert.equal(newRows.length, 1);
  });

  it("clusters nearby same-acq detections", () => {
    const rows = filterFirmsRows(
      [
        {
          latitude: "12.050",
          longitude: "24.950",
          frp: "10",
          confidence: "high",
          acq_date: "2026-12-17",
          acq_time: "1400",
        },
        {
          latitude: "12.051",
          longitude: "24.951",
          frp: "12",
          confidence: "high",
          acq_date: "2026-12-17",
          acq_time: "1400",
        },
      ],
      "J1",
      "",
      watch,
      region,
    ).newRows;
    assert.equal(clusterHotspots(rows).length, 1);
  });
});

describe("false-positive filters", () => {
  it("rejects dry-season savanna burns without corroboration", () => {
    const reason = rejectFind("burn scar at a military/urban site", {
      lat: 10.2,
      lon: 30,
      eventType: "burn",
      leadText: "smoke seen in countryside",
      nearWatchlist: false,
      month: 12,
      cuesCount: 3,
      geometricHint: true,
    });
    assert.equal(reason, "savanna_ag_burn");
  });

  it("keeps burn near airfield with strike report", () => {
    const reason = rejectFind("burn scar at a military/urban site", {
      lat: 12.05,
      lon: 24.95,
      eventType: "strike",
      leadText: "drone strike at Nyala airport",
      nearWatchlist: true,
      siteKind: "airport",
      month: 12,
      cuesCount: 2,
      geometricHint: true,
    });
    assert.equal(reason, null);
  });
});
