import { ALL_ZODIAC_FRAMES, CENTER_META, PLANET_META, type ZodiacFrame } from "../types/models";
import { GeneticCodonCatalog } from "./geneticCodonCatalog";
import { HdAssetLoader } from "./hdAssetLoader";
import {
  AutomataMesh,
  BASE_DIMENSIONS,
  Bantu,
  EmergentChannels,
  Mesh,
  NAMED_TRANSITIONS,
  SEED_TOOLS,
  Scanner,
  SynthiaAutomaton,
  baseDimensionForFrame,
  frameForBaseDimension,
  seedToolsAtGates,
  type BaseDimensionKey,
  type EmergentCrossing,
  type MeshKind,
  type SeedToolSpec,
} from "./twinCore";
import type { TwinFrameTraits, TwinTraits } from "./twinTraitEngine";
import type { SwarmFinishedWordPayload } from "./twinTriggerEngine";

export type NamedKind = "PLACE" | "PERSON" | "THING" | "PLANET";

export interface NamedEntity {
  name: string;
  kind: NamedKind;
  here: boolean;
}

export type TitleLevel = "DIMENSION" | "CENTER" | "CHANNEL" | "GATE" | "LINE";

export interface ActiveTitle {
  title: string;
  level: TitleLevel;
  gates: number[];
  line: number | null;
  letters: string;
  spoken: string;
}

export function lettersOfText(text: string): string {
  return text
    .toLowerCase()
    .split("")
    .filter((c) => c >= "a" && c <= "z")
    .join("");
}

function makeActiveTitle(
  title: string,
  level: TitleLevel,
  gates: number[],
  line: number | null
): ActiveTitle {
  const letters = lettersOfText(title);
  const lower = title.toLowerCase();
  const spoken =
    level === "DIMENSION"
      ? title.toUpperCase()
      : level === "GATE"
      ? lower.charAt(0).toUpperCase() + lower.slice(1)
      : lower;
  return { title, level, gates, line, letters, spoken };
}

export interface CarriedWord {
  frame: ZodiacFrame;
  placement: number;
  gate: number;
  line: number;
  title: string;
  letters: string;
}

export interface SwarmPiece {
  text: string;
  strength: number;
  from: SwarmPiece[];
  rested: number;
  cameFrom: string;
  by: CarriedWord | null;
}

export interface SwarmLeading {
  dimension: BaseDimensionKey;
  letter: string;
  cameFrom: string;
}

export interface SwarmConnected {
  a: string;
  b: string;
  place: string;
  led: BaseDimensionKey;
  times: number;
  first: number;
}

export interface WalkedWord {
  word: string;
  frame: ZodiacFrame;
  place: string;
  led: BaseDimensionKey;
  cameFrom: string[];
  atMs: number;
}

export interface SwarmWord {
  title: ActiveTitle;
  frame: ZodiacFrame;
  leading: BaseDimensionKey;
  strength: number;
  sound: string;
  channelFrom: string | null;
  atMs: number;
  gates: number[];
}

export interface LitWord {
  title: ActiveTitle;
  frame: ZodiacFrame;
  lit: boolean[];
  steady: boolean;
  reliability: number;
  isFull: boolean;
  tools: SeedToolSpec[];
}

export interface SenseReading {
  dimension: BaseDimensionKey;
  sense: string;
  of: string;
  how: MeshKind | null;
  strength: number;
}

export interface GrowingWord {
  dimension: BaseDimensionKey;
  piece: string;
  toward: string;
  needs: string;
}

export interface LetterCount {
  letter: string;
  count: number;
}

export interface SwarmParticleSnapshot {
  x: number;
  y: number;
  letter: string;
  dimension: BaseDimensionKey;
  energy: number;
  title: string;
}

export interface SwarmSpotSnapshot {
  x: number;
  y: number;
  name: string;
  kind: NamedKind;
  here: boolean;
}

export interface SwarmView {
  step: number;
  moving: number;
  senses: SenseReading[];
  growing: GrowingWord[];
  meetingNext: string[];
  words: SwarmWord[];
  lit: LitWord[];
  channels: EmergentCrossing[];
  held: Record<BaseDimensionKey, LetterCount[]>;
  leading: SwarmLeading | null;
  walked: WalkedWord[];
  carried: Record<BaseDimensionKey, CarriedWord[]>;
  activeCount: number;
  activeKeys: Set<string>;
  particles: SwarmParticleSnapshot[];
  spots: SwarmSpotSnapshot[];
  perception: string;
}

export const LetterDimension = {
  ofLetter(letter: string): BaseDimensionKey {
    const c = letter.toLowerCase();
    if (c === "i") return "MOVEMENT";
    if (c === "a") return "EVOLUTION";
    if (c === "e" || c === "b") return "BEING";
    if (c === "o") return "DESIGN";
    if (c === "u" || c === "m" || c === "n") return "SPACE";
    if ("cdgkqp tx".includes(c) && "cdgkqptx".includes(c)) return "MOVEMENT";
    if ("fhsvz".includes(c)) return "EVOLUTION";
    return "DESIGN";
  },

  ofCapital(letter: string): BaseDimensionKey {
    return Scanner.leads(letter) ?? LetterDimension.ofLetter(letter);
  },

  ofFrame(frame: ZodiacFrame): BaseDimensionKey {
    return baseDimensionForFrame(frame);
  },

  frameOf(d: BaseDimensionKey): ZodiacFrame | null {
    return frameForBaseDimension(d);
  },

  senseOf(d: BaseDimensionKey): string {
    switch (d) {
      case "MOVEMENT":
        return "Seeing";
      case "EVOLUTION":
        return "Taste";
      case "BEING":
        return "Touch";
      case "DESIGN":
        return "Smell";
      case "SPACE":
        return "Hearing";
    }
  },
};

