import {
  ALL_CENTER_IDS,
  ALL_ZODIAC_FRAMES,
  PLANET_BODIES,
  type CenterId,
  type PlanetBodyId,
  type ZodiacFrame,
} from "../types/models";
import { BodyGraphAnalyzer } from "./bodyGraphAnalyzer";
import { EphemerisEngine } from "./ephemerisEngine";
import { longitudeToGateSubstructure } from "./gateMapping";
import { HdAssetLoader } from "./hdAssetLoader";
import {
  formatZodiacDegree,
  type BirthInput,
  type CalculatedChart,
  type ChannelSpec,
  type PlanetaryActivation,
} from "./hdModels";
import { LineMechanicsEngine, type FixingState } from "./lineMechanicsEngine";
import { belowLineForActivation, type BelowLineInfo } from "./twinCore";

export const CENTER_SLOT: Record<CenterId, number> = {
  SOLAR_PLEXUS: -4,
  HEAD: -3,
  ROOT: -2,
  SPLEEN: -1,
  THROAT: 0,
  SACRAL: 1,
  EGO: 2,
  AJNA: 3,
  G: 5,
};

export const CENTER_SHORT_LABEL: Record<CenterId, string> = {
  SOLAR_PLEXUS: "Solar",
  HEAD: "Head",
  ROOT: "Root",
  SPLEEN: "Spleen",
  THROAT: "Throat",
  SACRAL: "Sacral",
  EGO: "Heart",
  AJNA: "Ajna",
  G: "G",
};

export interface TraitLevel {
  center: boolean;
  gate: boolean;
  channel: boolean;
  line: boolean;
  total: number;
}

export const TRAIT_LEVEL_MAX = 4;

export interface TwinTrait {
  gate: number;
  line: number;
  gateLine: string;
  center: CenterId;
  title: string;
  own: TraitLevel;
  now: TraitLevel;
  fixing: FixingState;
  conscious: PlanetaryActivation[];
  unconscious: PlanetaryActivation[];
  visitors: PlanetaryActivation[];
  below: BelowLineInfo[];
  sharedDepth: number;
  sharesBase: boolean;
  isWoken: boolean;
  strength: number;
  lean: number;
}

export interface TwinCenter {
  center: CenterId;
  givesAlone: boolean;
  givesNow: boolean;
  slot: number;
}

export interface TwinFrameTraits {
  frame: ZodiacFrame;
  chart: CalculatedChart;
  traits: TwinTrait[];
  byGateLine: Map<string, TwinTrait>;
  centers: TwinCenter[];
  bridgedChannelIds: string[];
  sky: PlanetaryActivation[];
  company: PlanetaryActivation[];
  carried: TwinTrait[];
  visiting: TwinTrait[];
}

export type TwinApproach = "SELF_STARTED" | "ASKED" | "INVITED";

export interface TwinStanding {
  entryFits: boolean;
  decisionReady: boolean;
  feelsLike: string;
  isCorrect: boolean;
}

export interface TwinTraits {
  sourceInput: BirthInput;
  frames: Map<ZodiacFrame, TwinFrameTraits>;
  companyName: string | null;
}

export interface TwinCharacterLook {
  name: string;
  lookJson: string;
  pictureDataUrl: string;
  savedAtMs: number;
}

class ActivationGraph {
  private readonly lineSet = new Set<string>();
  private readonly gateSet = new Set<number>();
  readonly channels: ChannelSpec[];
  readonly centers = new Set<CenterId>();
  private readonly channelGates = new Set<number>();

  constructor(activations: PlanetaryActivation[], allChannels: ChannelSpec[]) {
    for (const a of activations) {
      this.lineSet.add(`${a.sub.gate}.${a.sub.line}`);
      this.gateSet.add(a.sub.gate);
    }
    this.channels = allChannels.filter(
      (c) => this.gateSet.has(c.gateA) && this.gateSet.has(c.gateB)
    );
    for (const ch of this.channels) {
      this.centers.add(ch.centerA);
      this.centers.add(ch.centerB);
      this.channelGates.add(ch.gateA);
      this.channelGates.add(ch.gateB);
    }
  }

