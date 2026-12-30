import type { PodRecord, ResidentProfile, ZodiacFrame } from "../types/models";

export interface OntologicalAddress {
  uri: string; // e.g. onto://synthia.network/uid/companion
  namespace: string;
  entityId: string;
  aspect: string;
}

export const OntologicalAddressHelper = {
  forResidentTwin(uid: string): OntologicalAddress {
    const cleanUid = uid.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64) || "local-guest";
    return {
      uri: `onto://humandesign.circle/${cleanUid}/mirror-twin`,
      namespace: "humandesign.circle",
      entityId: cleanUid,
      aspect: "mirror-twin",
    };
  },

  parse(uri: string): OntologicalAddress | null {
    const m = uri.trim().match(/^onto:\/\/([a-zA-Z0-9._-]+)\/([a-zA-Z0-9_-]+)\/([a-zA-Z0-9_-]+)$/);
    if (!m) return null;
    return {
      uri: uri.trim(),
      namespace: m[1],
      entityId: m[2],
      aspect: m[3],
    };
  },
};

export interface DigitalTwinAgent {
  ownerUid: string;
  name: string;
  address: OntologicalAddress;
  enabled: boolean;
  activeFrameFocus: ZodiacFrame;
  readOnlyVaultBoundary: boolean;
  developmentalNotes: string[];
  lastUpdatedMs: number;
}

export interface TwinSwarmProposal {
  id: string;
  senderAddress: string;
  targetAddress: string;
  intent: string;
  requiresExplicitApproval: boolean;
  approvedState: "Awaiting Resident Approval" | "Dispatched (Local Simulation)";
  protocolNote: string;
  createdAtMs: number;
}

export class DefaultSynthiaSwarmBridge {
  resolveAddress(uri: string): OntologicalAddress | null {
    return OntologicalAddressHelper.parse(uri);
  }

  proposeHandoff(params: {
    twin: DigitalTwinAgent;
    targetAddress: OntologicalAddress;
    intent: string;
    requiresExplicitApproval: boolean;
  }): TwinSwarmProposal {
    const now = Date.now();
    const state = params.requiresExplicitApproval
      ? "Awaiting Resident Approval"
      : "Dispatched (Local Simulation)";
    return {
      id: `swarm_${now}_${Math.floor(Math.random() * 10000)}`,
      senderAddress: params.twin.address.uri,
      targetAddress: params.targetAddress.uri,
      intent: params.intent.trim() || "Read-only energetic skill discovery",
      requiresExplicitApproval: params.requiresExplicitApproval,
      approvedState: state,
      protocolNote: params.requiresExplicitApproval
        ? `Proposal queued for ${params.targetAddress.uri}. Private My Life vault remains sealed unless explicitly approved.`
        : `Handoff simulated from ${params.twin.name} to ${params.targetAddress.uri} with read-only public boundary.`,
      createdAtMs: now,
    };
  }
}

export interface PodGapSummary {
  coveredCount: number;
  missingPentaGates: number[];
  missingSkills: string[];
  recommendedResidents: ResidentProfile[];
}

const ALL_PENTA_GATES = [1, 2, 5, 7, 8, 13, 14, 15, 29, 31, 33, 46];

export const DigitalTwinAndPodEngine = {
  analyzePodGaps(pod: PodRecord, candidates: ResidentProfile[]): PodGapSummary {
    const covered = new Set(pod.pentaGatesCovered);
    const missingGates = ALL_PENTA_GATES.filter((g) => !covered.has(g));
    const neededLower = pod.neededSkills.map((s) => s.toLowerCase());

    const scoredCandidates = candidates
      .filter((r) => !pod.memberUids.includes(r.userId))
      .map((r) => {
        const fillsGates = r.activatedGates.filter((g) => missingGates.includes(g)).length;
        const fillsSkills = r.skills.filter((s) =>
          neededLower.some((ns) => s.toLowerCase().includes(ns) || ns.includes(s.toLowerCase()))
        ).length;
        return { resident: r, score: fillsGates * 3 + fillsSkills * 4 };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((x) => x.resident);

    return {
      coveredCount: covered.size,
      missingPentaGates: missingGates,
      missingSkills: pod.neededSkills,
      recommendedResidents: scoredCandidates,
    };
  },
};