const TRIGRAM_NOISE: Record<string, string> = {
  "111": "doom",
  "110": "ding",
  "101": "zip",
  "100": "crash",
  "011": "tweet",
  "010": "hmmm",
  "001": "thrum",
  "000": "chirr",
};

export const TrigramSound = {
  of(gate: number): string {
    const bits = GeneticCodonCatalog.binaryBottomToTop(gate);
    return `${TRIGRAM_NOISE[bits.slice(0, 3)] ?? "hmmm"}-${TRIGRAM_NOISE[bits.slice(3, 6)] ?? "ding"}`;
  },
};

interface InternalParticle {
  word: CarriedWord;
  wordKey: string;
  index: number;
  letter: string;
  lines: string;
  automaton: SynthiaAutomaton;
  along: number;
  side: number;
  dimension: BaseDimensionKey;
  drift: number;
  bestSide: number;
  bestFit: number;
  upright: boolean;
  at: string | null;
  energy: number;
}

interface InternalLight {
  title: ActiveTitle;
  frame: ZodiacFrame;
  strengths: number[];
  lit: boolean[];
  steady: boolean;
  since: number;
}

interface InternalSpot {
  named: NamedEntity;
  index: number;
  letters: Set<string>;
  capital: string | null;
  x: number;
  y: number;
  gates: Record<ZodiacFrame, number>;
  id: string;
}

class DeterministicRng {
  private s: number;
  constructor(seed: number) {
    this.s = (seed >>> 0) || 1;
  }
  nextDouble(): number {
    this.s = (Math.imul(1664525, this.s) + 1013904223) >>> 0;
    return this.s / 4294967296;
  }
}

const STRIDE = 0.08;
const REACH = 0.22;
const SPACING = 0.02;
const CLOSE = 0.1;
const FADES = 0.9;
const FULL = 6;
const PATIENCE = 90;
const REST = 600;
const LETTER_LASTS = 30;
const KEPT = 12;
const ARMS_LENGTH = 1.0;
const HALF_ROOT = Math.SQRT1_2;
const WALK_KEPT = 500;

function carriedWordKey(w: CarriedWord): string {
  return `${w.frame}:${w.placement}:${w.gate}:${w.line}`;
}

export class TwinSwarm {
  private readonly mesh = new AutomataMesh();
  private readonly words = new EmergentChannels();
  private readonly seed: number;
  private particles: InternalParticle[] = [];
  private carried: CarriedWord[] = [];
  private activeKeys = new Set<string>();
  private bases: Record<string, number[]> = {};
  private readonly strengths = new Map<string, number[]>();
  private holding: Record<string, InternalSpot[]> = {};
  private spots: InternalSpot[] = [];
  private titles: Record<ZodiacFrame, ActiveTitle[]> = {
    tropical: [],
    draconicMean: [],
    draconicTrue: [],
    siderealFagan: [],
  };
  private openings: Record<ZodiacFrame, Set<string>> = {
    tropical: new Set(),
    draconicMean: new Set(),
    draconicTrue: new Set(),
    siderealFagan: new Set(),
  };
  private follows: Record<ZodiacFrame, Map<string, Set<string>>> = {
    tropical: new Map(),
    draconicMean: new Map(),
    draconicTrue: new Map(),
    siderealFagan: new Map(),
  };
  private pieces: SwarmPiece[] = [];
  private leading: SwarmLeading | null = null;
  private capitalPending: { lead: SwarmLeading; dist: number } | null = null;
  private placeName = "";
  private readonly connected = new Map<string, SwarmConnected>();
  private readonly walked: WalkedWord[] = [];
  private readonly resting = new Map<string, number>();
  private readonly made: SwarmWord[] = [];
  private readonly lights = new Map<string, InternalLight>();
  private bodyOf: TwinTraits | null = null;
  private whoseKey = "";
  private around: NamedEntity[] = [];
  private step = 0;

  constructor(seed = 1) {
    this.seed = seed;
  }

  private isGateActive(held: TwinFrameTraits, gate: number): boolean {
    const t = held.byGateLine.get(`${gate}.1`);
    if (t?.now.channel) return true;
    return [...held.sky, ...held.company].some((a) => a.sub.gate === gate);
  }

