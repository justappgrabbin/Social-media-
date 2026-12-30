import { PLANET_BODIES, PLANET_META, type NodeCalculationMode, type PlanetBodyId, type ZodiacFrame } from "../types/models";
import { EphemerisEngine } from "./ephemerisEngine";
import { longitudeToGateSubstructure } from "./gateMapping";
import { formatZodiacDegree, type BirthInput, type CelestialPlacement } from "./hdModels";
import { resolveZonedBirthInstant } from "./dateTimeUtils";
import { StarsAndAsteroidsEngine } from "./starsAndAsteroidsEngine";

export type ZodiacSystem = "TROPICAL" | "SIDEREAL_LAHIRI" | "SIDEREAL_FAGAN_BRADLEY" | "DRACONIC_MEAN" | "DRACONIC_TRUE";
export type HouseSystem = "WHOLE_SIGN" | "EQUAL_ASC" | "PORPHYRY";

export interface ChartPlanetPlacement {
  body: PlanetBodyId;
  longitudeDeg: number;
  zodiacFormatted: string;
  signName: string;
  signIndex: number;
  houseNumber: number;
  isRetrograde: boolean;
}

export type MajorAspectKind = "CONJUNCTION" | "SEXTILE" | "SQUARE" | "TRINE" | "OPPOSITION";

export const ASPECT_META: Record<MajorAspectKind, { angleDeg: number; orbDeg: number; symbol: string; label: string }> = {
  CONJUNCTION: { angleDeg: 0, orbDeg: 8, symbol: "☌", label: "Conjunction" },
  SEXTILE: { angleDeg: 60, orbDeg: 5, symbol: "⚹", label: "Sextile" },
  SQUARE: { angleDeg: 90, orbDeg: 7, symbol: "□", label: "Square" },
  TRINE: { angleDeg: 120, orbDeg: 7, symbol: "△", label: "Trine" },
  OPPOSITION: { angleDeg: 180, orbDeg: 8, symbol: "☍", label: "Opposition" },
};

export interface AspectPair {
  bodyA: PlanetBodyId;
  bodyB: PlanetBodyId;
  aspect: MajorAspectKind;
  orbDeg: number;
  applying: boolean;
}

export interface AstrologyChartResult {
  zodiacSystem: ZodiacSystem;
  houseSystem: HouseSystem;
  ayanamsaDeg: number;
  lstDeg: number;
  ascendantDeg: number;
  midheavenDeg: number;
  houseCusps: number[];
  placements: ChartPlanetPlacement[];
  asteroidPlacements: CelestialPlacement[];
  fixedStarPlacements: CelestialPlacement[];
  aspects: AspectPair[];
  partOfFortuneDeg: number;
}

const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

function greenwichMeanSiderealTimeDeg(jdUt: number): number {
  const t = (jdUt - 2451545.0) / 36525.0;
  return EphemerisEngine.normDeg(
    280.46061837 +
      360.98564736629 * (jdUt - 2451545.0) +
      0.000387933 * t * t -
      (t * t * t) / 38710000.0
  );
}

function trueObliquityDeg(jdTt: number): number {
  const t = (jdTt - 2451545.0) / 36525.0;
  return 23.4392911 - (46.815 * t + 0.00059 * t * t - 0.001813 * t * t * t) / 3600.0;
}

function computeAscendantAndMc(jdUt: number, jdTt: number, latDeg: number, lonDeg: number): { asc: number; mc: number; lst: number } {
  const ramcDeg = EphemerisEngine.normDeg(greenwichMeanSiderealTimeDeg(jdUt) + lonDeg);
  const ramc = (ramcDeg * Math.PI) / 180.0;
  const eps = (trueObliquityDeg(jdTt) * Math.PI) / 180.0;
  const phi = (Math.max(-65.0, Math.min(65.0, latDeg)) * Math.PI) / 180.0;

  const mc = EphemerisEngine.normDeg((Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) * 180.0) / Math.PI);
  const y = -Math.cos(ramc);
  const x = Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps);
  let asc = EphemerisEngine.normDeg((Math.atan2(y, x) * 180.0) / Math.PI);
  if (Math.abs(x) < 1e-9 && Math.abs(y) < 1e-9) asc = 0;

  return { asc, mc, lst: ramcDeg };
}

