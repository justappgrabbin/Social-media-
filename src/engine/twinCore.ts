import type { PlanetaryActivation } from "./hdModels";
import type { ZodiacFrame } from "../types/models";
import { GeneticCodonCatalog } from "./geneticCodonCatalog";

/** The awareness a pair of colors or a pair of tones belongs to. */
export type AwarenessPair = "Splenic" | "Ajna" | "Solar Plexus";

export function awarenessPairOf(num: number): AwarenessPair {
  const idx = Math.max(0, Math.min(2, Math.floor((num - 1) / 2)));
  return (["Splenic", "Ajna", "Solar Plexus"] as const)[idx];
}

export type BaseDimensionKey = "MOVEMENT" | "EVOLUTION" | "BEING" | "DESIGN" | "SPACE";

export interface BaseDimensionSpec {
  key: BaseDimensionKey;
  dimension: string;
  field: string;
  mode: string;
  question: string;
  frame: ZodiacFrame | null;
}

export const BASE_DIMENSIONS: Record<BaseDimensionKey, BaseDimensionSpec> = {
  MOVEMENT: {
    key: "MOVEMENT",
    dimension: "Movement",
    field: "Individuality",
    mode: "Reactive",
    question: "Where?",
    frame: "draconicMean",
  },
  EVOLUTION: {
    key: "EVOLUTION",
    dimension: "Evolution",
    field: "Mind",
    mode: "Integrative",
    question: "What?",
    frame: "siderealFagan",
  },
  BEING: {
    key: "BEING",
    dimension: "Being",
    field: "Body",
    mode: "Objective",
    question: "When?",
    frame: "tropical",
  },
  DESIGN: {
    key: "DESIGN",
    dimension: "Design",
    field: "Ego",
    mode: "Progressive",
    question: "Why?",
    frame: "draconicTrue",
  },
  SPACE: {
    key: "SPACE",
    dimension: "Space",
    field: "Personality",
    mode: "Subjective",
    question: "Who?",
    frame: null,
  },
};

export const BASE_DIMENSION_ORDER: readonly BaseDimensionKey[] = [
  "MOVEMENT",
  "EVOLUTION",
  "BEING",
  "DESIGN",
  "SPACE",
] as const;

const COLORS_TABLE: Array<[string, [string, string]]> = [
  ["Fear", ["Communalist", "Separatist"]],
  ["Hope", ["Theist", "Anti-theist"]],
  ["Desire", ["Leader", "Follower"]],
  ["Need", ["Master", "Novice"]],
  ["Guilt", ["Conditioner", "Conditioned"]],
  ["Innocence", ["Observer", "Observed"]],
];

const TONES_TABLE: Array<[string, string]> = [
  ["Security", "Smell"],
  ["Uncertainty", "Taste"],
  ["Action", "Outer Vision"],
  ["Meditation", "Inner Vision"],
  ["Judgement", "Feeling"],
  ["Acceptance", "Touch"],
];

export interface BelowLineInfo {
  activation: PlanetaryActivation;
  conscious: boolean;
  response: string;
  direction: "Left" | "Right";
  mode: string;
  otherMode: string;
  theme: string;
  sense: string;
  colorAwareness: AwarenessPair;
  toneAwareness: AwarenessPair;
  base: BaseDimensionSpec;
}

export function belowLineForActivation(
  activation: PlanetaryActivation,
  conscious: boolean
): BelowLineInfo {
  const cIdx = ((activation.sub.color - 1) % 6 + 6) % 6;
  const tIdx = ((activation.sub.tone - 1) % 6 + 6) % 6;
  const bIdx = ((activation.sub.base - 1) % 5 + 5) % 5;
  const colorEntry = COLORS_TABLE[cIdx];
  const toneEntry = TONES_TABLE[tIdx];
  const isLeft = activation.sub.tone <= 3;

  return {
    activation,
    conscious,
    response: colorEntry[0],
    direction: isLeft ? "Left" : "Right",
    mode: isLeft ? colorEntry[1][0] : colorEntry[1][1],
    otherMode: isLeft ? colorEntry[1][1] : colorEntry[1][0],
    theme: toneEntry[0],
    sense: toneEntry[1],
    colorAwareness: awarenessPairOf(activation.sub.color),
    toneAwareness: awarenessPairOf(activation.sub.tone),
    base: BASE_DIMENSIONS[BASE_DIMENSION_ORDER[bIdx]],
  };
}