  private buildTitlesOf(traits: TwinTraits, frame: ZodiacFrame): ActiveTitle[] {
    const held = traits.frames.get(frame)!;
    const tmpl = HdAssetLoader.bodyGraphTemplate();
    const gatesMeta = new Map(tmpl.gateCatalog.map((g) => [g.gate, g]));
    const activeGates = Array.from(
      new Set(held.traits.filter((t) => t.now.gate && this.isGateActive(held, t.gate)).map((t) => t.gate))
    );
    const activeGateSet = new Set(activeGates);
    const sun = held.chart.personalityActivations.find((a) => a.body === "SUN") ?? held.chart.personalityActivations[0];

    const list: ActiveTitle[] = [];
    list.push(
      makeActiveTitle(
        BASE_DIMENSIONS[LetterDimension.ofFrame(frame)].dimension,
        "DIMENSION",
        [sun.sub.gate],
        sun.sub.line
      )
    );

    for (const c of held.centers) {
      if (!c.givesNow) continue;
      const inCenter = held.traits.filter((t) => t.center === c.center);
      const strongest = inCenter.reduce((best, cur) => (cur.now.total > best.now.total ? cur : best), inCenter[0]);
      const cMeta = tmpl.centers.find((m) => m.id === c.center);
      if (strongest) {
        list.push(
          makeActiveTitle(
            CENTER_META[c.center].displayName ?? cMeta?.id ?? c.center,
            "CENTER",
            [strongest.gate],
            strongest.line
          )
        );
      }
    }

    for (const ch of tmpl.channels) {
      if (activeGateSet.has(ch.gateA) && activeGateSet.has(ch.gateB)) {
        list.push(makeActiveTitle(ch.name, "CHANNEL", [ch.gateA, ch.gateB], null));
      }
    }

    for (const g of activeGates) {
      const gm = gatesMeta.get(g);
      if (gm) list.push(makeActiveTitle(gm.name, "GATE", [g], null));
    }

    for (const t of held.traits) {
      if (t.now.line && activeGateSet.has(t.gate)) {
        list.push(makeActiveTitle(t.title.split(" - ")[0], "LINE", [t.gate], t.line));
      }
    }

    const seenLetters = new Set<string>();
    return list.filter((item) => {
      if (item.letters.length < 2 || seenLetters.has(item.letters)) return false;
      seenLetters.add(item.letters);
      return true;
    });
  }

  private buildSpots(traits: TwinTraits, near: NamedEntity[]): InternalSpot[] {
    const wheel = HdAssetLoader.bodyGraphTemplate().mandalaGateOrder;
    const makeSpot = (
      named: NamedEntity,
      index: number,
      letters: string,
      capital: string | null,
      gates: Record<ZodiacFrame, number>
    ): InternalSpot => {
      const idx = Math.max(0, wheel.indexOf(gates.tropical));
      const turn = (2 * Math.PI * idx) / wheel.length;
      const far = named.here ? 0.45 : 2.0;
      return {
        named,
        index,
        letters: new Set(letters.split("")),
        capital,
        x: far * Math.cos(turn),
        y: far * Math.sin(turn),
        gates,
        id: `${named.name}/${index}`,
      };
    };

    const ownByFrame = new Map<ZodiacFrame, Set<number>>();
    for (const f of ALL_ZODIAC_FRAMES) {
      ownByFrame.set(
        f,
        new Set(traits.frames.get(f)!.traits.filter((t) => t.own.gate).map((t) => t.gate))
      );
    }

    const spots: InternalSpot[] = [];
    const tropSky = traits.frames.get("tropical")!.sky;
    for (const act of tropSky) {
      const gates = {} as Record<ZodiacFrame, number>;
      let touchesOwn = false;
      for (const f of ALL_ZODIAC_FRAMES) {
        const match = traits.frames.get(f)!.sky.find((s) => s.body === act.body);
        const g = match?.sub.gate ?? act.sub.gate;
        gates[f] = g;
        if (ownByFrame.get(f)!.has(g)) touchesOwn = true;
      }
      const name = PLANET_META[act.body].displayName;
      const letters = lettersOfText(name);
      if (letters.length > 0) {
        spots.push(
          makeSpot({ name, kind: "PLANET", here: touchesOwn }, 0, letters, letters[0], gates)
        );
      }
    }

    for (const n of near) {
      const letters = lettersOfText(n.name);
      if (!letters) continue;
      if (
        n.kind === "PERSON" &&
        n.here &&
        traits.companyName &&
        n.name === traits.companyName
      ) {
        const allHaveCompany = ALL_ZODIAC_FRAMES.every(
          (f) => (traits.frames.get(f)?.company.length ?? 0) > 0
        );
        if (allHaveCompany) {
          const gates = {} as Record<ZodiacFrame, number>;
          for (const f of ALL_ZODIAC_FRAMES) {
            const comp = traits.frames.get(f)!.company;
            gates[f] = (comp.find((a) => a.body === "SUN") ?? comp[0]).sub.gate;
          }
          spots.push(makeSpot(n, 0, letters, letters[0], gates));
          continue;
        }
      }
      const byFrame = {} as Record<ZodiacFrame, number[]>;
      for (const f of ALL_ZODIAC_FRAMES) byFrame[f] = Scanner.read(letters, f);
      for (let i = 0; i < letters.length; i++) {
        const gates = {} as Record<ZodiacFrame, number>;
        for (const f of ALL_ZODIAC_FRAMES) gates[f] = byFrame[f][i];
        spots.push(makeSpot(n, i, letters[i], i === 0 ? letters[0] : null, gates));
      }
    }
    return spots;
  }

  private framesToRead(): ZodiacFrame[] {
    if (this.leading) {
      const f = LetterDimension.frameOf(this.leading.dimension);
      if (f) return [f];
    }
    return [...ALL_ZODIAC_FRAMES];
  }

  private readFrameOfWord(w: CarriedWord): ZodiacFrame {
    if (this.leading) {
      const f = LetterDimension.frameOf(this.leading.dimension);
      if (f) return f;
    }
    return w.frame;
  }

