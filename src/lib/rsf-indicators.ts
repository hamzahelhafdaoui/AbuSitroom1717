/**
 * RSF indicators-and-patterns (I&P) desk doctrine.
 *
 * Use satellite imagery to identify and monitor Rapid Support Forces facilities,
 * supply routes, equipment movements, and possible launch/support sites in Sudan
 * and neighboring border areas — distinguishing RSF-linked activity from SAF
 * positions, civilian logistics, and normal commercial traffic.
 *
 * No single image proves ownership or intent. Confidence rises only when multiple
 * signs line up over time. Observation language only. Not fire-control.
 */
import type { HuntId } from "@/lib/hunt";
import type { Confidence } from "@/lib/types";

/** Analytical families a journalist desk stacks for attribution. */
export type IpFamily =
  | "site" // non-SAF compounds / converted facilities
  | "armory" // potential weapons/fuel/drone storage
  | "air" // flights / air resupply
  | "drone" // launch / control / EW cues
  | "veh" // armored / military vehicle movements
  | "bda" // damage to suspected RSF sites
  | "kurmuk" // Ethiopia–Kurmuk border priority
  | "libya"; // Libya–Sudan corridor

export interface IpIndicator {
  id: string;
  family: IpFamily;
  short: string;
  look: string;
  /** Default confidence ceiling until corroboration stacks. */
  maxAlone: Confidence;
  hunts: HuntId[];
}

/**
 * Checklist a military-OSINT journalist works. DET maps morphology + feeds onto these.
 * Containers alone are never arms transfers. Unofficial Kurmuk compounds are not
 * automatically RSF. Damage is “consistent with air/drone strike” unless attributed.
 */
