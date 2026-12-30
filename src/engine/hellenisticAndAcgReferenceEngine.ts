import type { PlanetBodyId } from "../types/models";
import type { AstrologyChartResult } from "./astrologyEngine";
import { EphemerisEngine } from "./ephemerisEngine";
import { formatZodiacDegree } from "./hdModels";
import { PLANET_META } from "../types/models";

export interface HellenisticResult {
  sect: "Day Chart (Sun Above Horizon)" | "Night Chart (Sun Below Horizon)";
  sectLight: string;
  outOfSectBenefic: string;
  outOfSectMalefic: string;
  ascSign: string;
  annualProfectionAge: number;
  profectedHouse: number;
  profectedSign: string;
  lordOfYear: string;
  lotOfFortuneDeg: number;
  lotOfFortuneFormatted: string;
  lotOfSpiritDeg: number;
  lotOfSpiritFormatted: string;
  zodiacalReleasingChapters: Array<{
    periodNumber: number;
    sign: string;
    ruler: string;
    years: number;
    startAge: number;
    endAge: number;
    theme: string;
  }>;
  fixedStarConjunctions: Array<{
    starName: string;
    starLonDeg: number;
    magnitude: string;
    planetName: string;
    orbDeg: number;
    gateLabel: string;
    nature: string;
  }>;
}

export interface AcgCityLine {
  city: string;
  latDeg: number;
  lonDeg: number;
  closestLine: string;
  distanceDeg: number;
  interpretation: string;
}

const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

const TRADITIONAL_RULERS: string[] = [
  "Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury",
  "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter",
];

const ZR_YEARS: number[] = [15, 8, 20, 25, 19, 20, 8, 15, 12, 27, 30, 12];

const MAJOR_CITIES: Array<[string, number, number]> = [
  ["New York", 40.71, -74.01],
  ["London", 51.51, -0.13],
  ["Tokyo", 35.68, 139.77],
  ["Paris", 48.86, 2.35],
  ["San Francisco", 37.77, -122.42],
  ["Singapore", 1.35, 103.82],
  ["Berlin", 52.52, 13.40],
  ["Sydney", -33.87, 151.21],
  ["Taipei", 25.03, 121.57],
  ["Dubai", 25.20, 55.27],
];

