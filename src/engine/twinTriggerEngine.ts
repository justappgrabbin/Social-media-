import { ALL_ZODIAC_FRAMES, PLANET_BODIES, type CenterId, type ZodiacFrame } from "../types/models";
import { GeneticCodonCatalog } from "./geneticCodonCatalog";
import { HdAssetLoader } from "./hdAssetLoader";
import type { ChannelSpec, PlanetaryActivation } from "./hdModels";
import {
  Bantu,
  Mesh,
  Scanner,
  aminoAcidForGate,
  codonForGate,
} from "./twinCore";
import {
  CENTER_SLOT,
  TwinTraitEngine,
  computeThirteenActivationsInFrame,
  type TwinStanding,
  type TwinTrait,
  type TwinTraits,
} from "./twinTraitEngine";

export type HexagramJoin = "RESONANCE" | "HARMONY";

export interface TriggeredHexagram {
  gate: number;
  changing: Record<string, number[]>;
  meshes: Record<string, number>;
  frames: ZodiacFrame[];
  links: Record<string, number>;
  stutters: number;
  joinedBy: HexagramJoin | null;
  spelled: boolean;
}

export interface TraitTouch {
  frame: ZodiacFrame;
  gate: number;
  line: number;
  by: number;
}

export interface TwinSituation {
  atMs: number;
  chain: TriggeredHexagram[];
  touched: TraitTouch[];
}

export interface Nucleotide {
  lines: string;
  reads: Record<string, string>;
  sits: Record<string, string>;
  ends: Record<string, [number, number]>;
  frames: ZodiacFrame[];
  stutters: number;
}

export interface TwinTriggerState {
  waiting: Nucleotide[];
  openChain: TriggeredHexagram[];
  openTouches: TraitTouch[];
  situations: TwinSituation[];
  nudges: Record<string, number>;
  held: Record<string, number>;
  counts: Record<number, number>;
  day: Record<string, [number, number]>;
  atMs: number;
}

export interface SwarmFinishedWordPayload {
  titleLetters: string;
  gates: number[];
  line: number | null;
  frame: ZodiacFrame;
  strength: number;
}

const VOWEL_FRAMES: Record<string, ZodiacFrame[]> = {
  i: ["draconicMean"],
  a: ["siderealFagan"],
  e: ["tropical"],
  o: ["draconicTrue"],
  u: [...ALL_ZODIAC_FRAMES],
};

const DRIFT = 1.5;
const FELT = 4.0;
const STUTTER = 0.35;
const STEP = 1.0 / 16_200;
const SHAKE = 0.25 * STEP;
const MOST = 0.1;
const HALF_LIFE_MS = 24 * 60 * 60 * 1000;
const LETS_GO = 0.005;
const KEPT = 12;
const START_GATE = 41;

export function emptyTriggerState(): TwinTriggerState {
  return {
    waiting: [],
    openChain: [],
    openTouches: [],
    situations: [],
    nudges: {},
    held: {},
    counts: {},
    day: {},
    atMs: 0,
  };
}

export function traitNudgeKey(frame: ZodiacFrame, gate: number, line: number): string {
  return `${frame}/${gate}/${line}`;
}

export function hexagramGlyph(gate: number): string {
  return String.fromCodePoint(0x4dc0 + Math.max(1, Math.min(64, gate)) - 1);
}

export function traitStrengthWithNudge(
  state: TwinTriggerState,
  frame: ZodiacFrame,
  trait: TwinTrait
): number {
  const nudge = state.nudges[traitNudgeKey(frame, trait.gate, trait.line)] ?? 0;
  return Math.max(0, Math.min(1, trait.strength * (1 + nudge)));
}

function asIntBits(lines: string): number {
  let acc = 0;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i] === "1") acc |= 1 << i;
  }
  return acc;
}

function turnBits6(v: number, k: number): number {
  const shift = k % 6;
  return ((v << shift) | (v >> (6 - shift))) & 63;
}