export const IP_INDICATORS: IpIndicator[] = [
  // —— 1. RSF sites inside Sudan ——
  {
    id: "non-saf-compound",
    family: "site",
    short: "Non-SAF compound",
    look: "Compound outside formal SAF garrisons near roads, airports, warehouses, industrial zones, border crossings, or former paramilitary facilities.",
    maxAlone: 1,
    hunts: ["pad", "rsf", "irreg"],
  },
  {
    id: "new-occupy",
    family: "site",
    short: "New occupation cues",
    look: "Vehicle buildup, defensive berms, checkpoints, guard posts, trenching, revetments, or perimeter change at a previously quiet site.",
    maxAlone: 2,
    hunts: ["berm", "veh", "pad", "rsf"],
  },
  {
    id: "converted-yard",
    family: "site",
    short: "Converted facility",
    look: "Warehouse, farm, commercial yard, or abandoned facility showing military-use morphology (security, parking grids, tents).",
    maxAlone: 1,
    hunts: ["pad", "cargo", "camp", "rsf"],
  },
  {
    id: "technical-park",
    family: "site",
    short: "Technicals / transport park",
    look: "High concentration of pickup/technical-typical, APC-typical, fuel tankers, cargo trucks. Type unresolvable at 10–30 m — log morphology bands.",
    maxAlone: 2,
    hunts: ["veh", "rsf"],
  },
  {
    id: "rapid-expand",
    family: "site",
    short: "Rapid expansion",
    look: "Parking, tent camps, storage, or defensive works expanding over days/weeks on bitemporal chips.",
    maxAlone: 2,
    hunts: ["camp", "berm", "pad", "rsf"],
  },
  {
    id: "shuttle-link",
    family: "site",
    short: "Site shuttle",
    look: "Repeated vehicle movement between suspected RSF sites and airfields, border routes, ports, depots, or urban front lines.",
    maxAlone: 2,
    hunts: ["chain", "veh", "rsf"],
  },

  // —— Potential armories / storage ——
  {
    id: "secured-warehouse",
    family: "armory",
    short: "Secured warehouse",
    look: "Large enclosed warehouse with new berms, blast walls, restricted access — potential weapons/ammo/fuel/drone-equipment storage. Context required.",
    maxAlone: 1,
    hunts: ["pol", "pad", "berm", "rsf"],
  },
  {
    id: "container-stack",
    family: "armory",
    short: "Container / shed stack",
    look: "Container stacks, covered storage, new sheds, unusual truck traffic. Containers alone ≠ arms — need military security, escort, or RSF-area link.",
    maxAlone: 1,
    hunts: ["cargo", "pol", "rsf"],
  },
  {
    id: "dispersed-storage",
    family: "armory",
    short: "Dispersed / revetted storage",
    look: "Trenches, hardened shelters, revetted parking, dispersed lots that may reduce airstrike vulnerability.",
    maxAlone: 2,
    hunts: ["berm", "pol", "bda", "rsf"],
  },

  // —— 2. Flights / air resupply ——
  {
    id: "cargo-air-meet",
    family: "air",
    short: "Aircraft → trucks",
    look: "Cargo-typical airframe at civilian/secondary field; trucks, forklifts, fuel, security soon after. Key Q: where do vehicles go next?",
    maxAlone: 2,
    hunts: ["air", "cargo", "chain", "rsf"],
  },
  {
    id: "strip-improve",
    family: "air",
    short: "Strip improvement",
    look: "Sudden runway/taxiway/parking/fuel/access-road work at remote or nonstandard strips.",
    maxAlone: 2,
    hunts: ["air", "pad", "chain"],
  },
  {
    id: "dirt-strip",
    family: "air",
    short: "Dirt / improvised strip",
    look: "Cleared ground long enough for fixed-wing near RSF-held areas, supply corridors, or isolated hubs.",
    maxAlone: 1,
    hunts: ["air", "irreg", "chain"],
  },

  // —— 3. Drones / EW ——
  {
    id: "drone-pad",
    family: "drone",
    short: "Possible drone pad",
    look: "Open compound/farm/strip with temporary shelters, generators, antenna masts, small support convoys — mobile recon/strike-drone team pattern. Low confidence without corroboration.",
    maxAlone: 1,
    hunts: ["air", "pad", "rsf"],
  },
  {
    id: "ew-mast",
    family: "drone",
    short: "Antenna / EW cue",
    look: "New mast arrays, directional antennas, generator vehicles near high-value sites. Any jammer call stays low–moderate until identifiable gear or reporting corroborates.",
    maxAlone: 1,
    hunts: ["pad", "thrm", "rsf"],
  },

  // —— 4. Vehicle movements / chain ——
  {
    id: "veh-surge",
    family: "veh",
    short: "Vehicle inventory surge",
    look: "Sudden rise in technicals/APC-typical/military trucks/fuel/recovery vs local baseline. Record first-seen, count band, route, later front movement.",
    maxAlone: 2,
    hunts: ["veh", "rsf", "chain"],
  },
  {
    id: "movement-chain",
    family: "veh",
    short: "Movement chain",
    look: "Import/arrival → staging → storage/logistics hub → RSF operational area. Chain incomplete until each hop is observed.",
    maxAlone: 2,
    hunts: ["chain", "veh", "cargo", "rsf"],
  },

  // —— 5. Damage ——
  {
    id: "strike-damage",
    family: "bda",
    short: "Explosive damage",
    look: "Craters, roof loss, burn scars, destroyed vehicles, debris. Prefer: “damage consistent with an air or drone strike” unless timing + claims + reporting attribute it.",
    maxAlone: 2,
    hunts: ["bda", "rsf"],
  },
  {
    id: "post-strike-adapt",
    family: "bda",
    short: "Post-strike adaptation",
    look: "Dispersal into cover/revetments, rapid repair, relocation of logistics, continued traffic after damage.",
    maxAlone: 2,
    hunts: ["bda", "berm", "veh", "rsf"],
  },

  // —— Cross-border: Kurmuk ——
  {
    id: "kurmuk-unofficial",
    family: "kurmuk",
    short: "Kurmuk unofficial compound",
    look: "New/expanded compound outside known ENDF/local security near Kurmuk. Could be Ethiopian federal/regional/militia/commercial/humanitarian — RSF link tentative until movement into Sudan or corroboration.",
    maxAlone: 1,
    hunts: ["irreg", "pad", "xing", "chain"],
  },
  {
    id: "kurmuk-westbound",
    family: "kurmuk",
    short: "Cargo west to Sudan",
    look: "Cargo arriving at Ethiopia border-area site then moving west toward Sudan; airstrip/cleared launch areas; antenna/generator/mobile C2.",
    maxAlone: 2,
    hunts: ["chain", "cargo", "irreg", "xing"],
  },

  // —— Cross-border: Libya–Sudan ——
  {
    id: "libya-entry",
    family: "libya",
    short: "Libya→Sudan entry",
    look: "Border tracks, wells, fuel stops, airstrips, logistics settlements; recurrent truck columns with technicals toward Darfur.",
    maxAlone: 2,
    hunts: ["track", "chain", "veh", "rsf", "fx"],
  },
  {
    id: "libya-chain",
    family: "libya",
    short: "Full Libya chain",
    look: "Libyan origin/staging → desert transit → Sudan entry → Darfur logistics hub → RSF-controlled area.",
    maxAlone: 2,
    hunts: ["chain", "track", "rsf", "fx", "cargo"],
  },
];

