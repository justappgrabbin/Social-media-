import type { ResonanceBeacon, ZodiacFrame } from "../types/models";
import { BodyGraphAnalyzer } from "./bodyGraphAnalyzer";
import { HdAssetLoader } from "./hdAssetLoader";
import type { BirthInput, CalculatedChart } from "./hdModels";
import type { SavedChart } from "../types/models";

export type ResonanceCategory =
  | "BUSINESS_COFOUNDER"
  | "ROMANCE_BONDING"
  | "SPIRITUAL_GROWTH"
  | "HEALTH_SOMATIC"
  | "CREATIVE_STUDIO"
  | "SCIENCE_RESEARCH"
  | "COMMUNITY_STEWARD"
  | "MENTORSHIP_ALLY"
  | "ADVENTURE_TRAVEL"
  | "DEEP_FRIENDSHIP";

export const RESONANCE_CATEGORY_LABELS: Record<ResonanceCategory, string> = {
  BUSINESS_COFOUNDER: "Co-Founder / Venture",
  ROMANCE_BONDING: "Romance / Bonding",
  SPIRITUAL_GROWTH: "Contemplative Growth",
  HEALTH_SOMATIC: "Health & Somatic",
  CREATIVE_STUDIO: "Creative / Artistry",
  SCIENCE_RESEARCH: "Science & Systems",
  COMMUNITY_STEWARD: "Community Builder",
  MENTORSHIP_ALLY: "Mentorship & Teaching",
  ADVENTURE_TRAVEL: "Adventure & Exploration",
  DEEP_FRIENDSHIP: "Deep Friendship",
};

export interface ResonanceMatchResult {
  candidate: ResonanceBeacon;
  isLocalCircle: boolean;
  totalScore: number;
  tropicalScore: number;
  draconicSoulScore: number;
  siderealMindScore: number;
  electromagneticChannels: string[];
  bridgedOpenCenters: string[];
  topCategories: Array<[ResonanceCategory, number]>;
  locationMatchNote: string;
  suggestedExchange: string;
}