  level(gate: number, line: number, center: CenterId): TraitLevel {
    const c = this.centers.has(center);
    const g = this.gateSet.has(gate);
    const ch = this.channelGates.has(gate);
    const l = this.lineSet.has(`${gate}.${line}`);
    const total = (c ? 1 : 0) + (g ? 1 : 0) + (ch ? 1 : 0) + (l ? 1 : 0);
    return { center: c, gate: g, channel: ch, line: l, total };
  }
}

export function computeThirteenActivationsInFrame(
  epochMs: number,
  frame: ZodiacFrame,
  anchorBirthJdUt: number,
  nodeMode: "TRUE" | "MEAN"
): PlanetaryActivation[] {
  const jdUt = EphemerisEngine.epochMsToJdUt(epochMs);
  const jdTt = EphemerisEngine.jdUtToJdTt(jdUt);
  const frameShift = EphemerisEngine.zodiacFrameOffsetDeg(
    frame === "draconicMean" || frame === "draconicTrue" ? EphemerisEngine.jdUtToJdTt(anchorBirthJdUt) : jdTt,
    frame
  );
  const longs = EphemerisEngine.planetLongitudesAtJdUt(jdUt, nodeMode, frameShift);
  return PLANET_BODIES.map((body) => {
    const lon = longs.get(body) ?? 0;
    return {
      body,
      longitudeDeg: lon,
      zodiacFormatted: formatZodiacDegree(lon),
      sub: longitudeToGateSubstructure(lon),
    };
  });
}

function resolveLineFixingWithVisitors(
  allActivations: PlanetaryActivation[],
  harmonicMap: Map<number, number[]>,
  gate: number,
  line: number
): { title: string; fixingState: FixingState } {
  const spec = LineMechanicsEngine.lineForGate(gate, line);
  const sameGatePlanets = new Set<PlanetBodyId>();
  for (const act of allActivations) {
    if (act.sub.gate === gate) sameGatePlanets.add(act.body);
  }
  const partners = harmonicMap.get(gate) ?? [];
  const harmonicPlanets = new Set<PlanetBodyId>();
  for (const act of allActivations) {
    if (partners.includes(act.sub.gate)) harmonicPlanets.add(act.body);
  }
  const relevant = new Set<PlanetBodyId>([...sameGatePlanets, ...harmonicPlanets]);
  const hasExalt = relevant.has(spec.exaltedPlanet);
  const hasDet = relevant.has(spec.detrimentPlanet);

  let fixingState: FixingState = "BASE";
  if (hasExalt && hasDet) fixingState = "JUXTAPOSED";
  else if (hasExalt) fixingState = "EXALTED";
  else if (hasDet) fixingState = "DETRIMENT";

  return { title: spec.title, fixingState };
}

