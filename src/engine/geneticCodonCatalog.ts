export interface GeneticCodonInfo {
  gate: number;
  codon: string;
  aminoAcid: string;
  codonRingName: string;
  godheadName: string;
  godheadQuarter: string;
  binaryLines: string;
}

export interface GodheadSpec {
  index: number;
  name: string;
  quarter: string;
  archetypeTheme: string;
  gates: number[];
}

export const GODHEADS: GodheadSpec[] = [
  {
    "index": 0,
    "name": "Kali",
    "quarter": "Initiation",
    "archetypeTheme": "Destroyer of false devotion; breaking emotional illusions through lived witness",
    "gates": [
      13,
      49,
      30,
      55
    ]
  },
  {
    "index": 1,
    "name": "Mitra",
    "quarter": "Initiation",
    "archetypeTheme": "Friendship, social contracts, doubt, grace, and experiential crisis",
    "gates": [
      37,
      63,
      22,
      36
    ]
  },
  {
    "index": 2,
    "name": "Michael",
    "quarter": "Initiation",
    "archetypeTheme": "Angelic mind: innocence, structured opinion, control, and competitive shock",
    "gates": [
      25,
      17,
      21,
      51
    ]
  },
  {
    "index": 3,
    "name": "Janus",
    "quarter": "Initiation",
    "archetypeTheme": "Fertility of mind: cyclical growth, ordering chaos, stewardship, and rationalization",
    "gates": [
      42,
      3,
      27,
      24
    ]
  },
  {
    "index": 4,
    "name": "Maia",
    "quarter": "Civilization",
    "archetypeTheme": "Cosmic mother of material form: direction, assimilation, contribution, and now-ness",
    "gates": [
      2,
      23,
      8,
      20
    ]
  },
  {
    "index": 5,
    "name": "Lakshmi",
    "quarter": "Civilization",
    "archetypeTheme": "Abundance and resource navigation: expertise, progression, gathering, articulation",
    "gates": [
      16,
      35,
      45,
      12
    ]
  },
  {
    "index": 6,
    "name": "Parvati",
    "quarter": "Civilization",
    "archetypeTheme": "Domestic and natural rhythms: extremes, stillness, leadership, development",
    "gates": [
      15,
      52,
      39,
      53
    ]
  },
  {
    "index": 7,
    "name": "Ma'at",
    "quarter": "Civilization",
    "archetypeTheme": "Cosmic order and detail: structural facts, ideas, leading, privacy/retreat",
    "gates": [
      62,
      56,
      31,
      33
    ]
  },
  {
    "index": 8,
    "name": "Thoth",
    "quarter": "Duality",
    "archetypeTheme": "Measure and formulation: interactive role, answers, commitment, bonding",
    "gates": [
      7,
      4,
      29,
      59
    ]
  },
  {
    "index": 9,
    "name": "Harmonia",
    "quarter": "Duality",
    "archetypeTheme": "Relational alchemy: aloneness, confusion, realization, intimacy boundary",
    "gates": [
      40,
      64,
      47,
      6
    ]
  },
  {
    "index": 10,
    "name": "Christ Consciousness",
    "quarter": "Duality",
    "archetypeTheme": "Bodily love and evolutionary correction: determination, healing, depth, intuition",
    "gates": [
      46,
      18,
      48,
      57
    ]
  },
  {
    "index": 11,
    "name": "Minerva",
    "quarter": "Duality",
    "archetypeTheme": "Strategic wisdom and tribal memory: endurance, alertness, nurturing values, risk",
    "gates": [
      32,
      50,
      28,
      44
    ]
  },
  {
    "index": 12,
    "name": "Hades",
    "quarter": "Mutation",
    "archetypeTheme": "Underworld and deep transformation: creative source, breakthrough, power, empowerment",
    "gates": [
      1,
      43,
      14,
      34
    ]
  },
  {
    "index": 13,
    "name": "Prometheus",
    "quarter": "Mutation",
    "archetypeTheme": "Bringing mutational fire: focus, rhythm, ego transmission, formulation of ideas",
    "gates": [
      9,
      5,
      26,
      11
    ]
  },
  {
    "index": 14,
    "name": "Vishnu",
    "quarter": "Mutation",
    "archetypeTheme": "Preserver of evolutionary order: self-behavior, joy/vitality, opposition, ambition",
    "gates": [
      10,
      58,
      38,
      54
    ]
  },
  {
    "index": 15,
    "name": "Keepers of the Wheel",
    "quarter": "Mutation",
    "archetypeTheme": "Custodians of cyclical mystery and desire: inner truth, limits, fantasy/hunger, approach",
    "gates": [
      61,
      60,
      41,
      19
    ]
  }
];

