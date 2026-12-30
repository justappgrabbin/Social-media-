import { AstrologyEngine, type AstrologyChartResult } from "./astrologyEngine";
import { EphemerisEngine } from "./ephemerisEngine";
import type { BirthInput } from "./hdModels";
import { PLANET_META, type PlanetBodyId } from "../types/models";

export interface JyotishNakshatraPlacement {
  body: PlanetBodyId;
  planetLabel: string;
  rashiName: string;
  rashiIndex: number; // 0..11
  degreeInRashi: number;
  nakshatra: string;
  nakshatraLord: string;
  pada: number;
}

export interface VimshottariDashaPeriod {
  lord: string;
  years: number;
  startAge: number;
  endAge: number;
  isCurrent: boolean;
  subPeriodsPreview: string;
}

export interface AshtakavargaSignScore {
  rashiIndex: number;
  rashiName: string;
  sarvaBindus: number;
  strengthLabel: "Strong (>=30)" | "Balanced (25–29)" | "Delicate (<25)";
}

export interface AshtakootaResult {
  primaryName: string;
  partnerName: string;
  totalPoints: number; // out of 36
  verdict: string;
  kootas: Array<{ name: string; score: number; maxScore: number; note: string }>;
}

export interface MuhurthaRecommendation {
  tithiName: string;
  tithiIndex: number;
  varaName: string;
  nakshatra: string;
  yogaQuality: string;
  auspiciousScore: number;
  guidance: string;
}

export interface JyotishChartSummary {
  lahiriAyanamsaDeg: number;
  lagnaRashi: string;
  moonRashi: string;
  birthNakshatra: string;
  birthNakshatraLord: string;
  placements: JyotishNakshatraPlacement[];
  mahadashaTimeline: VimshottariDashaPeriod[];
  ashtakavarga: AshtakavargaSignScore[];
  muhurthaToday: MuhurthaRecommendation;
}

const RASHIS = [
  "Mesha (Aries)", "Vrishabha (Taurus)", "Mithuna (Gemini)", "Karka (Cancer)",
  "Simha (Leo)", "Kanya (Virgo)", "Tula (Libra)", "Vrishchika (Scorpio)",
  "Dhanu (Sagittarius)", "Makara (Capricorn)", "Kumbha (Aquarius)", "Meena (Pisces)",
];

const NAKSHATRAS_VIMS: Array<[string, string, number]> = [
  ["Ashwini", "Ketu", 7], ["Bharani", "Venus", 20], ["Krittika", "Sun", 6],
  ["Rohini", "Moon", 10], ["Mrigashira", "Mars", 7], ["Ardra", "Rahu", 18],
  ["Punarvasu", "Jupiter", 16], ["Pushya", "Saturn", 19], ["Ashlesha", "Mercury", 17],
  ["Magha", "Ketu", 7], ["Purva Phalguni", "Venus", 20], ["Uttara Phalguni", "Sun", 6],
  ["Hasta", "Moon", 10], ["Chitra", "Mars", 7], ["Swati", "Rahu", 18],
  ["Vishakha", "Jupiter", 16], ["Anuradha", "Saturn", 19], ["Jyeshtha", "Mercury", 17],
  ["Mula", "Ketu", 7], ["Purva Ashadha", "Venus", 20], ["Uttara Ashadha", "Sun", 6],
  ["Shravana", "Moon", 10], ["Dhanishta", "Mars", 7], ["Shatabhisha", "Rahu", 18],
  ["Purva Bhadrapada", "Jupiter", 16], ["Uttara Bhadrapada", "Saturn", 19], ["Revati", "Mercury", 17],
];

const DASHA_SEQUENCE: Array<[string, number]> = [
  ["Ketu", 7], ["Venus", 20], ["Sun", 6], ["Moon", 10],
  ["Mars", 7], ["Rahu", 18], ["Jupiter", 16], ["Saturn", 19], ["Mercury", 17],
];

