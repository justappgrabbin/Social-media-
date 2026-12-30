import {
  ALL_CENTER_IDS,
  PLANET_BODIES,
  PLANET_META,
  type CenterId,
  type NodeCalculationMode,
  type PlanetBodyId,
  type ZodiacFrame,
} from "../types/models";
import {
  formatIsoDateUtc,
  formatUtcTimestamp,
  resolveZonedBirthInstant,
} from "./dateTimeUtils";
import { EphemerisEngine } from "./ephemerisEngine";
import { longitudeToGateSubstructure } from "./gateMapping";
import { HdAssetLoader } from "./hdAssetLoader";
import {
  type ActivatedGateSummary,
  type BirthInput,
  type BoundarySnapshot,
  type CalculatedChart,
  type CelestialPlacement,
  type ChannelSpec,
  type ChartDefinition,
  type CompositeChartResult,
  type DefinedChannel,
  formatZodiacDegree,
  type GateCatalogMeta,
  type HdType,
  type IncarnationCrossInfo,
  type InnerAuthority,
  type LifeReturnEvent,
  type LifeReturnsResult,
  type PlanetaryActivation,
  type ProfileInfo,
  type SecondaryProgressionResult,
  type SensitivityReport,
  type TransitOverlayResult,
} from "./hdModels";
import { StarsAndAsteroidsEngine } from "./starsAndAsteroidsEngine";
import { VariablesEngine } from "./variablesEngine";

const BASE_UNITS_PER_DEG = 192.0; // 69,120 base units / 360°
const MANDALA_OFFSET_DEG = 302.0; // Gate 41 starts at 302.0° Tropical (2°00' Aquarius)
const TOTAL_BASE_UNITS = 69120;

const PLANET_TO_VSOP_KEY: Record<PlanetBodyId, string> = {
  SUN: "sun",
  EARTH: "earth",
  NORTH_NODE: "north_node",
  SOUTH_NODE: "south_node",
  MOON: "moon",
  MERCURY: "mercury",
  VENUS: "venus",
  MARS: "mars",
  JUPITER: "jupiter",
  SATURN: "saturn",
  URANUS: "uranus",
  NEPTUNE: "neptune",
  PLUTO: "pluto",
};

function resolveProfile(pSunLine: number, dSunLine: number): ProfileInfo {
  const code = `${pSunLine}/${dSunLine}`;
  const constants = HdAssetLoader.constants();
  const profiles = constants.profilesMeta ?? constants.profiles ?? {};
  const obj = profiles[code];
  const derivedSummary = obj
    ? `${obj.line1Theme ?? ""} / ${obj.line2Theme ?? ""} (${obj.angle ?? "harmonic"} trajectory)`
    : "Unique harmonic tension between conscious perspective and unconscious body mechanics.";
  return {
    personalitySunLine: pSunLine,
    designSunLine: dSunLine,
    code,
    name: obj?.name ?? `Profile ${code}`,
    summary: obj?.summary ?? derivedSummary,
  };
}

function resolveIncarnationCross(
  pSunGate: number,
  pEarthGate: number,
  dSunGate: number,
  dEarthGate: number,
  profile: ProfileInfo
): IncarnationCrossInfo {
  const angle =
    profile.personalitySunLine === 4 && profile.designSunLine === 1
      ? "Juxtaposition"
      : profile.personalitySunLine >= 5
      ? "Left Angle"
      : "Right Angle";

  const tmpl = HdAssetLoader.bodyGraphTemplate();
  const order = tmpl.mandalaGateOrder;
  const idx = order.indexOf(pSunGate);
  const quarter =
    idx >= 0 && idx <= 15
      ? "Quarter of Initiation (Mind)"
      : idx >= 16 && idx <= 31
      ? "Quarter of Civilization (Form)"
      : idx >= 32 && idx <= 47
      ? "Quarter of Duality (Bonding)"
      : "Quarter of Mutation (Transformation)";

  const constants = HdAssetLoader.constants();
  const crossTable = constants.crossesBySunGate ?? {};
  const entry = crossTable[String(pSunGate)];
  const baseName =
    angle === "Juxtaposition"
      ? entry?.juxtaposition ?? entry?.jux ?? `Juxtaposition Cross of Gate ${pSunGate}/${pEarthGate}`
      : angle === "Left Angle"
      ? entry?.leftAngle ?? entry?.left ?? `Left Angle Cross of Gate ${pSunGate}`
      : entry?.rightAngle ?? entry?.right ?? `Right Angle Cross of Gate ${pSunGate}`;

  const fullName =
    baseName.startsWith("Right Angle") ||
    baseName.startsWith("Left Angle") ||
    baseName.startsWith("Juxtaposition")
      ? baseName
      : `${angle} ${baseName}`;
  const summary =
    `Anchored by conscious ☉ Gate ${pSunGate}.${profile.personalitySunLine} & ⊕ Gate ${pEarthGate} ` +
    `grounded through unconscious ☉ Gate ${dSunGate}.${profile.designSunLine} & ⊕ Gate ${dEarthGate} within the ${quarter}.`;

  return {
    name: fullName,
    angle,
    quarter,
    gates: [pSunGate, pEarthGate, dSunGate, dEarthGate],
    summary,
  };
}