  wake(traits: TwinTraits): void {
    const inp = traits.sourceInput;
    this.whoseKey = `${inp.name}|${inp.birthDate}|${inp.birthTime}|${inp.placeLabel}`;
    this.pieces = [];
    this.connected.clear();
    this.walked.length = 0;
    this.leading = null;
    this.placeName = "";
    this.made.length = 0;
    this.lights.clear();
    this.resting.clear();

    const sits: Record<string, ReturnType<typeof Array.prototype.slice>> = {};
    this.bases = {};
    const carriedList: CarriedWord[] = [];
    const particleList: InternalParticle[] = [];

    for (const f of ALL_ZODIAC_FRAMES) {
      const ch = traits.frames.get(f)!.chart;
      const all = [...ch.personalityActivations, ...ch.designActivations];
      sits[f] = all;
      this.bases[f] = all.map((a) => a.sub.base);
      all.forEach((a, idx) => {
        const trait = traits.frames.get(f)!.byGateLine.get(`${a.sub.gate}.${a.sub.line}`);
        const titleText = (trait?.title ?? `Gate ${a.sub.gate}`).split(" - ")[0];
        const word: CarriedWord = {
          frame: f,
          placement: idx,
          gate: a.sub.gate,
          line: a.sub.line,
          title: titleText,
          letters: lettersOfText(titleText),
        };
        carriedList.push(word);

        const wKey = carriedWordKey(word);
        const readLines = Scanner.lines(word.letters, f);
        for (let i = 0; i < word.letters.length; i++) {
          const c = word.letters[i];
          const aid = `${f}/${c}`;
          let auto = this.mesh.get(aid);
          if (!auto) {
            auto = this.mesh.register(
              new SynthiaAutomaton(aid, LetterDimension.ofFrame(f), (state, found) => {
                if (found === "." && state === SynthiaAutomaton.ACTIVE) {
                  return { to: SynthiaAutomaton.WEAKENING, transition: NAMED_TRANSITIONS.WEAKENING };
                }
                if (found === "." && state === SynthiaAutomaton.WEAKENING) {
                  return { to: SynthiaAutomaton.DORMANT, transition: NAMED_TRANSITIONS.DORMANCY };
                }
                if (found === ".") return { to: state };
                if (state === SynthiaAutomaton.DORMANT) {
                  return { to: SynthiaAutomaton.ACTIVE, transition: NAMED_TRANSITIONS.IGNITION, output: found };
                }
                if (state === SynthiaAutomaton.WEAKENING) {
                  return { to: SynthiaAutomaton.ACTIVE, transition: NAMED_TRANSITIONS.REACTIVATION, output: found };
                }
                return { to: SynthiaAutomaton.ACTIVE, transition: NAMED_TRANSITIONS.FLOW, output: found };
              })
            );
          }
          let along = a.longitudeDeg / 180 - 1 - i * SPACING;
          if (along < -1) along += 2;
          particleList.push({
            word,
            wordKey: wKey,
            index: i,
            letter: c,
            lines: readLines[i] ?? "000000",
            automaton: auto,
            along,
            side: (a.sub.line - 3.5) / 3,
            dimension: LetterDimension.ofFrame(f),
            drift: 0,
            bestSide: (a.sub.line - 3.5) / 3,
            bestFit: 0,
            upright: false,
            at: null,
            energy: 0,
          });
        }
      });
    }

    this.carried = carriedList;
    this.particles = particleList;
  }

  private shift(): void {
    const readCache = new Map<string, string[]>();
    for (const w of this.carried) {
      readCache.set(carriedWordKey(w), Scanner.lines(w.letters, this.readFrameOfWord(w)));
    }
    for (const p of this.particles) {
      p.lines = readCache.get(p.wordKey)?.[p.index] ?? "000000";
    }
    const framesNow = this.framesToRead();
    while (true) {
      const lost = this.pieces.filter(
        (pc) => pc.from.length > 0 && !framesNow.some((f) => this.openings[f].has(pc.text))
      );
      if (lost.length === 0) break;
      const lostSet = new Set(lost);
      this.pieces = this.pieces.filter((pc) => !lostSet.has(pc));
      for (const l of lost) this.pieces.push(...l.from);
    }
  }

  surround(traits: TwinTraits, near: NamedEntity[]): void {
    const inp = traits.sourceInput;
    const key = `${inp.name}|${inp.birthDate}|${inp.birthTime}|${inp.placeLabel}`;
    if (key !== this.whoseKey) {
      this.wake(traits);
    }
    if (this.bodyOf !== traits) {
      for (const f of ALL_ZODIAC_FRAMES) {
        const list = this.buildTitlesOf(traits, f);
        this.titles[f] = list;
        const openSet = new Set<string>();
        const followMap = new Map<string, Set<string>>();
        for (const t of list) {
          for (let i = 0; i < t.letters.length; i++) {
            for (let j = i + 1; j <= t.letters.length; j++) {
              openSet.add(t.letters.slice(i, j));
            }
            for (let j = i + 1; j < t.letters.length; j++) {
              const pre = t.letters.slice(i, j);
              if (!followMap.has(pre)) followMap.set(pre, new Set());
              const nextSet = followMap.get(pre)!;
              for (let k = j + 1; k <= t.letters.length; k++) {
                nextSet.add(t.letters.slice(j, k));
              }
            }
          }
        }
        this.openings[f] = openSet;
        this.follows[f] = followMap;
      }

      this.activeKeys = new Set(
        this.carried
          .filter((w) => this.isGateActive(traits.frames.get(w.frame)!, w.gate))
          .map(carriedWordKey)
      );

      for (const p of this.particles) {
        if (!this.activeKeys.has(p.wordKey)) {
          p.at = null;
          p.energy = 0;
        }
      }

      for (const [lk, lv] of Array.from(this.lights.entries())) {
        if (!this.titles[lv.frame].some((t) => t.letters === lv.title.letters)) {
          this.lights.delete(lk);
        }
      }
    }

    this.bodyOf = traits;
    this.around = near;
    this.spots = this.buildSpots(traits, near);

    const hold: Record<string, InternalSpot[]> = {};
    for (let c = 97; c <= 122; c++) {
      const ch = String.fromCharCode(c);
      hold[ch] = this.spots.filter((sp) => sp.letters.has(ch));
    }
    this.holding = hold;

    const currentPlace = near.find((n) => n.kind === "PLACE" && n.here)?.name ?? "";
    if (currentPlace !== this.placeName) {
      this.placeName = currentPlace;
      this.leading = null;
    }
    this.shift();

    const stillIds = new Set(this.spots.map((sp) => sp.id));
    for (const p of this.particles) {
      p.bestFit = 0;
      if (p.at && !stillIds.has(p.at)) p.at = null;
    }
  }