const CODON_TABLE: Record<number, { codon: string; aminoAcid: string; ring: string; bits: string }> = {
  1: { codon: "AAA", aminoAcid: "Lysine", ring: "Ring of Fire (1, 14)", bits: "111111" },
  2: { codon: "UUU", aminoAcid: "Phenylalanine", ring: "Ring of Water (2, 8)", bits: "000000" },
  3: { codon: "CUC", aminoAcid: "Leucine", ring: "Ring of Life & Death (3, 20, 23, 24, 27, 42)", bits: "100010" },
  4: { codon: "GUG", aminoAcid: "Valine", ring: "Ring of Union (4, 7, 29, 59)", bits: "010001" },
  5: { codon: "ACC", aminoAcid: "Threonine", ring: "Ring of Light (5, 9, 11, 26)", bits: "111010" },
  6: { codon: "GGA", aminoAcid: "Glycine", ring: "Ring of Alchemy (6, 40, 47, 64)", bits: "010111" },
  7: { codon: "GUU", aminoAcid: "Valine", ring: "Ring of Union (4, 7, 29, 59)", bits: "010000" },
  8: { codon: "UUC", aminoAcid: "Phenylalanine", ring: "Ring of Water (2, 8)", bits: "000010" },
  9: { codon: "ACA", aminoAcid: "Threonine", ring: "Ring of Light (5, 9, 11, 26)", bits: "111011" },
  10: { codon: "AGA", aminoAcid: "Arginine", ring: "Ring of Humanity (10, 17, 21, 25, 38, 51)", bits: "110111" },
  11: { codon: "ACU", aminoAcid: "Threonine", ring: "Ring of Light (5, 9, 11, 26)", bits: "111000" },
  12: { codon: "UGA", aminoAcid: "Stop Codon (Opal)", ring: "Ring of Trials (12, 33, 56)", bits: "000111" },
  13: { codon: "CAA", aminoAcid: "Glutamine", ring: "Ring of Purification (13, 30)", bits: "101111" },
  14: { codon: "AAG", aminoAcid: "Lysine", ring: "Ring of Fire (1, 14)", bits: "111101" },
  15: { codon: "UCU", aminoAcid: "Serine", ring: "Ring of Seeking (15, 39, 52, 53, 54, 58)", bits: "001000" },
  16: { codon: "UGU", aminoAcid: "Cysteine", ring: "Ring of Prosperity (16, 45)", bits: "000100" },
  17: { codon: "CGC", aminoAcid: "Arginine", ring: "Ring of Humanity (10, 17, 21, 25, 38, 51)", bits: "100110" },
  18: { codon: "GCG", aminoAcid: "Alanine", ring: "Ring of Matter (18, 46, 48, 57)", bits: "011001" },
  19: { codon: "AUU", aminoAcid: "Isoleucine", ring: "Ring of Gaia (19, 60, 61)", bits: "110000" },
  20: { codon: "UUA", aminoAcid: "Leucine", ring: "Ring of Life & Death (3, 20, 23, 24, 27, 42)", bits: "000011" },
  21: { codon: "CGG", aminoAcid: "Arginine", ring: "Ring of Humanity (10, 17, 21, 25, 38, 51)", bits: "100101" },
  22: { codon: "CCG", aminoAcid: "Proline", ring: "Ring of Divinity (22, 36, 37, 63)", bits: "101001" },
  23: { codon: "UUG", aminoAcid: "Leucine", ring: "Ring of Life & Death (3, 20, 23, 24, 27, 42)", bits: "000001" },
  24: { codon: "CUU", aminoAcid: "Leucine", ring: "Ring of Life & Death (3, 20, 23, 24, 27, 42)", bits: "100000" },
  25: { codon: "CGA", aminoAcid: "Arginine", ring: "Ring of Humanity (10, 17, 21, 25, 38, 51)", bits: "100111" },
  26: { codon: "ACG", aminoAcid: "Threonine", ring: "Ring of Light (5, 9, 11, 26)", bits: "111001" },
  27: { codon: "CUG", aminoAcid: "Leucine", ring: "Ring of Life & Death (3, 20, 23, 24, 27, 42)", bits: "100001" },
  28: { codon: "GAC", aminoAcid: "Aspartic Acid", ring: "Ring of Illusion (28, 32)", bits: "011110" },
  29: { codon: "GUC", aminoAcid: "Valine", ring: "Ring of Union (4, 7, 29, 59)", bits: "010010" },
  30: { codon: "CAG", aminoAcid: "Glutamine", ring: "Ring of Purification (13, 30)", bits: "101101" },
  31: { codon: "UAC", aminoAcid: "Tyrosine", ring: "Ring of No Return (31, 62)", bits: "001110" },
  32: { codon: "GAU", aminoAcid: "Aspartic Acid", ring: "Ring of Illusion (28, 32)", bits: "011100" },
  33: { codon: "UAA", aminoAcid: "Stop Codon (Ochre)", ring: "Ring of Trials (12, 33, 56)", bits: "001111" },
  34: { codon: "AAU", aminoAcid: "Asparagine", ring: "Ring of Destiny (34, 43)", bits: "111100" },
  35: { codon: "UGG", aminoAcid: "Tryptophan", ring: "Ring of Miracles (35)", bits: "000101" },
  36: { codon: "CCU", aminoAcid: "Proline", ring: "Ring of Divinity (22, 36, 37, 63)", bits: "101000" },
  37: { codon: "CCA", aminoAcid: "Proline", ring: "Ring of Divinity (22, 36, 37, 63)", bits: "101011" },
  38: { codon: "AGG", aminoAcid: "Arginine", ring: "Ring of Humanity (10, 17, 21, 25, 38, 51)", bits: "110101" },
  39: { codon: "UCC", aminoAcid: "Serine", ring: "Ring of Seeking (15, 39, 52, 53, 54, 58)", bits: "001010" },
  40: { codon: "GGU", aminoAcid: "Glycine", ring: "Ring of Alchemy (6, 40, 47, 64)", bits: "010100" },
  41: { codon: "AUG", aminoAcid: "Methionine (Start)", ring: "Ring of Origin (41)", bits: "110001" },
  42: { codon: "CUA", aminoAcid: "Leucine", ring: "Ring of Life & Death (3, 20, 23, 24, 27, 42)", bits: "100011" },
  43: { codon: "AAC", aminoAcid: "Asparagine", ring: "Ring of Destiny (34, 43)", bits: "111110" },
  44: { codon: "GAA", aminoAcid: "Glutamic Acid", ring: "Ring of Illuminati (44, 50)", bits: "011111" },
  45: { codon: "UGC", aminoAcid: "Cysteine", ring: "Ring of Prosperity (16, 45)", bits: "000110" },
  46: { codon: "GCU", aminoAcid: "Alanine", ring: "Ring of Matter (18, 46, 48, 57)", bits: "011000" },
  47: { codon: "GGC", aminoAcid: "Glycine", ring: "Ring of Alchemy (6, 40, 47, 64)", bits: "010110" },
  48: { codon: "GCC", aminoAcid: "Alanine", ring: "Ring of Matter (18, 46, 48, 57)", bits: "011010" },
  49: { codon: "CAC", aminoAcid: "Histidine", ring: "Ring of Whirlwind (49, 55)", bits: "101110" },
  50: { codon: "GAG", aminoAcid: "Glutamic Acid", ring: "Ring of Illuminati (44, 50)", bits: "011101" },
  51: { codon: "CGU", aminoAcid: "Arginine", ring: "Ring of Humanity (10, 17, 21, 25, 38, 51)", bits: "100100" },
  52: { codon: "UCG", aminoAcid: "Serine", ring: "Ring of Seeking (15, 39, 52, 53, 54, 58)", bits: "001001" },
  53: { codon: "UCA", aminoAcid: "Serine", ring: "Ring of Seeking (15, 39, 52, 53, 54, 58)", bits: "001011" },
  54: { codon: "AGU", aminoAcid: "Serine", ring: "Ring of Seeking (15, 39, 52, 53, 54, 58)", bits: "110100" },
  55: { codon: "CAU", aminoAcid: "Histidine", ring: "Ring of Whirlwind (49, 55)", bits: "101100" },
  56: { codon: "UAG", aminoAcid: "Stop Codon (Amber)", ring: "Ring of Trials (12, 33, 56)", bits: "001101" },
  57: { codon: "GCA", aminoAcid: "Alanine", ring: "Ring of Matter (18, 46, 48, 57)", bits: "011011" },
  58: { codon: "AGC", aminoAcid: "Serine", ring: "Ring of Seeking (15, 39, 52, 53, 54, 58)", bits: "110110" },
  59: { codon: "GUA", aminoAcid: "Valine", ring: "Ring of Union (4, 7, 29, 59)", bits: "010011" },
  60: { codon: "AUC", aminoAcid: "Isoleucine", ring: "Ring of Gaia (19, 60, 61)", bits: "110010" },
  61: { codon: "AUA", aminoAcid: "Isoleucine", ring: "Ring of Gaia (19, 60, 61)", bits: "110011" },
  62: { codon: "UAU", aminoAcid: "Tyrosine", ring: "Ring of No Return (31, 62)", bits: "001100" },
  63: { codon: "CCC", aminoAcid: "Proline", ring: "Ring of Divinity (22, 36, 37, 63)", bits: "101010" },
  64: { codon: "GGG", aminoAcid: "Glycine", ring: "Ring of Alchemy (6, 40, 47, 64)", bits: "010101" },
};

