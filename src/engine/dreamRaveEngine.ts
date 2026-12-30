import { PLANET_META, type CenterId, type PlanetBodyId } from "../types/models";
import type { CalculatedChart } from "./hdModels";

export type DreamRaveDomain = "Earth Plane (Physical)" | "Demon Plane (Obsession / Mind)" | "Light Plane (Transpersonal)";

export interface DreamGateInfo {
  gate: number;
  domain: DreamRaveDomain;
  label: string;
  bodyCount: number;
  activatedBy: string[];
  dreamKeynote: string;
}

export interface DreamPortal {
  channelId: string;
  name: string;
  dreamTheme: string;
  completed: boolean;
}

export interface DreamRaveAnalysis {
  dreamMatrixCenterCount: number;
  dreamGates: DreamGateInfo[];
  completedPortals: DreamPortal[];
  weakPointCenter: CenterId;
  conditioningSummary: string;
  sleepHygieneStrategy: string;
}

const DREAM_GATE_SPECS: Array<[number, DreamRaveDomain, string, string]> = [
  [1, "Earth Plane (Physical)", "Dream of Creation / Expression", "Direct creative impulse surfacing inside deep sleep symbolism."],
  [5, "Earth Plane (Physical)", "Fixed Rhythm / Sleep Cadence", "Natural nocturnal entrainment; sleeping alone stabilizes circadian rhythm."],
  [8, "Earth Plane (Physical)", "Contribution & Modeling", "Subconscious rehearsal of authentic leadership and peer voice."],
  [12, "Earth Plane (Physical)", "Articulate Caution / Mood Silence", "Emotional vocal filtering while dreaming; processing unspoken social nuances."],
  [14, "Earth Plane (Physical)", "Fuel & Prosperity Direction", "Deep sacral life-force recharging overnight when undisturbed by another's sacral."],
  [15, "Earth Plane (Physical)", "Extremes & Aura Tempo", "Shifts between deep quiet rest and vivid nocturnal energy pulses."],
  [20, "Light Plane (Transpersonal)", "The Now Witness", "Lucid dream awareness watching symbols dissolve cleanly in the present moment."],
  [27, "Earth Plane (Physical)", "Nurturing & Cellular Care", "Dream reflection of bodily nourishment, stewardship, and physical exhaustion."],
  [28, "Demon Plane (Obsession / Mind)", "Struggle for Meaning", "Classic dream anxiety around mortality, purpose, or unfinished risks."],
  [33, "Earth Plane (Physical)", "Retreat & Memory Witness", "Consolidating daytime episodes into long-term wisdom memories during REM."],
  [38, "Demon Plane (Obsession / Mind)", "Fighter's Pressure", "Dream resistance, confrontation, or stubborn boundary battles."],
  [42, "Earth Plane (Physical)", "Finishing Cycles", "Dream processing of incomplete tasks and emotional closures."],
  [49, "Light Plane (Transpersonal)", "Revolution & Principles", "Dream sensitivity to relational vows, trust boundaries, and values."],
  [50, "Earth Plane (Physical)", "Law of Values & Tribe", "Instinctive preservation of family, agreements, and ethical responsibility."],
  [53, "Earth Plane (Physical)", "Starting Spirals", "Restless dreaming when beginning a new chapter before momentum settles."],
  [57, "Earth Plane (Physical)", "Intuitive Acoustic Radar", "Subtle nocturnal auditory sensitivity; heightened awareness of sound in the room."],
  [59, "Earth Plane (Physical)", "Cellular Bonding & Intimacy", "Dream exploration of closeness, attraction, and aura permeability."],
];

