import { AutoMindSearchEngine } from "../engine/autoMindSearchEngine";
import { DailyHoroscopeEngine } from "../engine/dailyHoroscopeEngine";
import { DecisionAndCultivationEngine } from "../engine/decisionAndCultivationEngine";
import { GeneKeysEngine } from "../engine/geneKeysEngine";
import { GeneticCodonCatalog } from "../engine/geneticCodonCatalog";
import { HdAssetLoader } from "../engine/hdAssetLoader";
import type { CalculatedChart, SecondaryProgressionResult } from "../engine/hdModels";
import { LineMechanicsEngine } from "../engine/lineMechanicsEngine";
import { ReadingContentEngine } from "../engine/readingContentEngine";
import { TaibuBaZiEngine } from "../engine/taibuBaZiEngine";
import { VedAstroExtensionsEngine } from "../engine/vedAstroExtensionsEngine";
import { YiJingEngine } from "../engine/yiJingEngine";
import {
  ALL_ZODIAC_FRAMES,
  CENTER_META,
  PLANET_META,
  ZODIAC_FRAME_META,
  type ClaimTrial,
  type ConsultantMode,
  type ConsultationMessage,
  type DraftSelfManual,
  type ResonanceDistilledDraft,
  type SelfManualProfile,
  type StudyReferenceDoc,
  type ZodiacFrame,
} from "../types/models";
import { StudyLibraryStore } from "./studyLibraryStore";

export interface AiConsultationRequest {
  mode: ConsultantMode;
  chart: CalculatedChart;
  frameCharts: Map<ZodiacFrame, CalculatedChart>;
  progression: SecondaryProgressionResult | null;
  activeManual: SelfManualProfile | null;
  claims: ClaimTrial[];
  history: ConsultationMessage[];
  userMessage: string;
  attachedDocTitles: string[];
  attachedDocs: StudyReferenceDoc[];
}