function buildFrameTraits(
  frame: ZodiacFrame,
  chart: CalculatedChart,
  sky: PlanetaryActivation[],
  company: PlanetaryActivation[]
): TwinFrameTraits {
  const tmpl = HdAssetLoader.bodyGraphTemplate();
  const visiting = [...sky, ...company];
  const ownActs = [...chart.personalityActivations, ...chart.designActivations];
  const allActs = [...ownActs, ...visiting];
  const own = new ActivationGraph(ownActs, tmpl.channels);
  const now = new ActivationGraph(allActs, tmpl.channels);

  const gateCenterMap = new Map<number, CenterId>();
  for (const g of tmpl.gateCatalog) {
    gateCenterMap.set(g.gate, g.center);
  }

  const harmonicMap = new Map<number, number[]>();
  for (const ch of tmpl.channels) {
    if (!harmonicMap.has(ch.gateA)) harmonicMap.set(ch.gateA, []);
    if (!harmonicMap.has(ch.gateB)) harmonicMap.set(ch.gateB, []);
    harmonicMap.get(ch.gateA)!.push(ch.gateB);
    harmonicMap.get(ch.gateB)!.push(ch.gateA);
  }

  const pByGL = new Map<string, PlanetaryActivation[]>();
  const dByGL = new Map<string, PlanetaryActivation[]>();
  const vByGL = new Map<string, PlanetaryActivation[]>();
  for (const a of chart.personalityActivations) {
    const k = `${a.sub.gate}.${a.sub.line}`;
    if (!pByGL.has(k)) pByGL.set(k, []);
    pByGL.get(k)!.push(a);
  }
  for (const a of chart.designActivations) {
    const k = `${a.sub.gate}.${a.sub.line}`;
    if (!dByGL.has(k)) dByGL.set(k, []);
    dByGL.get(k)!.push(a);
  }
  for (const a of visiting) {
    const k = `${a.sub.gate}.${a.sub.line}`;
    if (!vByGL.has(k)) vByGL.set(k, []);
    vByGL.get(k)!.push(a);
  }

  const traits: TwinTrait[] = [];
  const byGateLine = new Map<string, TwinTrait>();

  for (const gate of tmpl.mandalaGateOrder) {
    const center = gateCenterMap.get(gate) ?? "G";
    for (let line = 1; line <= 6; line++) {
      const key = `${gate}.${line}`;
      const ownLevel = own.level(gate, line, center);
      const nowLevel = now.level(gate, line, center);
      const { title, fixingState } = resolveLineFixingWithVisitors(allActs, harmonicMap, gate, line);
      const conscious = pByGL.get(key) ?? [];
      const unconscious = dByGL.get(key) ?? [];
      const visitors = vByGL.get(key) ?? [];
      const ownHere = [...conscious, ...unconscious];

      let sharedDepth = 0;
      let sharesBase = false;
      for (const v of visitors) {
        for (const o of ownHere) {
          if (o.sub.base === v.sub.base) sharesBase = true;
          const depth = o.sub.color !== v.sub.color ? 0 : o.sub.tone !== v.sub.tone ? 1 : 2;
          if (depth > sharedDepth) sharedDepth = depth;
        }
      }

      const below: BelowLineInfo[] = [
        ...conscious.map((a) => belowLineForActivation(a, true)),
        ...unconscious.map((a) => belowLineForActivation(a, false)),
      ];

      const strength = nowLevel.total / TRAIT_LEVEL_MAX;
      const lean =
        fixingState === "EXALTED"
          ? strength
          : fixingState === "DETRIMENT"
          ? -strength
          : 0;

      const trait: TwinTrait = {
        gate,
        line,
        gateLine: key,
        center,
        title,
        own: ownLevel,
        now: nowLevel,
        fixing: fixingState,
        conscious,
        unconscious,
        visitors,
        below,
        sharedDepth,
        sharesBase,
        isWoken: nowLevel.total > ownLevel.total,
        strength,
        lean,
      };
      traits.push(trait);
      byGateLine.set(key, trait);
    }
  }

  const centers: TwinCenter[] = ALL_CENTER_IDS.map((c) => ({
    center: c,
    givesAlone: own.centers.has(c),
    givesNow: now.centers.has(c),
    slot: CENTER_SLOT[c],
  }));

  const ownChannelIds = new Set(own.channels.map((c) => c.id));
  const bridgedChannelIds = now.channels.filter((c) => !ownChannelIds.has(c.id)).map((c) => c.id);

  const carried = traits
    .filter((t) => t.own.line)
    .sort((a, b) => b.now.total - a.now.total);
  const visitingList = traits
    .filter((t) => t.now.line && !t.own.line)
    .sort((a, b) => b.now.total - a.now.total);

  return {
    frame,
    chart,
    traits,
    byGateLine,
    centers,
    bridgedChannelIds,
    sky,
    company,
    carried,
    visiting: visitingList,
  };
}