  private placeParticle(p: InternalParticle): [number, number] {
    let x = 0;
    let y = 0;
    switch (p.dimension) {
      case "MOVEMENT":
        x = p.side;
        y = p.along;
        break;
      case "BEING":
        x = p.along;
        y = p.side;
        break;
      case "DESIGN":
        x = (p.along + p.side) * HALF_ROOT;
        y = (p.along - p.side) * HALF_ROOT;
        break;
      case "EVOLUTION":
        x = p.upright ? p.side : p.along;
        y = p.upright ? p.along : p.side;
        break;
      case "SPACE":
        x = 0;
        y = 0;
        break;
    }
    const far = Math.hypot(x, y);
    return far <= ARMS_LENGTH ? [x, y] : [(x / far) * ARMS_LENGTH, (y / far) * ARMS_LENGTH];
  }

  private meshWith(p: InternalParticle, s: InternalSpot): number {
    const gate = s.gates[this.readFrameOfWord(p.word)];
    let arr = this.strengths.get(p.lines);
    if (!arr) {
      arr = new Array<number>(64);
      for (let g = 1; g <= 64; g++) {
        arr[g - 1] = Mesh.of(p.lines, GeneticCodonCatalog.binaryBottomToTop(g)).strength;
      }
      this.strengths.set(p.lines, arr);
    }
    return arr[gate - 1] ?? 0;
  }

  private fitParticle(p: InternalParticle, s: InternalSpot, x: number, y: number): number {
    if (!s.letters.has(p.letter)) return 0;
    const d = Math.hypot(s.x - x, s.y - y);
    return this.meshWith(p, s) / (d * d + CLOSE * CLOSE);
  }

  private meetParticle(p: InternalParticle): void {
    const [x, y] = this.placeParticle(p);
    const candidates = this.holding[p.letter] ?? [];
    let near: InternalSpot | null = null;
    let minD = REACH;
    for (const sp of candidates) {
      const dist = Math.hypot(sp.x - x, sp.y - y);
      if (dist < minD) {
        minD = dist;
        near = sp;
      }
    }

    if (!near) {
      p.at = null;
    } else if (near.id !== p.at) {
      p.at = near.id;
      const strength = this.meshWith(p, near);
      if (strength > 0) {
        p.automaton.step(p.letter);
        p.energy = 1.0;
        if (!this.leading && near.capital === p.letter) {
          const far = Math.hypot(near.x - x, near.y - y);
          if (!this.capitalPending || far < this.capitalPending.dist) {
            this.capitalPending = {
              lead: {
                dimension: LetterDimension.ofCapital(p.letter),
                letter: p.letter,
                cameFrom: near.named.name,
              },
              dist: far,
            };
          }
        }
        const one = p.letter;
        const countOne = this.pieces.filter((pc) => pc.text === one).length;
        if (
          countOne < FULL &&
          this.framesToRead().some((f) => this.openings[f].has(one))
        ) {
          this.pieces.push({
            text: one,
            strength,
            from: [],
            rested: 0,
            cameFrom: near.named.name,
            by: p.word,
          });
        }
      }
    }

    const before = p.energy;
    p.energy *= FADES;
    if ((before > 0.5 && p.energy <= 0.5) || (before > 0.1 && p.energy <= 0.1)) {
      p.automaton.step(".");
    }
  }

  private lettersInPiece(p: SwarmPiece): SwarmPiece[] {
    return p.from.length === 0 ? [p] : p.from.flatMap((c) => this.lettersInPiece(c));
  }

  private letterStrengths(p: SwarmPiece): number[] {
    return p.from.length === 0 ? [p.strength] : p.from.flatMap((c) => this.letterStrengths(c));
  }

  private isSteady(frame: ZodiacFrame, t: ActiveTitle): boolean {
    const held = this.bodyOf!.frames.get(frame)!;
    switch (t.level) {
      case "DIMENSION":
        return true;
      case "CENTER":
        return held.centers.some((c) => c.givesAlone && (c.center === t.title || t.title.toUpperCase().includes(c.center)));
      case "CHANNEL":
        return t.gates.every((g) => held.byGateLine.get(`${g}.1`)?.own.gate);
      case "GATE": {
        const tr = held.byGateLine.get(`${t.gates[0]}.1`);
        return Boolean(tr?.own.gate && tr?.own.channel);
      }
      case "LINE": {
        const tr = held.byGateLine.get(`${t.gates[0]}.${t.line ?? 1}`);
        return Boolean(tr?.own.line && tr?.own.channel);
      }
    }
  }