function buildDeterministicResponse(request: AiConsultationRequest): string {
  const chart = request.chart;
  const q = request.userMessage.trim();
  const qLower = q.toLowerCase();
  const vars = chart.variables;

  const definedChannels =
    chart.definedChannels.map((c) => `${c.id} (${c.name})`).join(", ") ||
    "None (Reflector openness)";
  const openCenters =
    Array.from(chart.openCenters)
      .map((c) => CENTER_META[c].displayName)
      .join(", ") || "None (All 9 centers defined)";

  const gateMatches: number[] = [];
  const gateRegex = /(?:gate\s*|G)(\d{1,2})|\b(\d{1,2})\.[1-6]\b/gi;
  let m: RegExpExecArray | null;
  while ((m = gateRegex.exec(q)) !== null) {
    const val = Number(m[1] || m[2]);
    if (val >= 1 && val <= 64 && !gateMatches.includes(val)) {
      gateMatches.push(val);
      if (gateMatches.length >= 3) break;
    }
  }

  const wantsFrames =
    qLower.includes("draconic") ||
    qLower.includes("fagan") ||
    qLower.includes("sidereal") ||
    qLower.includes("tropical") ||
    qLower.includes("frame") ||
    qLower.includes("layer");
  const wantsProgression =
    qLower.includes("progress") || qLower.includes("bit") || qLower.includes("boolean");
  const wantsVariables =
    qLower.includes("variable") ||
    qLower.includes("phs") ||
    qLower.includes("digestion") ||
    qLower.includes("determination") ||
    qLower.includes("environment") ||
    qLower.includes("motivation") ||
    qLower.includes("perspective") ||
    qLower.includes("cognition");
  const wantsGeneKeysYiJing =
    qLower.includes("gene key") ||
    qLower.includes("golden path") ||
    qLower.includes("shadow") ||
    qLower.includes("siddhi") ||
    qLower.includes("pearl") ||
    qLower.includes("venus") ||
    qLower.includes("yijing") ||
    qLower.includes("i ching") ||
    qLower.includes("hexagram") ||
    qLower.includes("trigram") ||
    qLower.includes("nuclear");
  const wantsEasternBaZi =
    qLower.includes("bazi") ||
    qLower.includes("four pillar") ||
    qLower.includes("wuxing") ||
    qLower.includes("meihua") ||
    qLower.includes("liuren") ||
    qLower.includes("day master");
  const wantsVedAstroHoroscope =
    qLower.includes("jyotish") ||
    qLower.includes("vedic") ||
    qLower.includes("kundli") ||
    qLower.includes("panchanga") ||
    qLower.includes("ashtakavarga") ||
    qLower.includes("horoscope") ||
    qLower.includes("tithi");

  const bm25Hits = AutoMindSearchEngine.searchBm25(q, request.attachedDocs, 3);

  const frameComparisonBlock =
    wantsFrames && request.frameCharts.size > 0
      ? [
          "Multi-Frame Comparison (4 Consciousness Layers):",
          ...ALL_ZODIAC_FRAMES.map((frame) => {
            const fc = request.frameCharts.get(frame);
            if (!fc) return null;
            const sun = fc.personalityActivations.find((a) => a.body === "SUN");
            const sunStr = sun ? `${sun.sub.gate}.${sun.sub.line}` : "-";
            const chans = fc.definedChannels.map((c) => c.id).join(", ") || "0";
            return `- ${ZODIAC_FRAME_META[frame].label}: ${fc.hdType.name} · ${fc.authority.name} · Profile ${fc.profile.code} · Sun G${sunStr} · Channels: ${chans}`;
          }).filter(Boolean),
        ].join("\n")
      : null;

  const progressionBlock =
    wantsProgression && request.progression
      ? (() => {
          const pr = request.progression;
          const pSun = pr.progressedActivations.find((a) => a.body === "SUN");
          const dSun = pr.progressedActivations.find((a) => a.body === "MOON");
          const pCodon = pSun ? GeneticCodonCatalog.forGate(pSun.sub.gate) : null;
          const lines = [
            `Secondary Progression Snapshot (+${Math.round(pr.ageYears)}y · ${ZODIAC_FRAME_META[pr.zodiacFrame].shortLabel}):`,
            `- Progressed P-Sun G${pSun ? `${pSun.sub.gate}.${pSun.sub.line}` : "-"} / Progressed Moon G${dSun ? `${dSun.sub.gate}.${dSun.sub.line}` : "-"} · Solar Arc ${pr.natalMinusProgressedSunDiffDeg.toFixed(1)}°`,
          ];
          if (pCodon) {
            lines.push(
              `- Progressed Sun Binary Vector: ${pCodon.binaryLines} (Codon ${pCodon.codon}, ${pCodon.godheadName})`
            );
          }
          if (pr.progressedCompletedChannels.length > 0) {
            lines.push(
              `- Newly Bridged Channels vs Natal: ${pr.progressedCompletedChannels.map((c) => `${c.id} ${c.name}`).join(", ")}`
            );
          }
          return lines.join("\n");
        })()
      : null;

  const tmpl = HdAssetLoader.bodyGraphTemplate();
  const gateDetailsBlock =
    gateMatches.length > 0
      ? [
          "Gate & Line Mechanics Referenced:",
          ...gateMatches.map((gNum) => {
            const gMeta = tmpl.gateCatalog.find((g) => g.gate === gNum);
            const codon = GeneticCodonCatalog.forGate(gNum);
            const acts = [
              ...chart.personalityActivations.map((a) => ({ side: "P" as const, a })),
              ...chart.designActivations.map((a) => ({ side: "D" as const, a })),
            ].filter((x) => x.a.sub.gate === gNum);
            const lineSummary =
              acts.length > 0
                ? acts
                    .map(({ side, a }) => {
                      const ls = LineMechanicsEngine.lineForGate(gNum, a.sub.line);
                      return `${side} ${PLANET_META[a.body].displayName} ${a.sub.gate}.${a.sub.line} (C${a.sub.color}.T${a.sub.tone}.B${a.sub.base}): ${ls.title}`;
                    })
                    .join("; ")
                : `Dormant/Transit receptor in active frame (${gMeta ? CENTER_META[gMeta.center].displayName : ""} Center)`;
            return `- Gate ${gNum} (${gMeta?.name ?? "Hexagram " + gNum}) — Codon ${codon.codon} (${codon.aminoAcid}), Godhead ${codon.godheadName}: ${lineSummary}`;
          }),
        ].join("\n")
      : null;

  const quotesBlock =
    bm25Hits.length > 0
      ? [
          "Grounded Corpus & Study Excerpts:",
          ...bm25Hits.map((h) => `- [${h.kind}] ${h.title}: "${h.snippet.slice(0, 220)}"`),
        ].join("\n")
      : null;

  const frameShort = ZODIAC_FRAME_META[chart.zodiacFrame].shortLabel;

  if (request.mode === "CHART_READER") {
    const lines: string[] = [
      `1) Layer 1 — Verified Chart Facts (${chart.input.name} · ${frameShort})`,
      `- Type & Strategy: ${chart.hdType.name} (${chart.hdType.strategy})`,
      `- Inner Authority: ${chart.authority.name} · Profile: ${chart.profile.code} (${chart.profile.name}) · Variables: ${vars.code}`,
      `- Incarnation Cross: ${chart.incarnationCross.name} (${chart.incarnationCross.quarter})`,
      `- Defined Channels: ${definedChannels}`,
      `- Undefined / Open Receptors: ${openCenters}`,
    ];

    if (wantsVariables) {
      lines.push(
        `- Variables Detail: Determination ${vars.topLeftDigestive.colorName} (T${vars.topLeftDigestive.toneNumber} ${vars.topLeftDigestive.sensoryNote}) | Environment ${vars.bottomLeftEnvironment.colorName} | Awareness ${vars.topRightAwareness.colorName} | Perspective ${vars.bottomRightPerspective.colorName}`
      );
    }

    if (wantsGeneKeysYiJing) {
      const gp = GeneKeysEngine.computeHologeneticProfile(chart);
      const lw = gp.activationSequence[0];
      const ev = gp.activationSequence[1];
      const pe = gp.pearlSequence[3];
      const yj = YiJingEngine.hexagram(lw.gate);
      lines.push("");
      lines.push(`Gene Keys Golden Path & YiJing Structure (${frameShort}):`);
      lines.push(
        `- Life's Work: Key ${lw.gate}.${lw.line} (${lw.geneKey.shadow} → ${lw.geneKey.gift} → ${lw.geneKey.siddhi})`
      );
      lines.push(
        `- Evolution: Key ${ev.gate}.${ev.line} (${ev.geneKey.shadow} → ${ev.geneKey.gift} → ${ev.geneKey.siddhi})`
      );
      lines.push(
        `- Pearl: Key ${pe.gate}.${pe.line} (${pe.geneKey.shadow} → ${pe.geneKey.gift} → ${pe.geneKey.siddhi})`
      );
      lines.push(
        `- Prime YiJing: ${yj.chineseChar} #${yj.kingWen} ${yj.chinesePinyin} (${yj.englishName}; Nuclear #${yj.nuclearKingWen}, Opposite #${yj.oppositeKingWen}, Inverse #${yj.inverseKingWen})`
      );
    }

    if (wantsEasternBaZi) {
      const bazi = TaibuBaZiEngine.analyze(chart.input);
      lines.push("");
      lines.push("BaZi Four Pillars & Wu Xing Summary:");
      lines.push(
        `- Pillars (Y/M/D/H): ${bazi.pillars.map((p) => `${p.pillarLabel}:${p.stemZh}${p.branchZh}`).join(" · ")}`
      );
      lines.push(`- Day Master: ${bazi.dayMasterZh} · Dominant Element: ${bazi.dominantElement}`);
    }

    if (wantsVedAstroHoroscope) {
      const ageYears = Math.max(0, (Date.now() - chart.birthEpochMs) / (365.2422 * 86_400_000));
      const jyotish = VedAstroExtensionsEngine.analyzeJyotish(chart.input, ageYears);
      const horo = DailyHoroscopeEngine.generateDailyReport(chart);
      const savTotal = jyotish.ashtakavarga.reduce((acc, s) => acc + s.sarvaBindus, 0);
      const strongest = [...jyotish.ashtakavarga].sort((a, b) => b.sarvaBindus - a.sarvaBindus)[0];
      lines.push("");
      lines.push("Vedic Jyotish (Lahiri) & Daily Horoscope:");
      lines.push(
        `- Lagna ${jyotish.lagnaRashi} · Moon ${jyotish.moonRashi} (${jyotish.birthNakshatra}) · SAV ${savTotal} (Peak ${strongest?.rashiName}: ${strongest?.sarvaBindus})`
      );
      lines.push(`- Today (${horo.dateLabel}): ${horo.headline} · ${horo.hdWeatherSummary}`);
    }

    if (frameComparisonBlock) lines.push("", frameComparisonBlock);
    if (progressionBlock) lines.push("", progressionBlock);
    if (gateDetailsBlock) lines.push("", gateDetailsBlock);

    const deepBody = ReadingContentEngine.buildDeepMapReading(chart, "BODY");
    const anchorHint =
      deepBody.channelDetails[0]?.embodiedExpression ??
      "Because zero channels are fixed internally, sampling consistent spaces across a 28.5-day lunar cycle brings genuine clarity.";

    lines.push(
      "",
      "2) Layer 2 — Mechanical Hypothesis for Your Question",
      `Regarding "${q.slice(0, 140)}": ${anchorHint} Meanwhile, undefined centers (${openCenters}) easily absorb surrounding urgency before your ${chart.authority.name} settles.`,
    );
    if (quotesBlock) lines.push("", quotesBlock);
    lines.push(
      "",
      "3) Layer 3 — Falsifiable Reality Test (72h)",
      `Claim: Honoring ${chart.hdType.strategy} alongside ${chart.authority.name} pacing measurably lowers regret on commitments touching (${openCenters}). | Test Criterion: Log 3 real decisions in the Science Lab with immediate body signal vs 48-hour clarity score. | Confidence: 68%`
    );
    return lines.join("\n");
  }

  if (request.mode === "LIFE_COACH") {
    const cal = StudyLibraryStore.computeCalibration(request.claims);
    const manualHint = request.activeManual
      ? `- Consented Self-Manual (V${request.activeManual.version}) Anchor: ${request.activeManual.decisionPrinciples.split("\n")[0] || ""}`
      : null;

    const lines = [
      `Coaching Calibration for ${chart.input.name} (${chart.hdType.name} · ${chart.authority.name} · ${vars.code})`,
      `- Inquiry Focus: "${q.slice(0, 140)}"`,
      `- Science Lab Track Record: ${cal.resolvedClaims}/${cal.totalClaims} resolved claims (${cal.overallAccuracyPct !== null ? `${cal.overallAccuracyPct}% weighted accuracy` : "log outcomes to calibrate confidence"}). Avg predicted confidence: ${cal.avgConfidenceResolvedPct !== null ? `${cal.avgConfidenceResolvedPct}%` : "N/A"}.`,
    ];
    if (manualHint) lines.push(manualHint);
    if (frameComparisonBlock) lines.push("", frameComparisonBlock);
    if (gateDetailsBlock) lines.push("", gateDetailsBlock);
    lines.push(
      "",
      "72-Hour Concrete Experiments:",
      `1. Strategy Check: Before saying yes to pressure coming into ${openCenters}, apply '${chart.hdType.strategy}' and allow one ${chart.authority.name} pause cycle.`,
      `2. Variable Alignment: Notice attention drift vs grounded ${vars.topRightAwareness.colorName}, and test one calm adjustment in ${vars.bottomLeftEnvironment.colorName}.`,
      `3. Somatic Calibration: Log Day outcome & wave level inside the 14-Day Tracker to verify whether energy stayed clean afterward.`,
    );
    if (quotesBlock) lines.push("", quotesBlock);
    lines.push(
      "",
      `Claim: Applying ${chart.authority.name} wait time before committing around ${openCenters} raises post-decision clarity over 72 hours. | Test Criterion: Compare clarity 1–5 at decision time vs 48 hours later in Science Lab. | Confidence: 70%`
    );
    return lines.join("\n");
  }

  if (request.mode === "MIMO_INTERVIEW") {
    const userMsgs = request.history.filter((h) => h.role === "user");
    const userTurns = userMsgs.length;
    const priorSummary = userMsgs[userMsgs.length - 1]?.content.slice(0, 90) ?? "";
    const stageHeader =
      userTurns === 0
        ? "Stage 1 — Turning Point Discovery"
        : userTurns === 1
        ? "Stage 2 — Non-Negotiable Costs & Standards"
        : "Stage 3 — Somatic Authority vs Conditioning Pattern";
    const followUpQuestion =
      userTurns === 0
        ? `In the situation you just described ("${q.slice(0, 80)}"), what concrete price—in time, autonomy, or integrity—were you genuinely willing to pay, and what cost triggered immediate bodily resistance in your ${chart.authority.name} system?`
        : userTurns === 1
        ? `Connecting that with what you shared earlier ("${priorSummary}"): when an external deadline presses on your open ${openCenters}, how can you tell a genuine ${chart.profile.code} resonance apart from borrowed urgency?`
        : `Across your ${chart.definedChannels.length} defined channels (${definedChannels}) and ${vars.code} Variable wiring, what single operating rule would you refuse to violate even if someone offered fast reward? (When ready, select 'Synthesize Self-Manual' above.)`;

    return [
      `Documentary Interview · ${stageHeader}`,
      `Mechanical Mirror (${chart.hdType.name} · Profile ${chart.profile.code} · ${chart.incarnationCross.name}):`,
      `- Defined Anchor: ${definedChannels}`,
      `- Vulnerability Antenna: ${openCenters} (notice perspective focus: ${vars.bottomRightPerspective.colorName})`,
      "",
      `Reflection: Your response highlights how ${chart.profile.personalitySunLine}/${chart.profile.designSunLine} themes show up when real stakes appear.`,
      "",
      "Next Interview Question:",
      followUpQuestion,
    ].join("\n");
  }

  // CHOICE_ASSISTANT
  const extractField = (prefix: string): string => {
    const line = q.split("\n").find((l) => l.trim().toLowerCase().startsWith(prefix.toLowerCase()));
    if (!line) return "";
    const idx = line.indexOf(":");
    return idx >= 0 ? line.slice(idx + 1).trim() : "";
  };
  const dilemma = extractField("- Real dilemma") || q.slice(0, 120);
  const optA = extractField("- Option A") || "Option A (Maintain current baseline)";
  const optB = extractField("- Option B") || "Option B (Bounded experimental shift)";
  const analysis = DecisionAndCultivationEngine.analyzeDilemma({
    chart,
    issueTitle: dilemma,
    optionA: optA,
    optionB: optB,
  });

  const lines = [
    `Choice Assistant Structural Analysis · ${chart.authority.name}`,
    `- Dilemma: ${dilemma}`,
    `- Inner Authority Protocol: ${analysis.authorityProtocol}`,
    `- Recommended Cooling Window: ${analysis.recommendedCoolingWindow}`,
  ];
  if (request.activeManual) {
    lines.push(
      `- Consented Self-Manual V${request.activeManual.version} Check: Compare both options against your saved Value Hierarchy (${request.activeManual.valueHierarchy.replace(/\n/g, " ").slice(0, 150)}).`
    );
  }
  lines.push("", `Body Check Prompts (${optA} vs ${optB}):`);
  for (const check of analysis.bodyCheckQuestions) {
    lines.push(`- ${check}`);
  }
  if (analysis.conditioningWarnings.length > 0) {
    lines.push("", "Open-Center Conditioning Guardrails:");
    for (const w of analysis.conditioningWarnings) lines.push(`- ${w}`);
  }
  if (quotesBlock) lines.push("", quotesBlock);
  lines.push(
    "",
    "Minimum Reversible Experiment:",
    `Run a 48-hour small reversible probe before full commitment and log post-decision clarity in Science Lab.`
  );
  return lines.join("\n");
}

