import type { OpportunityItem } from "../types/models";
import type { CalculatedChart } from "./hdModels";

export const OpportunityEngine = {
  seedFromChart(chart: CalculatedChart): OpportunityItem[] {
    const now = Date.now();
    const topChannel = chart.definedChannels[0]?.id ? `${chart.definedChannels[0].id} ${chart.definedChannels[0].name}` : chart.hdType.name;
    const pSun = chart.personalityActivations.find((a) => a.body === "SUN")!;
    const craftAngle = `${chart.profile.code} ${chart.profile.name} · Gate ${pSun.sub.gate}.${pSun.sub.line}`;

    const items: Array<{
      id: string;
      title: string;
      category: string;
      targetEntity: string;
      signalSummary: string;
      problemGap: string;
      lev: number;
      acc: number;
      aln: number;
      opt: number;
      positioning: string;
    }> = [
      {
        id: `opp_${now}_1`,
        title: `Advisory Synthesis via ${topChannel}`,
        category: "Strategic Advisory",
        targetEntity: "Founders & Product Teams",
        signalSummary: `${chart.hdType.name} pattern recognition anchored in ${craftAngle}.`,
        problemGap: "Teams stall from misaligned decision authority and unvalidated scope promises.",
        lev: 86,
        acc: 78,
        aln: 91,
        opt: 82,
        positioning: `I help small technical teams clarify decision cadence using ${topChannel} without adding operational bloat.`,
      },
      {
        id: `opp_${now}_2`,
        title: "Empirical Self-Manual & Research Pod",
        category: "Co-Research",
        targetEntity: "Resonance Network Pod",
        signalSummary: `Aligned with ${chart.incarnationCross.name}.`,
        problemGap: "Reflective communities lack structured prediction logs and empirical follow-through.",
        lev: 80,
        acc: 88,
        aln: 94,
        opt: 79,
        positioning: `Open to co-leading a 4-week Science Lab trial applying ${chart.authority.name} to real milestones.`,
      },
    ];

    return items.map((x) => {
      const composite = Math.round(x.lev * 0.3 + x.acc * 0.25 + x.aln * 0.3 + x.opt * 0.15);
      const tier = composite >= 85 ? "High-Conviction Apex" : composite >= 72 ? "Strong Leverage" : "Exploratory Seed";
      return {
        id: x.id,
        title: x.title,
        category: x.category,
        targetEntity: x.targetEntity,
        signalSummary: x.signalSummary,
        problemGap: x.problemGap,
        leverageScore: x.lev,
        accessScore: x.acc,
        alignmentScore: x.aln,
        optionalityScore: x.opt,
        compositeScore: composite,
        tierLabel: tier,
        positioningStatement: x.positioning,
        emailDraft: `Subject: Exploring ${x.title}\n\nHi,\n\nI noticed ${x.problemGap.toLowerCase()} My background in ${craftAngle} translates directly here: ${x.positioning}\n\nWould you be open to a brief 15-minute exchange?\n\nBest,\n${chart.input.name}`,
        dmDraft: `Hey — ${x.positioning} Open to comparing notes this week?`,
        introDraft: `If you know someone leading ${x.targetEntity}, could you connect us around ${x.title}?`,
        stage: "DISCOVERED",
        createdAtMs: now,
      };
    });
  },

  createCustomOpportunity(params: {
    title: string;
    category: string;
    targetEntity: string;
    signalSummary: string;
    problemGap: string;
    leverageScore: number;
    accessScore: number;
    alignmentScore: number;
    optionalityScore: number;
    senderName: string;
  }): OpportunityItem {
    const now = Date.now();
    const composite = Math.round(
      params.leverageScore * 0.3 +
        params.accessScore * 0.25 +
        params.alignmentScore * 0.3 +
        params.optionalityScore * 0.15
    );
    const tier = composite >= 85 ? "High-Conviction Apex" : composite >= 72 ? "Strong Leverage" : "Exploratory Seed";
    const positioning = `${params.signalSummary.trim()} solving ${params.problemGap.trim()}`;
    return {
      id: `opp_${now}_${Math.floor(Math.random() * 10000)}`,
      title: params.title.trim(),
      category: params.category.trim() || "Strategic",
      targetEntity: params.targetEntity.trim() || "Partner",
      signalSummary: params.signalSummary.trim(),
      problemGap: params.problemGap.trim(),
      leverageScore: params.leverageScore,
      accessScore: params.accessScore,
      alignmentScore: params.alignmentScore,
      optionalityScore: params.optionalityScore,
      compositeScore: composite,
      tierLabel: tier,
      positioningStatement: positioning,
      emailDraft: `Subject: ${params.title.trim()}\n\nHello ${params.targetEntity.trim() || "there"},\n\nI observed ${params.problemGap.trim()}. ${params.signalSummary.trim()}\n\nBest,\n${params.senderName}`,
      dmDraft: `Hi — noticed ${params.problemGap.trim()}. ${params.signalSummary.trim()} Would love to trade notes.`,
      introDraft: `Warm intro request for ${params.targetEntity.trim()}: ${params.title.trim()} (${positioning}).`,
      stage: "DISCOVERED",
      createdAtMs: now,
    };
  },
};