function nucleotideOfLines(perLetter: string[]): string {
  let v = 0;
  for (let i = 0; i < perLetter.length; i++) {
    v ^= turnBits6(asIntBits(perLetter[i]), i);
  }
  const x = (v & 3) ^ ((v >> 2) & 3) ^ ((v >> 4) & 3);
  return `${x & 1}${(x >> 1) & 1}`;
}

function joinsGates(a: number, b: number, channels: ChannelSpec[]): HexagramJoin | null {
  if (aminoAcidForGate(a) === "*" || aminoAcidForGate(b) === "*") return null;
  if (aminoAcidForGate(a) === aminoAcidForGate(b)) return "RESONANCE";
  if (channels.some((c) => (c.gateA === a && c.gateB === b) || (c.gateA === b && c.gateB === a))) {
    return "HARMONY";
  }
  return null;
}

export function chartLetterPlacement(
  traits: TwinTraits,
  frame: ZodiacFrame,
  letter: string
): PlanetaryActivation {
  const chart = traits.frames.get(frame)!.chart;
  const i = Math.max(0, Math.min(25, letter.toLowerCase().charCodeAt(0) - 97));
  const body = PLANET_BODIES[i % 13];
  const side = i < 13 ? chart.personalityActivations : chart.designActivations;
  return side.find((a) => a.body === body) ?? side[0];
}

function wordsOf(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/'/g, "")
    .split(/[^a-z]+/)
    .filter((w) => w.length > 0);
}

function spellWord(word: string, traits: TwinTraits): Nucleotide {
  const reads: Record<string, string> = {};
  const sits: Record<string, string> = {};
  const ends: Record<string, [number, number]> = {};
  for (const f of ALL_ZODIAC_FRAMES) {
    reads[f] = nucleotideOfLines(Scanner.lines(word, f));
    const sitLines = word
      .split("")
      .map((c) => GeneticCodonCatalog.binaryBottomToTop(chartLetterPlacement(traits, f, c).sub.gate));
    sits[f] = nucleotideOfLines(sitLines);
    const first = chartLetterPlacement(traits, f, word[0]).sub.base;
    const last = chartLetterPlacement(traits, f, word[word.length - 1]).sub.base;
    ends[f] = [first, last];
  }
  const framesSet = new Set<ZodiacFrame>();
  for (const c of word) {
    for (const f of VOWEL_FRAMES[c] ?? []) framesSet.add(f);
  }
  let stutters = 0;
  for (let i = 1; i < word.length; i++) {
    if (word[i] === word[i - 1]) stutters++;
  }
  return {
    lines: nucleotideOfLines(Scanner.whole(word)),
    reads,
    sits,
    ends,
    frames: Array.from(framesSet),
    stutters,
  };
}

function codonOfNucleotides(three: Nucleotide[]): TriggeredHexagram {
  const what = three.map((n) => n.lines).join("");
  const changing: Record<string, number[]> = {};
  const meshes: Record<string, number> = {};
  const links: Record<string, number> = {};
  const framesSet = new Set<ZodiacFrame>();
  let stutters = 0;

  for (const f of ALL_ZODIAC_FRAMES) {
    const rStr = three.map((n) => n.reads[f]).join("");
    const sStr = three.map((n) => n.sits[f]).join("");
    const m = Mesh.of(rStr, sStr);
    changing[f] = m.differs;
    meshes[f] = m.strength;
    let linkCount = 0;
    for (let i = 0; i < 2; i++) {
      if (Bantu.connects(three[i].ends[f][1], three[i + 1].ends[f][0])) linkCount++;
    }
    links[f] = linkCount / 2;
  }

  for (const n of three) {
    for (const f of n.frames) framesSet.add(f);
    stutters += n.stutters;
  }

  return {
    gate: GeneticCodonCatalog.gateFromBinary(what),
    changing,
    meshes,
    frames: Array.from(framesSet),
    links,
    stutters,
    joinedBy: null,
    spelled: false,
  };
}

function computeDayMesh(traits: TwinTraits, nowMs: number): Record<string, [number, number]> {
  const day: Record<string, [number, number]> = {};
  for (const f of ALL_ZODIAC_FRAMES) {
    const ft = traits.frames.get(f);
    if (!ft) continue;
    const sun = computeThirteenActivationsInFrame(
      nowMs,
      f,
      ft.chart.birthJulianDayUt,
      ft.chart.input.nodeMode
    ).find((a) => a.body === "SUN");
    if (sun) day[f] = [sun.sub.gate, sun.sub.line];
  }
  return day;
}