export const TwinTraitEngine = {
  LUNAR_CYCLE_DAYS: 27.32,
  EMOTIONAL_WAIT_DAYS: 1.0,

  chartsForInput(input: BirthInput): Map<ZodiacFrame, CalculatedChart> {
    const map = new Map<ZodiacFrame, CalculatedChart>();
    for (const f of ALL_ZODIAC_FRAMES) {
      map.set(f, BodyGraphAnalyzer.calculateChartInFrame(input, f));
    }
    return map;
  },

  fromCharts(frameCharts: Map<ZodiacFrame, CalculatedChart>): TwinTraits {
    return TwinTraitEngine.meet(frameCharts, new Map());
  },

  fromBirth(input: BirthInput): TwinTraits {
    return TwinTraitEngine.fromCharts(TwinTraitEngine.chartsForInput(input));
  },

  underSky(
    traits: TwinTraits,
    epochMs: number = Date.now(),
    company: TwinTraits | null = null
  ): TwinTraits {
    const frameCharts = new Map<ZodiacFrame, CalculatedChart>();
    const sky = new Map<ZodiacFrame, PlanetaryActivation[]>();
    for (const [frame, ft] of traits.frames.entries()) {
      frameCharts.set(frame, ft.chart);
      sky.set(
        frame,
        computeThirteenActivationsInFrame(
          epochMs,
          frame,
          ft.chart.birthJulianDayUt,
          ft.chart.input.nodeMode
        )
      );
    }
    return TwinTraitEngine.meet(frameCharts, sky, company);
  },

  meeting(self: TwinTraits, other: TwinTraits): TwinTraits {
    const charts = new Map<ZodiacFrame, CalculatedChart>();
    for (const [f, ft] of self.frames.entries()) charts.set(f, ft.chart);
    return TwinTraitEngine.meet(charts, new Map(), other);
  },

  meet(
    frameCharts: Map<ZodiacFrame, CalculatedChart>,
    sky: Map<ZodiacFrame, PlanetaryActivation[]>,
    company: TwinTraits | null = null
  ): TwinTraits {
    const first = frameCharts.values().next().value as CalculatedChart;
    const frames = new Map<ZodiacFrame, TwinFrameTraits>();
    for (const [frame, chart] of frameCharts.entries()) {
      const otherChart = company?.frames.get(frame)?.chart;
      const companyActs = otherChart
        ? [...otherChart.personalityActivations, ...otherChart.designActivations]
        : [];
      frames.set(frame, buildFrameTraits(frame, chart, sky.get(frame) ?? [], companyActs));
    }
    return {
      sourceInput: first.input,
      frames,
      companyName: company?.sourceInput.name ?? null,
    };
  },

  traitAt(traits: TwinTraits, frame: ZodiacFrame, gate: number, line: number): TwinTrait {
    const f = traits.frames.get(frame) ?? traits.frames.values().next().value!;
    return f.byGateLine.get(`${gate}.${line}`) ?? f.traits[0];
  },

  waitDays(traits: TwinTraits, frame: ZodiacFrame): number {
    const f = traits.frames.get(frame);
    if (!f) return 0;
    const auth = f.chart.authority.name.toLowerCase();
    if (auth.includes("lunar")) return TwinTraitEngine.LUNAR_CYCLE_DAYS;
    if (auth.includes("emotional") || auth.includes("solar")) {
      return TwinTraitEngine.EMOTIONAL_WAIT_DAYS;
    }
    return 0;
  },

  standing(
    traits: TwinTraits,
    approach: TwinApproach,
    daysCarried = 0,
    frame: ZodiacFrame = "tropical"
  ): TwinStanding {
    const f = traits.frames.get(frame) ?? traits.frames.values().next().value!;
    const typeName = f.chart.hdType.name.toLowerCase();
    let entryFits = true;
    if (typeName.includes("projector")) {
      entryFits = approach === "INVITED";
    } else if (typeName.includes("generator")) {
      entryFits = approach !== "SELF_STARTED";
    }
    const decisionReady = daysCarried >= TwinTraitEngine.waitDays(traits, frame);
    return {
      entryFits,
      decisionReady,
      feelsLike: entryFits && decisionReady ? f.chart.hdType.signature : f.chart.hdType.notSelfTheme,
      isCorrect: entryFits && decisionReady,
    };
  },
};