export function calculateDefinition(
  definedCenters: Set<CenterId>,
  definedChannels: DefinedChannel[],
  allChannels: ChannelSpec[]
): ChartDefinition {
  if (definedCenters.size === 0) {
    return { label: "No Definition (Reflector)", componentCount: 0, bridgingGates: [] };
  }

  const adj = new Map<CenterId, Set<CenterId>>();
  for (const c of definedCenters) adj.set(c, new Set());
  for (const ch of definedChannels) {
    adj.get(ch.spec.centerA)?.add(ch.spec.centerB);
    adj.get(ch.spec.centerB)?.add(ch.spec.centerA);
  }

  const visited = new Set<CenterId>();
  const components: Set<CenterId>[] = [];
  for (const center of definedCenters) {
    if (visited.has(center)) continue;
    const comp = new Set<CenterId>();
    const queue: CenterId[] = [center];
    visited.add(center);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      comp.add(cur);
      for (const nxt of adj.get(cur) ?? []) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
    components.push(comp);
  }

  const label =
    components.length <= 1
      ? "Single Definition"
      : components.length === 2
      ? "Split Definition"
      : components.length === 3
      ? "Triple Split Definition"
      : "Quadruple Split Definition";

  const bridging = new Set<number>();
  if (components.length >= 2) {
    const centerToComp = new Map<CenterId, number>();
    components.forEach((comp, idx) => {
      for (const c of comp) centerToComp.set(c, idx);
    });
    for (const ch of allChannels) {
      const ca = centerToComp.get(ch.centerA);
      const cb = centerToComp.get(ch.centerB);
      if (ca !== undefined && cb !== undefined && ca !== cb) {
        bridging.add(ch.gateA);
        bridging.add(ch.gateB);
      }
    }
  }

  return {
    label,
    componentCount: components.length,
    bridgingGates: Array.from(bridging).sort((a, b) => a - b),
  };
}

function canMotorReachThroat(
  definedCenters: Set<CenterId>,
  definedChannels: DefinedChannel[]
): boolean {
  if (!definedCenters.has("THROAT")) return false;
  const motors = new Set<CenterId>(["SACRAL", "EGO", "SOLAR_PLEXUS", "ROOT"]);
  const adj = new Map<CenterId, Set<CenterId>>();
  for (const ch of definedChannels) {
    if (!adj.has(ch.spec.centerA)) adj.set(ch.spec.centerA, new Set());
    if (!adj.has(ch.spec.centerB)) adj.set(ch.spec.centerB, new Set());
    adj.get(ch.spec.centerA)!.add(ch.spec.centerB);
    adj.get(ch.spec.centerB)!.add(ch.spec.centerA);
  }
  const visited = new Set<CenterId>(["THROAT"]);
  const queue: CenterId[] = ["THROAT"];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (motors.has(cur)) return true;
    for (const nxt of adj.get(cur) ?? []) {
      if (!visited.has(nxt)) {
        visited.add(nxt);
        queue.push(nxt);
      }
    }
  }
  return false;
}

export function determineTypeAndAuthority(
  definedCenters: Set<CenterId>,
  definedChannels: DefinedChannel[]
): [HdType, InnerAuthority] {
  const hasSacral = definedCenters.has("SACRAL");
  const hasSolar = definedCenters.has("SOLAR_PLEXUS");
  const hasSpleen = definedCenters.has("SPLEEN");
  const hasEgo = definedCenters.has("EGO");
  const hasG = definedCenters.has("G");
  const hasThroat = definedCenters.has("THROAT");
  const hasAjna = definedCenters.has("AJNA");
  const motorToThroat = canMotorReachThroat(definedCenters, definedChannels);

  let hdType: HdType;
  if (definedCenters.size === 0) {
    hdType = {
      name: "Reflector",
      strategy: "Wait a Full Lunar Cycle (~28.5 Days)",
      signature: "Surprise",
      notSelfTheme: "Disappointment",
      auraSummary: "Sampling & Resistant — mirrors the health and resonance of the surrounding environment and community.",
    };
  } else if (hasSacral && motorToThroat) {
    hdType = {
      name: "Manifesting Generator",
      strategy: "Wait to Respond, Then Inform Before Acting",
      signature: "Satisfaction & Peace",
      notSelfTheme: "Frustration & Anger",
      auraSummary: "Open, Enveloping & Multi-Threaded — rapid sacral initiation once genuinely lit up by a response.",
    };
  } else if (hasSacral) {
    hdType = {
      name: "Generator",
      strategy: "Wait to Respond (Gut Resonance)",
      signature: "Satisfaction",
      notSelfTheme: "Frustration",
      auraSummary: "Open & Enveloping — draws life forward through sustainable sacral life-force when responding.",
    };
  } else if (motorToThroat) {
    hdType = {
      name: "Manifestor",
      strategy: "Inform Those Impacted Before Initiating",
      signature: "Peace",
      notSelfTheme: "Anger",
      auraSummary: "Closed & Repelling — designed for independent catalytic action with clear upfront communication.",
    };
  } else {
    hdType = {
      name: "Projector",
      strategy: "Wait for Recognition & Formal Invitation",
      signature: "Success",
      notSelfTheme: "Bitterness",
      auraSummary: "Focused & Absorbing — sees deeply into systems and people one-on-one when recognized.",
    };
  }

  let authority: InnerAuthority;
  if (hasSolar) {
    authority = {
      name: "Emotional (Solar Plexus)",
      summary: "No truth in the now. Ride your emotional wave from high to low before committing to major agreements.",
    };
  } else if (hasSacral) {
    authority = {
      name: "Sacral",
      summary: "Visceral present-moment gut response ('uh-huh' expansion vs 'uhn-uhn' contraction) to concrete options.",
    };
  } else if (hasSpleen) {
    authority = {
      name: "Splenic",
      summary: "Quiet, spontaneous intuitive knowing spoken only once in the present instant for survival and clarity.",
    };
  } else if (hasEgo) {
    authority = {
      name: "Ego (Heart / Willpower)",
      summary: definedCenters.has("THROAT") && definedChannels.some((c) => c.id === "21-45")
        ? "Ego Manifested: hear what your willpower naturally commits to out loud before acting."
        : "Ego Projected: ask what is genuinely in it for your heart and willpower—only promise what you have energy to deliver.",
    };
  } else if (hasG && hasThroat && definedChannels.some((c) => c.spec.centerA === "G" && c.spec.centerB === "THROAT")) {
    authority = {
      name: "Self-Projected (G Center)",
      summary: "Listen to your own unscripted voice when talking things out with a trusted non-interfering sounding board.",
    };
  } else if (hasAjna || (hasThroat && definedCenters.size > 0)) {
    authority = {
      name: "Mental Projector (Environmental)",
      summary: "Never rush choices in your head—visit calm, aligned physical spaces and hear your mind clarify through dialogue.",
    };
  } else {
    authority = {
      name: "Lunar",
      summary: "Sample every gate around the mandala over a 28.5-day Moon cycle while consulting trusted allies.",
    };
  }

  return [hdType, authority];
}