function litByDay(
  day: Record<string, [number, number]>,
  frame: ZodiacFrame,
  gate: number,
  line: number
): number {
  const pair = day[frame];
  if (!pair) return 1.0;
  const [g, l] = pair;
  const inLine = line === l || Math.abs(line - l) === 3 ? 1.0 : 0.0;
  const strength = Mesh.of(
    GeneticCodonCatalog.binaryBottomToTop(gate),
    GeneticCodonCatalog.binaryBottomToTop(g)
  ).strength;
  return 0.5 + (strength + inLine) / 2;
}

function turnedBy(gate: number, line: number, changes: boolean): number {
  const sitsRight =
    (GeneticCodonCatalog.binaryBottomToTop(gate)[line - 1] === "1") === (line % 2 === 1);
  return sitsRight !== changes ? 1 : -1;
}

function lineWeight(line: number, crowd: number): number {
  return 1 + (line * Math.log(Math.max(1, crowd))) / Math.log(6);
}

function clampNudge(v: number): number {
  return Math.max(-MOST, Math.min(MOST, v));
}

function moveTrait(
  s: TwinTriggerState,
  frame: ZodiacFrame,
  gate: number,
  line: number,
  center: CenterId,
  by: number,
  record: boolean
): TwinTriggerState {
  const k = traitNudgeKey(frame, gate, line);
  const openTouches = record
    ? [...s.openTouches, { frame, gate, line, by }]
    : s.openTouches;
  if (center === "SOLAR_PLEXUS" && by < 0) {
    const holding = (s.held[k] ?? 0) + by;
    if (holding > -LETS_GO) {
      return {
        ...s,
        held: { ...s.held, [k]: holding },
        openTouches,
      };
    }
    const nextHeld = { ...s.held };
    delete nextHeld[k];
    return {
      ...s,
      held: nextHeld,
      nudges: { ...s.nudges, [k]: clampNudge((s.nudges[k] ?? 0) + holding) },
      openTouches,
    };
  }
  return {
    ...s,
    nudges: { ...s.nudges, [k]: clampNudge((s.nudges[k] ?? 0) + by) },
    openTouches,
  };
}

function closeOpenChain(s: TwinTriggerState, nowMs: number): TwinTriggerState {
  let situations = s.situations;
  if (s.openChain.length >= 2) {
    const grouped = new Map<string, TraitTouch>();
    for (const t of s.openTouches) {
      const tk = traitNudgeKey(t.frame, t.gate, t.line);
      const prev = grouped.get(tk);
      if (prev) prev.by += t.by;
      else grouped.set(tk, { ...t });
    }
    const touched = Array.from(grouped.values()).sort((a, b) => Math.abs(b.by) - Math.abs(a.by));
    situations = [{ atMs: nowMs, chain: s.openChain, touched }, ...situations].slice(0, KEPT);
  }
  return {
    ...s,
    openChain: [],
    openTouches: [],
    situations,
  };
}

function touchGate(
  state: TwinTriggerState,
  traits: TwinTraits,
  frame: ZodiacFrame,
  gate: number,
  hex: TriggeredHexagram,
  force: number
): TwinTriggerState {
  let s = state;
  const crowd = s.counts[hex.gate] ?? 1;
  const chList = hex.changing[frame] ?? [];
  for (let line = 1; line <= 6; line++) {
    const trait = TwinTraitEngine.traitAt(traits, frame, gate, line);
    if (!trait.now.gate) continue;
    const changes = gate === hex.gate && chList.includes(line);
    const by =
      turnedBy(gate, line, changes) *
      force *
      litByDay(s.day, frame, gate, line) *
      lineWeight(line, crowd) *
      (1 + CENTER_SLOT[trait.center] / 10);
    s = moveTrait(s, frame, gate, line, trait.center, by, true);
  }
  return s;
}

