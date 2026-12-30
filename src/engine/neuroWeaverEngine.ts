import type { CalculatedChart } from "./hdModels";
import { CENTER_META, type CenterId } from "../types/models";

export interface NeuroWeaverNode {
  id: string;
  label: string;
  centerId: CenterId;
  x: number;
  y: number;
  defined: boolean;
  resonanceWeight: number;
}

export interface NeuroWeaverEdge {
  from: string;
  to: string;
  channelId: string;
  weight: number;
}

export interface NeuroWeaverGraph {
  nodes: NeuroWeaverNode[];
  edges: NeuroWeaverEdge[];
  coherenceIndexPct: number;
  somaticPatternNote: string;
}

const CENTER_COORDS: Record<CenterId, [number, number]> = {
  HEAD: [0.5, 0.08],
  AJNA: [0.5, 0.21],
  THROAT: [0.5, 0.36],
  G: [0.5, 0.52],
  EGO: [0.68, 0.58],
  SPLEEN: [0.22, 0.68],
  SOLAR_PLEXUS: [0.78, 0.68],
  SACRAL: [0.5, 0.76],
  ROOT: [0.5, 0.91],
};

export const NeuroWeaverEngine = {
  buildGraph(chart: CalculatedChart): NeuroWeaverGraph {
    const nodes: NeuroWeaverNode[] = (Object.keys(CENTER_COORDS) as CenterId[]).map((cid) => {
      const [x, y] = CENTER_COORDS[cid];
      const def = chart.definedCenters.has(cid);
      const gateCount = chart.activatedGateSummaries.filter((g) => g.meta.center === cid).length;
      return {
        id: cid,
        label: CENTER_META[cid].displayName,
        centerId: cid,
        x,
        y,
        defined: def,
        resonanceWeight: Math.min(1.0, (def ? 0.55 : 0.2) + gateCount * 0.1),
      };
    });

    const edges: NeuroWeaverEdge[] = chart.definedChannels.map((ch) => ({
      from: ch.spec.centerA,
      to: ch.spec.centerB,
      channelId: ch.id,
      weight: Math.min(1.0, 0.4 + (ch.personalityCount + ch.designCount) * 0.15),
    }));

    const coherence =
      chart.definedCenters.size === 0
        ? 45
        : Math.min(99, Math.round(48 + edges.length * 6 - (chart.definition.componentCount - 1) * 4));

    const note =
      chart.definition.componentCount <= 1
        ? "Unified neural-somatic graph: impulses travel along continuous internal circuits."
        : `Multi-island graph (${chart.definition.label}): watch for conditioning bridges on Gates ${chart.definition.bridgingGates.join(", ")}.`;

    return {
      nodes,
      edges,
      coherenceIndexPct: coherence,
      somaticPatternNote: note,
    };
  },
};