export const ResonanceEngine = {
  beaconFromCharts(params: {
    userId: string;
    displayName: string;
    tropicalChart: CalculatedChart;
    allFrameCharts?: Map<ZodiacFrame, CalculatedChart>;
    locationCity: string;
    goalsAndDreams: string;
    energeticOffering: string;
    seekingSupport: string;
    openForExchange: boolean;
  }): ResonanceBeacon {
    const {
      userId,
      displayName,
      tropicalChart,
      allFrameCharts,
      locationCity,
      goalsAndDreams,
      energeticOffering,
      seekingSupport,
      openForExchange,
    } = params;

    const pSun = tropicalChart.personalityActivations.find((a) => a.body === "SUN")!;
    const pEarth = tropicalChart.personalityActivations.find((a) => a.body === "EARTH")!;
    const dSun = tropicalChart.designActivations.find((a) => a.body === "SUN")!;
    const dEarth = tropicalChart.designActivations.find((a) => a.body === "EARTH")!;

    const dracMean = allFrameCharts?.get("draconicMean");
    const dracTrue = allFrameCharts?.get("draconicTrue");
    const fagan = allFrameCharts?.get("siderealFagan");

    return {
      id: userId,
      userId,
      displayName: displayName.trim() || tropicalChart.input.name || "Resident",
      hdType: tropicalChart.hdType.name,
      authority: tropicalChart.authority.name,
      profileCode: tropicalChart.profile.code,
      incarnationCross: tropicalChart.incarnationCross.name,
      incarnationQuarter: tropicalChart.incarnationCross.quarter,
      definedCenters: Array.from(tropicalChart.definedCenters),
      activatedGates: Array.from(tropicalChart.allActivatedGates).sort((a, b) => a - b),
      sunEarthGateLines: [
        `P☉ ${pSun.sub.gate}.${pSun.sub.line}`,
        `P⊕ ${pEarth.sub.gate}.${pEarth.sub.line}`,
        `D☉ ${dSun.sub.gate}.${dSun.sub.line}`,
        `D⊕ ${dEarth.sub.gate}.${dEarth.sub.line}`,
      ],
      draconicMeanSunGate: dracMean?.personalityActivations.find((a) => a.body === "SUN")?.sub.gate ?? pSun.sub.gate,
      draconicTrueSunGate: dracTrue?.personalityActivations.find((a) => a.body === "SUN")?.sub.gate ?? pSun.sub.gate,
      faganSunGate: fagan?.personalityActivations.find((a) => a.body === "SUN")?.sub.gate ?? pSun.sub.gate,
      locationCity: locationCity.trim() || tropicalChart.input.placeLabel || tropicalChart.input.timezoneId,
      timezoneId: tropicalChart.input.timezoneId,
      utcOffsetMinutes: tropicalChart.input.utcOffsetMinutes,
      goalsAndDreams: goalsAndDreams.trim(),
      energeticOffering: energeticOffering.trim(),
      seekingSupport: seekingSupport.trim(),
      openForExchange,
    };
  },

  savedChartToBeacon(saved: SavedChart): ResonanceBeacon {
    const input: BirthInput = {
      name: saved.name || "Saved Chart",
      birthDate: saved.birthDate,
      birthTime: saved.birthTime,
      timezoneId: saved.timezoneId,
      utcOffsetMinutes: saved.utcOffsetMinutes,
      uncertaintyMinutes: saved.uncertaintyMinutes,
      nodeMode: saved.nodeMode === "mean" ? "MEAN" : "TRUE",
      placeLabel: saved.placeLabel,
      latitudeDeg: saved.latitudeDeg,
      longitudeDeg: saved.longitudeDeg,
    };
    const trop = BodyGraphAnalyzer.calculateChartInFrame(input, "tropical");
    const dracMean = BodyGraphAnalyzer.calculateChartInFrame(input, "draconicMean");
    const dracTrue = BodyGraphAnalyzer.calculateChartInFrame(input, "draconicTrue");
    const fagan = BodyGraphAnalyzer.calculateChartInFrame(input, "siderealFagan");
    const map = new Map<ZodiacFrame, CalculatedChart>([
      ["tropical", trop],
      ["draconicMean", dracMean],
      ["draconicTrue", dracTrue],
      ["siderealFagan", fagan],
    ]);
    return ResonanceEngine.beaconFromCharts({
      userId: `saved_${saved.id}`,
      displayName: saved.name || "Saved Chart",
      tropicalChart: trop,
      allFrameCharts: map,
      locationCity: saved.placeLabel || saved.timezoneId,
      goalsAndDreams: "",
      energeticOffering: trop.definedChannels.slice(0, 2).map((c) => `${c.id} ${c.name}`).join(", "),
      seekingSupport: "",
      openForExchange: true,
    });
  },

  scoreMatch(self: ResonanceBeacon, candidate: ResonanceBeacon, isLocalCircle: boolean): ResonanceMatchResult {
    const tmpl = HdAssetLoader.bodyGraphTemplate();
    const sGates = new Set(self.activatedGates);
    const cGates = new Set(candidate.activatedGates);

    const emChannels: string[] = [];
    for (const ch of tmpl.channels) {
      const sHas = sGates.has(ch.gateA) !== sGates.has(ch.gateB);
      const cHas = cGates.has(ch.gateA) !== cGates.has(ch.gateB);
      if (sHas && cHas && (sGates.has(ch.gateA) !== cGates.has(ch.gateA))) {
        emChannels.push(`${ch.id} ${ch.name}`);
      }
    }

    const sCenters = new Set(self.definedCenters);
    const cCenters = new Set(candidate.definedCenters);
    const bridgedCenters = Array.from(cCenters).filter((c) => !sCenters.has(c));

    const tropScore = Math.min(98, 46 + emChannels.length * 11 + bridgedCenters.length * 4);
    const dracMatch =
      self.draconicMeanSunGate === candidate.draconicMeanSunGate ||
      self.draconicTrueSunGate === candidate.draconicTrueSunGate
        ? 88
        : Math.max(54, 78 - Math.abs(self.draconicMeanSunGate - candidate.draconicMeanSunGate));
    const siderealMatch =
      self.faganSunGate === candidate.faganSunGate
        ? 90
        : Math.max(52, 80 - Math.abs(self.faganSunGate - candidate.faganSunGate));

    const tzDiffHours = Math.abs(self.utcOffsetMinutes - candidate.utcOffsetMinutes) / 60;
    const sameCity =
      self.locationCity.trim().toLowerCase() === candidate.locationCity.trim().toLowerCase() &&
      self.locationCity.trim().length > 0;
    const locBoost = sameCity ? 8 : tzDiffHours <= 2 ? 5 : 0;

    const total = Math.min(99, Math.round(tropScore * 0.5 + dracMatch * 0.25 + siderealMatch * 0.25 + locBoost));

    const cats: Array<[ResonanceCategory, number]> = [
      ["BUSINESS_COFOUNDER", Math.min(99, 55 + emChannels.length * 10 + (sCenters.has("EGO") || cCenters.has("EGO") ? 12 : 4))],
      ["ROMANCE_BONDING", Math.min(99, 52 + dracMatch * 0.4 + (emChannels.length > 0 ? 14 : 4))],
      ["SCIENCE_RESEARCH", Math.min(99, 50 + siderealMatch * 0.45)],
      ["CREATIVE_STUDIO", Math.min(99, 56 + (sCenters.has("THROAT") || cCenters.has("THROAT") ? 18 : 6))],
      ["COMMUNITY_STEWARD", Math.min(99, 58 + bridgedCenters.length * 6)],
    ];
    cats.sort((a, b) => b[1] - a[1]);

    const locNote = sameCity
      ? `Same City (${candidate.locationCity})`
      : tzDiffHours <= 2
      ? `Nearby Timezone (±${tzDiffHours.toFixed(1)}h)`
      : `${candidate.locationCity || candidate.timezoneId} (UTC${candidate.utcOffsetMinutes >= 0 ? "+" : ""}${(candidate.utcOffsetMinutes / 60).toFixed(0)})`;

    const suggestedExchange =
      emChannels.length > 0
        ? `Explore electromagnetic spark on ${emChannels.slice(0, 2).join(" & ")} alongside shared ${candidate.energeticOffering || candidate.hdType} gifts.`
        : `Compare Draconic (${candidate.draconicMeanSunGate}) and Sidereal (${candidate.faganSunGate}) perspective differences in a short voice exchange.`;

    return {
      candidate,
      isLocalCircle,
      totalScore: total,
      tropicalScore: tropScore,
      draconicSoulScore: Math.round(dracMatch),
      siderealMindScore: Math.round(siderealMatch),
      electromagneticChannels: emChannels,
      bridgedOpenCenters: bridgedCenters,
      topCategories: cats.slice(0, 3),
      locationMatchNote: locNote,
      suggestedExchange,
    };
  },
};