export const HellenisticAndAcgReferenceEngine = {
  computeHellenistic(chart: AstrologyChartResult, ageYears: number): HellenisticResult {
    const sun = chart.placements.find((p) => p.body === "SUN")!;
    const moon = chart.placements.find((p) => p.body === "MOON")!;
    const isDay = sun.houseNumber >= 7;
    const ascSignIdx = Math.floor(chart.ascendantDeg / 30) % 12;

    const cleanAge = Math.max(0, Math.floor(ageYears));
    const profHouse = (cleanAge % 12) + 1;
    const profSignIdx = (ascSignIdx + profHouse - 1) % 12;
    const lordOfYear = TRADITIONAL_RULERS[profSignIdx];

    const fortuneDeg = chart.partOfFortuneDeg;
    const spiritDeg = isDay
      ? EphemerisEngine.normDeg(chart.ascendantDeg + sun.longitudeDeg - moon.longitudeDeg)
      : EphemerisEngine.normDeg(chart.ascendantDeg + moon.longitudeDeg - sun.longitudeDeg);

    const zrStartSign = Math.floor(spiritDeg / 30) % 12;
    const chapters: HellenisticResult["zodiacalReleasingChapters"] = [];
    let accAge = 0;
    for (let i = 0; i < 8; i++) {
      const idx = (zrStartSign + i) % 12;
      const yrs = ZR_YEARS[idx];
      chapters.push({
        periodNumber: i + 1,
        sign: SIGNS[idx],
        ruler: TRADITIONAL_RULERS[idx],
        years: yrs,
        startAge: accAge,
        endAge: accAge + yrs,
        theme: `${SIGNS[idx]} (${TRADITIONAL_RULERS[idx]}) chapter — focus on ${profSignIdx === idx ? "active profection echo" : "directional spirit development"}.`,
      });
      accAge += yrs;
    }

    const starConjunctions: HellenisticResult["fixedStarConjunctions"] = [];
    for (const star of chart.fixedStarPlacements) {
      for (const hit of star.conjunctions) {
        if (hit.aspectSymbol !== "☌") continue;
        starConjunctions.push({
          starName: `${star.name} (${star.subtitle})`,
          starLonDeg: star.longitudeDeg,
          magnitude: star.magnitude !== null && star.magnitude !== undefined && star.magnitude < 90
            ? star.magnitude.toFixed(2)
            : "Galactic",
          planetName: hit.bodyName,
          orbDeg: hit.orbDeg,
          gateLabel: `Gate ${star.sub.gate}.${star.sub.line} (${star.gateName})`,
          nature: `${star.planetaryNature ?? "Stellar"} · ${star.natalGuidance}`,
        });
      }
    }

    return {
      sect: isDay ? "Day Chart (Sun Above Horizon)" : "Night Chart (Sun Below Horizon)",
      sectLight: isDay ? "☉ Sun (Day Sect)" : "☽ Moon (Night Sect)",
      outOfSectBenefic: isDay ? "♀ Venus" : "♃ Jupiter",
      outOfSectMalefic: isDay ? "♂ Mars" : "♄ Saturn",
      ascSign: SIGNS[ascSignIdx],
      annualProfectionAge: cleanAge,
      profectedHouse: profHouse,
      profectedSign: SIGNS[profSignIdx],
      lordOfYear,
      lotOfFortuneDeg: fortuneDeg,
      lotOfFortuneFormatted: formatZodiacDegree(fortuneDeg),
      lotOfSpiritDeg: spiritDeg,
      lotOfSpiritFormatted: formatZodiacDegree(spiritDeg),
      zodiacalReleasingChapters: chapters,
      fixedStarConjunctions: starConjunctions,
    };
  },

  computeAstrocartographyCities(chart: AstrologyChartResult): AcgCityLine[] {
    const keyBodies: PlanetBodyId[] = ["SUN", "MOON", "VENUS", "MARS", "JUPITER", "SATURN"];
    return MAJOR_CITIES.map(([city, lat, lon]) => {
      let bestLine = "☉ Sun MC";
      let bestDist = 999;
      for (const b of keyBodies) {
        const pl = chart.placements.find((p) => p.body === b);
        if (!pl) continue;
        const shiftedLon = EphemerisEngine.normDeg(pl.longitudeDeg - chart.midheavenDeg);
        const mcEarthLon = ((shiftedLon > 180 ? shiftedLon - 360 : shiftedLon) + 360) % 360;
        const dMc = Math.abs(EphemerisEngine.shortestSignedAngleDiffDeg(lon, mcEarthLon));
        const dIc = Math.abs(EphemerisEngine.shortestSignedAngleDiffDeg(lon, EphemerisEngine.normDeg(mcEarthLon + 180)));
        if (dMc < bestDist) {
          bestDist = dMc;
          bestLine = `${PLANET_META[b].symbol} ${PLANET_META[b].displayName} MC`;
        }
        if (dIc < bestDist) {
          bestDist = dIc;
          bestLine = `${PLANET_META[b].symbol} ${PLANET_META[b].displayName} IC`;
        }
      }
      return {
        city,
        latDeg: lat,
        lonDeg: lon,
        closestLine: bestLine,
        distanceDeg: Math.round(bestDist * 10) / 10,
        interpretation:
          bestDist <= 8
            ? `Strong angular resonance near ${bestLine} (~${bestDist.toFixed(1)}° orb).`
            : `Moderate regional field anchored by ${bestLine}.`,
      };
    }).sort((a, b) => a.distanceDeg - b.distanceDeg);
  },
};
