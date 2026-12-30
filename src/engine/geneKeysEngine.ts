import { GENE_KEYS_CATALOG, type GeneKeySpec } from "./geneKeysCatalog";
import { GeneticCodonCatalog } from "./geneticCodonCatalog";
import type { CalculatedChart, PlanetaryActivation } from "./hdModels";
import { PLANET_META, type PlanetBodyId } from "../types/models";

export type HologeneticSequence = "ACTIVATION" | "VENUS" | "PEARL";

export interface HologeneticSphere {
  sphereName: string;
  sequence: HologeneticSequence;
  sourcePlanetLabel: string;
  gate: number;
  line: number;
  lineKeynote: string;
  geneKey: GeneKeySpec;
  codonRing: string;
  aminoAcid: string;
}

export interface HologeneticProfile {
  spheres: HologeneticSphere[];
  activationSequence: HologeneticSphere[];
  venusSequence: HologeneticSphere[];
  pearlSequence: HologeneticSphere[];
  dominantCodonRings: Array<[string, number]>;
}

const LINE_KEYNOTES: Record<number, string> = {
  1: "Line 1 — Creator / Investigator (Self-Empowerment & Empathy)",
  2: "Line 2 — Dancer / Natural (Fluidity & Ease)",
  3: "Line 3 — Changer / Experimenter (Humor & Resilience)",
  4: "Line 4 — Server / Networker (Friendship & Influence)",
  5: "Line 5 — Fixer / Teacher (Practicality & Leadership)",
  6: "Line 6 — Futurist / Role Model (Patience & Surrender)",
};

function sphere(
  name: string,
  seq: HologeneticSequence,
  sideLabel: string,
  body: PlanetBodyId,
  act: PlanetaryActivation
): HologeneticSphere {
  const gk = GENE_KEYS_CATALOG[act.sub.gate] ?? GENE_KEYS_CATALOG[1];
  const codon = GeneticCodonCatalog.forGate(act.sub.gate);
  return {
    sphereName: name,
    sequence: seq,
    sourcePlanetLabel: `${sideLabel} ${PLANET_META[body].symbol} ${PLANET_META[body].displayName}`,
    gate: act.sub.gate,
    line: act.sub.line,
    lineKeynote: LINE_KEYNOTES[act.sub.line] ?? `Line ${act.sub.line}`,
    geneKey: gk,
    codonRing: codon.codonRingName,
    aminoAcid: codon.aminoAcid,
  };
}

export const GeneKeysEngine = {
  forKey(key: number): GeneKeySpec {
    return GENE_KEYS_CATALOG[key] ?? GENE_KEYS_CATALOG[1];
  },

  allKeys(): GeneKeySpec[] {
    return Array.from({ length: 64 }, (_, i) => GENE_KEYS_CATALOG[i + 1]).filter(Boolean);
  },

  computeHologeneticProfile(chart: CalculatedChart): HologeneticProfile {
    const p = (b: PlanetBodyId) => chart.personalityActivations.find((a) => a.body === b)!;
    const d = (b: PlanetBodyId) => chart.designActivations.find((a) => a.body === b)!;

    // 4 Spheres of Activation Sequence
    const lifeWork = sphere("Life's Work", "ACTIVATION", "Personality", "SUN", p("SUN"));
    const evolution = sphere("Evolution", "ACTIVATION", "Personality", "EARTH", p("EARTH"));
    const radiance = sphere("Radiance", "ACTIVATION", "Design", "SUN", d("SUN"));
    const purpose = sphere("Purpose", "ACTIVATION", "Design", "EARTH", d("EARTH"));
    const activationSequence = [lifeWork, evolution, radiance, purpose];

    // Venus Sequence (4 relational core spheres + Purpose anchor)
    const attraction = sphere("Attraction (Relationship Mirror)", "VENUS", "Design", "MOON", d("MOON"));
    const iq = sphere("IQ (Mental Defense Pattern 14–21)", "VENUS", "Personality", "VENUS", p("VENUS"));
    const eq = sphere("EQ (Emotional Pattern 7–14)", "VENUS", "Personality", "MARS", p("MARS"));
    const sq = sphere("SQ (Spiritual Core 0–7)", "VENUS", "Design", "VENUS", d("VENUS"));
    const coreVocation = sphere("Core Wound / Vocation", "VENUS", "Design", "MARS", d("MARS"));
    const venusSequence = [attraction, iq, eq, sq, coreVocation];

    // Pearl Sequence
    const vocation = coreVocation;
    const culture = sphere("Culture (Optimal Ecosystem)", "PEARL", "Design", "JUPITER", d("JUPITER"));
    const pearl = sphere("Pearl (Prosperity & Harvest)", "PEARL", "Personality", "JUPITER", p("JUPITER"));
    const brand = {
      ...lifeWork,
      sphereName: "Brand (Public Signature)",
      sequence: "PEARL" as HologeneticSequence,
    };
    const pearlSequence = [vocation, culture, brand, pearl];

    const allSpheres = [
      lifeWork,
      evolution,
      radiance,
      purpose,
      attraction,
      iq,
      eq,
      sq,
      vocation,
      culture,
      pearl,
    ];

    const ringCounts = new Map<string, number>();
    for (const s of allSpheres) {
      ringCounts.set(s.codonRing, (ringCounts.get(s.codonRing) ?? 0) + 1);
    }
    const dominantCodonRings = Array.from(ringCounts.entries()).sort((a, b) => b[1] - a[1]);

    return {
      spheres: allSpheres,
      activationSequence,
      venusSequence,
      pearlSequence,
      dominantCodonRings,
    };
  },
};
