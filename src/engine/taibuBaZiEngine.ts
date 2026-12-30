import { EphemerisEngine } from "./ephemerisEngine";
import { resolveZonedBirthInstant, zonedPartsFromEpoch } from "./dateTimeUtils";
import type { BirthInput } from "./hdModels";

export interface BaZiPillar {
  pillarLabel: "Year Pillar" | "Month Pillar" | "Day Pillar" | "Hour Pillar";
  stemZh: string;
  stemPinyin: string;
  branchZh: string;
  branchPinyin: string;
  zodiacAnimal: string;
  stemElement: string;
  polarity: "Yang" | "Yin";
  tenGodToDayMaster: string;
  hiddenStems: string[];
}

export interface BaZiAnalysis {
  dayMasterZh: string;
  dayMasterDescription: string;
  solarTermMonthNote: string;
  pillars: BaZiPillar[];
  elementCounts: Record<string, number>;
  dominantElement: string;
  missingOrWeakElement: string;
  meihuaCast: {
    upperTrigram: string;
    lowerTrigram: string;
    movingLine: number;
    interpretation: string;
  };
  xiaoLiurenPalace: {
    palaceName: string;
    element: string;
    verdict: string;
  };
}

const HEAVENLY_STEMS: Array<[string, string, string, "Yang" | "Yin"]> = [
  ["甲", "Jia", "Wood", "Yang"],
  ["乙", "Yi", "Wood", "Yin"],
  ["丙", "Bing", "Fire", "Yang"],
  ["丁", "Ding", "Fire", "Yin"],
  ["戊", "Wu", "Earth", "Yang"],
  ["己", "Ji", "Earth", "Yin"],
  ["庚", "Geng", "Metal", "Yang"],
  ["辛", "Xin", "Metal", "Yin"],
  ["壬", "Ren", "Water", "Yang"],
  ["癸", "Gui", "Water", "Yin"],
];

const EARTHLY_BRANCHES: Array<[string, string, string, string, string[]]> = [
  ["子", "Zi", "Rat", "Water", ["癸 (Gui Water)"]],
  ["丑", "Chou", "Ox", "Earth", ["己 (Ji Earth)", "癸 (Gui Water)", "辛 (Xin Metal)"]],
  ["寅", "Yin", "Tiger", "Wood", ["甲 (Jia Wood)", "丙 (Bing Fire)", "戊 (Wu Earth)"]],
  ["卯", "Mao", "Rabbit", "Wood", ["乙 (Yi Wood)"]],
  ["辰", "Chen", "Dragon", "Earth", ["戊 (Wu Earth)", "乙 (Yi Wood)", "癸 (Gui Water)"]],
  ["巳", "Si", "Snake", "Fire", ["丙 (Bing Fire)", "庚 (Geng Metal)", "戊 (Wu Earth)"]],
  ["午", "Wu", "Horse", "Fire", ["丁 (Ding Fire)", "己 (Ji Earth)"]],
  ["未", "Wei", "Goat", "Earth", ["己 (Ji Earth)", "丁 (Ding Fire)", "乙 (Yi Wood)"]],
  ["申", "Shen", "Monkey", "Metal", ["庚 (Geng Metal)", "壬 (Ren Water)", "戊 (Wu Earth)"]],
  ["酉", "You", "Rooster", "Metal", ["辛 (Xin Metal)"]],
  ["戌", "Xu", "Dog", "Earth", ["戊 (Wu Earth)", "辛 (Xin Metal)", "丁 (Ding Fire)"]],
  ["亥", "Hai", "Pig", "Water", ["壬 (Ren Water)", "甲 (Jia Wood)"]],
];

const ELEMENTS = ["Wood", "Fire", "Earth", "Metal", "Water"];