function landHexagram(
  before: TwinTriggerState,
  traits: TwinTraits,
  made: TriggeredHexagram,
  nowMs: number,
  channels: ChannelSpec[]
): TwinTriggerState {
  let s = before;
  const stop = aminoAcidForGate(made.gate) === "*";
  const lastHex = s.openChain[s.openChain.length - 1];
  const join =
    lastHex && made.gate !== START_GATE ? joinsGates(lastHex.gate, made.gate, channels) : null;
  if (!join) s = closeOpenChain(s, nowMs);
  const hex: TriggeredHexagram = { ...made, joinedBy: join };
  if (stop) return s;

  const openChain = [...s.openChain, hex];
  const counts = { ...s.counts, [hex.gate]: (s.counts[hex.gate] ?? 0) + 1 };
  s = { ...s, openChain, counts };

  const isFelt = hex.spelled || hex.frames.length >= 3;
  const force =
    (isFelt ? Math.max(1, hex.frames.length) * FELT : DRIFT) *
    (1 + hex.stutters * STUTTER) *
    STEP;

  const partners = channels
    .filter((c) => c.gateA === hex.gate || c.gateB === hex.gate)
    .map((c) => (c.gateA === hex.gate ? c.gateB : c.gateA));

  const reach: Array<{ frames: ZodiacFrame[]; gate: number; share: number }> = [];
  if (join !== null && s.openChain.length >= 3) {
    const distinctGates = Array.from(new Set(s.openChain.map((h) => h.gate)));
    for (const g of distinctGates) {
      reach.push({ frames: [...ALL_ZODIAC_FRAMES], gate: g, share: 0.45 });
    }
  } else if (join === "HARMONY") {
    reach.push({ frames: hex.frames, gate: hex.gate, share: 0.7 });
    reach.push({ frames: ["draconicMean"], gate: hex.gate, share: 0.3 });
  } else if (join === "RESONANCE") {
    reach.push({ frames: hex.frames, gate: hex.gate, share: 0.6 });
    for (const p of partners) {
      reach.push({ frames: hex.frames, gate: p, share: 0.6 });
    }
  } else {
    reach.push({ frames: hex.frames, gate: hex.gate, share: 1.0 });
  }

  for (const r of reach) {
    for (const frame of r.frames) {
      const m = (hex.meshes[frame] ?? 0) * (hex.links[frame] ?? 0);
      if (m > 0) {
        s = touchGate(s, traits, frame, r.gate, hex, force * r.share * m);
      }
    }
  }
  return s;
}