/**
 * Mesh: how well two things mesh at every scale (a letter on a spot, a word, a hexagram).
 */
export type MeshKind = "RESONANCE" | "HARMONY" | "DISSONANCE";

export interface MeshQuality {
  agree: number;
  of: number;
  differs: number[];
  strength: number;
  kind: MeshKind;
  meshes: boolean;
}

export const Mesh = {
  of(what: string, sits: string): MeshQuality {
    const len = Math.min(what.length, sits.length);
    const differs: number[] = [];
    for (let i = 0; i < len; i++) {
      if (what[i] !== sits[i]) differs.push(i + 1);
    }
    const agree = len - differs.length;
    const strength = len === 0 ? 0 : Math.abs(2 * agree - len) / len;
    const kind: MeshKind =
      agree * 2 > len ? "RESONANCE" : agree * 2 < len ? "HARMONY" : "DISSONANCE";
    return {
      agree,
      of: len,
      differs,
      strength,
      kind,
      meshes: strength > 0,
    };
  },
};

/**
 * One hexagram read from where you stand on another.
 */
export interface HexagramFromResult {
  standing: number;
  gate: number;
  changing: number[];
  count: number;
  group: number;
}

export function hexagramFrom(standing: number, gate: number): HexagramFromResult {
  const gateBits = GeneticCodonCatalog.binaryBottomToTop(gate);
  const standBits = GeneticCodonCatalog.binaryBottomToTop(standing);
  const changing = Mesh.of(gateBits, standBits).differs;
  const count = changing.reduce((acc, line) => acc + (1 << (line - 1)), 0);
  return {
    standing,
    gate,
    changing,
    count,
    group: Math.floor(count / 16),
  };
}

/**
 * BANTU: five codes, one for each dimension, and each reads a letter in its own way (6 lines bottom-first).
 */
export type BantuCode = "BINARY" | "ASCII" | "NATO" | "TAI_XUAN_JING" | "UNICODE";

const NATO_WORDS = [
  "alfa", "bravo", "charlie", "delta", "echo", "foxtrot", "golf", "hotel", "india", "juliett",
  "kilo", "lima", "mike", "november", "oscar", "papa", "quebec", "romeo", "sierra", "tango",
  "uniform", "victor", "whiskey", "xray", "yankee", "zulu",
];

const FRAME_TO_BANTU: Record<ZodiacFrame, BantuCode> = {
  tropical: "BINARY",
  siderealFagan: "ASCII",
  draconicMean: "NATO",
  draconicTrue: "TAI_XUAN_JING",
};

function bits6(n: number): string {
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += ((n >> i) & 1) === 1 ? "1" : "0";
  }
  return out;
}

