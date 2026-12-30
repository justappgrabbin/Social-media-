export type EvidenceConfidenceBand =
  | "Astronomical Computation"
  | "Canonical HD Synthesis"
  | "Multi-Frame Research"
  | "Traditional Esoteric"
  | "Experimental Extension";

export interface SourceCitation {
  id: string;
  system: string;
  primarySource: string;
  referenceUrl: string;
  methodologyNote: string;
  confidenceBand: EvidenceConfidenceBand;
}

const REGISTRY: Record<string, SourceCitation> = {
  EPHEMERIS_VSOP87: {
    id: "EPHEMERIS_VSOP87",
    system: "Ephemeris & Design Timing",
    primarySource: "VSOP87D / ELP2000-82 / JPL DE431 Chiron Table",
    referenceUrl: "https://ssd.jpl.nasa.gov/horizons/",
    methodologyNote:
      "Heliocentric VSOP87 truncated series + Meeus Ch.47 Moon + Design -88.000° solar arc Secant-Newton solver (ΔT polynomial TT-UT).",
    confidenceBand: "Astronomical Computation",
  },
  SWISS_EPHEMERIS: {
    id: "SWISS_EPHEMERIS",
    system: "Swiss Ephemeris WASM — Asteroids & Big Fixed Stars",
    primarySource: "kuntayerkus/swisseph-wasm (Swiss Ephemeris 2.10.03) + astro-pro/ephe (sefstars.txt & .se1)",
    referenceUrl: "https://github.com/kuntayerkus/swisseph-wasm",
    methodologyNote:
      "In-browser WebAssembly Swiss Ephemeris computing 22 asteroids, Centaurs & Kuiper dwarf planets plus 29 Big Fixed Stars & Galactic anchors with proper motion and precession, mapped onto the 64 Human Design Gates.",
    confidenceBand: "Astronomical Computation",
  },
  BODYGRAPH_RKP: {
    id: "BODYGRAPH_RKP",
    system: "Human Design BodyGraph",
    primarySource: "Ra Uru Hu — Rave Mandala, 64 Gates, 36 Channels, 9 Centers, Variables",
    referenceUrl: "https://www.jovianarchive.com/Human_Design/The_Rave_Chart",
    methodologyNote:
      "302° Aquarius mandala anchor, 5.625° per gate divided into 6 lines, 6 colors, 6 tones, 5 bases (69,120 base units).",
    confidenceBand: "Canonical HD Synthesis",
  },
  DRACONIC_SIDEREAL: {
    id: "DRACONIC_SIDEREAL",
    system: "Multi-Frame Zodiacs (Draconic & Fagan-Bradley)",
    primarySource: "Astronomical Nodal Coordinates & Fagan-Bradley 24°736' Sidereal Ayanamsa",
    referenceUrl: "https://www.astro.com/swisseph/swisseph.htm",
    methodologyNote:
      "Draconic Mean relocates longitudes to Mean North Node; Draconic True anchors to osculating True Node; Fagan-Bradley shifts to fixed sidereal zodiac.",
    confidenceBand: "Multi-Frame Research",
  },
  HELLENISTIC: {
    id: "HELLENISTIC",
    system: "Hellenistic & Astrocartography",
    primarySource: "Vettius Valens (Anthologies), Paulus Alexandrinus, Jim Lewis A*C*G",
    referenceUrl: "https://www.hellenisticastrology.com/",
    methodologyNote:
      "Whole-sign houses, Day/Night Sect, Dorothean Triplicities, Egyptian Bounds, Annual Profections, Zodiacal Releasing from Lot of Fortune & Spirit.",
    confidenceBand: "Traditional Esoteric",
  },
  VEDASTRO_JYOTISH: {
    id: "VEDASTRO_JYOTISH",
    system: "Jyotish & VedAstro",
    primarySource: "Brihat Parashara Hora Shastra (BPHS) & Lahiri Chitrapaksha Ayanamsa",
    referenceUrl: "https://vedastro.org/",
    methodologyNote:
      "27 Nakshatra Padas, Vimshottari Mahadasha/Antardasha (120-yr cycle), Sarvashtakavarga 337-point strength, and 36-point Ashtakoota synastry.",
    confidenceBand: "Traditional Esoteric",
  },
  TAIBU_BAZI: {
    id: "TAIBU_BAZI",
    system: "Taibu Four Pillars & Chinese Divination",
    primarySource: "Four Pillars (BaZi 干支), Li Chun Solar Terms, 28 Lunar Mansions, Meihua Yishu",
    referenceUrl: "https://en.wikipedia.org/wiki/Four_Pillars_of_Destiny",
    methodologyNote:
      "Solar longitude determines Year/Month stems & branches strictly at 15°/24 Solar Terms; 60 Jiazi Day Pillar formula; Plum Blossom & Xiao Liuren.",
    confidenceBand: "Traditional Esoteric",
  },
  GENE_KEYS_YIJING: {
    id: "GENE_KEYS_YIJING",
    system: "Gene Keys & I Ching",
    primarySource: "Richard Rudd (64 Gene Keys Spectrum) & Wilhelm/Baynes Yijing",
    referenceUrl: "https://genekeys.com/",
    methodologyNote:
      "11 Hologenetic Profile spheres derived from Activation, Venus & Pearl sequences; binary Yin/Yang hexagram transformations with nuclear & opposite gates.",
    confidenceBand: "Traditional Esoteric",
  },
  STELLAR_PROXIMOLOGY: {
    id: "STELLAR_PROXIMOLOGY",
    system: "Stellar Proximology & AutoMind Empirical Lab",
    primarySource: "Science Lab Protocol · Bayesian / Boolean Square Calibration",
    referenceUrl: "https://en.wikipedia.org/wiki/Brier_score",
    methodologyNote:
      "Falsifiable empirical claim logging, time-bounded outcomes, Brier-calibrated hit-rates, and 24×24 / 48×48 Hanakata programmable matter lattices.",
    confidenceBand: "Experimental Extension",
  },
};

export const SourceCitationEngine = {
  all(): SourceCitation[] {
    return Object.values(REGISTRY);
  },
  byId(id: string): SourceCitation | undefined {
    return REGISTRY[id];
  },
  citationsForSection(sectionKey: string): SourceCitation[] {
    switch (sectionKey) {
      case "bodygraph":
      case "readings":
        return [REGISTRY.EPHEMERIS_VSOP87, REGISTRY.SWISS_EPHEMERIS, REGISTRY.BODYGRAPH_RKP, REGISTRY.DRACONIC_SIDEREAL];
      case "astrology":
        return [REGISTRY.EPHEMERIS_VSOP87, REGISTRY.SWISS_EPHEMERIS, REGISTRY.HELLENISTIC, REGISTRY.VEDASTRO_JYOTISH];
      case "bazi":
        return [REGISTRY.EPHEMERIS_VSOP87, REGISTRY.TAIBU_BAZI];
      case "genekeys":
        return [REGISTRY.BODYGRAPH_RKP, REGISTRY.GENE_KEYS_YIJING];
      case "science":
        return [REGISTRY.STELLAR_PROXIMOLOGY, REGISTRY.EPHEMERIS_VSOP87, REGISTRY.SWISS_EPHEMERIS];
      default:
        return [REGISTRY.EPHEMERIS_VSOP87, REGISTRY.SWISS_EPHEMERIS, REGISTRY.BODYGRAPH_RKP];
    }
  },
};