  private joinPieces(rng: DeterministicRng, nowMs: number): SwarmWord | null {
    const lead = this.leading;
    if (!lead) return null;
    const framesNow = this.framesToRead();
    const ready: Array<{ frame: ZodiacFrame; title: ActiveTitle }> = [];
    for (const f of framesNow) {
      for (const t of this.titles[f]) {
        if ((this.resting.get(`${f}:${t.letters}`) ?? 0) <= this.step) {
          ready.push({ frame: f, title: t });
        }
      }
    }

    const alike = new Map<string, SwarmPiece[]>();
    for (const p of this.pieces) {
      if (!alike.has(p.text)) alike.set(p.text, []);
      alike.get(p.text)!.push(p);
    }

    let best: { a: SwarmPiece; b: SwarmPiece; worth: number } | null = null;
    for (const [left, lefts] of alike.entries()) {
      const rightKeys = new Set<string>();
      for (const f of framesNow) {
        for (const rk of this.follows[f].get(left) ?? []) rightKeys.add(rk);
      }
      for (const right of rightKeys) {
        const rights = alike.get(right);
        if (!rights) continue;
        const text = left + right;
        if (alike.has(text)) continue;
        const matchingReady = ready.filter((r) => r.title.letters.includes(text));
        if (matchingReady.length === 0) continue;
        const wholeLen = Math.min(...matchingReady.map((r) => r.title.letters.length));
        for (const a of lefts) {
          for (const b of rights) {
            if (a === b) continue;
            const worth =
              (text.length / wholeLen) *
              ((a.strength + b.strength) / 2) *
              (0.75 + 0.25 * rng.nextDouble());
            if (!best || worth > best.worth) best = { a, b, worth };
          }
        }
      }
    }
    if (!best) return null;

    const aLeaves = this.lettersInPiece(best.a);
    const bLeaves = this.lettersInPiece(best.b);
    const from = aLeaves[aLeaves.length - 1];
    const to = bLeaves[0];
    if (!from.by || !to.by) return null;

    const crossing = this.mesh.route(
      `${from.by.frame}/${from.text}`,
      `${to.by.frame}/${to.text}`
    );
    const fromBase = (this.bases[this.readFrameOfWord(from.by)] ?? [])[from.by.placement] ?? 1;
    const toBase = (this.bases[this.readFrameOfWord(to.by)] ?? [])[to.by.placement] ?? 1;
    if (!Bantu.connects(fromBase, toBase) && crossing?.promotedSeq == null) {
      return null;
    }

    const firstIdx = this.pieces.indexOf(best.a);
    if (firstIdx < 0) return null;
    const first = this.pieces.splice(firstIdx, 1)[0];
    const secondIdx = this.pieces.indexOf(best.b);
    if (secondIdx < 0) return null;
    const second = this.pieces.splice(secondIdx, 1)[0];

    const n = first.text.length + second.text.length;
    const merged: SwarmPiece = {
      text: first.text + second.text,
      strength: (first.strength * first.text.length + second.strength * second.text.length) / n,
      from: [first, second],
      rested: 0,
      cameFrom: "",
      by: null,
    };

    const connKey = `${first.text}|${second.text}|${this.placeName}|${lead.dimension}`;
    const existingConn = this.connected.get(connKey);
    if (existingConn) {
      existingConn.times += 1;
    } else {
      this.connected.set(connKey, {
        a: first.text,
        b: second.text,
        place: this.placeName,
        led: lead.dimension,
        times: 1,
        first: this.connected.size + 1,
      });
    }

    const finished = ready.find((r) => r.title.letters === merged.text);
    if (!finished) {
      this.pieces.push(merged);
      return null;
    }
    return this.finishWord(finished.frame, finished.title, merged, nowMs, lead);
  }

  private finishWord(
    frame: ZodiacFrame,
    title: ActiveTitle,
    merged: SwarmPiece,
    nowMs: number,
    lead: SwarmLeading
  ): SwarmWord {
    this.resting.set(`${frame}:${title.letters}`, this.step + REST);
    const prev = this.made[0]?.title.spoken;
    const crossed =
      prev && prev !== title.spoken ? this.words.recordCrossing(prev, title.spoken) : null;
    const noise = TrigramSound.of(title.gates[0] ?? 1);
    const sound =
      title.level === "DIMENSION"
        ? noise.toUpperCase()
        : title.level === "GATE"
        ? noise.charAt(0).toUpperCase() + noise.slice(1)
        : noise;

    const word: SwarmWord = {
      title,
      frame,
      leading: lead.dimension,
      strength: merged.strength,
      sound,
      channelFrom: crossed && crossed.promotedSeq !== null ? crossed.a : null,
      atMs: nowMs,
      gates: Scanner.read(title.letters, frame),
    };
    this.made.unshift(word);
    if (this.made.length > KEPT) this.made.pop();

    this.walked.unshift({
      word: title.spoken,
      frame,
      place: this.placeName,
      led: lead.dimension,
      cameFrom: this.lettersInPiece(merged).map((p) => p.cameFrom).filter(Boolean),
      atMs: nowMs,
    });
    if (this.walked.length > WALK_KEPT) this.walked.pop();

    const strengths = this.letterStrengths(merged);
    this.lights.set(`${frame}:${title.letters}`, {
      title,
      frame,
      strengths,
      lit: strengths.map(() => true),
      steady: this.isSteady(frame, title),
      since: this.step,
    });

    return word;
  }