function buildOpenCenterNotes(defined: Set<CenterId>): Array<[CenterId, string]> {
  const templates: Array<[CenterId, string]> = [
    ["HEAD", "Open Head Conditioning: chasing mental answers to questions that are not yours to solve; practice letting unanswered curiosity pass cleanly."],
    ["AJNA", "Open Ajna Conditioning: pretending to be certain to look intelligent; your gift is holding multiple perspectives without fixed dogma."],
    ["THROAT", "Open Throat Conditioning: talking quickly to attract attention or break awkward silence; wait for genuine invitation or response before speaking."],
    ["G", "Open G Conditioning: seeking permanent identity or love outside yourself; prioritize clean physical environments first because space sets your trajectory."],
    ["EGO", "Open Heart/Ego Conditioning: over-promising, discounting your value, or trying to prove worth through exhaustion; you have nothing to prove."],
    ["SPLEEN", "Open Spleen Conditioning: holding onto expired jobs, people, or habits simply because they feel familiar; practice clean release when safety signals shift."],
    ["SOLAR_PLEXUS", "Open Solar Plexus Conditioning: avoiding honest tension or absorbing others' moods as your own; cultivate emotional objectivity and calm boundaries."],
    ["SACRAL", "Open Sacral Conditioning: not knowing when enough is enough; step away and unwind horizontal rest before hitting physical depletion."],
    ["ROOT", "Open Root Conditioning: rushing endlessly just to get relief from unfinished to-do pressure; separate others' urgency from true priority."],
  ];
  return templates.filter(([id]) => !defined.has(id));
}