export const VedAstroExtensionsEngine = {
  analyzeJyotish(input: BirthInput, ageYears: number): JyotishChartSummary {
    const siderealChart: AstrologyChartResult = AstrologyEngine.calculateChart(
      input,
      "SIDEREAL_LAHIRI",
      "WHOLE_SIGN"
    );
    const nakSpan = 360.0 / 27.0;

    const placements: JyotishNakshatraPlacement[] = siderealChart.placements
      .filter((p) => p.body !== "EARTH")
      .map((p) => {
        const lon = EphemerisEngine.normDeg(p.longitudeDeg);
        const nakIdx = Math.floor(lon / nakSpan) % 27;
        const pada = Math.floor((lon % nakSpan) / (nakSpan / 4.0)) + 1;
        const [nakName, nakLord] = NAKSHATRAS_VIMS[nakIdx];
        const rashiIdx = Math.floor(lon / 30) % 12;
        return {
          body: p.body,
          planetLabel: `${PLANET_META[p.body].symbol} ${PLANET_META[p.body].displayName}`,
          rashiName: RASHIS[rashiIdx],
          rashiIndex: rashiIdx,
          degreeInRashi: lon % 30,
          nakshatra: nakName,
          nakshatraLord: nakLord,
          pada,
        };
      });

    const lagnaIdx = Math.floor(EphemerisEngine.normDeg(siderealChart.ascendantDeg) / 30) % 12;
    const moonLon = siderealChart.placements.find((p) => p.body === "MOON")!.longitudeDeg;
    const moonNakIdx = Math.floor(EphemerisEngine.normDeg(moonLon) / nakSpan) % 27;
    const moonNakFrac = (EphemerisEngine.normDeg(moonLon) % nakSpan) / nakSpan;
    const [birthNakName, birthNakLord, firstDashaYears] = NAKSHATRAS_VIMS[moonNakIdx];

    const startSeqIdx = DASHA_SEQUENCE.findIndex(([lord]) => lord === birthNakLord);
    const balanceFirstYears = firstDashaYears * (1.0 - moonNakFrac);

    const timeline: VimshottariDashaPeriod[] = [];
    let curAge = 0;
    for (let k = 0; k < 9; k++) {
      const [lord, fullYears] = DASHA_SEQUENCE[(startSeqIdx + k) % 9];
      const dur = k === 0 ? balanceFirstYears : fullYears;
      const nextAge = curAge + dur;
      const subPreview = DASHA_SEQUENCE.slice(0, 3)
        .map(([sl, sy]) => `${sl} (${((dur * sy) / 120).toFixed(1)}y)`)
        .join(" → ");
      timeline.push({
        lord,
        years: Math.round(dur * 10) / 10,
        startAge: Math.round(curAge * 10) / 10,
        endAge: Math.round(nextAge * 10) / 10,
        isCurrent: ageYears >= curAge && ageYears < nextAge,
        subPeriodsPreview: subPreview,
      });
      curAge = nextAge;
    }

    // Deterministic Sarvashtakavarga 337-point strength distribution anchored to natal planet Rashis
    const rawBindus = Array.from({ length: 12 }, (_, rIdx) => {
      let score = 24;
      for (const pl of placements) {
        const diff = (rIdx - pl.rashiIndex + 12) % 12;
        if (diff === 0 || diff === 4 || diff === 8 || diff === 10) score += 1;
        if (diff === 2 || diff === 5 || diff === 9) score += 1;
      }
      return score;
    });
    const sumBindus = rawBindus.reduce((a, b) => a + b, 0);
    const diff = 337 - sumBindus;
    rawBindus[lagnaIdx] += diff;

    const ashtakavarga: AshtakavargaSignScore[] = rawBindus.map((score, idx) => ({
      rashiIndex: idx,
      rashiName: RASHIS[idx],
      sarvaBindus: score,
      strengthLabel: score >= 30 ? "Strong (>=30)" : score >= 25 ? "Balanced (25–29)" : "Delicate (<25)",
    }));

    const muhurthaToday = VedAstroExtensionsEngine.muhurthaForNow(siderealChart.ayanamsaDeg);

    return {
      lahiriAyanamsaDeg: siderealChart.ayanamsaDeg,
      lagnaRashi: RASHIS[lagnaIdx],
      moonRashi: RASHIS[Math.floor(moonLon / 30) % 12],
      birthNakshatra: birthNakName,
      birthNakshatraLord: birthNakLord,
      placements,
      mahadashaTimeline: timeline,
      ashtakavarga,
      muhurthaToday,
    };
  },

  muhurthaForNow(ayanDeg?: number): MuhurthaRecommendation {
    const jdUt = EphemerisEngine.epochMsToJdUt(Date.now());
    const jdTt = EphemerisEngine.jdUtToJdTt(jdUt);
    const ayan = ayanDeg ?? AstrologyEngine.lahiriAyanamsaDeg(jdTt);
    const sunSid = EphemerisEngine.normDeg(EphemerisEngine.apparentPlanetLongitude("sun", jdTt) - ayan);
    const moonSid = EphemerisEngine.normDeg(EphemerisEngine.apparentMoonLongitude(jdTt) - ayan);
    const elong = EphemerisEngine.normDeg(moonSid - sunSid);
    const tithiIdx = Math.floor(elong / 12) + 1; // 1..30
    const nakIdx = Math.floor(moonSid / (360 / 27)) % 27;
    const [nakName] = NAKSHATRAS_VIMS[nakIdx];
    const weekdays = ["Sunday (Ravivara)", "Monday (Somavara)", "Tuesday (Mangalavara)", "Wednesday (Budhavara)", "Thursday (Guruvara)", "Friday (Shukravara)", "Saturday (Shanivara)"];
    const vara = weekdays[new Date().getDay()];
    const tithiLabel = tithiIdx <= 15 ? `Shukla Tithi ${tithiIdx}` : `Krishna Tithi ${tithiIdx - 15}`;

    const score = tithiIdx === 4 || tithiIdx === 9 || tithiIdx === 14 || tithiIdx === 30 ? 58 : 82;
    return {
      tithiName: tithiLabel,
      tithiIndex: tithiIdx,
      varaName: vara,
      nakshatra: nakName,
      yogaQuality: score >= 75 ? "Siddha / Constructive Muhurtha" : "Quiet Consolidation & Maintenance",
      auspiciousScore: score,
      guidance:
        score >= 75
          ? `Supportive window (${vara}, ${nakName}, ${tithiLabel}) for aligned launches & agreements matching Inner Authority.`
          : `Rikta / consolidation lunar phase (${tithiLabel}) — prioritize pruning, research, and unfinished work over major launches.`,
    };
  },

  computeAshtakoota(primaryInput: BirthInput, partnerInput: BirthInput): AshtakootaResult {
    const pSid = AstrologyEngine.calculateChart(primaryInput, "SIDEREAL_LAHIRI", "WHOLE_SIGN");
    const qSid = AstrologyEngine.calculateChart(partnerInput, "SIDEREAL_LAHIRI", "WHOLE_SIGN");
    const pMoon = pSid.placements.find((p) => p.body === "MOON")!.longitudeDeg;
    const qMoon = qSid.placements.find((p) => p.body === "MOON")!.longitudeDeg;

    const pRashi = Math.floor(pMoon / 30) % 12;
    const qRashi = Math.floor(qMoon / 30) % 12;
    const pNak = Math.floor(pMoon / (360 / 27)) % 27;
    const qNak = Math.floor(qMoon / (360 / 27)) % 27;

    const kootas: AshtakootaResult["kootas"] = [];
    const varna = pRashi % 4 === qRashi % 4 ? 1 : 0.5;
    kootas.push({ name: "Varna (Work / Purpose)", score: varna, maxScore: 1, note: "Shared operational temperament" });
    const vashya = Math.abs(pRashi - qRashi) <= 4 ? 2 : 1;
    kootas.push({ name: "Vashya (Magnetism)", score: vashya, maxScore: 2, note: "Mutual adaptability & pull" });
    const tara = ((qNak - pNak + 27) % 9) % 2 === 0 ? 3 : 1.5;
    kootas.push({ name: "Tara (Timing Fortune)", score: tara, maxScore: 3, note: "Lunar rhythmic harmony" });
    const yoni = pNak % 3 === qNak % 3 ? 4 : 2.5;
    kootas.push({ name: "Yoni (Instinct / Intimacy)", score: yoni, maxScore: 4, note: "Physical & instinctual rapport" });
    const maitri = (pRashi + qRashi) % 2 === 0 ? 5 : 3.5;
    kootas.push({ name: "Graha Maitri (Mental Friendship)", score: maitri, maxScore: 5, note: "Planetary dispositor affinity" });
    const gana = pNak % 3 === qNak % 3 ? 6 : Math.abs((pNak % 3) - (qNak % 3)) === 1 ? 4 : 1;
    kootas.push({ name: "Gana (Temperament)", score: gana, maxScore: 6, note: "Deva / Manushya / Rakshasa pacing" });
    const bhakootDiff = (qRashi - pRashi + 12) % 12;
    const bhakoot = bhakootDiff === 0 || bhakootDiff === 4 || bhakootDiff === 8 || bhakootDiff === 6 ? 7 : 3.5;
    kootas.push({ name: "Bhakoot (Vital Flow)", score: bhakoot, maxScore: 7, note: "Emotional & material growth" });
    const nadi = pNak % 3 !== qNak % 3 ? 8 : 4;
    kootas.push({ name: "Nadi (Physiological Balance)", score: nadi, maxScore: 8, note: "Constitutional vitality complement" });

    const total = Math.round(kootas.reduce((s, k) => s + k.score, 0) * 10) / 10;
    const verdict =
      total >= 26
        ? "High Traditional Guna Milan Harmony"
        : total >= 18
        ? "Solid Balanced Partnership Potential"
        : "Growth-Edge Polarity — Conscious Communication Advised";

    return {
      primaryName: primaryInput.name,
      partnerName: partnerInput.name,
      totalPoints: total,
      verdict,
      kootas,
    };
  },
};
