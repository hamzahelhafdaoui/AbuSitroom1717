/** pending_imagery/v1 and supporting schemas from the Sudan OSINT guide. */

export type LeadSource = "x" | "news" | "reliefweb" | "firms" | "claim" | "routine";

export type EventType =
  | "strike"
  | "cargo_flight"
  | "camp"
  | "road"
  | "pad"
  | "buildup"
  | "burn"
  | "other";

export type QueueStatus =
  | "queued"
  | "waiting_for_after"
  | "processing"
  | "confirmed"
  | "no_change"
  | "expired"
  | "superseded";

export type FindCategory =
  | "strike damage"
  | "large aircraft on apron"
  | "cargo/vehicle build-up"
  | "new graded road"
  | "new cleared pad/compound/berm"
  | "camp or force build-up"
  | "new front/positions"
  | "burn scar at a military/urban site";

export interface LeadRef {
  source: LeadSource;
  sourceUrl?: string;
  postId?: string;
  textExcerpt: string;
  reportedAt: string;
}

export interface PendingImageryItem {
  id: string;
  siteId: string;
  siteName: string;
  lat: number;
  lon: number;
  halfSizeM: number;
  eventType: EventType;
  eventDate: string;
  lead: LeadRef;
  extraLeads?: LeadRef[];
  beforeSceneId: string | null;
  beforeSceneDate: string | null;
  latestCheckedSceneId: string | null;
  latestCheckedSceneDate: string | null;
  clearAfterPasses: number;
  attempts: number;
  status: QueueStatus;
  nextCheckAt: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
  notes: string;
  /** Set when confirmed — never alert on no_change */
  find?: {
    category: FindCategory | string;
    whatChanged: string;
    confidence: 1 | 2 | 3;
    firstVisibleDate?: string;
    sceneBefore?: string;
    sceneAfter?: string;
  };
}

export interface PendingImageryQueue {
  schema: "pending_imagery/v1";
  items: PendingImageryItem[];
}

export interface SeenPosts {
  schema: "seen_posts/v1";
  posts: Record<string, string>;
}

export interface SiteCooldown {
  schema: "site_cooldown/v1";
  sites: Record<string, { lastOutputAt: string; cooldownUntil: string }>;
}

export interface FirmsCursor {
  schema: "firms_cursor/v1";
  J1: string;
  J2: string;
}

export interface ChangeCueBox {
  px: number;
  dxMEast: number;
  dyMNorth: number;
}

export interface RenderedCrop {
  sceneId: string;
  datetime: string;
  cloud: number;
  tile: string;
  width: number;
  height: number;
  /** base64 RGB uint8 interleaved */
  trueColor: string;
  /** base64 RGB uint8 SWIR false colour B12/B8A/B04 */
  swir: string;
  badPct: number;
  usable: boolean;
}

export interface ProcessResult {
  itemId: string;
  status: QueueStatus;
  reason: string;
  before?: RenderedCrop;
  after?: RenderedCrop;
  history?: RenderedCrop[];
  cues?: ChangeCueBox[];
  find?: PendingImageryItem["find"];
}