function computeTenGod(dayMasterIdx: number, otherStemIdx: number): string {
  const dmEl = Math.floor(dayMasterIdx / 2);
  const otEl = Math.floor(otherStemIdx / 2);
  const samePol = dayMasterIdx % 2 === otherStemIdx % 2;
  const rel = (otEl - dmEl + 5) % 5;
  if (rel === 0) return samePol ? "Bi Jian (Companion)" : "Jie Cai (Rob Wealth)";
  if (rel === 1) return samePol ? "Shi Shen (Eating God)" : "Shang Guan (Hurting Officer)";
  if (rel === 2) return samePol ? "Pian Cai (Indirect Wealth)" : "Zheng Cai (Direct Wealth)";
  if (rel === 3) return samePol ? "Qi Sha (Seven Killings)" : "Zheng Guan (Direct Officer)";
  return samePol ? "Pian Yin (Indirect Resource)" : "Zheng Yin (Direct Resource)";
}

const BAGUA_NAMES = ["Qian Heaven", "Dui Lake", "Li Fire", "Zhen Thunder", "Xun Wind", "Kan Water", "Gen Mountain", "Kun Earth"];
const XIAO_LIUREN = [
  ["大安 (Da An · Great Peace)", "Wood", "Steady grounded continuity; favor planned next step."],
  ["留连 (Liu Lian · Lingering)", "Water", "Slow pacing & delays; wait before forcing signature."],
  ["速喜 (Su Xi · Swift Joy)", "Fire", "Favorable spark, news, and smooth communication."],
  ["赤口 (Chi Kou · Red Mouth)", "Metal", "Guard speech against friction; verify logistics carefully."],
  ["小吉 (Xiao Ji · Small Auspicious)", "Water/Wood", "Cooperative harmony, modest steady win."],
  ["空亡 (Kong Wang · Empty Void)", "Earth", "Pause and re-evaluate; avoid premature material gamble."],
];