function buildChartFromJdUt(
  input: BirthInput,
  zodiacFrame: ZodiacFrame,
  birthEpochMs: number,
  birthJdUt: number,
  designJdUt: number,
  resolvedUtcOffsetHours: number,
  birthFrameShiftDeg: number,
  designFrameShiftDeg: number,
  includeCelestials = true
): CalculatedChart {
  const tmpl = HdAssetLoader.bodyGraphTemplate();
  const designEpochMs = EphemerisEngine.jdUtToEpochMs(designJdUt);

  const pLongs = EphemerisEngine.planetLongitudesAtJdUt(birthJdUt, input.nodeMode, birthFrameShiftDeg);
  const dLongs = EphemerisEngine.planetLongitudesAtJdUt(designJdUt, input.nodeMode, designFrameShiftDeg);

  const pActs: PlanetaryActivation[] = PLANET_BODIES.map((body) => {
    const lon = pLongs.get(body) ?? 0;
    return {
      body,
      longitudeDeg: lon,
      zodiacFormatted: formatZodiacDegree(lon),
      sub: longitudeToGateSubstructure(lon),
    };
  });

  const dActs: PlanetaryActivation[] = PLANET_BODIES.map((body) => {
    const lon = dLongs.get(body) ?? 0;
    return {
      body,
      longitudeDeg: lon,
      zodiacFormatted: formatZodiacDegree(lon),
      sub: longitudeToGateSubstructure(lon),
    };
  });

  const pGateMap = new Map<number, PlanetBodyId[]>();
  const dGateMap = new Map<number, PlanetBodyId[]>();
  for (const a of pActs) {
    const list = pGateMap.get(a.sub.gate) ?? [];
    list.push(a.body);
    pGateMap.set(a.sub.gate, list);
  }
  for (const a of dActs) {
    const list = dGateMap.get(a.sub.gate) ?? [];
    list.push(a.body);
    dGateMap.set(a.sub.gate, list);
  }

  const pGates = new Set<number>(pGateMap.keys());
  const dGates = new Set<number>(dGateMap.keys());
  const allGates = new Set<number>([...pGates, ...dGates]);

  const definedChannels: DefinedChannel[] = tmpl.channels
    .filter((ch) => allGates.has(ch.gateA) && allGates.has(ch.gateB))
    .map((ch) => ({
      spec: ch,
      id: ch.id,
      name: ch.name,
      circuit: ch.circuit,
      personalityCount: (pGates.has(ch.gateA) ? 1 : 0) + (pGates.has(ch.gateB) ? 1 : 0),
      designCount: (dGates.has(ch.gateA) ? 1 : 0) + (dGates.has(ch.gateB) ? 1 : 0),
    }));

  const definedCenters = new Set<CenterId>();
  for (const ch of definedChannels) {
    definedCenters.add(ch.spec.centerA);
    definedCenters.add(ch.spec.centerB);
  }
  const openCenters = new Set<CenterId>(ALL_CENTER_IDS.filter((c) => !definedCenters.has(c)));

  const [hdType, authority] = determineTypeAndAuthority(definedCenters, definedChannels);
  const definition = calculateDefinition(definedCenters, definedChannels, tmpl.channels);

  const pSun = pActs.find((a) => a.body === "SUN")!;
  const pEarth = pActs.find((a) => a.body === "EARTH")!;
  const dSun = dActs.find((a) => a.body === "SUN")!;
  const dEarth = dActs.find((a) => a.body === "EARTH")!;
  const pNodes = pActs.find((a) => a.body === "NORTH_NODE")!;
  const dNodes = dActs.find((a) => a.body === "NORTH_NODE")!;

  const profile = resolveProfile(pSun.sub.line, dSun.sub.line);
  const cross = resolveIncarnationCross(
    pSun.sub.gate,
    pEarth.sub.gate,
    dSun.sub.gate,
    dEarth.sub.gate,
    profile
  );
  const variables = VariablesEngine.compute(pSun, dSun, pNodes, dNodes);

  const gateMetaById = new Map<number, GateCatalogMeta>();
  for (const m of tmpl.gateCatalog) gateMetaById.set(m.gate, m);

  const gateSummaries: ActivatedGateSummary[] = Array.from(allGates)
    .sort((a, b) => a - b)
    .map((g) => {
      const fallbackMeta: GateCatalogMeta = {
        gate: g,
        name: `Gate ${g}`,
        ichingName: "Hexagram",
        center: "G",
        circuit: "Collective",
        summary: "",
        fearNote: null,
      };
      const meta = gateMetaById.get(g) ?? fallbackMeta;
      const isHarmonicFilled = definedChannels.some((c) => c.spec.gateA === g || c.spec.gateB === g);
      return {
        gate: g,
        meta,
        personalityBodies: pGateMap.get(g) ?? [],
        designBodies: dGateMap.get(g) ?? [],
        isHarmonicFilled,
        isDormantInOpenCenter: !definedCenters.has(meta.center),
      };
    });

  let asteroidPersonality: CelestialPlacement[] = [];
  let asteroidDesign: CelestialPlacement[] = [];
  let fixedStarsPersonality: CelestialPlacement[] = [];
  let fixedStarsDesign: CelestialPlacement[] = [];

  if (includeCelestials) {
    const pRefs = pActs
      .filter((a) => a.body !== "EARTH" && a.body !== "SOUTH_NODE")
      .map((a) => ({ label: `${PLANET_META[a.body].symbol} ${PLANET_META[a.body].displayName}`, longitudeDeg: a.longitudeDeg }));
    const dRefs = dActs
      .filter((a) => a.body !== "EARTH" && a.body !== "SOUTH_NODE")
      .map((a) => ({ label: `Design ${PLANET_META[a.body].symbol} ${PLANET_META[a.body].displayName}`, longitudeDeg: a.longitudeDeg }));

    asteroidPersonality = StarsAndAsteroidsEngine.computeAsteroidsAtJdUt({
      jdUt: birthJdUt,
      frameShiftDeg: birthFrameShiftDeg,
      natalGates: allGates,
      referenceBodies: pRefs,
    });
    asteroidDesign = StarsAndAsteroidsEngine.computeAsteroidsAtJdUt({
      jdUt: designJdUt,
      frameShiftDeg: designFrameShiftDeg,
      natalGates: allGates,
      referenceBodies: dRefs,
    });
    fixedStarsPersonality = StarsAndAsteroidsEngine.computeFixedStarsAtJdUt({
      jdUt: birthJdUt,
      frameShiftDeg: birthFrameShiftDeg,
      natalGates: allGates,
      referenceBodies: pRefs,
    });
    fixedStarsDesign = StarsAndAsteroidsEngine.computeFixedStarsAtJdUt({
      jdUt: designJdUt,
      frameShiftDeg: designFrameShiftDeg,
      natalGates: allGates,
      referenceBodies: dRefs,
    });
  }

  return {
    input,
    zodiacFrame,
    frameShiftDeg: birthFrameShiftDeg,
    birthUtcFormatted: formatUtcTimestamp(birthEpochMs),
    birthEpochMs,
    birthJulianDayUt: birthJdUt,
    designUtcFormatted: formatUtcTimestamp(designEpochMs),
    designEpochMs,
    designJulianDayUt: designJdUt,
    resolvedUtcOffsetHours,
    personalityActivations: pActs,
    designActivations: dActs,
    asteroidPersonality,
    asteroidDesign,
    fixedStarsPersonality,
    fixedStarsDesign,
    allActivatedGates: allGates,
    personalityGates: pGates,
    designGates: dGates,
    definedChannels,
    definedCenters,
    openCenters,
    hdType,
    authority,
    definition,
    profile,
    incarnationCross: cross,
    variables,
    activatedGateSummaries: gateSummaries,
    openCenterPressureNotes: buildOpenCenterNotes(definedCenters),
  };
}

export const BodyGraphAnalyzer = {
  longitudeToGateSubstructure,
  calculateDefinition,
  determineTypeAndAuthority,

  calculateChart(input: BirthInput): CalculatedChart {
    return BodyGraphAnalyzer.calculateChartInFrame(input, "tropical");
  },

  calculateChartInFrame(input: BirthInput, zodiacFrame: ZodiacFrame): CalculatedChart {
    const resolved = resolveZonedBirthInstant(
      input.birthDate,
      input.birthTime,
      input.timezoneId,
      input.utcOffsetMinutes
    );
    const birthJdUt = EphemerisEngine.epochMsToJdUt(resolved.utcEpochMs);
    const designJdUt = EphemerisEngine.findDesignJdUt(birthJdUt);
    const birthJdTt = EphemerisEngine.jdUtToJdTt(birthJdUt);
    const designJdTt = EphemerisEngine.jdUtToJdTt(designJdUt);

    const birthShift = EphemerisEngine.zodiacFrameOffsetDeg(birthJdTt, zodiacFrame);
    const designShift =
      zodiacFrame === "draconicMean" || zodiacFrame === "draconicTrue"
        ? birthShift // Natal Draconic anchor matches Birth Node
        : EphemerisEngine.zodiacFrameOffsetDeg(designJdTt, zodiacFrame);

    return buildChartFromJdUt(
      input,
      zodiacFrame,
      resolved.utcEpochMs,
      birthJdUt,
      designJdUt,
      resolved.utcOffsetHours,
      birthShift,
      designShift
    );
  },

  calculateChartAtEpochMs(
    templateInput: BirthInput,
    targetEpochMs: number,
    zodiacFrame: ZodiacFrame = "tropical",
    anchorDraconicDeg?: number,
    includeCelestials = true
  ): CalculatedChart {
    const birthJdUt = EphemerisEngine.epochMsToJdUt(targetEpochMs);
    const designJdUt = EphemerisEngine.findDesignJdUt(birthJdUt);
    const birthJdTt = EphemerisEngine.jdUtToJdTt(birthJdUt);
    const designJdTt = EphemerisEngine.jdUtToJdTt(designJdUt);

    const birthShift =
      anchorDraconicDeg !== undefined &&
      (zodiacFrame === "draconicMean" || zodiacFrame === "draconicTrue")
        ? anchorDraconicDeg
        : EphemerisEngine.zodiacFrameOffsetDeg(birthJdTt, zodiacFrame);

    const designShift =
      zodiacFrame === "draconicMean" || zodiacFrame === "draconicTrue"
        ? birthShift
        : EphemerisEngine.zodiacFrameOffsetDeg(designJdTt, zodiacFrame);

    return buildChartFromJdUt(
      templateInput,
      zodiacFrame,
      targetEpochMs,
      birthJdUt,
      designJdUt,
      0.0,
      birthShift,
      designShift,
      includeCelestials
    );
  },
};