  move(nowMs: number = Date.now()): SwarmFinishedWordPayload[] {
    const awake = this.particles.filter((p) => this.activeKeys.has(p.wordKey));
    if (awake.length === 0) return [];
    this.step += 1;
    const rng = new DeterministicRng(this.seed * 31 + this.step);

    // Sense step
    this.capitalPending = null;
    const byDim = new Map<BaseDimensionKey, InternalParticle[]>();
    for (const p of awake) {
      const [x, y] = this.placeParticle(p);
      let maxF = 0;
      for (const sp of this.holding[p.letter] ?? []) {
        const f = this.fitParticle(p, sp, x, y);
        if (f > maxF) maxF = f;
      }
      if (maxF >= p.bestFit) {
        p.bestFit = maxF;
        p.bestSide = p.side;
      }
      if (!byDim.has(p.dimension)) byDim.set(p.dimension, []);
      byDim.get(p.dimension)!.push(p);
    }

    for (const [dim, group] of byDim.entries()) {
      const lead = group.reduce((b, cur) => (cur.bestFit > b.bestFit ? cur : b), group[0]);
      for (const p of group) {
        p.drift =
          0.7298 * p.drift +
          1.49618 * rng.nextDouble() * (p.bestSide - p.side) +
          1.49618 * rng.nextDouble() * (lead.bestSide - p.side);
        p.drift = Math.max(-0.3, Math.min(0.3, p.drift));
        p.side = Math.max(-1, Math.min(1, p.side + p.drift));
        p.along += STRIDE;
        if (p.along > 1) {
          p.along -= 2;
          if (dim === "EVOLUTION") p.upright = !p.upright;
        }
        this.meetParticle(p);
      }
    }

    const pendingCap = this.capitalPending as { lead: SwarmLeading; dist: number } | null;
    if (pendingCap) {
      this.leading = pendingCap.lead;
      this.shift();
    }

    // Fade lights
    for (const [k, l] of Array.from(this.lights.entries())) {
      if (!l.steady && this.step > l.since && (this.step - l.since) % LETTER_LASTS === 0) {
        let minIdx = -1;
        let minStrength = Infinity;
        for (let i = 0; i < l.lit.length; i++) {
          if (l.lit[i] && l.strengths[i] < minStrength) {
            minStrength = l.strengths[i];
            minIdx = i;
          }
        }
        if (minIdx >= 0) l.lit[minIdx] = false;
      }
      if (!l.lit.some(Boolean)) this.lights.delete(k);
    }

    // Age pieces
    const nextPieces: SwarmPiece[] = [];
    for (const pc of this.pieces) {
      pc.rested += 1;
      if (pc.rested > PATIENCE) {
        for (const child of pc.from) {
          nextPieces.push({ ...child, rested: 0 });
        }
      } else {
        nextPieces.push(pc);
      }
    }
    this.pieces = nextPieces;

    if (!this.leading) return [];
    const finished: SwarmFinishedWordPayload[] = [];
    for (let i = 0; i < ALL_ZODIAC_FRAMES.length; i++) {
      const w = this.joinPieces(rng, nowMs);
      if (w) {
        finished.push({
          titleLetters: w.title.letters,
          gates: w.title.gates,
          line: w.title.line,
          frame: w.frame,
          strength: w.strength,
        });
      }
    }
    return finished;
  }

