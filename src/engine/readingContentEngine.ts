import {
  CENTER_META,
  DEEP_MAP_META,
  PLANET_META,
  QUESTION_LENS_META,
  TOPIC_FOCUS_META,
  type CenterId,
  type DeepMapKind,
  type QuestionLensKind,
  type TopicFocusKind,
} from "../types/models";
import type { CalculatedChart } from "./hdModels";
import { LineMechanicsEngine } from "./lineMechanicsEngine";

export interface ReadingSection {
  title: string;
  body: string;
}

export interface ChannelDetailExplanation {
  id: string;
  title: string;
  circuit: string;
  embodiedExpression: string;
  misusePattern: string;
  realLifePractice: string;
}

export interface StructuredReadingResult {
  headline: string;
  introSummary: string;
  sections: ReadingSection[];
  channelDetails: ChannelDetailExplanation[];
}

export const ReadingContentEngine = {
  buildDeepMapReading(chart: CalculatedChart, kind: DeepMapKind): StructuredReadingResult {
    const meta = DEEP_MAP_META[kind];
    const pSun = chart.personalityActivations.find((a) => a.body === "SUN")!;
    const openLabels = Array.from(chart.openCenters).map((c) => CENTER_META[c].displayName);
    const channelDetails = chart.definedChannels.map((dc) => ({
      id: dc.id,
      title: `${dc.id} ${dc.name}`,
      circuit: dc.circuit,
      embodiedExpression: `${dc.spec.keynote}. Connects ${CENTER_META[dc.spec.centerA].displayName} ↔ ${CENTER_META[dc.spec.centerB].displayName} cleanly (${dc.personalityCount}P / ${dc.designCount}D activations).`,
      misusePattern: `Forcing ${dc.spec.name} out of mental impatience rather than honoring your ${chart.hdType.strategy}.`,
      realLifePractice: `Observe when ${dc.id} feels effortless vs strained; let ${chart.authority.name} confirm timing before committing.`,
    }));

    const sections: ReadingSection[] = [];
    const findAst = (id: string) => chart.asteroidPersonality.find((a) => a.id === id);
    const activeStarConjunctions = chart.fixedStarsPersonality.filter((s) => s.conjunctions.length > 0);

    if (kind === "BODY") {
      const chiron = findAst("CHIRON");
      const ceres = findAst("CERES");
      const bml = findAst("BML_MEAN");
      sections.push(
        {
          title: `1. Decision Protocol — ${chart.authority.name}`,
          body: `${chart.authority.summary} Strategy: ${chart.hdType.strategy}. Signature of correctness: ${chart.hdType.signature}; stress alarm: ${chart.hdType.notSelfTheme}.`,
        },
        {
          title: `2. PHS Brain & Environment (${chart.variables.code})`,
          body: `Determination: ${chart.variables.topLeftDigestive.colorName} (Tone ${chart.variables.topLeftDigestive.toneNumber}). Environment: ${chart.variables.bottomLeftEnvironment.colorName}. ${chart.variables.healthAndPhsBrief}`,
        },
        {
          title: `3. Open-Center Deconditioning Audit (${openLabels.length} Open)`,
          body: chart.openCenterPressureNotes.map(([, n]) => `• ${n}`).join("\n") || "All 9 Centers defined — stable internal aura boundary.",
        },
        {
          title: "4. Somatic Asteroids: Chiron, Ceres & Black Moon Lilith",
          body: [chiron, ceres, bml]
            .filter(Boolean)
            .map((a) => `• ${a!.symbol} ${a!.name} (${a!.zodiacFormatted} · Gate ${a!.sub.gate}.${a!.sub.line} ${a!.gateName}): ${a!.natalGuidance}`)
            .join("\n") || "Somatic asteroids calculated via Swiss Ephemeris.",
        }
      );
    } else if (kind === "TALENT") {
      const pallas = findAst("PALLAS");
      const vesta = findAst("VESTA");
      const psyche = findAst("PSYCHE");
      sections.push(
        {
          title: `1. Profile & Role Signature (${chart.profile.code} ${chart.profile.name})`,
          body: chart.profile.summary,
        },
        {
          title: `2. Conscious Sun Mastery (Gate ${pSun.sub.gate}.${pSun.sub.line})`,
          body: `${LineMechanicsEngine.lineForGate(pSun.sub.gate, pSun.sub.line).title}: ${LineMechanicsEngine.lineForGate(pSun.sub.gate, pSun.sub.line).exaltedNote}`,
        },
        {
          title: "3. Bridging & Hanging Potential",
          body:
            chart.definition.bridgingGates.length > 0
              ? `${chart.definition.label} bridges naturally via Gates ${chart.definition.bridgingGates.join(", ")}. Notice where external collaboration sparks new flow without mistaking borrowed fuel for permanent ownership.`
              : `${chart.definition.label} (${chart.definedChannels.length} channels) generates self-contained reliability across your defined centers.`,
        },
        {
          title: "4. Craft & Genius Asteroids (Pallas, Vesta, Psyche)",
          body: [pallas, vesta, psyche]
            .filter(Boolean)
            .map((a) => `• ${a!.symbol} ${a!.name} (Gate ${a!.sub.gate}.${a!.sub.line} ${a!.gateName} · ${a!.centerName}): ${a!.gatePositionExplanation}`)
            .join("\n"),
        }
      );
    } else if (kind === "WEALTH") {
      const hasEgo = chart.definedCenters.has("EGO");
      const hasSacral = chart.definedCenters.has("SACRAL");
      sections.push(
        {
          title: "1. Value Promise Calibration",
          body: hasEgo
            ? "With a Defined Heart/Ego, honor only explicit agreements your willpower genuinely stands behind; pricing reflects tangible delivery capacity."
            : "With an Undefined Heart/Ego, never discount your worth or over-promise out of insecurity. Clear written scopes protect your rest and confidence.",
        },
        {
          title: "2. Sustainable Output Cadence",
          body: hasSacral
            ? "Defined Sacral thrives in focused sprints fueled by genuine gut excitement; frustration signals an unaligned commitment or over-complicated scope."
            : "Non-Sacral design converts wisdom, strategic direction, and synthesis into value—protect unscheduled recovery blocks rather than competing on raw hours.",
        },
        {
          title: "3. Commercial Delivery Channels",
          body:
            chart.definedChannels.map((c) => `• ${c.id} ${c.name}: ${c.spec.keynote}`).join("\n") ||
            "Open-channel Reflector lens: monetize environmental curation, clarity consulting, and mirror evaluation over monthly cycles.",
        }
      );
    } else if (kind === "RELATIONSHIP") {
      const juno = findAst("JUNO");
      const eros = findAst("EROS");
      sections.push(
        {
          title: `1. Aura Mechanics (${chart.hdType.name})`,
          body: chart.hdType.auraSummary,
        },
        {
          title: "2. Emotional & Intuitive Boundaries",
          body: chart.definedCenters.has("SOLAR_PLEXUS")
            ? "Defined Solar Plexus radiates an emotional wave into partners; communicate honestly when riding low waves so others don't take weather personally."
            : "Open Solar Plexus amplifies others' moods—distinguish a partner's wave from your own calm baseline before making big relational promises.",
        },
        {
          title: "3. Definition & Independence",
          body: `${chart.definition.label}: ${chart.definition.componentCount <= 1 ? "self-contained internal bridge; partnerships work best out of choice rather than urgent completion." : `independent energetic islands linked cleanly through bridging Gates (${chart.definition.bridgingGates.join(", ")}) and regular solo decompression.`}`,
        },
        {
          title: "4. Bonding Asteroids (Juno & Eros HD Gates)",
          body: [juno, eros]
            .filter(Boolean)
            .map((a) => `• ${a!.symbol} ${a!.name} (${a!.zodiacFormatted} · Gate ${a!.sub.gate}.${a!.sub.line} ${a!.gateName}): ${a!.natalGuidance}`)
            .join("\n"),
        }
      );
    } else if (kind === "MISSION") {
      const eris = findAst("ERIS");
      const starLines = activeStarConjunctions.slice(0, 4).map(
        (s) =>
          `• ★ ${s.name} (${s.groupLabel}) in Gate ${s.sub.gate}.${s.sub.line} (${s.gateName}) ☌ ${s.conjunctions[0].bodyName} (${s.conjunctions[0].orbDeg.toFixed(1)}°): ${s.natalGuidance}`
      );
      sections.push(
        {
          title: `1. Incarnation Cross — ${chart.incarnationCross.name}`,
          body: chart.incarnationCross.summary,
        },
        {
          title: `2. ${chart.incarnationCross.quarter}`,
          body: `Angle: ${chart.incarnationCross.angle}. Core Gates: ${chart.incarnationCross.gates.join(" · ")}. Your Cross activates organically when choices come from ${chart.authority.name} rather than forced ambition.`,
        },
        {
          title: "3. Right-Mind vs Passenger Perspective",
          body: `Awareness Motivation: ${chart.variables.topRightAwareness.colorName} | Perspective: ${chart.variables.bottomRightPerspective.colorName}.`,
        },
        {
          title: `4. Fixed Star Alignments & Deep-Space Gates (${activeStarConjunctions.length} Parans)`,
          body:
            starLines.length > 0
              ? starLines.join("\n") + (eris ? `\n• ${eris.symbol} Eris in Gate ${eris.sub.gate}.${eris.sub.line} (${eris.gateName}): ${eris.natalGuidance}` : "")
              : `No tight fixed-star conjunctions within 2.2° of natal planets; Galactic Center anchor sits in Gate ${findAst("IXION")?.sub.gate ?? chart.fixedStarsPersonality[0]?.sub.gate ?? 11}.`,
        }
      );
    } else {
      sections.push({
        title: `Defined Channels Overview (${chart.definedChannels.length})`,
        body:
          chart.definedChannels.length > 0
            ? `Your BodyGraph anchors ${chart.definedCenters.size} defined centers through ${chart.definedChannels.length} electromagnetic highway(s).`
            : "No defined channels — Reflector openness samples every channel temporarily via transits and company.",
      });
    }

    return {
      headline: `${meta.title} — ${chart.input.name}`,
      introSummary: meta.subtitle,
      sections,
      channelDetails,
    };
  },

  buildQuestionLensReading(chart: CalculatedChart, lens: QuestionLensKind): StructuredReadingResult {
    const meta = QUESTION_LENS_META[lens];
    const sections: ReadingSection[] = [];

    if (lens === "COMPREHENSIVE") {
      sections.push(
        { title: "Q1. How should I enter major decisions?", body: `${chart.authority.name} — ${chart.authority.summary} Strategy: ${chart.hdType.strategy}.` },
        { title: "Q2. What is my optimal daily action rhythm?", body: `${chart.hdType.name} aura: ${chart.hdType.auraSummary} Profile ${chart.profile.code} (${chart.profile.name}).` },
        { title: "Q3. Where does reliable vitality come from?", body: `Defined Centers (${Array.from(chart.definedCenters).map((c) => CENTER_META[c].displayName).join(", ") || "None — lunar Reflector"}). Defined Channels: ${chart.definedChannels.map((c) => c.id).join(", ") || "Sampling open graph"}.` },
        { title: "Q4. What mental conditioning traps cost me most?", body: chart.openCenterPressureNotes.slice(0, 3).map(([, n]) => `• ${n}`).join("\n") || "Monitor fixed rigid habits in a fully defined graph." },
        { title: "Q5. What surroundings & pacing bring flow?", body: `${chart.variables.bottomLeftEnvironment.colorName} | Cognitive focus: ${chart.variables.topRightAwareness.colorName}.` }
      );
    } else if (lens === "WORK_DIRECTION") {
      sections.push(
        { title: "Motor & Work Engine", body: `${chart.hdType.name}: ${chart.definedCenters.has("SACRAL") ? "Built for responsive building when work genuinely lights up the gut." : "Designed for high-leverage guidance, initiation bursts, or discernment rather than uninvited grind."}` },
        { title: "Split & Collaboration Bridges", body: chart.definition.bridgingGates.length > 0 ? `Your ${chart.definition.label} connects rapidly in teams holding Gates ${chart.definition.bridgingGates.join(", ")}.` : `${chart.definition.label}: autonomous clarity in solo or small teams.` },
        { title: "Optimal Physical Environment", body: `${chart.variables.bottomLeftEnvironment.colorName} — ${chart.variables.bottomLeftEnvironment.mindCognitiveFocus}` }
      );
    } else if (lens === "ENTREPRENEURSHIP") {
      sections.push(
        { title: "Starting vs Sustaining", body: `${chart.hdType.strategy}. Avoid forcing launches out of Not-Self (${chart.hdType.notSelfTheme}).` },
        { title: "Pricing & Willpower", body: chart.definedCenters.has("EGO") ? "Lead with measurable deliverables you are excited to back." : "Use transparent, pre-scoped tiers so you never underprice or over-commit energy." },
        { title: "Iteration Style (Profile Line)", body: `Profile ${chart.profile.code}: ${chart.profile.summary}` }
      );
    } else {
      sections.push(
        { title: "Emotional Timing & Space", body: chart.definedCenters.has("SOLAR_PLEXUS") ? "Respect wave highs and lows before heavy relationship verdicts." : "Protect regular alone time to discern your authentic feelings from a partner's storm." },
        { title: "Open Spleen vs Attachment", body: chart.definedCenters.has("SPLEEN") ? "Defined Spleen gives sharp immediate intuition about trust and health." : "Open Spleen can linger in uncomfortable dynamics out of familiarity—check body ease regularly." },
        { title: "Connection Channels", body: chart.definedChannels.map((c) => `${c.id} ${c.name}`).join(" · ") || "Reflector relational mirror." }
      );
    }

    return {
      headline: `${meta.title} — ${chart.input.name}`,
      introSummary: meta.subtitle,
      sections,
      channelDetails: [],
    };
  },

  buildTopicFocusReading(chart: CalculatedChart, topic: TopicFocusKind): StructuredReadingResult {
    const meta = TOPIC_FOCUS_META[topic];
    const focusCenter: CenterId =
      topic === "EMOTION"
        ? "SOLAR_PLEXUS"
        : topic === "INTUITION"
        ? "SPLEEN"
        : topic === "VOICE"
        ? "THROAT"
        : topic === "IDENTITY"
        ? "G"
        : topic === "DRIVE"
        ? "SACRAL"
        : topic === "DECISION"
        ? "HEAD"
        : "G";

    const centerDefined = chart.definedCenters.has(focusCenter);
    const relevantGates = chart.activatedGateSummaries.filter((g) => g.meta.center === focusCenter);
    const centerName = CENTER_META[focusCenter].displayName;

    const sections: ReadingSection[] = [
      {
        title: `${meta.title} Lens`,
        body: `${chart.input.name} (${chart.hdType.name} · ${chart.authority.name} · Profile ${chart.profile.code}).`,
      },
      {
        title: `${centerName} Center State: ${centerDefined ? "Defined (Consistent Broadcast)" : "Open (Receptive Wisdom)"}`,
        body:
          relevantGates.length > 0
            ? relevantGates.map((g) => `• Gate ${g.gate} (${g.meta.name}): ${g.meta.summary}`).join("\n")
            : `No direct activations inside ${centerName}; you sample and become wise about ${centerName.toLowerCase()} themes through people and transits.`,
      },
      {
        title: "Practical Experiment Prompt",
        body: `Track how ${meta.title.toLowerCase()} shifts over the next 7 days whenever you pause and defer to ${chart.authority.name}.`,
      },
    ];

    return {
      headline: `${meta.title} — ${chart.input.name}`,
      introSummary: `Focused mechanics breakdown for ${meta.title}.`,
      sections,
      channelDetails: [],
    };
  },

  summarizeCalculatedChart(chart: CalculatedChart): string {
    return `${chart.input.name} · ${chart.hdType.name} · ${chart.authority.name} · Profile ${chart.profile.code} · ${chart.definition.label} · ${chart.incarnationCross.name}`;
  },
};
