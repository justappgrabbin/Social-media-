import type { CalculatedChart } from "./hdModels";

export interface PentaGateSpec {
  gate: number;
  roleTitle: string;
  zone: "Action / Direction" | "Reliability / Wealth" | "Vision / Planning";
  keynote: string;
  coveredBy: string[];
}

export interface GroupPentaAnalysis {
  memberNames: string[];
  coveredGates: PentaGateSpec[];
  missingGates: PentaGateSpec[];
  functionalScorePct: number;
  shadowRiskSummary: string;
}

export interface WaAnalysis {
  participantCount: number;
  waKeysActive: string[];
  collectiveForceSummary: string;
}

export interface EvolutionaryFormEntry {
  formTitle: string;
  centers: string;
  keynote: string;
  chartResonanceNote: string;
}

const PENTA_GATE_DEFS: Array<[number, string, PentaGateSpec["zone"], string]> = [
  [1, "Creative Focus & Individuality", "Action / Direction", "Drives distinctive brand tone and creative originality inside the group."],
  [2, "Direction & Resource Holder", "Action / Direction", "Establishes clean resource allocation and steady intuitive orientation."],
  [5, "Shared Rhythm & Consistency", "Reliability / Wealth", "Keeps daily routines, schedules, and operational reliability predictable."],
  [7, "Authoritative Vision", "Vision / Planning", "Provides elected strategic leadership toward the future."],
  [8, "External Voice & PR", "Vision / Planning", "Presents the group's creative output effectively to the outside world."],
  [13, "Memory & Witness Vault", "Vision / Planning", "Holds institutional memory, shared lessons, and culture continuity."],
  [14, "Material Fuel & Treasury", "Reliability / Wealth", "Supplies work-fuel vitality and resource compounding capacity."],
  [15, "Extreme Diversity & Tempo", "Action / Direction", "Attracts wide public flow and reconciles contrasting work rhythms."],
  [29, "Commitment & Perseverance", "Reliability / Wealth", "Say-yes endurance that pushes group agreements through difficult middles."],
  [31, "Elected Spokesperson", "Vision / Planning", "Represents collective plans concisely with credible influence."],
  [33, "Privacy & After-Action Review", "Vision / Planning", "Protects confidentiality and distills lessons after milestones."],
  [46, "Embodied Commitment & Luck", "Action / Direction", "Loves the work step-by-step, grounding serendipity in bodily presence."],
];

export const GroupAndFormsEngine = {
  analyzePenta(charts: CalculatedChart[]): GroupPentaAnalysis {
    const names = charts.map((c) => c.input.name);
    const covered: PentaGateSpec[] = [];
    const missing: PentaGateSpec[] = [];

    for (const [gate, roleTitle, zone, keynote] of PENTA_GATE_DEFS) {
      const holders = charts.filter((c) => c.allActivatedGates.has(gate)).map((c) => c.input.name);
      const spec: PentaGateSpec = { gate, roleTitle, zone, keynote, coveredBy: holders };
      if (holders.length > 0) covered.push(spec);
      else missing.push(spec);
    }

    const scorePct = Math.round((covered.length / PENTA_GATE_DEFS.length) * 100);
    const shadow =
      missing.length === 0
        ? "Full 12-Gate BG5/Penta circuit complete — strong collective momentum without structural blind spots."
        : `Missing Penta gates (${missing.map((g) => g.gate).join(", ")}) represent where the group feels subtle collective pressure to over-hire, over-control, or imitate missing roles.`;

    return {
      memberNames: names,
      coveredGates: covered,
      missingGates: missing,
      functionalScorePct: scorePct,
      shadowRiskSummary: shadow,
    };
  },

  analyzeWa(charts: CalculatedChart[]): WaAnalysis {
    const allGates = new Set<number>();
    for (const c of charts) for (const g of c.allActivatedGates) allGates.add(g);

    const waChannels: string[] = [];
    if (allGates.has(2) && allGates.has(14)) waChannels.push("Wa Force Base (2–14 Resource Power)");
    if (allGates.has(31) && allGates.has(7)) waChannels.push("Wa Hierarchy Alpha (7–31 Vision)");
    if (allGates.has(1) && allGates.has(8)) waChannels.push("Wa Cultural Voice (1–8 Creative Stand)");
    if (allGates.has(13) && allGates.has(33)) waChannels.push("Wa Chronicle Memory (13–33 Doctrine)");
    if (allGates.has(29) && allGates.has(46)) waChannels.push("Wa Discovery Endurance (29–46)");

    const summary =
      charts.length >= 9
        ? `Large-group Wa field (${charts.length} charts): collective dynamics override individual preferences unless participants honor personal strategy.`
        : `Previewing macro-Wa keys with ${charts.length} active chart(s); full 9–16 member Wa mechanics crystallize inside larger pods and organizations.`;

    return {
      participantCount: charts.length,
      waKeysActive: waChannels.length > 0 ? waChannels : ["Awaiting Alpha/Resource bridge gates (1-8, 2-14, 7-31, 13-33)"],
      collectiveForceSummary: summary,
    };
  },

  evolutionaryFormsOverview(chart: CalculatedChart): EvolutionaryFormEntry[] {
    return [
      {
        formTitle: "1-Center Cell / Plant Matrix",
        centers: "Single Magnetic Monopole Core (Gate 15/5)",
        keynote: "Pure seasonal cycle orientation & fixed rhythm resonance.",
        chartResonanceNote:
          chart.allActivatedGates.has(5) || chart.allActivatedGates.has(15)
            ? `Your chart carries direct Gate ${chart.allActivatedGates.has(5) ? "5" : ""}${chart.allActivatedGates.has(15) ? (chart.allActivatedGates.has(5) ? "/15" : "15") : ""} rhythm affinity.`
            : "Passive harmonic attunement to natural day/night tides.",
      },
      {
        formTitle: "3-Center Insect & Reptilian Matrix",
        centers: "Spleen · Sacral · Throat",
        keynote: "Purely instinctual present-moment response & survival reflex.",
        chartResonanceNote: `Defined instinct centers active: ${["SPLEEN", "SACRAL", "THROAT"].filter((c) => chart.definedCenters.has(c as any)).join(", ") || "All open (receptive observer)"}.`,
      },
      {
        formTitle: "5-Center Mammal & Nocturnal Dream Matrix",
        centers: "Throat · G · Sacral · Spleen · Root (15 Gates)",
        keynote: "Horizontal sleep/mammal form emphasizing pack bond, territory, and acoustic alert.",
        chartResonanceNote: "Active every night during non-REM/DreamRave sleep transitions.",
      },
      {
        formTitle: "9-Center Homo Sapiens in Transitus (Rave BodyGraph)",
        centers: "Full 9 Centers · 36 Channels · 64 Gates",
        keynote: "Self-reflective cognitive awareness + inner bodily authority differentiation.",
        chartResonanceNote: `Your active form: ${chart.hdType.name} · ${chart.authority.name} · ${chart.definedCenters.size}/9 Centers defined.`,
      },
    ];
  },
};