export const IP_BY_ID = Object.fromEntries(IP_INDICATORS.map((i) => [i.id, i])) as Record<
  string,
  IpIndicator
>;

export const IP_FAMILIES: Array<{ id: IpFamily; title: string; blurb: string }> = [
  {
    id: "site",
    title: "1 · RSF sites inside Sudan",
    blurb: "Non-SAF compounds, converted yards, technical parks, rapid expansion, shuttles to airfields/borders.",
  },
  {
    id: "armory",
    title: "1b · Potential armories / storage",
    blurb: "Secured warehouses, container stacks, dispersed/revetted storage. Containers alone are not arms transfers.",
  },
  {
    id: "air",
    title: "2 · Flights / possible air resupply",
    blurb: "Where do aircraft arrive, what ground vehicles meet them, and where do those vehicles go afterward?",
  },
  {
    id: "drone",
    title: "3 · Drones / launch / EW cues",
    blurb: "Open pads with light logistics; antenna/generator clusters. Jammer calls stay low–moderate without corroboration.",
  },
  {
    id: "veh",
    title: "4 · Armored & military vehicle movements",
    blurb: "Inventory surges and the chain: arrival → staging → hub → operational area.",
  },
  {
    id: "bda",
    title: "5 · Damage to suspected RSF sites",
    blurb: "Explosive damage language without SAF attribution unless timing + claims + reporting support it.",
  },
  {
    id: "kurmuk",
    title: "Cross-border · Kurmuk / Ethiopia",
    blurb: "Unofficial compounds near Kurmuk are not automatically RSF-linked.",
  },
  {
    id: "libya",
    title: "Cross-border · Libya–Sudan corridor",
    blurb: "Map the desert logistics chain into Darfur — fighters, vehicles, supplies.",
  },
];

/** Attribution phrases — never “we found their base” / kill-chain. */
export const IP_LANGUAGE = {
  ownership:
    "Indicators-and-patterns only. No single image proves RSF ownership or intent. Distinguish from SAF garrisons, civilian logistics, and commercial traffic.",
  containers:
    "Containers/boxes/cargo are potential military logistics only with context (military security, escort, movement into a known RSF area, or consistent link to armed-vehicle concentrations). Containers alone are not evidence of arms transfers.",
  kurmuk:
    "An unofficial compound near Kurmuk is not automatically RSF-linked. It could be Ethiopian federal, regional, local militia, commercial, humanitarian, or other activity. Treat RSF attribution as tentative unless direct movement links, matching vehicles, or reliable reporting corroborate.",
  damage:
    "Prefer “damage consistent with an air or drone strike” or “recent explosive damage of undetermined origin.” Do not attribute to SAF solely from damage patterns.",
  drone:
    "Avoid treating ordinary vehicles or communications gear as proof of drone activity without corroboration. Suspected jamming stays low–moderate confidence until identifiable equipment or reliable reporting.",
  chain:
    "Movement chain: import/arrival → staging → storage/logistics hub → RSF operational area. Incomplete until each hop is observed.",
} as const;

export interface IpScoreInput {
  hunts: HuntId[];
  klass?: string;
  families?: string[];
  hasWire?: boolean;
  hasFirms?: boolean;
  hasAirMeet?: boolean;
  region?: string | null;
}

