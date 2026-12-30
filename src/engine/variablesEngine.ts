import type { PlanetaryActivation, VariableArrow, VariablesProfile } from "./hdModels";

const COLOR_DETERMINATION = [
  "Appetite (Consecutive / Alternation)",
  "Taste (Open / Closed)",
  "Thirst (Hot / Cold)",
  "Touch (Calm / Nervous)",
  "Sound (High / Low)",
  "Light (Direct / Indirect)",
];

const COLOR_ENVIRONMENT = [
  "Caves (Selective / Blending)",
  "Markets (Internal / External)",
  "Kitchens (Wet / Dry)",
  "Mountains (Active / Passive)",
  "Valleys (Narrow / Wide)",
  "Shores (Natural / Artificial)",
];

const COLOR_AWARENESS = [
  "Fear (Communalist / Separatist)",
  "Hope (Theist / Anti-Theist)",
  "Desire (Leader / Follower)",
  "Need (Master / Novice)",
  "Guilt (Conditioner / Conditioned)",
  "Innocence (Observer / Observed)",
];

const COLOR_PERSPECTIVE = [
  "Survival",
  "Possibility",
  "Power",
  "Wanting",
  "Probability",
  "Personal",
];

const TONE_SENSORY = [
  "Smell (Spline / Security)",
  "Taste (Uncertainty / Aesthetics)",
  "Outer Vision (Action / Design)",
  "Inner Vision (Meditation / Structural)",
  "Feeling (Judgment / Aura)",
  "Touch (Acceptance / Physical)",
];

function buildArrow(
  title: string,
  side: string,
  act: PlanetaryActivation,
  colorTable: string[]
): VariableArrow {
  const tone = act.sub.tone;
  const color = act.sub.color;
  const isLeft = tone <= 3;
  const orientation: "Left" | "Right" = isLeft ? "Left" : "Right";
  const prefix = side === "Design" ? "D" : "P";
  const shortCode = `${prefix}${isLeft ? "L" : "R"} (T${tone}·C${color})`;
  const colorName = colorTable[(color - 1 + 6) % 6];
  const sensory = TONE_SENSORY[(tone - 1 + 6) % 6];
  const cognitive = isLeft
    ? "Focused, strategic, sequential absorption; retains best through structured active engagement."
    : "Receptive, peripheral, panoramic absorption; absorbs everything effortlessly without straining focus.";

  return {
    shortCode,
    title,
    side,
    orientation,
    toneNumber: tone,
    colorNumber: color,
    colorName,
    sensoryNote: sensory,
    mindCognitiveFocus: cognitive,
  };
}

export const VariablesEngine = {
  compute(
    pSun: PlanetaryActivation,
    dSun: PlanetaryActivation,
    pNodes: PlanetaryActivation,
    dNodes: PlanetaryActivation
  ): VariablesProfile {
    const topLeft = buildArrow("Digestion / Determination (Brain)", "Design", dSun, COLOR_DETERMINATION);
    const bottomLeft = buildArrow("Environment (Body Alignment)", "Design", dNodes, COLOR_ENVIRONMENT);
    const topRight = buildArrow("Awareness / Motivation (Mind)", "Personality", pSun, COLOR_AWARENESS);
    const bottomRight = buildArrow("Perspective / View (Sight)", "Personality", pNodes, COLOR_PERSPECTIVE);

    const code = `${topLeft.orientation[0]}${bottomLeft.orientation[0]} / ${topRight.orientation[0]}${bottomRight.orientation[0]}`;
    const healthBrief =
      `Educational & Self-Experimentation Note (Non-Medical): In PHS mechanics, ` +
      `Determination (${topLeft.colorName}, Tone ${topLeft.toneNumber} · ${topLeft.sensoryNote}) explores how your ` +
      `body settles around sensory surroundings, while Environment (${bottomLeft.colorName}) notes physical spaces ` +
      `where resistance lowers. Use only as personal journaling prompts alongside Inner Authority—never as medical or nutritional advice.`;

    return {
      code,
      topLeftDigestive: topLeft,
      bottomLeftEnvironment: bottomLeft,
      topRightAwareness: topRight,
      bottomRightPerspective: bottomRight,
      healthAndPhsBrief: healthBrief,
    };
  },
};