export const Bantu = {
  codeOf(frame: ZodiacFrame): BantuCode {
    return FRAME_TO_BANTU[frame];
  },

  readIn(frame: ZodiacFrame, letter: string): string {
    return Bantu.read(Bantu.codeOf(frame), letter);
  },

  read(code: BantuCode, letter: string): string {
    const c = letter.toLowerCase();
    const codePoint = c.charCodeAt(0);
    const i = codePoint - 97;
    if (i < 0 || i > 25) return "000000";

    switch (code) {
      case "BINARY":
        return bits6(codePoint & 63);
      case "ASCII":
        return bits6(c.toUpperCase().charCodeAt(0) & 63);
      case "NATO": {
        const w = NATO_WORDS[i];
        let out = "";
        for (let pos = 0; pos < 6; pos++) {
          const ch = w[pos % w.length];
          out += "aeiou".includes(ch) ? "1" : "0";
        }
        return out;
      }
      case "TAI_XUAN_JING": {
        const trits = [i % 3, Math.floor(i / 3) % 3, Math.floor(i / 9) % 3];
        const map = ["00", "10", "11"];
        return trits.map((t) => map[t]).join("");
      }
      case "UNICODE":
        return Bantu.whole(c);
    }
  },

  whole(letter: string): string {
    const c = letter.toLowerCase();
    const cp = c.charCodeAt(0);
    const four = (["BINARY", "ASCII", "NATO", "TAI_XUAN_JING"] as const).map((code) =>
      Bantu.read(code, c)
    );
    let out = "";
    for (let line = 0; line < 6; line++) {
      let ones = 0;
      for (const s of four) {
        if (s[line] === "1") ones++;
      }
      if (ones >= 3) out += "1";
      else if (ones <= 1) out += "0";
      else out += ((cp >> line) & 1) === 1 ? "1" : "0";
    }
    return out;
  },

  connects(a: number, b: number): boolean {
    const diff = (((b - a) % 5) + 5) % 5;
    return diff === 1 || diff === 4;
  },
};

/**
 * Scanner: reads every letter & name as Human Design gates along King Wen, Mawangdui, Wheel, or Crossing.
 */
const BASES = "UCAG";
const AMINO = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";

export function codonForGate(gate: number): string {
  const bits = GeneticCodonCatalog.binaryBottomToTop(gate);
  let out = "";
  for (let i = 0; i < 6; i += 2) {
    const pair = bits.slice(i, i + 2);
    out += pair === "11" ? "A" : pair === "00" ? "U" : pair === "10" ? "C" : "G";
  }
  return out;
}

export function aminoAcidForGate(gate: number): string {
  const c = codonForGate(gate);
  const a = BASES.indexOf(c[0]);
  const b = BASES.indexOf(c[1]);
  const d = BASES.indexOf(c[2]);
  if (a < 0 || b < 0 || d < 0) return "*";
  return AMINO[a * 16 + b * 4 + d] ?? "*";
}

const FRAME_TO_BASE_DIM: Record<ZodiacFrame, BaseDimensionKey> = {
  draconicMean: "MOVEMENT",
  siderealFagan: "EVOLUTION",
  tropical: "BEING",
  draconicTrue: "DESIGN",
};

export function baseDimensionForFrame(frame: ZodiacFrame): BaseDimensionKey {
  return FRAME_TO_BASE_DIM[frame];
}

export function frameForBaseDimension(dim: BaseDimensionKey): ZodiacFrame | null {
  return BASE_DIMENSIONS[dim].frame;
}

const KING_WEN_ORDER: number[] = Array.from({ length: 64 }, (_, i) => i + 1);

const MAWANGDUI_ORDER: number[] = (() => {
  const up = ["111", "001", "010", "100", "000", "110", "101", "011"];
  const low = ["111", "000", "001", "110", "010", "101", "100", "011"];
  const res: number[] = [];
  for (const u of up) {
    const lowerChoices = [u, ...low.filter((l) => l !== u)];
    for (const l of lowerChoices) {
      res.push(GeneticCodonCatalog.gateFromBinary(l + u));
    }
  }
  return res;
})();

const WHEEL_ORDER: number[] = (() => {
  const indices: number[] = [];
  for (let n = 49; n >= 32; n--) indices.push(n);
  for (let n = 0; n <= 31; n++) indices.push(n);
  for (let n = 63; n >= 50; n--) indices.push(n);
  return indices.map((n) => {
    let bits = "";
    for (let b = 5; b >= 0; b--) bits += ((n >> b) & 1) === 1 ? "1" : "0";
    return GeneticCodonCatalog.gateFromBinary(bits);
  });
})();

