import words from "./words.json";
import { GENE_KEYS_CATALOG } from "./geneKeysCatalog";
import { GeneticCodonCatalog } from "./geneticCodonCatalog";
import { LineMechanicsEngine, type LineDefinitionSpec } from "./lineMechanicsEngine";

export interface YiJingHexagram {
  kingWen: number;
  englishName: string;
  chinesePinyin: string;
  chineseChar: string;
  binaryBits: string; // 6-char string bottom-to-top, '1' = Yang, '0' = Yin
  upperTrigram: string;
  lowerTrigram: string;
  codon: string;
  aminoAcid: string;
  geneKeySpectrum: string;
  nuclearKingWen: number;
  oppositeKingWen: number;
  inverseKingWen: number;
  judgement: string;
  image: string;
  lines: LineDefinitionSpec[];
}

export interface HexagramCastResult {
  primary: YiJingHexagram;
  relating: YiJingHexagram | null;
  movingLines: number[];
  lineValues: number[]; // 6=old yin, 7=young yang, 8=young yin, 9=old yang
}

const TRIGRAM_NAMES = new Map<string, string>([
  ["111", "☰ Qian (Heaven / Creative)"],
  ["000", "☷ Kun (Earth / Receptive)"],
  ["100", "☳ Zhen (Thunder / Arousing)"],
  ["010", "☵ Kan (Water / Abysmal)"],
  ["001", "☶ Gen (Mountain / Keeping Still)"],
  ["011", "☴ Xun (Wind / Gentle)"],
  ["101", "☲ Li (Fire / Clinging)"],
  ["110", "☱ Dui (Lake / Joyous)"],
]);

const KING_WEN_META: Record<number, [string, string, string]> = {
  1: ["The Creative", "Qian", "乾"],
  2: ["The Receptive", "Kun", "坤"],
  3: ["Difficulty at the Beginning", "Zhun", "屯"],
  4: ["Youthful Folly", "Meng", "蒙"],
  5: ["Waiting", "Xu", "需"],
  6: ["Conflict", "Song", "訟"],
  7: ["The Army", "Shi", "師"],
  8: ["Holding Together", "Bi", "比"],
  9: ["The Taming Power of the Small", "Xiao Chu", "小畜"],
  10: ["Treading", "Lu", "履"],
  11: ["Peace", "Tai", "泰"],
  12: ["Standstill", "Pi", "否"],
  13: ["Fellowship with Men", "Tong Ren", "同人"],
  14: ["Possession in Great Measure", "Da You", "大有"],
  15: ["Modesty", "Qian", "謙"],
  16: ["Enthusiasm", "Yu", "豫"],
  17: ["Following", "Sui", "隨"],
  18: ["Work on What Has Been Spoiled", "Gu", "蠱"],
  19: ["Approach", "Lin", "臨"],
  20: ["Contemplation", "Guan", "觀"],
  21: ["Biting Through", "Shi He", "噬嗑"],
  22: ["Grace", "Bi", "賁"],
  23: ["Splitting Apart", "Bo", "剝"],
  24: ["Return", "Fu", "復"],
  25: ["Innocence", "Wu Wang", "無妄"],
  26: ["The Taming Power of the Great", "Da Chu", "大畜"],
  27: ["The Corners of the Mouth", "Yi", "頤"],
  28: ["Preponderance of the Great", "Da Guo", "大過"],
  29: ["The Abysmal", "Kan", "坎"],
  30: ["The Clinging", "Li", "離"],
  31: ["Influence (Wooing)", "Xian", "咸"],
  32: ["Duration", "Heng", "恆"],
  33: ["Retreat", "Dun", "遁"],
  34: ["The Power of the Great", "Da Zhuang", "大壯"],
  35: ["Progress", "Jin", "晉"],
  36: ["Darkening of the Light", "Ming Yi", "明夷"],
  37: ["The Family", "Jia Ren", "家人"],
  38: ["Opposition", "Kui", "睽"],
  39: ["Obstruction", "Jian", "蹇"],
  40: ["Deliverance", "Jie", "解"],
  41: ["Decrease", "Sun", "損"],
  42: ["Increase", "Yi", "益"],
  43: ["Break-through", "Guai", "夬"],
  44: ["Coming to Meet", "Gou", "姤"],
  45: ["Gathering Together", "Cui", "萃"],
  46: ["Pushing Upward", "Sheng", "升"],
  47: ["Oppression (Exhaustion)", "Kun", "困"],
  48: ["The Well", "Jing", "井"],
  49: ["Revolution (Molting)", "Ge", "革"],
  50: ["The Cauldron", "Ding", "鼎"],
  51: ["The Arousing", "Zhen", "震"],
  52: ["Keeping Still", "Gen", "艮"],
  53: ["Development", "Jian", "漸"],
  54: ["The Marrying Maiden", "Gui Mei", "歸妹"],
  55: ["Abundance", "Feng", "豐"],
  56: ["The Wanderer", "Lu", "旅"],
  57: ["The Gentle", "Xun", "巽"],
  58: ["The Joyous", "Dui", "兌"],
  59: ["Dispersion", "Huan", "渙"],
  60: ["Limitation", "Jie", "節"],
  61: ["Inner Truth", "Zhong Fu", "中孚"],
  62: ["Preponderance of the Small", "Xiao Guo", "小過"],
  63: ["After Completion", "Ji Ji", "既濟"],
  64: ["Before Completion", "Wei Ji", "未濟"],
};