function computeHouseCusps(ascDeg: number, mcDeg: number, system: HouseSystem): number[] {
  if (system === "WHOLE_SIGN") {
    const firstSignStart = Math.floor(EphemerisEngine.normDeg(ascDeg) / 30) * 30;
    return Array.from({ length: 12 }, (_, i) => EphemerisEngine.normDeg(firstSignStart + i * 30));
  }
  if (system === "EQUAL_ASC") {
    return Array.from({ length: 12 }, (_, i) => EphemerisEngine.normDeg(ascDeg + i * 30));
  }
  // Porphyry
  const ic = EphemerisEngine.normDeg(mcDeg + 180);
  const dsc = EphemerisEngine.normDeg(ascDeg + 180);
  const q1 = EphemerisEngine.normDeg(ic - ascDeg) / 3;
  const q2 = EphemerisEngine.normDeg(dsc - ic) / 3;
  return [
    ascDeg,
    EphemerisEngine.normDeg(ascDeg + q1),
    EphemerisEngine.normDeg(ascDeg + 2 * q1),
    ic,
    EphemerisEngine.normDeg(ic + q2),
    EphemerisEngine.normDeg(ic + 2 * q2),
    dsc,
    EphemerisEngine.normDeg(dsc + q1),
    EphemerisEngine.normDeg(dsc + 2 * q1),
    mcDeg,
    EphemerisEngine.normDeg(mcDeg + q2),
    EphemerisEngine.normDeg(mcDeg + 2 * q2),
  ];
}

function houseForLongitude(lonDeg: number, cusps: number[], system: HouseSystem): number {
  const norm = EphemerisEngine.normDeg(lonDeg);
  if (system === "WHOLE_SIGN") {
    const firstSign = Math.floor(cusps[0] / 30) % 12;
    const pSign = Math.floor(norm / 30) % 12;
    return ((pSign - firstSign + 12) % 12) + 1;
  }
  for (let i = 0; i < 12; i++) {
    const start = cusps[i];
    const end = cusps[(i + 1) % 12];
    const span = EphemerisEngine.normDeg(end - start);
    const offset = EphemerisEngine.normDeg(norm - start);
    if (offset < span) return i + 1;
  }
  return 1;
}

export function zodiacSystemToFrame(z: ZodiacSystem): ZodiacFrame {
  switch (z) {
    case "TROPICAL":
      return "tropical";
    case "SIDEREAL_FAGAN_BRADLEY":
    case "SIDEREAL_LAHIRI":
      return "siderealFagan";
    case "DRACONIC_MEAN":
      return "draconicMean";
    case "DRACONIC_TRUE":
      return "draconicTrue";
  }
}