export const TwinTriggerEngine = {
  MOST,
  HALF_LIFE_MS,
  codonFor: codonForGate,
  aminoAcidFor: aminoAcidForGate,
  glyphOf: hexagramGlyph,

  isFelt(hex: TriggeredHexagram): boolean {
    return hex.spelled || hex.frames.length >= 3;
  },

  rest(state: TwinTriggerState, nowMs: number): TwinTriggerState {
    if (state.atMs === 0 || nowMs <= state.atMs) {
      return { ...state, atMs: Math.max(state.atMs, nowMs) };
    }
    const left = Math.pow(0.5, (nowMs - state.atMs) / HALF_LIFE_MS);
    const nudges: Record<string, number> = {};
    for (const [k, v] of Object.entries(state.nudges)) {
      const next = v * left;
      if (Math.abs(next) > 1e-7) nudges[k] = next;
    }
    return { ...state, nudges, atMs: nowMs };
  },

  trigger(
    state: TwinTriggerState,
    traits: TwinTraits,
    text: string,
    nowMs: number = Date.now()
  ): TwinTriggerState {
    const channels = HdAssetLoader.bodyGraphTemplate().channels;
    let s: TwinTriggerState = {
      ...TwinTriggerEngine.rest(state, nowMs),
      counts: {},
      day: computeDayMesh(traits, nowMs),
    };
    const here = new Map<string, number>();

    for (const word of wordsOf(text)) {
      const readByFrame: Record<ZodiacFrame, string[]> = {
        tropical: Scanner.lines(word, "tropical"),
        draconicMean: Scanner.lines(word, "draconicMean"),
        draconicTrue: Scanner.lines(word, "draconicTrue"),
        siderealFagan: Scanner.lines(word, "siderealFagan"),
      };
      for (let i = 0; i < word.length; i++) {
        const c = word[i];
        for (const frame of ALL_ZODIAC_FRAMES) {
          const spot = chartLetterPlacement(traits, frame, c);
          const mesh = Mesh.of(
            readByFrame[frame][i],
            GeneticCodonCatalog.binaryBottomToTop(spot.sub.gate)
          );
          if (!mesh.meshes) continue;
          const trait = TwinTraitEngine.traitAt(traits, frame, spot.sub.gate, spot.sub.line);
          if (!trait.now.gate) continue;
          const hk = traitNudgeKey(frame, spot.sub.gate, spot.sub.line);
          const crowd = (here.get(hk) ?? 0) + 1;
          here.set(hk, crowd);
          const by =
            turnedBy(spot.sub.gate, spot.sub.line, mesh.differs.includes(spot.sub.line)) *
            SHAKE *
            mesh.strength *
            litByDay(s.day, frame, spot.sub.gate, spot.sub.line) *
            lineWeight(spot.sub.line, crowd) *
            (1 + CENTER_SLOT[trait.center] / 10);
          s = moveTrait(s, frame, spot.sub.gate, spot.sub.line, trait.center, by, false);
        }
      }

      if (word.length < 2) continue;
      const nextWaiting = [...s.waiting, spellWord(word, traits)];
      if (nextWaiting.length === 3) {
        const made = codonOfNucleotides(nextWaiting);
        s = landHexagram({ ...s, waiting: [] }, traits, made, nowMs, channels);
      } else {
        s = { ...s, waiting: nextWaiting };
      }
    }
    return s;
  },

  matched(
    state: TwinTriggerState,
    traits: TwinTraits,
    word: SwarmFinishedWordPayload,
    nowMs: number = Date.now()
  ): TwinTriggerState {
    const channels = HdAssetLoader.bodyGraphTemplate().channels;
    let s: TwinTriggerState = {
      ...TwinTriggerEngine.rest(state, nowMs),
      counts: {},
      day: computeDayMesh(traits, nowMs),
    };
    let stutters = 0;
    for (let i = 1; i < word.titleLetters.length; i++) {
      if (word.titleLetters[i] === word.titleLetters[i - 1]) stutters++;
    }
    for (const gate of word.gates) {
      const hex: TriggeredHexagram = {
        gate,
        changing: word.line !== null ? { [word.frame]: [word.line] } : {},
        meshes: { [word.frame]: word.strength },
        frames: [word.frame],
        links: { [word.frame]: 1.0 },
        spelled: true,
        stutters,
        joinedBy: null,
      };
      s = landHexagram(s, traits, hex, nowMs, channels);
    }
    return s;
  },

  standing(
    situation: TwinSituation,
    traits: TwinTraits,
    nowMs: number,
    frame: ZodiacFrame
  ): TwinStanding {
    const days = Math.max(0, (nowMs - situation.atMs) / (24 * 60 * 60 * 1000));
    return TwinTraitEngine.standing(traits, "ASKED", days, frame);
  },

  serialize(state: TwinTriggerState): string {
    return JSON.stringify(state);
  },

  deserialize(raw: string | null): TwinTriggerState {
    if (!raw) return emptyTriggerState();
    try {
      const parsed = JSON.parse(raw) as Partial<TwinTriggerState>;
      return {
        waiting: Array.isArray(parsed.waiting) ? parsed.waiting : [],
        openChain: Array.isArray(parsed.openChain) ? parsed.openChain : [],
        openTouches: Array.isArray(parsed.openTouches) ? parsed.openTouches : [],
        situations: Array.isArray(parsed.situations) ? parsed.situations : [],
        nudges: parsed.nudges ?? {},
        held: parsed.held ?? {},
        counts: parsed.counts ?? {},
        day: parsed.day ?? {},
        atMs: typeof parsed.atMs === "number" ? parsed.atMs : 0,
      };
    } catch {
      return emptyTriggerState();
    }
  },
};