let bitsToKingWenCache: Map<string, number> | null = null;

function ensureBitsMap(): Map<string, number> {
  if (bitsToKingWenCache) return bitsToKingWenCache;
  const map = new Map<string, number>();
  for (let kw = 1; kw <= 64; kw++) {
    const bits = GeneticCodonCatalog.forGate(kw).binaryLines;
    map.set(bits, kw);
  }
  bitsToKingWenCache = map;
  return map;
}

export const YiJingEngine = {
  hexagram(kingWen: number): YiJingHexagram {
    const kw = Math.min(64, Math.max(1, kingWen));
    const codon = GeneticCodonCatalog.forGate(kw);
    const gk = GENE_KEYS_CATALOG[kw] ?? GENE_KEYS_CATALOG[1];
    const bits = codon.binaryLines;
    const bitsMap = ensureBitsMap();

    const lowerTri = TRIGRAM_NAMES.get(bits.slice(0, 3)) ?? bits.slice(0, 3);
    const upperTri = TRIGRAM_NAMES.get(bits.slice(3, 6)) ?? bits.slice(3, 6);

    const nuclearBits = `${bits[1]}${bits[2]}${bits[3]}${bits[2]}${bits[3]}${bits[4]}`;
    const oppositeBits = bits
      .split("")
      .map((c) => (c === "1" ? "0" : "1"))
      .join("");
    const inverseBits = bits.split("").reverse().join("");

    const [en, pinyin, ch] = KING_WEN_META[kw] ?? [`Hexagram ${kw}`, "", ""];
    const lines = LineMechanicsEngine.linesForGate(kw);

    return {
      kingWen: kw,
      englishName: en,
      chinesePinyin: pinyin,
      chineseChar: ch,
      binaryBits: bits,
      upperTrigram: upperTri,
      lowerTrigram: lowerTri,
      codon: codon.codon,
      aminoAcid: codon.aminoAcid,
      geneKeySpectrum: `${gk.shadow} → ${gk.gift} → ${gk.siddhi}`,
      nuclearKingWen: bitsMap.get(nuclearBits) ?? kw,
      oppositeKingWen: bitsMap.get(oppositeBits) ?? kw,
      inverseKingWen: bitsMap.get(inverseBits) ?? kw,
      judgement: (words.hexes as Record<string, { judgement: string }>)[kw]?.judgement ?? `${en} (${pinyin} ${ch}): Transformation from ${gk.shadow} tension toward ${gk.gift} clarity (${codon.codonRingName}).`,
      image: `Upper ${upperTri} over Lower ${lowerTri}. Contemplation: ${gk.contemplationPrompt}`,
      lines,
    };
  },

  castThreeCoins(_seed?: string): HexagramCastResult {
    const bitsMap = ensureBitsMap();
    const values: number[] = [];
    const primaryBits: string[] = [];
    const relatingBits: string[] = [];
    const movingLines: number[] = [];

    for (let i = 0; i < 6; i++) {
      // Three fair coin tosses: tails=2, heads=3 => 6,7,8,9
      const c1 = Math.random() < 0.5 ? 2 : 3;
      const c2 = Math.random() < 0.5 ? 2 : 3;
      const c3 = Math.random() < 0.5 ? 2 : 3;
      const sum = c1 + c2 + c3;
      values.push(sum);
      if (sum === 6) {
        primaryBits.push("0");
        relatingBits.push("1");
        movingLines.push(i + 1);
      } else if (sum === 7) {
        primaryBits.push("1");
        relatingBits.push("1");
      } else if (sum === 8) {
        primaryBits.push("0");
        relatingBits.push("0");
      } else {
        primaryBits.push("1");
        relatingBits.push("0");
        movingLines.push(i + 1);
      }
    }

    const pKw = bitsMap.get(primaryBits.join("")) ?? 1;
    const rKw = movingLines.length > 0 ? bitsMap.get(relatingBits.join("")) ?? null : null;
    return {
      primary: YiJingEngine.hexagram(pKw),
      relating: rKw !== null && rKw !== pKw ? YiJingEngine.hexagram(rKw) : null,
      movingLines,
      lineValues: values,
    };
  },

  fromBirthGates(gateA: number, gateB: number): HexagramCastResult {
    const primary = YiJingEngine.hexagram(gateA);
    const relating = gateA !== gateB ? YiJingEngine.hexagram(gateB) : null;
    const moving: number[] = [];
    if (relating) {
      for (let i = 0; i < 6; i++) {
        if (primary.binaryBits[i] !== relating.binaryBits[i]) moving.push(i + 1);
      }
    }
    const vals = primary.binaryBits.split("").map((b, i) => {
      const isMoving = moving.includes(i + 1);
      if (b === "1") return isMoving ? 9 : 7;
      return isMoving ? 6 : 8;
    });
    return {
      primary,
      relating,
      movingLines: moving,
      lineValues: vals,
    };
  },
};
