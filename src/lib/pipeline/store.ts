import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  emptyCooldown,
  emptySeen,
  enqueueLead,
  expireStale,
} from "./queue.ts";
import { emptyFirmsCursor } from "./firms.ts";
import type {
  FirmsCursor,
  PendingImageryItem,
  ProcessResult,
  SeenPosts,
  SiteCooldown,
} from "./types.ts";

interface PipelineState {
  items: PendingImageryItem[];
  seen: SeenPosts;
  cooldown: SiteCooldown;
  firmsCursor: FirmsCursor;
  lastResult: ProcessResult | null;
  enqueue: (draft: PendingImageryItem) => { ok: boolean; reason: string };
  setItems: (items: PendingImageryItem[]) => void;
  setCooldown: (c: SiteCooldown) => void;
  setFirmsCursor: (c: FirmsCursor) => void;
  setLastResult: (r: ProcessResult | null) => void;
  expire: () => void;
}

export const usePipelineStore = create<PipelineState>()(
  persist(
    (set, get) => ({
      items: [],
      seen: emptySeen(),
      cooldown: emptyCooldown(),
      firmsCursor: emptyFirmsCursor(),
      lastResult: null,
      enqueue: (draft) => {
        const { items, seen, cooldown } = get();
        const r = enqueueLead(items, seen, cooldown, draft);
        set({ items: expireStale(r.items), seen: r.seen });
        return { ok: Boolean(r.item), reason: r.reason };
      },
      setItems: (items) => set({ items: expireStale(items) }),
      setCooldown: (cooldown) => set({ cooldown }),
      setFirmsCursor: (firmsCursor) => set({ firmsCursor }),
      setLastResult: (lastResult) => set({ lastResult }),
      expire: () => set({ items: expireStale(get().items) }),
    }),
    { name: "orbit-pipeline-v1" },
  ),
);
