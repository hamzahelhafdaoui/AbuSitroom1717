import { createServerFn } from "@tanstack/react-start";

const EARTH_SEARCH = "https://earth-search.aws.element84.com/v1/search";

export interface StacFeature {
  id: string;
  datetime: string | null;
  cloud: number | null;
  collection: string;
  thumbnail: string | null;
  selfHref: string | null;
  bbox: number[] | null;
}

export interface StacSearchResult {
  features: StacFeature[];
  note: string;
}

function pickLink(
  links: { rel?: string; href?: string }[] | undefined,
  rel: string,
) {
  return links?.find((l) => l.rel === rel)?.href ?? null;
}

export const searchSentinel2Stac = createServerFn({ method: "GET" })
  .inputValidator((data: { lat: number; lon: number; days?: number }) => {
    const lat = Number(data?.lat);
    const lon = Number(data?.lon);
    const days = Math.min(60, Math.max(7, Number(data?.days) || 21));
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      throw new Error("lat/lon required");
    }
    return { lat, lon, days };
  })
  .handler(async ({ data }): Promise<StacSearchResult> => {
    const delta = 0.12;
    const bbox = [
      data.lon - delta,
      data.lat - delta,
      data.lon + delta,
      data.lat + delta,
    ];
    const end = new Date();
    const start = new Date(end.getTime() - data.days * 86400000);
    const body = {
      collections: ["sentinel-2-l2a"],
      bbox,
      datetime: `${start.toISOString()}/${end.toISOString()}`,
      limit: 12,
      query: { "eo:cloud_cover": { lt: 60 } },
      sortby: [{ field: "properties.datetime", direction: "desc" }],
    };

    let res: Response;
    try {
      res = await fetch(EARTH_SEARCH, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/geo+json" },
        body: JSON.stringify(body),
      });
    } catch (err) {
      return {
        features: [],
        note: `STAC search failed (${err instanceof Error ? err.message : "network"}).`,
      };
    }
    if (!res.ok) {
      return { features: [], note: `STAC HTTP ${res.status} from Element84 Earth Search.` };
    }

    const json = (await res.json()) as {
      features?: {
        id?: string;
        collection?: string;
        bbox?: number[];
        properties?: { datetime?: string; "eo:cloud_cover"?: number };
        assets?: Record<string, { href?: string }>;
        links?: { rel?: string; href?: string }[];
      }[];
    };

    const features: StacFeature[] = (json.features ?? []).map((f) => ({
      id: f.id ?? "unknown",
      datetime: f.properties?.datetime ?? null,
      cloud:
        typeof f.properties?.["eo:cloud_cover"] === "number"
          ? f.properties["eo:cloud_cover"]
          : null,
      collection: f.collection ?? "sentinel-2-l2a",
      thumbnail: f.assets?.thumbnail?.href ?? f.assets?.overview?.href ?? null,
      selfHref: pickLink(f.links, "self"),
      bbox: f.bbox ?? null,
    }));

    return {
      features,
      note:
        features.length === 0
          ? `No Sentinel-2 L2A scenes <60% cloud in the last ${data.days} days for this pin.`
          : `Element84 Earth Search · ${features.length} Sentinel-2 L2A scenes.`,
    };
  });