export const SensitivityAnalyzer = {
  analyzeSensitivity(chart: CalculatedChart): SensitivityReport {
    const window = Math.max(0, Math.min(180, chart.input.uncertaintyMinutes));
    if (window === 0) {
      return {
        hasChanges: false,
        uncertaintyMinutes: 0,
        snapshots: [],
        unstableBodies: [],
        summary: "Exact birth time mode (0 min uncertainty). Increase uncertainty in Edit Chart to verify cusp stability.",
      };
    }

    const basePSun = chart.personalityActivations.find((a) => a.body === "SUN")!;
    const baseDSun = chart.designActivations.find((a) => a.body === "SUN")!;
    const offsets = [-window, -Math.floor(window / 2), 0, Math.floor(window / 2), window];
    const uniqueOffsets = Array.from(new Set(offsets));
    const unstable = new Set<string>();

    const snapshots: BoundarySnapshot[] = uniqueOffsets.map((mins) => {
      const shiftedMs = chart.birthEpochMs + mins * 60_000;
      const sample =
        mins === 0
          ? chart
          : BodyGraphAnalyzer.calculateChartAtEpochMs(
              chart.input,
              shiftedMs,
              chart.zodiacFrame,
              undefined,
              false
            );

      const sPSun = sample.personalityActivations.find((a) => a.body === "SUN")!;
      const sDSun = sample.designActivations.find((a) => a.body === "SUN")!;

      for (const p of PLANET_BODIES) {
        const bP = chart.personalityActivations.find((a) => a.body === p);
        const sP = sample.personalityActivations.find((a) => a.body === p);
        if (bP && sP && (bP.sub.gate !== sP.sub.gate || bP.sub.line !== sP.sub.line)) {
          unstable.add(`Personality ${PLANET_META[p].displayName}`);
        }
        const bD = chart.designActivations.find((a) => a.body === p);
        const sD = sample.designActivations.find((a) => a.body === p);
        if (bD && sD && (bD.sub.gate !== sD.sub.gate || bD.sub.line !== sD.sub.line)) {
          unstable.add(`Design ${PLANET_META[p].displayName}`);
        }
      }

      const differs =
        sample.hdType.name !== chart.hdType.name ||
        sample.authority.name !== chart.authority.name ||
        sample.profile.code !== chart.profile.code ||
        sPSun.sub.gate !== basePSun.sub.gate ||
        sDSun.sub.gate !== baseDSun.sub.gate;

      return {
        offsetMinutes: mins,
        offsetLabel: mins === 0 ? "Entered Time" : mins > 0 ? `+${mins}m` : `${mins}m`,
        typeName: sample.hdType.name,
        authorityName: sample.authority.name,
        profileCode: sample.profile.code,
        pSunGate: sPSun.sub.gate,
        pSunLine: sPSun.sub.line,
        dSunGate: sDSun.sub.gate,
        dSunLine: sDSun.sub.line,
        differsFromCenter: differs,
      };
    });

    const hasChanges = snapshots.some((s) => s.differsFromCenter);
    const unstableList = Array.from(unstable).sort();
    const summary = hasChanges
      ? `Core Type, Authority, Profile, or Sun gate changes across ±${window} min! Rectification check recommended.`
      : unstableList.length === 0
      ? `All 26 Personality & Design positions remain rock-solid across ±${window} min.`
      : `Core Type, Authority & Profile stay stable across ±${window} min, though boundary shifts occur on: ${unstableList.join(", ")}.`;

    return {
      hasChanges,
      uncertaintyMinutes: window,
      snapshots,
      unstableBodies: unstableList,
      summary,
    };
  },
};