const GATE_TO_GODHEAD: Record<number, GodheadSpec> = {};
for (const g of GODHEADS) {
  for (const gate of g.gates) {
    GATE_TO_GODHEAD[gate] = g;
  }
}

export const GATE_BINARY_BOTTOM_TO_TOP: Record<number, string> = Object.fromEntries(
  Object.entries(CODON_TABLE).map(([gate, entry]) => [Number(gate), entry.bits])
);

export const BINARY_TO_GATE: Record<string, number> = Object.fromEntries(
  Object.entries(GATE_BINARY_BOTTOM_TO_TOP).map(([gate, bits]) => [bits, Number(gate)])
);

export const GeneticCodonCatalog = {
  GODHEADS,
  GATE_BINARY_BOTTOM_TO_TOP,
  BINARY_TO_GATE,
  binaryBottomToTop(gate: number): string {
    return GATE_BINARY_BOTTOM_TO_TOP[gate] ?? "000000";
  },
  gateFromBinary(bits: string): number {
    return BINARY_TO_GATE[bits] ?? 1;
  },
  forGate(gate: number): GeneticCodonInfo {
    const god = GATE_TO_GODHEAD[gate] ?? GODHEADS[0];
    const entry = CODON_TABLE[gate] ?? { codon: "NNN", aminoAcid: "Unassigned", ring: "Unmapped", bits: "000000" };
    return {
      gate,
      codon: entry.codon,
      aminoAcid: entry.aminoAcid,
      codonRingName: entry.ring,
      godheadName: god.name,
      godheadQuarter: god.quarter,
      binaryLines: entry.bits,
    };
  },
  godheadForGate(gate: number): GodheadSpec {
    return GATE_TO_GODHEAD[gate] ?? GODHEADS[0];
  },
};
