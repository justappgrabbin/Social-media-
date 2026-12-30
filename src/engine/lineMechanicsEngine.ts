import { PLANET_META, type PlanetBodyId } from "../types/models";
import { GeneticCodonCatalog, type GeneticCodonInfo, type GodheadSpec } from "./geneticCodonCatalog";
import { LINE_CATALOG, type RawLineEntry } from "./lineCatalog";
import type { CalculatedChart, PlanetaryActivation } from "./hdModels";

export type FixingState = "EXALTED" | "DETRIMENT" | "JUXTAPOSED" | "BASE";

export interface LineDefinitionSpec {
  gate: number;
  line: number;
  title: string;
  exaltedPlanet: PlanetBodyId;
  exaltedNote: string;
  detrimentPlanet: PlanetBodyId;
  detrimentNote: string;
}

export interface ActivationLineFixing {
  sideLabel: "Personality" | "Design";
  activation: PlanetaryActivation;
  lineSpec: LineDefinitionSpec;
  fixingState: FixingState;
  fixingTriggerReason: string;
}

const HARMONIC_PARTNERS: Map<number, number> = new Map([
  [1, 8], [8, 1], [2, 14], [14, 2], [3, 60], [60, 3], [4, 63], [63, 4],
  [5, 15], [15, 5], [6, 59], [59, 6], [7, 31], [31, 7], [9, 52], [52, 9],
  [10, 20], [20, 10], [10, 34], [34, 10], [10, 57], [57, 10],
  [11, 56], [56, 11], [12, 22], [22, 12], [13, 33], [33, 13], [16, 48], [48, 16],
  [17, 62], [62, 17], [18, 58], [58, 18], [19, 49], [49, 19], [20, 34], [20, 57],
  [21, 45], [45, 21], [23, 43], [43, 23], [24, 61], [61, 24], [25, 51], [51, 25],
  [26, 44], [44, 26], [27, 50], [50, 27], [28, 38], [38, 28], [29, 46], [46, 29],
  [30, 41], [41, 30], [32, 54], [54, 32], [34, 57], [35, 36], [36, 35],
  [37, 40], [40, 37], [39, 55], [55, 39], [42, 53], [53, 42], [47, 64], [64, 47],
]);

function toSpec(gate: number, raw: RawLineEntry): LineDefinitionSpec {
  return {
    gate,
    line: raw.line,
    title: raw.title,
    exaltedPlanet: raw.exaltedPlanet,
    exaltedNote: raw.exaltedNote,
    detrimentPlanet: raw.detrimentPlanet,
    detrimentNote: raw.detrimentNote,
  };
}

export const LineMechanicsEngine = {
  linesForGate(gate: number): LineDefinitionSpec[] {
    const entries = LINE_CATALOG[gate] ?? [];
    return entries.map((e) => toSpec(gate, e));
  },

  lineForGate(gate: number, line: number): LineDefinitionSpec {
    const entries = LINE_CATALOG[gate];
    const found = entries?.find((e) => e.line === line);
    if (found) return toSpec(gate, found);
    return {
      gate,
      line,
      title: `Line ${line}`,
      exaltedPlanet: "SUN",
      exaltedNote: "Constructive expression aligned with strategy.",
      detrimentPlanet: "MARS",
      detrimentNote: "Impatient or over-exerted force before timing matures.",
    };
  },

  fixingStateLabel(state: FixingState): string {
    switch (state) {
      case "EXALTED":
        return "▲ Exalted";
      case "DETRIMENT":
        return "▼ Detriment";
      case "JUXTAPOSED":
        return "◆ Juxtaposed (▲▼)";
      case "BASE":
        return "• Unfixed";
    }
  },

  computeChartLineFixings(chart: CalculatedChart): ActivationLineFixing[] {
    const harmonicBodiesByGate = new Map<number, PlanetBodyId[]>();
    const sameGatePlanets = new Map<number, PlanetBodyId[]>();
    for (const act of [...chart.personalityActivations, ...chart.designActivations]) {
      const list = sameGatePlanets.get(act.sub.gate) ?? [];
      list.push(act.body);
      sameGatePlanets.set(act.sub.gate, list);
    }

    const fixActivation = (
      side: "Personality" | "Design",
      act: PlanetaryActivation
    ): ActivationLineFixing => {
      const spec = LineMechanicsEngine.lineForGate(act.sub.gate, act.sub.line);
      const partnerGate = HARMONIC_PARTNERS.get(act.sub.gate);
      const bodiesInGate = sameGatePlanets.get(act.sub.gate) ?? [];
      const bodiesInHarmonic = partnerGate ? sameGatePlanets.get(partnerGate) ?? [] : [];

      const relevant = new Set<PlanetBodyId>([act.body, ...bodiesInGate, ...bodiesInHarmonic]);
      if (partnerGate && !harmonicBodiesByGate.has(partnerGate)) {
        harmonicBodiesByGate.set(partnerGate, bodiesInHarmonic);
      }

      const hasExalt = relevant.has(spec.exaltedPlanet);
      const hasDet = relevant.has(spec.detrimentPlanet);

      let fixingState: FixingState = "BASE";
      let reason = "Unfixed: retains fluid potential across both exalted and detriment poles depending on timing.";

      if (hasExalt && hasDet) {
        fixingState = "JUXTAPOSED";
        reason = `Both ${PLANET_META[spec.exaltedPlanet].symbol} (${PLANET_META[spec.exaltedPlanet].displayName}) and ${PLANET_META[spec.detrimentPlanet].symbol} (${PLANET_META[spec.detrimentPlanet].displayName}) activate gate/harmonic polarity.`;
      } else if (hasExalt) {
        fixingState = "EXALTED";
        reason = `Exalted by ${PLANET_META[spec.exaltedPlanet].symbol} ${PLANET_META[spec.exaltedPlanet].displayName} resonance.`;
      } else if (hasDet) {
        fixingState = "DETRIMENT";
        reason = `Detriment pole triggered by ${PLANET_META[spec.detrimentPlanet].symbol} ${PLANET_META[spec.detrimentPlanet].displayName} resonance.`;
      }

      return {
        sideLabel: side,
        activation: act,
        lineSpec: spec,
        fixingState,
        fixingTriggerReason: reason,
      };
    };

    return [
      ...chart.personalityActivations.map((a) => fixActivation("Personality", a)),
      ...chart.designActivations.map((a) => fixActivation("Design", a)),
    ];
  },

  codonForGate(gate: number): GeneticCodonInfo {
    return GeneticCodonCatalog.forGate(gate);
  },

  godheadForGate(gate: number): GodheadSpec {
    return GeneticCodonCatalog.godheadForGate(gate);
  },
};