export const CyclesCalculator = {
  calculateTransitOverlay(
    natalChart: CalculatedChart,
    transitEpochMs: number,
    frame: ZodiacFrame = natalChart.zodiacFrame
  ): TransitOverlayResult {
    const tmpl = HdAssetLoader.bodyGraphTemplate();
    const tJdUt = EphemerisEngine.epochMsToJdUt(transitEpochMs);
    const tJdTt = EphemerisEngine.jdUtToJdTt(tJdUt);
    const frameShift =
      frame === "draconicMean" || frame === "draconicTrue"
        ? natalChart.frameShiftDeg
        : EphemerisEngine.zodiacFrameOffsetDeg(tJdTt, frame);

    const longs = EphemerisEngine.planetLongitudesAtJdUt(tJdUt, natalChart.input.nodeMode, frameShift);
    const tActs: PlanetaryActivation[] = PLANET_BODIES.map((body) => {
      const lon = longs.get(body) ?? 0;
      return {
        body,
        longitudeDeg: lon,
        zodiacFormatted: formatZodiacDegree(lon),
        sub: longitudeToGateSubstructure(lon),
      };
    });
    const tGates = new Set(tActs.map((a) => a.sub.gate));
    const combinedGates = new Set([...natalChart.allActivatedGates, ...tGates]);

    const personalCompleted = tmpl.channels
      .filter((ch) => {
        const bothCombined = combinedGates.has(ch.gateA) && combinedGates.has(ch.gateB);
        const alreadyNatal =
          natalChart.allActivatedGates.has(ch.gateA) && natalChart.allActivatedGates.has(ch.gateB);
        return bothCombined && !alreadyNatal;
      })
      .map((ch) => ({
        spec: ch,
        id: ch.id,
        name: ch.name,
        circuit: ch.circuit,
        personalityCount: 1,
        designCount: 0,
      }));

    const newlyActivatedCenters = new Set<CenterId>();
    for (const ch of personalCompleted) {
      if (!natalChart.definedCenters.has(ch.spec.centerA)) newlyActivatedCenters.add(ch.spec.centerA);
      if (!natalChart.definedCenters.has(ch.spec.centerB)) newlyActivatedCenters.add(ch.spec.centerB);
    }

    const natalRefs = natalChart.personalityActivations
      .filter((a) => a.body !== "EARTH" && a.body !== "SOUTH_NODE")
      .map((a) => ({
        label: `Natal ${PLANET_META[a.body].symbol} ${PLANET_META[a.body].displayName}`,
        longitudeDeg: a.longitudeDeg,
      }));
    const transitAsteroids = StarsAndAsteroidsEngine.computeAsteroidsAtJdUt({
      jdUt: tJdUt,
      frameShiftDeg: frameShift,
      natalGates: natalChart.allActivatedGates,
      referenceBodies: natalRefs,
    });
    const transitFixedStars = StarsAndAsteroidsEngine.computeFixedStarsAtJdUt({
      jdUt: tJdUt,
      frameShiftDeg: frameShift,
      natalGates: natalChart.allActivatedGates,
      referenceBodies: [
        ...natalRefs,
        ...tActs
          .filter((a) => a.body !== "EARTH" && a.body !== "SOUTH_NODE")
          .map((a) => ({
            label: `Transit ${PLANET_META[a.body].symbol} ${PLANET_META[a.body].displayName}`,
            longitudeDeg: a.longitudeDeg,
          })),
      ],
    });

    return {
      transitTimeFormatted: formatUtcTimestamp(transitEpochMs),
      zodiacFrame: frame,
      transitActivations: tActs,
      transitAsteroids,
      transitFixedStars,
      transitPersonalChannels: personalCompleted,
      newlyActivatedCenters,
      transitConditionedGates: Array.from(tGates).sort((a, b) => a - b),
    };
  },

  calculateSecondaryProgression(
    natalChart: CalculatedChart,
    targetEpochMs: number,
    frame: ZodiacFrame = natalChart.zodiacFrame
  ): SecondaryProgressionResult {
    const tmpl = HdAssetLoader.bodyGraphTemplate();
    const ageYears = (targetEpochMs - natalChart.birthEpochMs) / (365.242199 * 86_400_000.0);
    const progJdUt = natalChart.birthJulianDayUt + ageYears; // 1 day = 1 year
    const progEpochMs = EphemerisEngine.jdUtToEpochMs(progJdUt);
    const progJdTt = EphemerisEngine.jdUtToJdTt(progJdUt);
    const frameShift =
      frame === "draconicMean" || frame === "draconicTrue"
        ? natalChart.frameShiftDeg
        : EphemerisEngine.zodiacFrameOffsetDeg(progJdTt, frame);

    const longs = EphemerisEngine.planetLongitudesAtJdUt(progJdUt, natalChart.input.nodeMode, frameShift);
    const pActs: PlanetaryActivation[] = PLANET_BODIES.map((body) => {
      const lon = longs.get(body) ?? 0;
      return {
        body,
        longitudeDeg: lon,
        zodiacFormatted: formatZodiacDegree(lon),
        sub: longitudeToGateSubstructure(lon),
      };
    });

    const natalSunLon = natalChart.personalityActivations.find((a) => a.body === "SUN")?.longitudeDeg ?? 0;
    const progSunAct = pActs.find((a) => a.body === "SUN")!;
    const arcDiff = EphemerisEngine.normDeg(progSunAct.longitudeDeg - natalSunLon);

    const pGates = new Set(pActs.map((a) => a.sub.gate));
    const combinedGates = new Set([...natalChart.allActivatedGates, ...pGates]);

    const completed = tmpl.channels
      .filter((ch) => {
        const bothCombined = combinedGates.has(ch.gateA) && combinedGates.has(ch.gateB);
        const alreadyNatal =
          natalChart.allActivatedGates.has(ch.gateA) && natalChart.allActivatedGates.has(ch.gateB);
        return bothCombined && !alreadyNatal;
      })
      .map((ch) => ({
        spec: ch,
        id: ch.id,
        name: ch.name,
        circuit: ch.circuit,
        personalityCount: 1,
        designCount: 0,
      }));

    const newlyActivatedCenters = new Set<CenterId>();
    for (const ch of completed) {
      if (!natalChart.definedCenters.has(ch.spec.centerA)) newlyActivatedCenters.add(ch.spec.centerA);
      if (!natalChart.definedCenters.has(ch.spec.centerB)) newlyActivatedCenters.add(ch.spec.centerB);
    }

    const natalRefs = natalChart.personalityActivations
      .filter((a) => a.body !== "EARTH" && a.body !== "SOUTH_NODE")
      .map((a) => ({
        label: `Natal ${PLANET_META[a.body].symbol} ${PLANET_META[a.body].displayName}`,
        longitudeDeg: a.longitudeDeg,
      }));
    const progressedAsteroids = StarsAndAsteroidsEngine.computeAsteroidsAtJdUt({
      jdUt: progJdUt,
      frameShiftDeg: frameShift,
      natalGates: natalChart.allActivatedGates,
      referenceBodies: natalRefs,
    });

    const progMoonAct = pActs.find((a) => a.body === "MOON")!;
    const theme =
      `Progressed Sun in Gate ${progSunAct.sub.gate}.${progSunAct.sub.line} (${progSunAct.zodiacFormatted}) · ` +
      `Progressed Moon in Gate ${progMoonAct.sub.gate}.${progMoonAct.sub.line}`;

    return {
      targetTimeFormatted: formatIsoDateUtc(targetEpochMs),
      zodiacFrame: frame,
      ageYears,
      progressedMomentFormatted: formatUtcTimestamp(progEpochMs),
      progressedActivations: pActs,
      progressedAsteroids,
      natalMinusProgressedSunDiffDeg: arcDiff,
      progressedCompletedChannels: completed,
      progressedActivatedCenters: newlyActivatedCenters,
      activeSolarArcSubTheme: theme,
    };
  },

  calculateLifeReturns(natalChart: CalculatedChart, referenceYear: number): LifeReturnsResult {
    const birthSun = natalChart.personalityActivations.find((a) => a.body === "SUN")!;
    const birthSat = natalChart.personalityActivations.find((a) => a.body === "SATURN")!;
    const birthUran = natalChart.personalityActivations.find((a) => a.body === "URANUS")!;

    const birthYear = new Date(natalChart.birthEpochMs).getUTCFullYear();
    const events: LifeReturnEvent[] = [];

    // 1. Annual Solar Return
    const srYear = Math.max(birthYear + 1, Math.min(2100, referenceYear));
    const srJd = EphemerisEngine.findExactSolarReturnJdUt(
      birthSun.longitudeDeg,
      srYear,
      natalChart.frameShiftDeg
    );
    const srEpochMs = EphemerisEngine.jdUtToEpochMs(srJd);
    const srChart = BodyGraphAnalyzer.calculateChartAtEpochMs(
      natalChart.input,
      srEpochMs,
      natalChart.zodiacFrame,
      natalChart.frameShiftDeg
    );
    events.push({
      title: `Solar Return (${srYear})`,
      cyclePeriod: "Annual Solar Theme",
      ageApprox: `Age ~${srYear - birthYear}`,
      exactUtcFormatted: formatUtcTimestamp(srEpochMs),
      epochMs: srEpochMs,
      zodiacFrame: natalChart.zodiacFrame,
      chart: srChart,
      keynote: `Environment Profile ${srChart.profile.code} · Cross: ${srChart.incarnationCross.name}`,
      asteroidHighlights: srChart.asteroidPersonality.filter((a) => ["CHIRON", "CERES", "PALLAS", "JUNO", "VESTA"].includes(a.id)),
      starHighlights: srChart.fixedStarsPersonality.filter((s) => s.conjunctions.length > 0 || s.groupKey === "ROYAL").slice(0, 6),
    });

    // 2. First Saturn Return (~29.4 years)
    const satReturnStartJd = natalChart.birthJulianDayUt + 27.5 * 365.25;
    const satReturnEndJd = natalChart.birthJulianDayUt + 31.5 * 365.25;
    const satJd = EphemerisEngine.findExactPlanetReturnJdUt(
      PLANET_TO_VSOP_KEY.SATURN,
      birthSat.longitudeDeg,
      satReturnStartJd,
      satReturnEndJd,
      5.0,
      natalChart.frameShiftDeg
    );
    if (satJd !== null) {
      const satMs = EphemerisEngine.jdUtToEpochMs(satJd);
      const satChart = BodyGraphAnalyzer.calculateChartAtEpochMs(
        natalChart.input,
        satMs,
        natalChart.zodiacFrame,
        natalChart.frameShiftDeg
      );
      const age = ((satJd - natalChart.birthJulianDayUt) / 365.25).toFixed(1);
      events.push({
        title: "Saturn Return (Adult Maturation)",
        cyclePeriod: "~29.5 Year Saturn Cycle",
        ageApprox: `Age ${age}`,
        exactUtcFormatted: formatUtcTimestamp(satMs),
        epochMs: satMs,
        zodiacFrame: natalChart.zodiacFrame,
        chart: satChart,
        keynote: `3rd-decade milestone · Profile ${satChart.profile.code} · ${satChart.incarnationCross.name}`,
        asteroidHighlights: satChart.asteroidPersonality.filter((a) => ["CHIRON", "CERES", "PALLAS", "JUNO", "VESTA"].includes(a.id)),
        starHighlights: satChart.fixedStarsPersonality.filter((s) => s.conjunctions.length > 0 || s.groupKey === "ROYAL").slice(0, 6),
      });
    }

    // 3. Uranus Opposition (~38-44 years)
    const uranOppLon = EphemerisEngine.normDeg(birthUran.longitudeDeg + 180.0);
    const uranOppJd = EphemerisEngine.findExactPlanetReturnJdUt(
      PLANET_TO_VSOP_KEY.URANUS,
      uranOppLon,
      natalChart.birthJulianDayUt + 37.0 * 365.25,
      natalChart.birthJulianDayUt + 46.0 * 365.25,
      10.0,
      natalChart.frameShiftDeg
    );
    if (uranOppJd !== null) {
      const uranMs = EphemerisEngine.jdUtToEpochMs(uranOppJd);
      const uranChart = BodyGraphAnalyzer.calculateChartAtEpochMs(
        natalChart.input,
        uranMs,
        natalChart.zodiacFrame,
        natalChart.frameShiftDeg
      );
      const age = ((uranOppJd - natalChart.birthJulianDayUt) / 365.25).toFixed(1);
      events.push({
        title: "Uranus Opposition (Midlife Shift)",
        cyclePeriod: "~40–42 Year Awakening Shift",
        ageApprox: `Age ${age}`,
        exactUtcFormatted: formatUtcTimestamp(uranMs),
        epochMs: uranMs,
        zodiacFrame: natalChart.zodiacFrame,
        chart: uranChart,
        keynote: `Transition toward flowering · Profile ${uranChart.profile.code} · ${uranChart.incarnationCross.name}`,
        asteroidHighlights: uranChart.asteroidPersonality.filter((a) => ["CHIRON", "CERES", "PALLAS", "JUNO", "VESTA"].includes(a.id)),
        starHighlights: uranChart.fixedStarsPersonality.filter((s) => s.conjunctions.length > 0 || s.groupKey === "ROYAL").slice(0, 6),
      });
    }

    // 4. Chiron Return (~50 years)
    const birthChironLon = EphemerisEngine.apparentChironLongitude(
      EphemerisEngine.jdUtToJdTt(natalChart.birthJulianDayUt)
    );
    if (birthChironLon !== null) {
      const targetChiron = EphemerisEngine.normDeg(birthChironLon + natalChart.frameShiftDeg);
      const chironJd = EphemerisEngine.findExactPlanetReturnJdUt(
        "chiron",
        targetChiron,
        natalChart.birthJulianDayUt + 47.0 * 365.25,
        natalChart.birthJulianDayUt + 54.0 * 365.25,
        15.0,
        natalChart.frameShiftDeg
      );
      if (chironJd !== null) {
        const chMs = EphemerisEngine.jdUtToEpochMs(chironJd);
        const chChart = BodyGraphAnalyzer.calculateChartAtEpochMs(
          natalChart.input,
          chMs,
          natalChart.zodiacFrame,
          natalChart.frameShiftDeg
        );
        const age = ((chironJd - natalChart.birthJulianDayUt) / 365.25).toFixed(1);
        events.push({
          title: "Chiron Return (Maturity & Mentorship)",
          cyclePeriod: "~50.5 Year Chiron Orbit",
          ageApprox: `Age ${age}`,
          exactUtcFormatted: formatUtcTimestamp(chMs),
          epochMs: chMs,
          zodiacFrame: natalChart.zodiacFrame,
          chart: chChart,
          keynote: `Embodiment phase · Profile ${chChart.profile.code} · ${chChart.incarnationCross.name}`,
          asteroidHighlights: chChart.asteroidPersonality.filter((a) => ["CHIRON", "CHARIKLO", "PHOLUS", "JUNO", "VESTA"].includes(a.id)),
          starHighlights: chChart.fixedStarsPersonality.filter((s) => s.conjunctions.length > 0 || s.groupKey === "ROYAL").slice(0, 6),
        });
      }
    }

    return { referenceYear: srYear, events };
  },
};