export const TaibuBaZiEngine = {
  analyze(input: BirthInput, divinationSeedMs: number = Date.now()): BaZiAnalysis {
    const resolved = resolveZonedBirthInstant(input.birthDate, input.birthTime, input.timezoneId, input.utcOffsetMinutes);
    const parts = zonedPartsFromEpoch(resolved.utcEpochMs, input.timezoneId, resolved.offsetMinutes);
    const jdUt = EphemerisEngine.epochMsToJdUt(resolved.utcEpochMs);
    const jdTt = EphemerisEngine.jdUtToJdTt(jdUt);
    const sunLon = EphemerisEngine.apparentPlanetLongitude("sun", jdTt); // 0° Aries = Chunfen, 315° = Li Chun (Start of Tiger Month/Year)

    // BaZi Year switches strictly at Li Chun (~315° Tropical solar longitude)
    const baziYear = sunLon >= 270 && sunLon < 315 && parts.month <= 2 ? parts.year - 1 : parts.year;
    const yearStemIdx = ((baziYear - 4) % 10 + 10) % 10;
    const yearBranchIdx = ((baziYear - 4) % 12 + 12) % 12;

    // Month branch starts at Tiger (index 2) at 315° solar longitude, shifting every 30°
    const monthOffset = Math.floor(EphemerisEngine.normDeg(sunLon - 315.0) / 30.0) % 12;
    const monthBranchIdx = (2 + monthOffset) % 12;
    const monthStemBase = ((yearStemIdx % 5) * 2 + 2) % 10;
    const monthStemIdx = (monthStemBase + monthOffset) % 10;

    // Day Pillar using standard Julian Day Jiazi offset (+49 mod 60 for 0h UT/local)
    const localDaysSinceEpoch = Math.floor(Date.UTC(parts.year, parts.month - 1, parts.day) / 86_400_000);
    // 1970-01-01 was Xin Si (Stem 7, Branch 5 => Jiazi index 17)
    const dayJiaziIdx = ((localDaysSinceEpoch + 17) % 60 + 60) % 60;
    const dayStemIdx = dayJiaziIdx % 10;
    const dayBranchIdx = dayJiaziIdx % 12;

    // Hour Branch: Zi (23:00-01:00) .. Hai (21:00-23:00)
    const hourBranchIdx = Math.floor(((parts.hour + 1) % 24) / 2);
    const hourStemIdx = (((dayStemIdx % 5) * 2) + hourBranchIdx) % 10;

    const makePillar = (
      label: BaZiPillar["pillarLabel"],
      sIdx: number,
      bIdx: number,
      isDayMaster = false
    ): BaZiPillar => {
      const s = HEAVENLY_STEMS[sIdx];
      const b = EARTHLY_BRANCHES[bIdx];
      return {
        pillarLabel: label,
        stemZh: s[0],
        stemPinyin: s[1],
        branchZh: b[0],
        branchPinyin: b[1],
        zodiacAnimal: b[2],
        stemElement: s[2],
        polarity: s[3],
        tenGodToDayMaster: isDayMaster ? "Day Master (Ri Zhu)" : computeTenGod(dayStemIdx, sIdx),
        hiddenStems: b[4],
      };
    };

    const pillars = [
      makePillar("Year Pillar", yearStemIdx, yearBranchIdx),
      makePillar("Month Pillar", monthStemIdx, monthBranchIdx),
      makePillar("Day Pillar", dayStemIdx, dayBranchIdx, true),
      makePillar("Hour Pillar", hourStemIdx, hourBranchIdx),
    ];

    const counts: Record<string, number> = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
    for (const [sIdx, bIdx] of [
      [yearStemIdx, yearBranchIdx],
      [monthStemIdx, monthBranchIdx],
      [dayStemIdx, dayBranchIdx],
      [hourStemIdx, hourBranchIdx],
    ]) {
      const stemEl = HEAVENLY_STEMS[sIdx][2];
      const branchEl = EARTHLY_BRANCHES[bIdx][3];
      counts[stemEl] += 1;
      counts[branchEl] += 1;
    }

    const sortedEls = ELEMENTS.slice().sort((a, b) => counts[b] - counts[a]);
    const dm = HEAVENLY_STEMS[dayStemIdx];

    // Meihua Yishu (Plum Blossom) & Xiao Liuren from divinationSeedMs
    const dParts = zonedPartsFromEpoch(divinationSeedMs, input.timezoneId, resolved.offsetMinutes);
    const upperIdx = (dParts.year + dParts.month + dParts.day) % 8;
    const lowerIdx = (dParts.year + dParts.month + dParts.day + dParts.hour) % 8;
    const movingLine = ((dParts.year + dParts.month + dParts.day + dParts.hour) % 6) + 1;
    const palaceIdx = (Math.max(0, dParts.month - 1) + Math.max(0, dParts.day - 1) + Math.floor(((dParts.hour + 1) % 24) / 2)) % 6;
    const palace = XIAO_LIUREN[palaceIdx];

    return {
      dayMasterZh: `${dm[0]} (${dm[1]} ${dm[3]} ${dm[2]})`,
      dayMasterDescription: `${dm[3]} ${dm[2]} Day Master shaped inside ${EARTHLY_BRANCHES[monthBranchIdx][1]} (${EARTHLY_BRANCHES[monthBranchIdx][3]}) seasonal solar term.`,
      solarTermMonthNote: `Sun at ${sunLon.toFixed(1)}° Tropical → BaZi Month ${EARTHLY_BRANCHES[monthBranchIdx][0]} (${EARTHLY_BRANCHES[monthBranchIdx][1]})`,
      pillars,
      elementCounts: counts,
      dominantElement: sortedEls[0],
      missingOrWeakElement: sortedEls[sortedEls.length - 1],
      meihuaCast: {
        upperTrigram: BAGUA_NAMES[upperIdx],
        lowerTrigram: BAGUA_NAMES[lowerIdx],
        movingLine,
        interpretation: `Upper ${BAGUA_NAMES[upperIdx]} over Lower ${BAGUA_NAMES[lowerIdx]} with Line ${movingLine} shifting — balance ${sortedEls[sortedEls.length - 1]} stillness before acting.`,
      },
      xiaoLiurenPalace: {
        palaceName: palace[0],
        element: palace[1],
        verdict: palace[2],
      },
    };
  },
};
