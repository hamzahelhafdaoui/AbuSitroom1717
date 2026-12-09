/** Lightweight “what is this?” guesses from claim text + change cues — no sitroom DET stack. */

export type GuessKind =
  | "earthwork"
  | "compound"
  | "yard"
  | "airfield"
  | "camp"
  | "burn"
  | "crossing"
  | "unknown";

export interface Guess {
  kind: GuessKind;
  label: string;
  why: string;
  confidence: "low" | "moderate";
}

const RULES: { kind: GuessKind; label: string; words: string[]; why: string }[] = [
  {
    kind: "airfield",
    label: "Airfield / strip activity",
    words: ["airfield", "airstrip", "runway", "il-76", "an-12", "aircraft", "hangar", "apron"],
    why: "Claim language points at aviation morphology.",
  },
  {
    kind: "camp",
    label: "Camp / tent grid",
    words: ["camp", "tent", "idp", "displaced", "barracks"],
    why: "Claim mentions encampment / shelter patterns.",
  },
  {
    kind: "burn",
    label: "Burn / scorch cue",
    words: ["burn", "fire", "scorch", "smoke", "airstrike", "bomb"],
    why: "Claim mentions fire or strike damage.",
  },
  {
    kind: "yard",
    label: "Yard / vehicle park",
    words: ["convoy", "truck", "vehicle", "parking", "depot", "logistics", "cargo"],
    why: "Claim mentions vehicles or logistics yards.",
  },
  {
    kind: "compound",
    label: "Compound / base pad",
    words: ["base", "compound", "barrack", "garrison", "hq", "outpost"],
    why: "Claim mentions a fortified or base-like site.",
  },
  {
    kind: "earthwork",
    label: "Earthwork / berm",
    words: ["berm", "trench", "earthwork", "scrape", "graded", "ditch"],
    why: "Claim mentions grading or berm geometry.",
  },
  {
    kind: "crossing",
    label: "Crossing / bridge cue",
    words: ["bridge", "crossing", "border", "checkpoint", "ford"],
    why: "Claim mentions a crossing or border point.",
  },
];

export function guessFromClaim(claim: string): Guess {
  const hay = claim.toLowerCase();
  for (const r of RULES) {
    if (r.words.some((w) => hay.includes(w))) {
      return { kind: r.kind, label: r.label, why: r.why, confidence: "moderate" };
    }
  }
  return {
    kind: "unknown",
    label: "Unresolved change",
    why: "No strong keyword match — treat as a change candidate for human review.",
    confidence: "low",
  };
}

export function guessForChange(claim: string, score: number, pixels: number): Guess {
  const base = guessFromClaim(claim);
  if (base.kind !== "unknown") return base;
  if (score >= 50 && pixels >= 40) {
    return {
      kind: "earthwork",
      label: "Strong surface change",
      why: "High Δ and blob size — often scrape, roof, or bare-earth shift.",
      confidence: "low",
    };
  }
  return base;
}