function flippedGate(gate: number): number {
  const bits = GeneticCodonCatalog.binaryBottomToTop(gate);
  const inv = bits
    .split("")
    .map((c) => (c === "1" ? "0" : "1"))
    .join("");
  return GeneticCodonCatalog.gateFromBinary(inv);
}

const LETTER_GATES: Record<string, number[]> = (() => {
  const spelled: Record<string, number[]> = {};
  for (let g = 1; g <= 64; g++) {
    const aa = aminoAcidForGate(g);
    if (!spelled[aa]) spelled[aa] = [];
    spelled[aa].push(g);
  }
  const stops: Record<string, number> = {};
  for (const g of spelled["*"] ?? []) {
    stops[codonForGate(g)] = g;
  }
  const out: Record<string, number[]> = {};
  for (let code = 97; code <= 122; code++) {
    const c = String.fromCharCode(code);
    if (c === "j") out[c] = [stops["UGA"] ?? 12];
    else if (c === "z") out[c] = [stops["UAG"] ?? 56];
    else if (c === "x") out[c] = spelled["T"] ?? [5];
    else if (c === "b") out[c] = spelled["M"] ?? [41];
    else if (c === "o") out[c] = spelled["T"] ?? [5];
    else if (c === "u") out[c] = [stops["UGA"] ?? 12];
    else out[c] = spelled[c.toUpperCase()] ?? [41];
  }
  return out;
})();

function buildWayAt(order: number[]): number[] {
  const at = new Array<number>(65).fill(0);
  order.forEach((g, i) => {
    at[g] = i;
  });
  return at;
}

const SCANNER_WAYS: Record<
  Exclude<BaseDimensionKey, "SPACE">,
  { capital: string; at: number[]; crosses: boolean }
> = {
  MOVEMENT: { capital: "n", at: buildWayAt(KING_WEN_ORDER), crosses: false },
  EVOLUTION: { capital: "a", at: buildWayAt(MAWANGDUI_ORDER), crosses: false },
  BEING: { capital: "b", at: buildWayAt(WHEEL_ORDER), crosses: false },
  DESIGN: { capital: "t", at: buildWayAt(MAWANGDUI_ORDER), crosses: true },
};

export const Scanner = {
  leads(capital: string): BaseDimensionKey | null {
    switch (capital.toUpperCase()) {
      case "B":
        return "BEING";
      case "A":
        return "EVOLUTION";
      case "N":
        return "MOVEMENT";
      case "T":
        return "DESIGN";
      case "U":
        return "SPACE";
      default:
        return null;
    }
  },

  gatesOf(letter: string): number[] {
    return LETTER_GATES[letter.toLowerCase()] ?? [41];
  },

  readInDimension(word: string, dimension: BaseDimensionKey): number[] {
    const dim = dimension === "SPACE" ? "BEING" : dimension;
    const way = SCANNER_WAYS[dim];
    const startChoices = Scanner.gatesOf(way.capital);
    let last = startChoices.reduce((best, g) => (way.at[g] < way.at[best] ? g : best), startChoices[0]);
    const letters = word
      .toLowerCase()
      .split("")
      .filter((c) => c >= "a" && c <= "z");

    return letters.map((c) => {
      const from = way.at[way.crosses ? flippedGate(last) : last];
      const candidates = Scanner.gatesOf(c);
      let bestGate = candidates[0];
      let bestDist = Infinity;
      for (const g of candidates) {
        const dist = (((way.at[g] - from - 1) % 64) + 64) % 64;
        if (dist < bestDist) {
          bestDist = dist;
          bestGate = g;
        }
      }
      last = bestGate;
      return bestGate;
    });
  },

  read(word: string, frame: ZodiacFrame): number[] {
    return Scanner.readInDimension(word, baseDimensionForFrame(frame));
  },

  lines(word: string, frame: ZodiacFrame): string[] {
    return Scanner.read(word, frame).map((g) => GeneticCodonCatalog.binaryBottomToTop(g));
  },

  whole(word: string): string[] {
    const frames: ZodiacFrame[] = ["tropical", "draconicMean", "draconicTrue", "siderealFagan"];
    const four = new Map<ZodiacFrame, string[]>();
    for (const f of frames) four.set(f, Scanner.lines(word, f));
    const being = four.get("tropical") ?? [];
    return being.map((bLines, i) => {
      let out = "";
      for (let l = 0; l < 6; l++) {
        let ones = 0;
        for (const arr of four.values()) {
          if (arr[i]?.[l] === "1") ones++;
        }
        if (ones >= 3) out += "1";
        else if (ones <= 1) out += "0";
        else out += bLines[l] ?? "0";
      }
      return out;
    });
  },
};

