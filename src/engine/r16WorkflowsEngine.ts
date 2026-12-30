import type { CultivationLayer, StudyReferenceDoc } from "../types/models";
import { CULTIVATION_LAYERS } from "../types/models";
import { browserLocalDateYmd, browserLocalHhMm, sha256HexSync, ymdAddDays } from "./dateTimeUtils";

export interface CultivationProtocolSpec {
  layer: CultivationLayer;
  layerNumber: number;
  protocolTitle: string;
  defaultTarget: string;
  alternativeOption: string;
  prompts: string[];
}

export interface PlaySessionEvaluation {
  status: "Supported" | "Contradicted" | "Inconclusive";
  observedProportion: number;
  summary: string;
}

export interface AutoMindExperimentSeed {
  title: string;
  predictionStatement: string;
  optionA: string;
  optionB: string;
  targetOption: string;
  prompts: string[];
}

export interface AssessmentDueCheck {
  dueNow: boolean;
  scheduledDate: string;
  reason: string;
}

export interface DocumentSummaryAndKeywords {
  sha256: string;
  summary: string;
  keywords: string[];
}

export const R16WorkflowsEngine = {
  protocolForLayer(layer: CultivationLayer): CultivationProtocolSpec {
    const info = CULTIVATION_LAYERS.find((l) => l.id === layer) ?? CULTIVATION_LAYERS[1];
    switch (layer) {
      case "PHILOSOPHY_OS":
        return {
          layer,
          layerNumber: info.layerNumber,
          protocolTitle: "Value Hierarchy Check",
          defaultTarget: "Aligned with core principle",
          alternativeOption: "Conform to external expectation",
          prompts: [
            "Round 1: Today when choosing how to spend an extra hour, which path prevailed?",
            "Round 2: Under slight peer urgency, which response held true?",
            "Round 3: Reviewing tonight's satisfaction, what guided your decision?",
          ],
        };
      case "CRISIS_OS":
        return {
          layer,
          layerNumber: info.layerNumber,
          protocolTitle: "Decompression & Signal Pause",
          defaultTarget: "Paused for Inner Authority",
          alternativeOption: "Reacted from immediate pressure",
          prompts: [
            "Round 1: When an unexpected problem appeared, did you pause or react instantly?",
            "Round 2: During emotional peak or urgency, which response dominated?",
            "Round 3: Checking back after cooling off, how did you finalize the step?",
          ],
        };
      case "CAREER_OS":
        return {
          layer,
          layerNumber: info.layerNumber,
          protocolTitle: "Right-Work Filter",
          defaultTarget: "Followed Strategy / craft pull",
          alternativeOption: "Accepted out of obligation",
          prompts: [
            "Round 1: On a new work request, which signal decided?",
            "Round 2: Mid-project friction: how did you steer?",
            "Round 3: End-of-day energy: was craft nourishing or draining?",
          ],
        };
      case "BUSINESS_OS":
        return {
          layer,
          layerNumber: info.layerNumber,
          protocolTitle: "Clear Scope & Promise Protocol",
          defaultTarget: "Quoted clear sustainable terms",
          alternativeOption: "Over-promised to close quickly",
          prompts: [
            "Round 1: When setting delivery scope, what anchored your terms?",
            "Round 2: Handling an extra ask, which boundary held?",
            "Round 3: Reviewing exchange fairness afterward?",
          ],
        };
      case "RELATIONSHIP_OS":
        return {
          layer,
          layerNumber: info.layerNumber,
          protocolTitle: "Emotional Wave & Boundary Reset",
          defaultTarget: "Named state cleanly with space",
          alternativeOption: "Absorbed & over-accommodated",
          prompts: [
            "Round 1: When tension surfaced, how did your body respond first?",
            "Round 2: Mid-conversation: did you honor timing or push closure?",
            "Round 3: After separating auras, how clear was your baseline?",
          ],
        };
      case "BODY_OS":
        return {
          layer,
          layerNumber: info.layerNumber,
          protocolTitle: "PHS Digestion & Aura Environment",
          defaultTarget: "Honored quiet body pacing",
          alternativeOption: "Pushed through fatigue",
          prompts: [
            "Round 1: Meal/focus setting today matched PHS preference?",
            "Round 2: Evening wind-down before exhaustion hit?",
            "Round 3: Morning wakefulness quality?",
          ],
        };
    }
  },

  flipTargetOnContradiction(proto: CultivationProtocolSpec, prevTarget: string): string {
    return prevTarget === proto.defaultTarget ? proto.alternativeOption : proto.defaultTarget;
  },

  evaluatePlaySession(params: {
    targetOption: string;
    operator: ">=" | "<=";
    expectedValue: number;
    expectedRounds: number;
    choices: string[];
  }): PlaySessionEvaluation {
    const { targetOption, expectedValue, choices } = params;
    if (choices.length === 0) {
      return { status: "Inconclusive", observedProportion: 0, summary: "No observation choices recorded." };
    }
    const hits = choices.filter((c) => c === targetOption).length;
    const prop = hits / choices.length;
    const supported = prop >= expectedValue;
    return {
      status: supported ? "Supported" : "Contradicted",
      observedProportion: Math.round(prop * 1000) / 1000,
      summary: `${hits}/${choices.length} (${Math.round(prop * 100)}%) matched '${targetOption}'. Prediction ${supported ? "supported" : "contradicted"}.`,
    };
  },

  generateAutoMindExperiment(promptTopic: string, chartName: string): AutoMindExperimentSeed {
    const clean = promptTopic.trim() || "Daily Authority Timing";
    return {
      title: `6D Trial · ${clean.slice(0, 48)}`,
      predictionStatement: `Across 3 blind check-ins for ${chartName}, delaying hasty 'yes' decisions on '${clean}' improves evening satisfaction.`,
      optionA: "Honored Inner Authority pause",
      optionB: "Acted from immediate mental urgency",
      targetOption: "Honored Inner Authority pause",
      prompts: [
        `Round 1 (${clean}): Which choice guided your first major commitment today?`,
        `Round 2 (${clean}): When external pressure spiked, which pattern occurred?`,
        `Round 3 (${clean}): Reviewing results before rest, which choice held?`,
      ],
    };
  },

  validateExtensionUrl(rawUrl: string): { ok: true; value: string } | { ok: false; error: string } {
    const trimmed = rawUrl.trim();
    if (!trimmed) return { ok: true, value: "" };
    if (!/^https?:\/\/.+/i.test(trimmed)) {
      return { ok: false, error: "Launch URL must start with http:// or https://" };
    }
    return { ok: true, value: trimmed.slice(0, 500) };
  },

  cleanUploadedText(filename: string, rawText: string): string {
    const cleaned = rawText
      .replace(/\r\n/g, "\n")
      .replace(/[^\S\n]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    return `[Source: ${filename}]\n${cleaned}`;
  },

  extractSummaryAndKeywords(doc: StudyReferenceDoc): DocumentSummaryAndKeywords {
    const text = `${doc.title}\n${doc.textContent}`;
    const sha256 = sha256HexSync(text);
    const words = text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
    const counts = new Map<string, number>();
    for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
    const keywords = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([w]) => w);
    const summary = doc.textContent.trim().slice(0, 220) || "Attached PDF or note indexed for BM25 retrieval.";
    return { sha256, summary, keywords };
  },

  isDailyAssessmentDue(params: {
    enabled: boolean;
    scheduledTimeHhMm: string;
    extensionId: string;
    recordedDatesForExtension: string[];
    nowMs?: number;
  }): AssessmentDueCheck {
    if (!params.enabled) {
      return { dueNow: false, scheduledDate: browserLocalDateYmd(params.nowMs), reason: "Daily reminder paused" };
    }
    const today = browserLocalDateYmd(params.nowMs);
    const nowHhMm = browserLocalHhMm(params.nowMs);
    const target = params.scheduledTimeHhMm || "18:00";

    if (nowHhMm >= target && !params.recordedDatesForExtension.includes(today)) {
      return {
        dueNow: true,
        scheduledDate: today,
        reason: `Daily reflection scheduled at ${target} is ready for today (${today}).`,
      };
    }
    const yesterday = ymdAddDays(today, -1);
    if (!params.recordedDatesForExtension.includes(yesterday) && nowHhMm < target) {
      return {
        dueNow: true,
        scheduledDate: yesterday,
        reason: `Yesterday's (${yesterday}) reflection window is still open before ${target} today.`,
      };
    }
    return {
      dueNow: false,
      scheduledDate: today,
      reason: params.recordedDatesForExtension.includes(today)
        ? `Completed for ${today}. Next reminder tomorrow at ${target}.`
        : `Scheduled today at ${target}.`,
    };
  },
};

const STOP_WORDS = new Set([
  "this", "that", "with", "from", "have", "were", "when", "where", "which", "their", "about", "there", "these", "those", "into", "through", "between",
]);
