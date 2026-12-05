import type { ComponentType } from "react";

export type FrameKind = "browser" | "iphone" | "android" | "phone-web" | "duo";

export interface DemoModule {
  Bad: ComponentType;
  Good: ComponentType;
  meta?: {
    /** Override the frame chosen from the scenario platform. */
    frame?: FrameKind;
    /** Frame content height in px for browser frames (default 440). */
    height?: number;
    /** One-line instruction shown above the panes, e.g. "Try hovering the menu, then move diagonally." */
    hint?: string;
  };
}

// Each demo lives at demos/<category>/<scenario-id>.tsx and is code-split:
// it only downloads when its scenario page opens.
const loaders = import.meta.glob<DemoModule>(["./*/*.tsx", "!./kit/**"]);

// Keyed by filename. Lookups only ever happen by scenario id, so helper modules
// (fb-shared.tsx, _shared.tsx, …) are simply never requested — no name filtering needed,
// and scenario ids that happen to contain "shared" (motion-tabs-shared-axis) just work.
const LOADERS = new Map<string, () => Promise<DemoModule>>();
for (const [path, load] of Object.entries(loaders)) {
  LOADERS.set(path.split("/").pop()!.replace(/\.tsx$/, ""), load);
}

export const hasDemo = (id: string) => LOADERS.has(id);

const cache = new Map<string, DemoModule>();
export function cachedDemo(id: string) {
  return cache.get(id);
}
export async function loadDemo(id: string): Promise<DemoModule | undefined> {
  const hit = cache.get(id);
  if (hit) return hit;
  const load = LOADERS.get(id);
  if (!load) return undefined;
  const mod = await load();
  if (mod && mod.Bad && mod.Good) {
    cache.set(id, mod);
    return mod;
  }
  return undefined;
}

export function frameFor(platform: string, override?: FrameKind): FrameKind {
  if (override) return override;
  if (platform === "ios") return "iphone";
  if (platform === "android") return "android";
  if (platform === "mobile-web") return "phone-web";
  return "browser";
}