/**
 * Pure Synthia automata & emergent channels + 14 Seed Tools.
 */
export interface NamedTransitionSpec {
  id: string;
  symbol: string;
  effect: string;
}

export const NAMED_TRANSITIONS: Record<string, NamedTransitionSpec> = {
  IGNITION: { id: "ignition", symbol: "→*", effect: "dormant → active" },
  FLOW: { id: "flow", symbol: "→", effect: "active → active" },
  WEAKENING: { id: "weakening", symbol: "⇢", effect: "active → weakening" },
  DORMANCY: { id: "dormancy", symbol: "⇝", effect: "weakening → dormant, topology kept" },
  REACTIVATION: { id: "reactivation", symbol: "↬", effect: "dormant → active via resonance" },
  FUSION: { id: "fusion", symbol: "⊕", effect: "n states → bundle" },
  CHAIN: { id: "chain", symbol: "▸", effect: "ordered append" },
  MIRROR: { id: "mirror", symbol: "≍", effect: "line order reversed" },
  SHADOW: { id: "shadow", symbol: "◐", effect: "every line turned over" },
  ROTATION: { id: "rotation", symbol: "⟳", effect: "reversed and turned over" },
  CORE: { id: "core", symbol: "⊙", effect: "the nuclear hexagram" },
  BECOMING: { id: "becoming", symbol: "⇒", effect: "moving line → target state" },
  PERSPECTIVE: { id: "perspective", symbol: "◇", effect: "dimension change" },
  RECURSION: { id: "recursion", symbol: "↺", effect: "output re-enters as operand" },
  WEAVE: { id: "weave", symbol: "⋈", effect: "units → discourse" },
  AUTOMATIZE: { id: "automatize", symbol: "⚙", effect: "state set → machine" },
};

export interface AutomatonStep {
  from: string;
  input: string | null;
  transition: NamedTransitionSpec;
  to: string;
}

export interface AutomatonMove {
  to: string;
  transition?: NamedTransitionSpec;
  output?: string | null;
}

export class SynthiaAutomaton {
  static readonly DORMANT = "dormant";
  static readonly ACTIVE = "active";
  static readonly WEAKENING = "weakening";
  static readonly REMEMBERED = 8;

  readonly id: string;
  readonly dimension: BaseDimensionKey;
  readonly takesType = "letters";
  readonly givesType = "letters";
  state: string;
  calls = 0;
  readonly history: AutomatonStep[] = [];
  private readonly delta: (state: string, symbol: string | null) => AutomatonMove;

  constructor(
    id: string,
    dimension: BaseDimensionKey,
    delta: (state: string, symbol: string | null) => AutomatonMove,
    q0: string = SynthiaAutomaton.DORMANT
  ) {
    this.id = id;
    this.dimension = dimension;
    this.delta = delta;
    this.state = q0;
  }

  step(symbol: string | null): string | null {
    const move = this.delta(this.state, symbol);
    this.calls += 1;
    this.history.push({
      from: this.state,
      input: symbol,
      transition: move.transition ?? NAMED_TRANSITIONS.FLOW,
      to: move.to,
    });
    if (this.history.length > SynthiaAutomaton.REMEMBERED) {
      this.history.shift();
    }
    this.state = move.to;
    return move.output ?? null;
  }
}