export const AstrologyEngine = {
  lahiriAyanamsaDeg(jdTt: number): number {
    const t = (jdTt - 2451545.0) / 36525.0;
    return 23.8548 + 1.396971278 * t + 0.000308889 * t * t;
  },

  calculateChart(
    input: BirthInput,
    zodiacSystem: ZodiacSystem = "TROPICAL",
    houseSystem: HouseSystem = "WHOLE_SIGN"
  ): AstrologyChartResult {
    const resolved = resolveZonedBirthInstant(
      input.birthDate,
      input.birthTime,
      input.timezoneId,
      input.utcOffsetMinutes
    );
    const jdUt = EphemerisEngine.epochMsToJdUt(resolved.utcEpochMs);
    const jdTt = EphemerisEngine.jdUtToJdTt(jdUt);

    let shiftDeg = 0;
    let ayanamsa = 0;
    if (zodiacSystem === "SIDEREAL_LAHIRI") {
      ayanamsa = AstrologyEngine.lahiriAyanamsaDeg(jdTt);
      shiftDeg = -ayanamsa;
    } else if (zodiacSystem === "SIDEREAL_FAGAN_BRADLEY") {
      ayanamsa = EphemerisEngine.faganBradleyAyanamsaDeg(jdTt);
      shiftDeg = -ayanamsa;
    } else if (zodiacSystem === "DRACONIC_MEAN") {
      shiftDeg = -EphemerisEngine.meanNorthNodeLongitude(jdTt);
    } else if (zodiacSystem === "DRACONIC_TRUE") {
      shiftDeg = -EphemerisEngine.trueNorthNodeLongitude(jdTt);
    }

    const lat = input.latitudeDeg ?? 40.7128;
    const lon = input.longitudeDeg ?? -74.006;
    const { asc, mc, lst } = computeAscendantAndMc(jdUt, jdTt, lat, lon);
    const shiftedAsc = EphemerisEngine.normDeg(asc + shiftDeg);
    const shiftedMc = EphemerisEngine.normDeg(mc + shiftDeg);
    const cusps = computeHouseCusps(shiftedAsc, shiftedMc, houseSystem);

    const longs = EphemerisEngine.planetLongitudesAtJdUt(jdUt, input.nodeMode as NodeCalculationMode, shiftDeg);
    const longsNext = EphemerisEngine.planetLongitudesAtJdUt(jdUt + 0.25, input.nodeMode as NodeCalculationMode, shiftDeg);

    const placements: ChartPlanetPlacement[] = PLANET_BODIES.map((body) => {
      const l = longs.get(body) ?? 0;
      const lNext = longsNext.get(body) ?? l;
      const speed = EphemerisEngine.shortestSignedAngleDiffDeg(lNext, l);
      const signIdx = Math.floor(l / 30) % 12;
      return {
        body,
        longitudeDeg: l,
        zodiacFormatted: formatZodiacDegree(l),
        signName: SIGNS[signIdx],
        signIndex: signIdx,
        houseNumber: houseForLongitude(l, cusps, houseSystem),
        isRetrograde: speed < 0 && body !== "SUN" && body !== "MOON" && body !== "EARTH",
      };
    });

    const aspects: AspectPair[] = [];
    const aspectOrder: MajorAspectKind[] = ["CONJUNCTION", "SEXTILE", "SQUARE", "TRINE", "OPPOSITION"];
    const activeBodies = placements.filter((p) => p.body !== "EARTH" && p.body !== "SOUTH_NODE");
    for (let i = 0; i < activeBodies.length; i++) {
      for (let j = i + 1; j < activeBodies.length; j++) {
        const a = activeBodies[i];
        const b = activeBodies[j];
        const diff = Math.abs(EphemerisEngine.shortestSignedAngleDiffDeg(a.longitudeDeg, b.longitudeDeg));
        for (const asp of aspectOrder) {
          const meta = ASPECT_META[asp];
          const orb = Math.abs(diff - meta.angleDeg);
          if (orb <= meta.orbDeg) {
            const diffNext = Math.abs(
              EphemerisEngine.shortestSignedAngleDiffDeg(
                longsNext.get(a.body) ?? a.longitudeDeg,
                longsNext.get(b.body) ?? b.longitudeDeg
              )
            );
            aspects.push({
              bodyA: a.body,
              bodyB: b.body,
              aspect: asp,
              orbDeg: orb,
              applying: Math.abs(diffNext - meta.angleDeg) < orb,
            });
            break;
          }
        }
      }
    }

    const sunPlacement = placements.find((p) => p.body === "SUN")!;
    const moonPlacement = placements.find((p) => p.body === "MOON")!;
    const isDay = sunPlacement.houseNumber >= 7;
    const partOfFortuneDeg = isDay
      ? EphemerisEngine.normDeg(shiftedAsc + moonPlacement.longitudeDeg - sunPlacement.longitudeDeg)
      : EphemerisEngine.normDeg(shiftedAsc + sunPlacement.longitudeDeg - moonPlacement.longitudeDeg);

    const natalGates = new Set<number>(
      placements.map((pl) => longitudeToGateSubstructure(pl.longitudeDeg).gate)
    );
    const refBodies = [
      ...placements
        .filter((p) => p.body !== "EARTH" && p.body !== "SOUTH_NODE")
        .map((p) => ({
          label: `${PLANET_META[p.body].symbol} ${PLANET_META[p.body].displayName}`,
          longitudeDeg: p.longitudeDeg,
        })),
      { label: "ASC", longitudeDeg: shiftedAsc },
      { label: "MC", longitudeDeg: shiftedMc },
    ];
    const houseLookup = (l: number) => houseForLongitude(l, cusps, houseSystem);

    const asteroidPlacements = StarsAndAsteroidsEngine.computeAsteroidsAtJdUt({
      jdUt,
      frameShiftDeg: shiftDeg,
      natalGates,
      houseLookup,
      referenceBodies: refBodies,
    });
    const fixedStarPlacements = StarsAndAsteroidsEngine.computeFixedStarsAtJdUt({
      jdUt,
      frameShiftDeg: shiftDeg,
      natalGates,
      houseLookup,
      referenceBodies: refBodies,
    });

    return {
      zodiacSystem,
      houseSystem,
      ayanamsaDeg: ayanamsa,
      lstDeg: lst,
      ascendantDeg: shiftedAsc,
      midheavenDeg: shiftedMc,
      houseCusps: cusps,
      placements,
      asteroidPlacements,
      fixedStarPlacements,
      aspects,
      partOfFortuneDeg,
    };
  },

  planetName(body: PlanetBodyId): string {
    return `${PLANET_META[body].symbol} ${PLANET_META[body].displayName}`;
  },
};