  view(): SwarmView {
    const traits = this.bodyOf;
    const awake = this.particles.filter((p) => this.activeKeys.has(p.wordKey));
    const pull = new Map<InternalSpot, number>();
    const senses: SenseReading[] = [];

    if (traits) {
      const byDim = new Map<BaseDimensionKey, InternalParticle[]>();
      for (const p of awake) {
        if (!byDim.has(p.dimension)) byDim.set(p.dimension, []);
        byDim.get(p.dimension)!.push(p);
      }
      for (const [dim, group] of byDim.entries()) {
        const hereScores = new Map<InternalSpot, number>();
        for (const sp of this.spots) {
          let sum = 0;
          for (const p of group) {
            const [x, y] = this.placeParticle(p);
            sum += this.fitParticle(p, sp, x, y);
          }
          hereScores.set(sp, sum);
          pull.set(sp, (pull.get(sp) ?? 0) + sum);
        }
        let bestSpot: InternalSpot | null = null;
        let bestVal = 0;
        for (const [sp, v] of hereScores.entries()) {
          if (v > bestVal) {
            bestVal = v;
            bestSpot = sp;
          }
        }
        const frame = LetterDimension.frameOf(dim);
        if (bestSpot && frame) {
          const chart = traits.frames.get(frame)!.chart;
          const sunGate =
            (chart.personalityActivations.find((a) => a.body === "SUN") ?? chart.personalityActivations[0]).sub.gate;
          const meets = Mesh.of(
            GeneticCodonCatalog.binaryBottomToTop(bestSpot.gates[frame]),
            GeneticCodonCatalog.binaryBottomToTop(sunGate)
          );
          senses.push({
            dimension: dim,
            sense: LetterDimension.senseOf(dim),
            of: bestSpot.named.name,
            how: meets.kind,
            strength: meets.strength,
          });
        }
      }
    }

    if (this.made[0]) {
      const top = this.made[0];
      senses.push({
        dimension: "SPACE",
        sense: LetterDimension.senseOf("SPACE"),
        of: `${top.sound}, ${top.title.spoken}`,
        how: null,
        strength: top.strength,
      });
    }

    const framesNow = this.framesToRead();
    const growingRaw: GrowingWord[] = [];
    const seenToward = new Set<string>();
    const longPieces = this.pieces
      .filter((p) => p.text.length > 1)
      .sort((a, b) => b.text.length - a.text.length);
    for (const pc of longPieces) {
      let bestMatch: { frame: ZodiacFrame; title: ActiveTitle } | null = null;
      for (const f of framesNow) {
        for (const t of this.titles[f]) {
          if (t.letters.includes(pc.text)) {
            if (!bestMatch || t.letters.length < bestMatch.title.letters.length) {
              bestMatch = { frame: f, title: t };
            }
          }
        }
      }
      if (bestMatch && !seenToward.has(bestMatch.title.spoken)) {
        seenToward.add(bestMatch.title.spoken);
        growingRaw.push({
          dimension: LetterDimension.ofFrame(bestMatch.frame),
          piece: pc.text,
          toward: bestMatch.title.spoken,
          needs: bestMatch.title.letters.replace(pc.text, ""),
        });
      }
      if (growingRaw.length >= 4) break;
    }

    const meetingNext = Array.from(
      new Set(
        Array.from(pull.entries())
          .filter(([, v]) => v > 0)
          .sort((a, b) => b[1] - a[1])
          .map(([sp]) => sp.named.name)
      )
    ).slice(0, 4);

    const lit: LitWord[] = Array.from(this.lights.values())
      .map((l) => {
        const onCount = l.lit.filter(Boolean).length;
        return {
          title: l.title,
          frame: l.frame,
          lit: [...l.lit],
          steady: l.steady,
          reliability: l.lit.length === 0 ? 0 : onCount / l.lit.length,
          isFull: l.lit.every(Boolean),
          tools: seedToolsAtGates(l.title.gates),
        };
      })
      .sort((a, b) => b.reliability - a.reliability);

    const held: Record<BaseDimensionKey, LetterCount[]> = {
      MOVEMENT: [],
      EVOLUTION: [],
      BEING: [],
      DESIGN: [],
      SPACE: [],
    };
    const countMap: Record<BaseDimensionKey, Map<string, number>> = {
      MOVEMENT: new Map(),
      EVOLUTION: new Map(),
      BEING: new Map(),
      DESIGN: new Map(),
      SPACE: new Map(),
    };
    for (const pc of this.pieces) {
      for (const ch of pc.text) {
        const d = LetterDimension.ofLetter(ch);
        countMap[d].set(ch, (countMap[d].get(ch) ?? 0) + 1);
      }
    }
    for (const dim of Object.keys(countMap) as BaseDimensionKey[]) {
      held[dim] = Array.from(countMap[dim].entries())
        .map(([letter, count]) => ({ letter, count }))
        .sort((a, b) => b.count - a.count || a.letter.localeCompare(b.letter));
    }

    const carriedByDim: Record<BaseDimensionKey, CarriedWord[]> = {
      MOVEMENT: [],
      EVOLUTION: [],
      BEING: [],
      DESIGN: [],
      SPACE: [],
    };
    for (const w of this.carried) {
      carriedByDim[LetterDimension.ofFrame(w.frame)].push(w);
    }

    const perception = senses
      .map((s) => `${s.sense}: ${s.of}${s.how ? ` (${s.how.toLowerCase()})` : ""}`)
      .join("; ");

    return {
      step: this.step,
      moving: this.activeKeys.size,
      senses,
      growing: growingRaw,
      meetingNext,
      words: [...this.made],
      lit,
      channels: this.words.promoted(),
      held,
      leading: this.leading,
      walked: this.walked.slice(0, KEPT),
      carried: carriedByDim,
      activeCount: this.activeKeys.size,
      activeKeys: new Set(this.activeKeys),
      particles: awake.slice(0, 120).map((p) => {
        const [x, y] = this.placeParticle(p);
        return {
          x,
          y,
          letter: p.letter,
          dimension: p.dimension,
          energy: p.energy,
          title: p.word.title,
        };
      }),
      spots: this.spots.filter((s) => s.named.here).slice(0, 32).map((s) => ({
        x: s.x,
        y: s.y,
        name: s.named.name,
        kind: s.named.kind,
        here: s.named.here,
      })),
      perception,
    };
  }

  toJson(): string {
    return JSON.stringify({
      letters: this.mesh.channels.all(),
      words: this.words.all(),
      connected: Array.from(this.connected.values()),
      walked: this.walked,
    });
  }

  remember(raw: string | null, person?: TwinTraits): void {
    if (person) this.wake(person);
    if (!raw) return;
    try {
      const o = JSON.parse(raw) as {
        letters?: EmergentCrossing[];
        words?: EmergentCrossing[];
        connected?: SwarmConnected[];
        walked?: WalkedWord[];
      };
      this.connected.clear();
      for (const c of o.connected ?? []) {
        this.connected.set(`${c.a}|${c.b}|${c.place}|${c.led}`, c);
      }
      this.walked.length = 0;
      for (const w of (o.walked ?? []).slice(0, WALK_KEPT)) this.walked.push(w);
      this.mesh.channels.restore(o.letters ?? []);
      this.words.restore(o.words ?? []);
    } catch {
      // ignore corrupted snapshot
    }
  }
}

export { carriedWordKey, SEED_TOOLS };