export interface EmergentCrossing {
  a: string;
  b: string;
  uses: number;
  createdSeq: number;
  promotedSeq: number | null;
}

export class EmergentChannels {
  static readonly PROMOTION_THRESHOLD = 3;
  private readonly crossings = new Map<string, EmergentCrossing>();
  private seq = 0;
  private readonly threshold: number;

  constructor(threshold = EmergentChannels.PROMOTION_THRESHOLD) {
    this.threshold = threshold;
  }

  recordCrossing(a: string, b: string): EmergentCrossing {
    const key = `${a}→${b}`;
    let c = this.crossings.get(key) ?? {
      a,
      b,
      uses: 0,
      createdSeq: ++this.seq,
      promotedSeq: null,
    };
    const nextUses = c.uses + 1;
    const promotedSeq =
      c.promotedSeq === null && nextUses >= this.threshold ? ++this.seq : c.promotedSeq;
    c = { ...c, uses: nextUses, promotedSeq };
    this.crossings.set(key, c);
    return c;
  }

  all(): EmergentCrossing[] {
    return Array.from(this.crossings.values());
  }

  promoted(): EmergentCrossing[] {
    return this.all().filter((c) => c.promotedSeq !== null);
  }

  restore(kept: EmergentCrossing[]): void {
    this.crossings.clear();
    let maxSeq = 0;
    for (const c of kept) {
      this.crossings.set(`${c.a}→${c.b}`, c);
      maxSeq = Math.max(maxSeq, c.createdSeq, c.promotedSeq ?? 0);
    }
    this.seq = maxSeq;
  }
}

export class AutomataMesh {
  private readonly automata = new Map<string, SynthiaAutomaton>();
  readonly channels = new EmergentChannels();

  register(a: SynthiaAutomaton): SynthiaAutomaton {
    if (!this.automata.has(a.id)) {
      this.automata.set(a.id, a);
    }
    return this.automata.get(a.id)!;
  }

  get(id: string): SynthiaAutomaton | undefined {
    return this.automata.get(id);
  }

  route(from: string, to: string): EmergentCrossing | null {
    const a = this.automata.get(from);
    const b = this.automata.get(to);
    if (!a || !b || a.givesType !== b.takesType) return null;
    return this.channels.recordCrossing(from, to);
  }
}

export interface SeedToolSpec {
  id: string;
  label: string;
  gate: number;
}

export const SEED_TOOLS: readonly SeedToolSpec[] = [
  { id: "MESSY", label: "MESSY", gate: 3 },
  { id: "KLEIN_ANALOGY", label: "Klein analogy", gate: 4 },
  { id: "RESEARCH_BROWSER", label: "Research browser", gate: 11 },
  { id: "LANGUAGE_CONTACT", label: "Language contact", gate: 12 },
  { id: "CONVERSATION", label: "Conversation", gate: 12 },
  { id: "SUCCESS", label: "Success", gate: 14 },
  { id: "AUTOLING", label: "AUTOLING", gate: 17 },
  { id: "BROWSER_FORM", label: "Browser form", gate: 20 },
  { id: "MORPH_MIR", label: "Morph MIR", gate: 24 },
  { id: "HISTORICAL_MONTE_CARLO", label: "Historical Monte Carlo", gate: 32 },
  { id: "DISEMINER", label: "DISEMINER", gate: 48 },
  { id: "AUTONOVEL", label: "AUTONOVEL", gate: 56 },
  { id: "ICHING_GRAMMAR", label: "I Ching grammar", gate: 61 },
  { id: "GRAMMAR_CODER", label: "Computational grammar coder", gate: 62 },
] as const;

export function seedToolsAtGates(gates: number[]): SeedToolSpec[] {
  const set = new Set(gates);
  return SEED_TOOLS.filter((t) => set.has(t.gate));
}