export const CompositeAnalyzer = {
  analyzeComposite(primary: CalculatedChart, partner: CalculatedChart): CompositeChartResult {
    const tmpl = HdAssetLoader.bodyGraphTemplate();
    const aGates = primary.allActivatedGates;
    const bGates = partner.allActivatedGates;
    const combinedGates = new Set([...aGates, ...bGates]);

    const compositeChannels: DefinedChannel[] = [];
    const em: DefinedChannel[] = [];
    const domA: DefinedChannel[] = [];
    const domB: DefinedChannel[] = [];
    const comp: DefinedChannel[] = [];
    const compromiseNotes: string[] = [];

    for (const ch of tmpl.channels) {
      const aHasA = aGates.has(ch.gateA);
      const aHasB = aGates.has(ch.gateB);
      const bHasA = bGates.has(ch.gateA);
      const bHasB = bGates.has(ch.gateB);

      const aFull = aHasA && aHasB;
      const bFull = bHasA && bHasB;
      const compFull = combinedGates.has(ch.gateA) && combinedGates.has(ch.gateB);

      if (!compFull) continue;
      const dc: DefinedChannel = {
        spec: ch,
        id: ch.id,
        name: ch.name,
        circuit: ch.circuit,
        personalityCount: 1,
        designCount: 1,
      };
      compositeChannels.push(dc);

      if (aFull && bFull) {
        comp.push(dc);
      } else if (aFull && (bHasA || bHasB)) {
        domA.push(dc);
        compromiseNotes.push(
          `Compromise on ${ch.id} (${ch.name}): ${primary.input.name} defines the full channel while ${partner.input.name} carries a hanging gate and naturally defers to the whole flow.`
        );
      } else if (bFull && (aHasA || aHasB)) {
        domB.push(dc);
        compromiseNotes.push(
          `Compromise on ${ch.id} (${ch.name}): ${partner.input.name} carries the full channel while ${primary.input.name} holds a single gate.`
        );
      } else if (aFull) {
        domA.push(dc);
      } else if (bFull) {
        domB.push(dc);
      } else {
        em.push(dc);
      }
    }

    const compCenters = new Set<CenterId>();
    for (const c of compositeChannels) {
      compCenters.add(c.spec.centerA);
      compCenters.add(c.spec.centerB);
    }
    const compOpen = new Set<CenterId>(ALL_CENTER_IDS.filter((c) => !compCenters.has(c)));

    const celestialSynastryHits = StarsAndAsteroidsEngine.findCompositeSynastryHits(primary, partner);
    const theme = `${compositeChannels.length} Defined Channels (${em.length} Electromagnetic sparks, ${comp.length} Companionship bridges, ${compOpen.size} Open windows · ${celestialSynastryHits.length} Star/Asteroid synastry contacts).`;

    return {
      primaryName: primary.input.name,
      partnerName: partner.input.name,
      compositeDefinedCenters: compCenters,
      compositeOpenCenters: compOpen,
      compositeChannels,
      electromagneticChannels: em,
      dominanceChannelsA: domA,
      dominanceChannelsB: domB,
      companionshipChannels: comp,
      compromiseNotes,
      relationshipTheme: theme,
      celestialSynastryHits,
    };
  },
};
