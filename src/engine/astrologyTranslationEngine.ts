import type { PlanetBodyId, ZodiacFrame } from "../types/models";
import { ZODIAC_FRAME_META } from "../types/models";
import { EphemerisEngine } from "./ephemerisEngine";
import type { CalculatedChart, PlanetaryActivation } from "./hdModels";
import { LineMechanicsEngine } from "./lineMechanicsEngine";

export interface UnifiedBridgePoint {
  sideLabel: "Personality" | "Design";
  activation: PlanetaryActivation;
  zodiacSign: string;
  degreeInSign: number;
  nakshatra: string;
  nakshatraPada: number;
  gateName: string;
  lineTitle: string;
  lineKeynote: string;
}

export interface FrameBridgeSnapshot {
  frame: ZodiacFrame;
  label: string;
  sunGate: number;
  sunLine: number;
  sunSign: string;
  moonGate: number;
  moonLine: number;
  typeName: string;
  authorityName: string;
  profileCode: string;
  incarnationCross: string;
}

const SIGNS = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces",
];

const NAKSHATRAS = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
  "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni",
  "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
  "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha",
  "Purva Bhadrapada", "Uttara Bhadrapada", "Revati",
];

export const AstrologyTranslationEngine = {
  translateActivation(
    sideLabel: "Personality" | "Design",
    act: PlanetaryActivation,
    gateName: string
  ): UnifiedBridgePoint {
    const lon = EphemerisEngine.normDeg(act.longitudeDeg);
    const signIdx = Math.floor(lon / 30) % 12;
    const degInSign = lon % 30;
    const nakSpan = 360.0 / 27.0;
    const nakIdx = Math.floor(lon / nakSpan) % 27;
    const pada = Math.floor((lon % nakSpan) / (nakSpan / 4.0)) + 1;
    const lineSpec = LineMechanicsEngine.lineForGate(act.sub.gate, act.sub.line);

    return {
      sideLabel,
      activation: act,
      zodiacSign: SIGNS[signIdx],
      degreeInSign: degInSign,
      nakshatra: NAKSHATRAS[nakIdx],
      nakshatraPada: pada,
      gateName,
      lineTitle: lineSpec.title,
      lineKeynote: `${lineSpec.exaltedNote} · ${lineSpec.detrimentNote}`,
    };
  },

  buildMultiFrameSnapshot(frameCharts: Map<ZodiacFrame, CalculatedChart>): FrameBridgeSnapshot[] {
    const order: ZodiacFrame[] = ["tropical", "draconicMean", "draconicTrue", "siderealFagan"];
    const out: FrameBridgeSnapshot[] = [];
    for (const frame of order) {
      const ch = frameCharts.get(frame);
      if (!ch) continue;
      const sun = ch.personalityActivations.find((a) => a.body === "SUN");
      const moon = ch.personalityActivations.find((a) => a.body === "MOON");
      const signIdx = sun ? Math.floor(EphemerisEngine.normDeg(sun.longitudeDeg) / 30) % 12 : 0;
      out.push({
        frame,
        label: ZODIAC_FRAME_META[frame].label,
        sunGate: sun?.sub.gate ?? 1,
        sunLine: sun?.sub.line ?? 1,
        sunSign: SIGNS[signIdx],
        moonGate: moon?.sub.gate ?? 1,
        moonLine: moon?.sub.line ?? 1,
        typeName: ch.hdType.name,
        authorityName: ch.authority.name,
        profileCode: ch.profile.code,
        incarnationCross: ch.incarnationCross.name,
      });
    }
    return out;
  },

  planetPairSummary(chart: CalculatedChart, body: PlanetBodyId): string {
    const p = chart.personalityActivations.find((a) => a.body === body);
    const d = chart.designActivations.find((a) => a.body === body);
    if (!p || !d) return "";
    return `P ${p.sub.gate}.${p.sub.line} (${p.zodiacFormatted}) / D ${d.sub.gate}.${d.sub.line} (${d.zodiacFormatted})`;
  },
};
