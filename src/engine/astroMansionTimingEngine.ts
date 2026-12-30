import { zonedPartsFromEpoch } from "./dateTimeUtils";
import { EphemerisEngine } from "./ephemerisEngine";
import type { CalculatedChart } from "./hdModels";

export interface PlanetaryHourEntry {
  hourIndex: number; // 1..24
  isDaytime: boolean;
  startHourLabel: string;
  endHourLabel: string;
  ruler: string;
  symbol: string;
  activityHint: string;
  isCurrent: boolean;
}

export interface LunarMansionInfo {
  index: number; // 0..27
  chineseName: string;
  pinyin: string;
  animal: string;
  element: string;
  auspiciousness: "Favorable" | "Mixed / Careful" | "Steady";
  guidance: string;
}

export interface TimingSnapshot {
  dayRuler: string;
  dayRulerSymbol: string;
  currentPlanetaryHour: PlanetaryHourEntry;
  hoursToday: PlanetaryHourEntry[];
  moonPhaseName: string;
  moonIlluminationPct: number;
  voidOfCourseNote: string;
  chineseLunarMansion: LunarMansionInfo;
}

const CHALDEAN_ORDER: Array<[string, string, string]> = [
  ["Saturn", "♄", "Deep structure, boundary pruning, patient administration"],
  ["Jupiter", "♃", "Expansion, mentorship, publishing, strategic synthesis"],
  ["Mars", "♂", "Focused physical execution, clear decoupling, decisive starts"],
  ["Sun", "☉", "Visibility, leadership clarification, creative authenticity"],
  ["Venus", "♀", "Design craft, harmony, diplomacy, aesthetic enjoyment"],
  ["Mercury", "☿", "Writing, analysis, scheduling, clean technical dialogue"],
  ["Moon", "☽", "Reflection, nurturing routines, listening to somatic cadence"],
];

// Weekday rulers for Java DayOfWeek 1 (Mon) .. 7 (Sun)
const WEEKDAY_RULER_IDX: Record<number, number> = {
  1: 6, // Mon -> Moon
  2: 2, // Tue -> Mars
  3: 5, // Wed -> Mercury
  4: 1, // Thu -> Jupiter
  5: 4, // Fri -> Venus
  6: 0, // Sat -> Saturn
  7: 3, // Sun -> Sun
};

const MANSIONS_28: Array<[string, string, string, string, LunarMansionInfo["auspiciousness"], string]> = [
  ["角", "Jiao (Horn)", "Wood Flood Dragon", "Wood", "Favorable", "Clean starts, signing agreements, initiating creative builds."],
  ["亢", "Kang (Neck)", "Metal Dragon", "Metal", "Mixed / Careful", "Review fine print; avoid impulsive commitments under pressure."],
  ["氐", "Di (Root)", "Earth Raccoon", "Earth", "Favorable", "Laying foundations, financial planning, household consolidation."],
  ["房", "Fang (Room)", "Sun Hare", "Sun", "Favorable", "Warm hospitality, collaborations, team alignment."],
  ["心", "Xin (Heart)", "Moon Fox", "Moon", "Mixed / Careful", "Protect privacy and emotional pacing; avoid heated debates."],
  ["尾", "Wei (Tail)", "Fire Tiger", "Fire", "Favorable", "Building durable momentum and finishing overdue craft."],
  ["箕", "Ji (Winnowing Basket)", "Water Leopard", "Water", "Favorable", "Clearing clutter, honest truth-telling, analytical focus."],
  ["斗", "Dou (Dipper)", "Wood Griffin", "Wood", "Favorable", "Long-range strategy, scholarship, mentoring."],
  ["牛", "Niu (Ox)", "Metal Ox", "Earth", "Mixed / Careful", "Slow methodical work wins; avoid speculation."],
  ["女", "Nu (Girl)", "Earth Bat", "Earth", "Steady", "Craftsmanship, quiet study, caring for health routines."],
  ["虚", "Xu (Emptiness)", "Sun Rat", "Sun", "Mixed / Careful", "Contemplation, journaling, auditing open-center noise."],
  ["危", "Wei (Rooftop)", "Moon Swallow", "Moon", "Mixed / Careful", "Careful risk management; verify physical and technical safety."],
  ["室", "Shi (Encampment)", "Fire Pig", "Fire", "Favorable", "Architectural design, home upgrades, disciplined launches."],
  ["壁", "Bi (Wall)", "Water Porcupine", "Water", "Favorable", "Library research, writing manuals, protecting focused boundaries."],
  ["奎", "Kui (Legs)", "Wood Wolf", "Wood", "Steady", "Academic study, physical training, system calibration."],
  ["娄", "Lou (Bond)", "Metal Dog", "Metal", "Favorable", "Gathering allies, community networking, repairing trust."],
  ["胃", "Wei (Stomach)", "Earth Pheasant", "Earth", "Favorable", "Harvesting rewards, nourishing meals, stewardship."],
  ["昴", "Mao (Hairy Head)", "Sun Rooster", "Sun", "Steady", "Precision editing, quiet craft refinement."],
  ["毕", "Bi (Net)", "Moon Raven", "Moon", "Favorable", "Focused observation, capturing subtle patterns cleanly."],
  ["觜", "Zui (Turtle Beak)", "Fire Monkey", "Fire", "Mixed / Careful", "Watch hasty speech; pause for Authority before reacting."],
  ["参", "Shen (Three Stars)", "Water Ape", "Water", "Favorable", "Decisive breakthroughs and strategic alignment."],
  ["井", "Jing (Well)", "Wood Tapir", "Wood", "Favorable", "Deep digging into truth, clean problem-solving, teaching."],
  ["鬼", "Gui (Ghost)", "Metal Sheep", "Metal", "Mixed / Careful", "Good for honoring ancestors and pruning stagnant obligations."],
  ["柳", "Liu (Willow)", "Earth Elk", "Earth", "Mixed / Careful", "Gentle pacing; avoid rigid confrontations."],
  ["星", "Xing (Star)", "Sun Horse", "Sun", "Favorable", "Visible presentations, craftsmanship showcase, optimism."],
  ["张", "Zhang (Extended Net)", "Moon Deer", "Moon", "Favorable", "Sharing discoveries, generous hospitality, teaching."],
  ["翼", "Yi (Wings)", "Fire Snake", "Fire", "Steady", "Travel planning, cross-disciplinary study, synthesis."],
  ["轸", "Zhen (Chariot)", "Water Worm", "Water", "Favorable", "Logistics, organizing travel, wrapping up multi-step cycles."],
];