const DREAM_PORTAL_DEFS: Array<[string, number, number, string, string]> = [
  ["1-8", 1, 8, "Creative Model Portal", "Subconscious artistic inspiration surfacing as clear morning creative impulses."],
  ["5-15", 5, 15, "Natural Rhythm Portal", "Strong circadian magnetic sleep pulse; sleeping in a quiet solo aura improves recovery."],
  ["12-22", 12, 22, "Acoustic Grace Portal", "Direct dream-state sensitivity to mood tones and transpersonal resonance."],
  ["20-57", 20, 57, "Lucid Brainwave Portal", "Acoustic flash intuition merging directly with awake awareness upon waking."],
  ["28-38", 28, 38, "Purpose Struggle Portal", "Demon-plane existential tension during sleep until physical strategy is honored awake."],
  ["27-50", 27, 50, "Preservation Portal", "Tribal protective vigilance carrying into nocturnal caregiving dreams."],
  ["42-53", 42, 53, "Maturation Cycle Portal", "Full-arc processing of unfinished cycles between sunset and sunrise."],
];

export const DreamRaveEngine = {
  analyze(chart: CalculatedChart): DreamRaveAnalysis {
    const actsByGate = new Map<number, string[]>();
    const collect = (side: string, body: PlanetBodyId, gate: number) => {
      const list = actsByGate.get(gate) ?? [];
      list.push(`${side} ${PLANET_META[body].symbol} ${PLANET_META[body].displayName}`);
      actsByGate.set(gate, list);
    };
    for (const a of chart.personalityActivations) collect("P", a.body, a.sub.gate);
    for (const a of chart.designActivations) collect("D", a.body, a.sub.gate);

    const dreamGates: DreamGateInfo[] = [];
    for (const [gate, domain, label, keynote] of DREAM_GATE_SPECS) {
      const hits = actsByGate.get(gate);
      if (hits && hits.length > 0) {
        dreamGates.push({
          gate,
          domain,
          label,
          bodyCount: hits.length,
          activatedBy: hits,
          dreamKeynote: keynote,
        });
      }
    }

    const portals: DreamPortal[] = DREAM_PORTAL_DEFS.filter(
      ([, gA, gB]) => actsByGate.has(gA) && actsByGate.has(gB)
    ).map(([id, , , name, theme]) => ({
      channelId: id,
      name,
      dreamTheme: theme,
      completed: true,
    }));

    const dreamCenters = new Set<CenterId>(["THROAT", "G", "SACRAL", "SPLEEN", "ROOT"]);
    const weakPoint: CenterId = !chart.definedCenters.has("SPLEEN")
      ? "SPLEEN"
      : !chart.definedCenters.has("SACRAL")
      ? "SACRAL"
      : !chart.definedCenters.has("ROOT")
      ? "ROOT"
      : "SOLAR_PLEXUS";

    const dreamDomainCounts = new Map<DreamRaveDomain, number>();
    for (const dg of dreamGates) {
      dreamDomainCounts.set(dg.domain, (dreamDomainCounts.get(dg.domain) ?? 0) + 1);
    }
    const topDomain =
      Array.from(dreamDomainCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ??
      "Earth Plane (Physical)";

    const summary =
      `${dreamGates.length} DreamRave gate(s) active across the 15-gate nocturnal matrix (5-center horizontal mammal form). ` +
      `Dominant nocturnal field: ${topDomain}. ` +
      `${portals.length} full Dream Portal(s) completed, with ${weakPoint} acting as primary sleep conditioning receptor.`;

    const strategy =
      chart.hdType.name === "Generator" || chart.hdType.name === "Manifesting Generator"
        ? "Burn honest sacral energy before bed, then unwind horizontally reading or resting until tired rather than forcing a rigid clock."
        : "De-condition from others' motor/sacral energy 45–60 minutes before sleep; sleep in your own aura when possible to release accumulated pressure.";

    return {
      dreamMatrixCenterCount: Array.from(dreamCenters).filter((c) => chart.definedCenters.has(c)).length,
      dreamGates,
      completedPortals: portals,
      weakPointCenter: weakPoint,
      conditioningSummary: summary,
      sleepHygieneStrategy: strategy,
    };
  },
};