/** Klass → primary I&P families (morphology cue, not ownership). */
const KLASS_FAMILIES: Record<string, IpFamily[]> = {
  camp_buildup: ["site", "veh"],
  camp_grid: ["site"],
  vehicle_park: ["veh", "site"],
  cargo_yard: ["armory", "veh"],
  pol_storage: ["armory"],
  airfield_activity: ["air"],
  irregular_pad: ["site"],
  base_compound: ["site"],
  possible_damage: ["bda"],
  burn_scar: ["bda"],
  wreck_air: ["bda", "air"],
  wreck_bldg: ["bda"],
  maritime: ["veh"],
  earthwork: ["site", "armory"],
  corridor_track: ["libya", "veh"],
  crossing_cue: ["kurmuk", "libya"],
  thermal_cluster: ["drone"],
};

/**
 * Stack I&P families present on a hit. An indicator fires only when ≥2 of its
 * hunt tags match (or 1 match + klass/family hint). Region gates Kurmuk/Libya.
 * Confidence may rise only with multiple signs. Auto flags still cap at 2.
 */
export function scoreIpPatterns(input: IpScoreInput): {
  indicators: IpIndicator[];
  families: IpFamily[];
  suggestedConfidence: Confidence;
  caution: string;
} {
  const region = (input.region ?? "").toLowerCase();
  const ethRegion = /ethiopia|blue nile|kurmuk|asosa|menge/.test(region);
  const libyaRegion = /libya|darfur|kufra|chad/.test(region);
  const klassFams = new Set(KLASS_FAMILIES[input.klass ?? ""] ?? []);
  for (const f of input.families ?? []) {
    if (f === "damage") klassFams.add("bda");
    if (f === "vehicles") klassFams.add("veh");
    if (f === "flight") klassFams.add("air");
    if (f === "thermal") klassFams.add("drone");
    if (f === "morphology") klassFams.add("site");
  }
  if (input.hasAirMeet) klassFams.add("air");

  const filtered = IP_INDICATORS.filter((ind) => {
    if (ind.family === "kurmuk" && !ethRegion) return false;
    if (ind.family === "libya" && !libyaRegion) return false;
    const overlap = ind.hunts.filter((h) => input.hunts.includes(h)).length;
    if (overlap >= 2) return true;
    if (overlap >= 1 && klassFams.has(ind.family)) return true;
    return false;
  });

  const fams = [...new Set(filtered.map((i) => i.family))];
  let suggested: Confidence = 1;
  if (fams.length >= 2) suggested = 2;
  if (fams.length >= 3 && (input.hasWire || input.hasFirms || input.hasAirMeet)) suggested = 2;

  // Prefer the most specific caution for the strongest family on this hit.
  const caution =
    fams.includes("kurmuk")
      ? IP_LANGUAGE.kurmuk
      : fams.includes("bda")
        ? IP_LANGUAGE.damage
        : fams.includes("drone")
          ? IP_LANGUAGE.drone
          : fams.includes("armory")
            ? IP_LANGUAGE.containers
            : fams.includes("veh") || fams.includes("libya") || fams.includes("air")
              ? IP_LANGUAGE.chain
              : IP_LANGUAGE.ownership;
  return { indicators: filtered.slice(0, 6), families: fams, suggestedConfidence: suggested, caution };
}

/** Buildup log fields a journalist records for every notable vehicle/site surge. */
export interface BuildupLogFields {
  firstSeen: string;
  vehicleBand?: string;
  categories?: string;
  lat: number;
  lon: number;
  changeNote?: string;
  likelyRoute?: string;
  nearbyNodes?: string;
  laterFrontMove?: string;
}

export function formatBuildupPrompt(f: BuildupLogFields): string {
  return [
    `First observed: ${f.firstSeen}`,
    f.vehicleBand ? `Est. count / band: ${f.vehicleBand}` : null,
    f.categories ? `Categories: ${f.categories}` : null,
    `Location: ${f.lat.toFixed(4)}, ${f.lon.toFixed(4)}`,
    f.changeNote ? `Change vs prior: ${f.changeNote}` : null,
    f.likelyRoute ? `Likely arrival route: ${f.likelyRoute}` : null,
    f.nearbyNodes ? `Nearby warehouses/airfields/roads/borders: ${f.nearbyNodes}` : null,
    f.laterFrontMove ? `Later movement toward fronts: ${f.laterFrontMove}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}