export const AstroMansionTimingEngine = {
  computeTiming(chart: CalculatedChart, targetEpochMs: number = Date.now()): TimingSnapshot {
    const parts = zonedPartsFromEpoch(targetEpochMs, chart.input.timezoneId, chart.input.utcOffsetMinutes);
    const dayRulerIdx = WEEKDAY_RULER_IDX[parts.dayOfWeek] ?? 3;
    const [dayRuler, daySym] = CHALDEAN_ORDER[dayRulerIdx];

    const hoursToday: PlanetaryHourEntry[] = [];
    for (let h = 0; h < 24; h++) {
      const idx = (dayRulerIdx + h) % 7;
      const [ruler, symbol, hint] = CHALDEAN_ORDER[idx];
      const clockHour = (6 + h) % 24;
      const nextHour = (clockHour + 1) % 24;
      const isCurrent = clockHour === parts.hour;
      hoursToday.push({
        hourIndex: h + 1,
        isDaytime: h < 12,
        startHourLabel: `${String(clockHour).padStart(2, "0")}:00`,
        endHourLabel: `${String(nextHour).padStart(2, "0")}:00`,
        ruler,
        symbol,
        activityHint: hint,
        isCurrent,
      });
    }
    const currentHour = hoursToday.find((x) => x.isCurrent) ?? hoursToday[0];

    const jdUt = EphemerisEngine.epochMsToJdUt(targetEpochMs);
    const jdTt = EphemerisEngine.jdUtToJdTt(jdUt);
    const sunLon = EphemerisEngine.apparentPlanetLongitude("sun", jdTt);
    const moonLon = EphemerisEngine.apparentMoonLongitude(jdTt);
    const elongation = EphemerisEngine.normDeg(moonLon - sunLon);
    const illuminationPct = Math.round(((1 - Math.cos((elongation * Math.PI) / 180)) / 2) * 100);

    const moonPhaseName =
      elongation < 22.5
        ? "New Moon (Seed & Quiet Intention)"
        : elongation < 67.5
        ? "Waxing Crescent (Emerging Impulse)"
        : elongation < 112.5
        ? "First Quarter (Action & Friction Check)"
        : elongation < 157.5
        ? "Waxing Gibbous (Refinement & Calibration)"
        : elongation < 202.5
        ? "Full Moon (Culmination & Mirror Clarity)"
        : elongation < 247.5
        ? "Waning Gibbous (Sharing & Mentorship)"
        : elongation < 292.5
        ? "Last Quarter (Pruning & Releasing)"
        : "Balsamic / Dark Moon (Rest & Integration)";

    const degInSign = moonLon % 30;
    const voidOfCourseNote =
      degInSign >= 27.0
        ? `Moon late in sign (${degInSign.toFixed(1)}°) — favor review, closure, and inner calibration over signing major new contracts.`
        : `Moon well within sign (${degInSign.toFixed(1)}° / 30°) — active forward lunar momentum.`;

    // 28 Chinese Lunar Mansions anchored near Spica/Horn longitude (~203.8° J2000 sidereal reference)
    const ayan = EphemerisEngine.faganBradleyAyanamsaDeg(jdTt);
    const siderealMoon = EphemerisEngine.normDeg(moonLon - ayan);
    const mansionIdx = Math.floor(EphemerisEngine.normDeg(siderealMoon - 179.0) / (360.0 / 28.0)) % 28;
    const mSpec = MANSIONS_28[mansionIdx];

    return {
      dayRuler,
      dayRulerSymbol: daySym,
      currentPlanetaryHour: currentHour,
      hoursToday,
      moonPhaseName,
      moonIlluminationPct: illuminationPct,
      voidOfCourseNote,
      chineseLunarMansion: {
        index: mansionIdx,
        chineseName: mSpec[0],
        pinyin: mSpec[1],
        animal: mSpec[2],
        element: mSpec[3],
        auspiciousness: mSpec[4],
        guidance: mSpec[5],
      },
    };
  },
};
