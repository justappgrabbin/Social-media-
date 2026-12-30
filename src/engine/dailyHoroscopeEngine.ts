import { EphemerisEngine } from "./ephemerisEngine";
import { CyclesCalculator } from "./bodyGraphAnalyzer";
import { longitudeToGateSubstructure } from "./gateMapping";
import type { CalculatedChart, CelestialPlacement } from "./hdModels";
import { LineMechanicsEngine } from "./lineMechanicsEngine";

export interface DailyHoroscopeReport {
  dateLabel: string;
  tropicalSunSign: string;
  transitMoonSign: string;
  transitSunGate: string;
  transitMoonGate: string;
  headline: string;
  hdWeatherSummary: string;
  westernTransitNote: string;
  jyotishMoonMood: string;
  authorityActionPrompt: string;
  asteroidHighlight: string;
  starHighlight: string;
  transitAsteroids: CelestialPlacement[];
  transitFixedStars: CelestialPlacement[];
  bestFocusAreas: string[];
  avoidTrap: string;
}

const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

export const DailyHoroscopeEngine = {
  generateDailyReport(chart: CalculatedChart, targetEpochMs: number = Date.now()): DailyHoroscopeReport {
    const jdUt = EphemerisEngine.epochMsToJdUt(targetEpochMs);
    const jdTt = EphemerisEngine.jdUtToJdTt(jdUt);
    const tSunLon = EphemerisEngine.apparentPlanetLongitude("sun", jdTt);
    const tMoonLon = EphemerisEngine.apparentMoonLongitude(jdTt);
    const tSunSub = longitudeToGateSubstructure(tSunLon);
    const tMoonSub = longitudeToGateSubstructure(tMoonLon);

    const transitOverlay = CyclesCalculator.calculateTransitOverlay(chart, targetEpochMs, chart.zodiacFrame);
    const tSunSign = SIGNS[Math.floor(tSunLon / 30) % 12];
    const tMoonSign = SIGNS[Math.floor(tMoonLon / 30) % 12];

    const sunLine = LineMechanicsEngine.lineForGate(tSunSub.gate, tSunSub.line);
    const newlyDefined = transitOverlay.transitPersonalChannels.map((c) => `${c.id} ${c.name}`);

    const chironOrBridgeAst =
      transitOverlay.transitAsteroids.find((a) => a.completesNatalChannel) ??
      transitOverlay.transitAsteroids.find((a) => a.conjunctions.length > 0) ??
      transitOverlay.transitAsteroids.find((a) => a.id === "CHIRON") ??
      transitOverlay.transitAsteroids[0];

    const asteroidHighlight = chironOrBridgeAst
      ? `${chironOrBridgeAst.symbol} ${chironOrBridgeAst.name} in ${chironOrBridgeAst.zodiacFormatted} · Gate ${chironOrBridgeAst.sub.gate}.${chironOrBridgeAst.sub.line} (${chironOrBridgeAst.gateName} · ${chironOrBridgeAst.centerName})${
          chironOrBridgeAst.completesNatalChannel
            ? ` — bridges Channel ${chironOrBridgeAst.harmonicChannelId}`
            : chironOrBridgeAst.conjunctions[0]
            ? ` — ${chironOrBridgeAst.conjunctions[0].aspectSymbol} natal ${chironOrBridgeAst.conjunctions[0].bodyName} (${chironOrBridgeAst.conjunctions[0].orbDeg.toFixed(1)}°)`
            : ""
        }`
      : "No asteroid highlight available.";

    const natalStarHit =
      chart.fixedStarsPersonality.find((s) => s.conjunctions.length > 0) ??
      transitOverlay.transitFixedStars.find((s) => s.conjunctions.length > 0) ??
      chart.fixedStarsPersonality.find((s) => s.groupKey === "ROYAL_PERSIA") ??
      chart.fixedStarsPersonality[0];

    const starHighlight = natalStarHit
      ? `★ ${natalStarHit.name} (${natalStarHit.groupLabel}) in Gate ${natalStarHit.sub.gate}.${natalStarHit.sub.line} (${natalStarHit.gateName})${
          natalStarHit.conjunctions[0]
            ? ` — ${natalStarHit.conjunctions[0].aspectSymbol} ${natalStarHit.conjunctions[0].bodyName} (${natalStarHit.conjunctions[0].orbDeg.toFixed(1)}°)`
            : ` — ${natalStarHit.natalGuidance}`
        }`
      : "No fixed star alignment calculated.";

    const dateLabel = new Date(targetEpochMs).toISOString().slice(0, 10);

    return {
      dateLabel,
      tropicalSunSign: tSunSign,
      transitMoonSign: tMoonSign,
      transitSunGate: `Gate ${tSunSub.gate}.${tSunSub.line}`,
      transitMoonGate: `Gate ${tMoonSub.gate}.${tMoonSub.line}`,
      headline: `Sun in ${tSunSign} (Gate ${tSunSub.gate}.${tSunSub.line}) · Moon in ${tMoonSign} (Gate ${tMoonSub.gate}.${tMoonSub.line})`,
      hdWeatherSummary:
        newlyDefined.length > 0
          ? `Transits temporarily complete ${newlyDefined.join(", ")} in your graph today. Enjoy experiencing that electromagnetic bridge without mistaking it for permanent obligation.`
          : `Global solar weather highlights ${sunLine.title} (Gate ${tSunSub.gate}.${tSunSub.line}): ${sunLine.exaltedNote}`,
      westernTransitNote: `Today's Sun in ${tSunSign} meets your natal ${chart.hdType.name} rhythm; Moon in ${tMoonSign} colors emotional tone and receptivity.`,
      jyotishMoonMood: `Lunar pace favors ${tMoonSub.line <= 3 ? "internal grounding, investigation & clean foundations" : "relational dialogue, refinement & synthesis"}.`,
      authorityActionPrompt: `Apply ${chart.authority.name}: ${chart.authority.summary}`,
      asteroidHighlight,
      starHighlight,
      transitAsteroids: transitOverlay.transitAsteroids,
      transitFixedStars: transitOverlay.transitFixedStars,
      bestFocusAreas: [
        `${chart.variables.bottomLeftEnvironment.colorName} workspace alignment`,
        newlyDefined[0] ? `Observe temporary ${newlyDefined[0]} pull` : `Honor ${chart.hdType.strategy}`,
        `Journal one ${chart.hdType.signature} vs ${chart.hdType.notSelfTheme} data point`,
      ],
      avoidTrap: `Do not mistake transient transit pressure or Not-Self urgency (${chart.hdType.notSelfTheme}) for your permanent truth.`,
    };
  },
};
