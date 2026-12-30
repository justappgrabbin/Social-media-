import type { CalculatedChart } from "./hdModels";
import type { CultivationLayer } from "../types/models";
import { CULTIVATION_LAYERS } from "../types/models";

export interface DecisionLensAnalysis {
  authorityProtocol: string;
  bodyCheckQuestions: string[];
  conditioningWarnings: string[];
  recommendedCoolingWindow: string;
}

export interface CultivationLayerRecommendation {
  layer: CultivationLayer;
  layerNumber: number;
  title: string;
  tagline: string;
  protocolStep: string;
  microExperiment: string;
}

export const DecisionAndCultivationEngine = {
  analyzeDilemma(params: {
    chart: CalculatedChart;
    issueTitle: string;
    optionA: string;
    optionB: string;
  }): DecisionLensAnalysis {
    const { chart, optionA, optionB } = params;
    const isEmotional = chart.definedCenters.has("SOLAR_PLEXUS");
    const isSacral = chart.definedCenters.has("SACRAL");

    const cooling = isEmotional
      ? "Wait at least 24–72 hours across peak and trough wave states before locking in an irreversible signature."
      : isSacral
      ? "Present-moment gut test: read Option A and Option B aloud to a friend or mirror and notice immediate sacral expansion vs contraction."
      : "Present-moment quiet test with zero urgency pressure; step out of noisy environments before answering.";

    const bodyChecks = [
      `Option A ("${optionA || "Choice A"}"): Notice chest openness, breath depth, and jaw tension.`,
      `Option B ("${optionB || "Choice B"}"): Notice whether energy pulls forward (${chart.hdType.signature}) or tightens (${chart.hdType.notSelfTheme}).`,
      `Strategy Gate: Does acting now follow "${chart.hdType.strategy}", or is an open center chasing relief?`,
    ];

    const warnings = chart.openCenterPressureNotes.slice(0, 3).map(([, n]) => n);

    return {
      authorityProtocol: `${chart.authority.name} — ${chart.authority.summary}`,
      bodyCheckQuestions: bodyChecks,
      conditioningWarnings: warnings,
      recommendedCoolingWindow: cooling,
    };
  },

  sixLayerPlan(chart: CalculatedChart): CultivationLayerRecommendation[] {
    const plans: Record<CultivationLayer, { step: string; exp: string }> = {
      PHILOSOPHY_OS: {
        step: `Anchor worldview in ${chart.profile.code} (${chart.profile.name}) rather than borrowed status metrics.`,
        exp: "Write down 3 non-negotiable trade-offs you refuse to violate even under deadline pressure.",
      },
      CRISIS_OS: {
        step: `Stabilize body first via ${chart.authority.name} before answering urgent pings.`,
        exp: "During the next stressful surprise, take 10 minutes offline before speaking or sending a reply.",
      },
      CAREER_OS: {
        step: `Lean into ${chart.definedChannels[0]?.name ?? chart.hdType.name} while respecting ${chart.hdType.strategy}.`,
        exp: "Decline one misaligned uninvited/unresponsive task this week and log energy saved.",
      },
      BUSINESS_OS: {
        step: chart.definedCenters.has("EGO")
          ? "Back explicit milestones with clean delivery timelines."
          : "Price around outcomes and clarity rather than sacrificing rest to prove worth.",
        exp: "Audit one active promise for scope clarity and unspoken expectations.",
      },
      RELATIONSHIP_OS: {
        step: chart.definedCenters.has("SOLAR_PLEXUS")
          ? "Name your wave transparently without demanding an instant fix."
          : "Release amplified mood absorption with daily solo decompression.",
        exp: "Have one clear conversation distinguishing facts from emotional timing.",
      },
      BODY_OS: {
        step: `Test ${chart.variables.topLeftDigestive.colorName} & ${chart.variables.bottomLeftEnvironment.colorName}.`,
        exp: "Compare focus/recovery score on days matching your environment preference vs noisy spaces.",
      },
    };

    return CULTIVATION_LAYERS.map((l) => ({
      layer: l.id,
      layerNumber: l.layerNumber,
      title: l.title,
      tagline: l.tagline,
      protocolStep: plans[l.id].step,
      microExperiment: plans[l.id].exp,
    }));
  },
};