export const LocalSynthesisAiRepository = {
  isPlaceholderMode: false,

  async generateConsultation(request: AiConsultationRequest): Promise<string> {
    await new Promise((r) => setTimeout(r, 80));
    return buildDeterministicResponse(request);
  },

  async synthesizeSelfManual(
    chart: CalculatedChart,
    nextVersion: number,
    transcript: string
  ): Promise<DraftSelfManual> {
    await new Promise((r) => setTimeout(r, 60));
    const vars = chart.variables;
    const openCenters =
      Array.from(chart.openCenters)
        .map((c) => CENTER_META[c].displayName)
        .join(", ") || "None";
    const definedChannels =
      chart.definedChannels.map((c) => `${c.id} ${c.name}`).join(", ") ||
      "Reflector openness (0 channels)";

    const userInsights = transcript
      .split("\n")
      .filter((l) => l.toUpperCase().startsWith("USER:"))
      .map((l) => l.slice(l.indexOf(":") + 1).trim())
      .filter(Boolean)
      .slice(-5);

    const turningPointsBlock =
      userInsights.length === 0
        ? "Honoring somatic clarity over external pressure."
        : userInsights.map((u, i) => `${i + 1}. Observed reflection: "${u.slice(0, 140)}"`).join("\n");

    const valueHierarchy = [
      `1. Verify decisions through ${chart.authority.name} timing and ${chart.hdType.strategy}.`,
      `2. Protect open-center sensitivity (${openCenters}) from borrowed urgency.`,
      `3. Honor ${vars.code} cognition: ${vars.topLeftDigestive.colorName} (${vars.topLeftDigestive.sensoryNote}) + ${vars.bottomLeftEnvironment.colorName}.`,
      `4. Express Profile ${chart.profile.code} (${chart.profile.name}) reliably through ${definedChannels}.`,
    ].join("\n");

    const principles = [
      `1. Pause before commitments triggered inside ${openCenters}.`,
      `2. Watch Awareness (${vars.topRightAwareness.colorName}) and Perspective (${vars.bottomRightPerspective.colorName}) drift under urgency.`,
      `3. Test recurring bets using 48–72 hour reversible experiments rather than impulsive all-or-nothing pivots.`,
    ].join("\n");

    const coreTension = `Navigating consistent expression (${definedChannels}) alongside open receptivity (${openCenters}), while staying anchored in ${vars.bottomRightPerspective.colorName} perspective.`;
    const operatingQuestions = [
      `- Did my ${chart.authority.name} authority settle after external urgency passed?`,
      `- What recurring emotional or energetic cost did I accept during past turning points?`,
      `- What concrete 72-hour observable signal would disconfirm my current assumption?`,
    ].join("\n");

    const fullMarkdown = [
      `# ${chart.input.name} Personal Self-Manual (V${nextVersion})`,
      "",
      "## Constitutional Baseline",
      `- **Type & Strategy**: ${chart.hdType.name} (${chart.hdType.strategy})`,
      `- **Inner Authority**: ${chart.authority.name}`,
      `- **Profile & Cross**: ${chart.profile.code} ${chart.profile.name} · ${chart.incarnationCross.name}`,
      `- **Variable Signature**: ${vars.code} — ${vars.topLeftDigestive.colorName} / ${vars.bottomLeftEnvironment.colorName}`,
      "",
      "## Recorded Interview Turning Points",
      turningPointsBlock,
      "",
      "## Value Hierarchy",
      valueHierarchy,
      "",
      "## Decision Principles",
      principles,
      "",
      "## Epistemic Framing",
      "Personal self-exploration scaffold derived deterministically from chart mechanics and interview notes; test every hypothesis in real experience.",
    ].join("\n");

    return {
      version: nextVersion,
      title: `${chart.input.name} Operating Manual V${nextVersion}`,
      valueHierarchy,
      decisionPrinciples: principles,
      coreTension,
      operatingQuestions,
      fullMarkdown,
    };
  },

  async distillResonanceProfile(params: {
    chart: CalculatedChart;
    progression: SecondaryProgressionResult | null;
    activeManual: SelfManualProfile | null;
    transcript: string;
  }): Promise<ResonanceDistilledDraft> {
    await new Promise((r) => setTimeout(r, 50));
    const { chart, progression, activeManual, transcript } = params;
    const vars = chart.variables;
    const channels =
      chart.definedChannels.map((c) => c.name).join(", ") || `${chart.hdType.name} lunar lens`;
    const openCenters =
      Array.from(chart.openCenters)
        .slice(0, 3)
        .map((c) => CENTER_META[c].displayName)
        .join(", ") || "clear balanced containment";

    const recentGoalHint = transcript
      .split("\n")
      .filter((l) => l.toUpperCase().startsWith("USER:"))
      .pop()
      ?.replace(/^user:/i, "")
      .trim()
      .slice(0, 110);

    const manualLine = activeManual?.valueHierarchy.split("\n")[0]?.slice(0, 110);
    const progNote = progression?.progressedCompletedChannels[0]
      ? ` (Progressed bridge ${progression.progressedCompletedChannels[0].id} ${progression.progressedCompletedChannels[0].name})`
      : "";

    let goals = `Embodying ${chart.incarnationCross.name} (${chart.incarnationCross.quarter}) through ${chart.hdType.strategy}${progNote}.`;
    if (manualLine) goals += ` Focus: ${manualLine}`;
    else if (recentGoalHint) goals += ` Inquiry: ${recentGoalHint}`;

    return {
      locationCity: chart.input.placeLabel || "",
      goalsAndDreams: goals,
      energeticOffering: `${chart.hdType.name} (${chart.profile.code} · ${vars.code}) offering via ${channels} and ${vars.topRightAwareness.colorName} awareness.`,
      seekingSupport: `Grounded exchange and clear reflection around undefined ${openCenters} (${vars.bottomLeftEnvironment.colorName} environments).`,
    };
  },
};
