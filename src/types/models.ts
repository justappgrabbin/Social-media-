export type PlanetBodyId =
  | "SUN"
  | "EARTH"
  | "NORTH_NODE"
  | "SOUTH_NODE"
  | "MOON"
  | "MERCURY"
  | "VENUS"
  | "MARS"
  | "JUPITER"
  | "SATURN"
  | "URANUS"
  | "NEPTUNE"
  | "PLUTO";

export const PLANET_BODIES: readonly PlanetBodyId[] = [
  "SUN",
  "EARTH",
  "NORTH_NODE",
  "SOUTH_NODE",
  "MOON",
  "MERCURY",
  "VENUS",
  "MARS",
  "JUPITER",
  "SATURN",
  "URANUS",
  "NEPTUNE",
  "PLUTO",
] as const;

export const PLANET_META: Record<PlanetBodyId, { key: string; symbol: string; displayName: string }> = {
  SUN: { key: "sun", symbol: "☉", displayName: "Sun" },
  EARTH: { key: "earth", symbol: "⊕", displayName: "Earth" },
  NORTH_NODE: { key: "north_node", symbol: "☊", displayName: "North Node" },
  SOUTH_NODE: { key: "south_node", symbol: "☋", displayName: "South Node" },
  MOON: { key: "moon", symbol: "☽", displayName: "Moon" },
  MERCURY: { key: "mercury", symbol: "☿", displayName: "Mercury" },
  VENUS: { key: "venus", symbol: "♀", displayName: "Venus" },
  MARS: { key: "mars", symbol: "♂", displayName: "Mars" },
  JUPITER: { key: "jupiter", symbol: "♃", displayName: "Jupiter" },
  SATURN: { key: "saturn", symbol: "♄", displayName: "Saturn" },
  URANUS: { key: "uranus", symbol: "♅", displayName: "Uranus" },
  NEPTUNE: { key: "neptune", symbol: "♆", displayName: "Neptune" },
  PLUTO: { key: "pluto", symbol: "♇", displayName: "Pluto" },
};

export type CenterId =
  | "HEAD"
  | "AJNA"
  | "THROAT"
  | "G"
  | "EGO"
  | "SPLEEN"
  | "SOLAR_PLEXUS"
  | "SACRAL"
  | "ROOT";

export const ALL_CENTER_IDS: readonly CenterId[] = [
  "HEAD",
  "AJNA",
  "THROAT",
  "G",
  "EGO",
  "SPLEEN",
  "SOLAR_PLEXUS",
  "SACRAL",
  "ROOT",
] as const;

export const CENTER_META: Record<CenterId, { id: string; displayName: string }> = {
  HEAD: { id: "head", displayName: "Head" },
  AJNA: { id: "ajna", displayName: "Ajna" },
  THROAT: { id: "throat", displayName: "Throat" },
  G: { id: "g", displayName: "G Center" },
  EGO: { id: "ego", displayName: "Heart / Ego" },
  SPLEEN: { id: "spleen", displayName: "Spleen" },
  SOLAR_PLEXUS: { id: "solar_plexus", displayName: "Solar Plexus" },
  SACRAL: { id: "sacral", displayName: "Sacral" },
  ROOT: { id: "root", displayName: "Root" },
};

export type ZodiacFrame = "tropical" | "draconicMean" | "draconicTrue" | "siderealFagan";

export const ALL_ZODIAC_FRAMES: readonly ZodiacFrame[] = [
  "tropical",
  "draconicMean",
  "draconicTrue",
  "siderealFagan",
] as const;

export const ZODIAC_FRAME_META: Record<
  ZodiacFrame,
  {
    wireKey: ZodiacFrame;
    label: string;
    shortLabel: string;
    roleTitle: string;
    roleSubtitle: string;
  }
> = {
  tropical: {
    wireKey: "tropical",
    label: "Tropical (Base Body)",
    shortLabel: "Tropical",
    roleTitle: "Standard Seasonal Synthesis",
    roleSubtitle: "Seasonal ecliptic baseline anchored to the vernal equinox; canonical Human Design foundation.",
  },
  draconicMean: {
    wireKey: "draconicMean",
    label: "Draconic Mean (Individuality)",
    shortLabel: "Drac. Mean",
    roleTitle: "Inner Individuality / Soul Layer",
    roleSubtitle: "Relocates longitudes relative to the Moon's Mean North Node; tracks deeper individual essence beneath social persona.",
  },
  draconicTrue: {
    wireKey: "draconicTrue",
    label: "Draconic True (Ego)",
    shortLabel: "Drac. True",
    roleTitle: "Ego & Immediate Instinct Layer",
    roleSubtitle: "Relocates longitudes relative to the osculating True North Node; tracks real-time personal desire and boundary instinct.",
  },
  siderealFagan: {
    wireKey: "siderealFagan",
    label: "Fagan Sidereal (Mind)",
    shortLabel: "Sidereal",
    roleTitle: "Intellectual & Conceptual Frame",
    roleSubtitle: "Subtracts astronomical Fagan-Bradley ayanamsa precession (~24°+); maps stellar mental wiring and study focus.",
  },
};

export type NodeCalculationMode = "TRUE" | "MEAN";

export function nodeModeWire(mode: NodeCalculationMode): "true" | "mean" {
  return mode === "MEAN" ? "mean" : "true";
}

export function nodeModeFromWire(raw?: string | null): NodeCalculationMode {
  return raw === "mean" ? "MEAN" : "TRUE";
}

export type ExperimentVerdict = "observing" | "supported" | "refuted" | "inconclusive";

export const EXPERIMENT_VERDICT_META: Record<ExperimentVerdict, string> = {
  observing: "Observing",
  supported: "Supported",
  refuted: "Refuted",
  inconclusive: "Inconclusive",
};

export type DeepMapKind = "BODY" | "TALENT" | "WEALTH" | "RELATIONSHIP" | "MISSION" | "CHANNELS";

export const ALL_DEEP_MAP_KINDS: readonly DeepMapKind[] = [
  "BODY",
  "TALENT",
  "WEALTH",
  "RELATIONSHIP",
  "MISSION",
  "CHANNELS",
] as const;

export const DEEP_MAP_META: Record<
  DeepMapKind,
  { wireKey: string; title: string; subtitle: string }
> = {
  BODY: {
    wireKey: "body",
    title: "Body & Stress Rhythm",
    subtitle: "How your body enters commitments, verifies via Inner Authority, and resets under open-center pressure.",
  },
  TALENT: {
    wireKey: "talent",
    title: "Talent & Craft",
    subtitle: "How Profile lines mature innate gates and channels into repeatable signature mastery.",
  },
  WEALTH: {
    wireKey: "wealth",
    title: "Wealth & Value Delivery",
    subtitle: "How value creation, promise boundaries, and right-channel delivery turn capacity into sustainable income.",
  },
  RELATIONSHIP: {
    wireKey: "relationship",
    title: "Relationship Dynamics",
    subtitle: "How your aura meets others, emotional & open-center boundaries, and network alignment.",
  },
  MISSION: {
    wireKey: "mission",
    title: "Life Mission & Cross",
    subtitle: "How your Incarnation Cross unfolds naturally through aligned decisions rather than forced labels.",
  },
  CHANNELS: {
    wireKey: "channels",
    title: "Defined Channels",
    subtitle: "Complete structural view of every full channel, embodied expression, common misuse, and real-life practice.",
  },
};

export type QuestionLensKind =
  | "COMPREHENSIVE"
  | "WORK_DIRECTION"
  | "ENTREPRENEURSHIP"
  | "INTIMATE_RELATIONSHIPS";

export const ALL_QUESTION_LENS_KINDS: readonly QuestionLensKind[] = [
  "COMPREHENSIVE",
  "WORK_DIRECTION",
  "ENTREPRENEURSHIP",
  "INTIMATE_RELATIONSHIPS",
] as const;

export const QUESTION_LENS_META: Record<QuestionLensKind, { title: string; subtitle: string }> = {
  COMPREHENSIVE: {
    title: "Comprehensive 5-Question Reading",
    subtitle: "Airtight whole-chart lens across Decision, Action Rhythm, Energy, Conditioning Traps, and Environment.",
  },
  WORK_DIRECTION: {
    title: "Work Direction & Environment",
    subtitle: "Motor capacity, communication pathway, split-bridge hunger, and team dynamics.",
  },
  ENTREPRENEURSHIP: {
    title: "Entrepreneurship & Building",
    subtitle: "Starting force vs pacing, Will/Heart pricing confidence, and sustainable iteration cadence.",
  },
  INTIMATE_RELATIONSHIPS: {
    title: "Intimate Relationships",
    subtitle: "Emotional wave timing, open Spleen retention habits, G-center identity shifts, and partner magnetism.",
  },
};

export type TopicFocusKind =
  | "OVERVIEW"
  | "GROWTH"
  | "CAREER"
  | "RELATIONSHIP"
  | "TALENT"
  | "DECISION"
  | "EMOTION"
  | "INTUITION"
  | "VOICE"
  | "IDENTITY"
  | "DRIVE"
  | "SPIRIT";

export const ALL_TOPIC_FOCUS_KINDS: readonly TopicFocusKind[] = [
  "OVERVIEW",
  "GROWTH",
  "CAREER",
  "RELATIONSHIP",
  "TALENT",
  "DECISION",
  "EMOTION",
  "INTUITION",
  "VOICE",
  "IDENTITY",
  "DRIVE",
  "SPIRIT",
] as const;

export const TOPIC_FOCUS_META: Record<TopicFocusKind, { title: string }> = {
  OVERVIEW: { title: "Whole-Chart Overview" },
  GROWTH: { title: "Inner Growth & Conditioning" },
  CAREER: { title: "Career & Craft Fit" },
  RELATIONSHIP: { title: "Connection & Boundaries" },
  TALENT: { title: "Innate Strengths" },
  DECISION: { title: "Decision & Pressure Audit" },
  EMOTION: { title: "Emotional Rhythm" },
  INTUITION: { title: "Body & Intuition Signals" },
  VOICE: { title: "Expression & Visibility" },
  IDENTITY: { title: "Identity & Direction" },
  DRIVE: { title: "Action & Pacing" },
  SPIRIT: { title: "Meaning & Quarter Theme" },
};

export type ConsultantMode = "CHART_READER" | "LIFE_COACH" | "MIMO_INTERVIEW" | "CHOICE_ASSISTANT";

export const CONSULTANT_MODE_META: Record<ConsultantMode, { label: string; subtitle: string }> = {
  CHART_READER: {
    label: "Chart & Multi-Frame",
    subtitle: "Strict 3-layer Human Design & Draconic/Sidereal/Boolean readings grounded in your active charts and Study Library PDFs.",
  },
  LIFE_COACH: {
    label: "Life Coach & Claims",
    subtitle: "Practical weekly coaching calibrated by your Inner Authority, Science Lab hit-rates, and testable behavioral claims.",
  },
  MIMO_INTERVIEW: {
    label: "Self-Manual Interview",
    subtitle: "Mimo-inspired documentary interview exploring turning points and real trade-offs to synthesize your Personal Self-Manual.",
  },
  CHOICE_ASSISTANT: {
    label: "Choice Assistant",
    subtitle: "Structural decision analysis combining your Inner Authority with your consented Self-Manual value hierarchy.",
  },
};

export type ThemePresetId = "celestial" | "venom" | "siren" | "prime" | "echo";

export const THEME_PRESETS: readonly {
  id: ThemePresetId;
  label: string;
  tagline: string;
  swatchHex: string;
}[] = [
  { id: "celestial", label: "Celestial", tagline: "Cosmic deep-space indigo", swatchHex: "#8B9DFF" },
  { id: "venom", label: "Venom", tagline: "Bio-obsidian & acid lime", swatchHex: "#9AE62E" },
  { id: "siren", label: "Siren", tagline: "Abyssal teal & coral glow", swatchHex: "#2DD4BF" },
  { id: "prime", label: "Prime", tagline: "Imperial obsidian & solar gold", swatchHex: "#FBBF24" },
  { id: "echo", label: "Echo", tagline: "Verdant jade & moss resonance", swatchHex: "#34D399" },
] as const;

export interface RecordTimestamp {
  seconds: number;
  nanoseconds: number;
}

export function nowRecordTimestamp(): RecordTimestamp {
  const ms = Date.now();
  return {
    seconds: Math.floor(ms / 1000),
    nanoseconds: (ms % 1000) * 1_000_000,
  };
}

export function compareRecordTimestamp(a?: RecordTimestamp | null, b?: RecordTimestamp | null): number {
  const as = a?.seconds ?? 0;
  const bs = b?.seconds ?? 0;
  if (as !== bs) return as - bs;
  return (a?.nanoseconds ?? 0) - (b?.nanoseconds ?? 0);
}

export interface SavedChart {
  id: string;
  userId: string;
  name: string;
  birthDate: string;
  birthTime: string;
  timezoneId: string;
  utcOffsetMinutes: number;
  uncertaintyMinutes: number;
  nodeMode: "true" | "mean";
  placeLabel?: string | null;
  latitudeDeg?: number | null;
  longitudeDeg?: number | null;
  primaryChart: boolean;
  createdAt?: RecordTimestamp | null;
  updatedAt?: RecordTimestamp | null;
}

export interface SelfExperimentEntry {
  id: string;
  userId: string;
  chartId: string;
  dayNumber: number;
  hypothesis: string;
  context: string;
  somaticSignal: string;
  actionTaken: string;
  outcome: string;
  verdict: ExperimentVerdict;
  createdAt?: RecordTimestamp | null;
  updatedAt?: RecordTimestamp | null;
}

export interface ConsultationMessage {
  id: string;
  userId: string;
  chartId: string;
  role: "user" | "model" | "assistant" | "system";
  content: string;
  mapContext?: string | null;
  createdAt?: RecordTimestamp | null;
}

export interface SelfManualProfile {
  id: string;
  userId: string;
  chartId: string;
  version: number;
  title: string;
  valueHierarchy: string;
  decisionPrinciples: string;
  coreTension: string;
  operatingQuestions: string;
  fullMarkdown: string;
  consentedForChoiceSupport: boolean;
  createdAt?: RecordTimestamp | null;
  updatedAt?: RecordTimestamp | null;
}

export type ResonanceLinkStatus = "proposed" | "accepted" | "declined" | "completed";

export const RESONANCE_LINK_STATUS_LABEL: Record<ResonanceLinkStatus, string> = {
  proposed: "Proposed",
  accepted: "Active Exchange",
  declined: "Declined",
  completed: "Completed",
};

export interface ResonanceBeacon {
  id: string;
  userId: string;
  displayName: string;
  hdType: string;
  authority: string;
  profileCode: string;
  incarnationCross: string;
  incarnationQuarter: string;
  definedCenters: string[];
  activatedGates: number[];
  sunEarthGateLines: string[];
  draconicMeanSunGate: number;
  draconicTrueSunGate: number;
  faganSunGate: number;
  locationCity: string;
  timezoneId: string;
  utcOffsetMinutes: number;
  goalsAndDreams: string;
  energeticOffering: string;
  seekingSupport: string;
  openForExchange: boolean;
  createdAt?: RecordTimestamp | null;
  updatedAt?: RecordTimestamp | null;
}

export interface ResonanceLink {
  id: string;
  fromUserId: string;
  toUserId: string;
  fromName: string;
  toName: string;
  memberUids: string[];
  resonanceScore: number;
  electromagneticChannels: string[];
  exchangeProposal: string;
  locationNote: string;
  status: ResonanceLinkStatus;
  createdAt?: RecordTimestamp | null;
  updatedAt?: RecordTimestamp | null;
}

export type ProvenanceEvidenceState =
  | "HYPOTHESIS"
  | "SYMBOLIC_INTERPRETATION"
  | "DIRECT_OBSERVATION"
  | "VERIFIED_RESULT";

export const PROVENANCE_META: Record<ProvenanceEvidenceState, { displayLabel: string; badgeHint: string }> = {
  HYPOTHESIS: { displayLabel: "Hypothesis", badgeHint: "Testable claim awaiting evidence" },
  SYMBOLIC_INTERPRETATION: { displayLabel: "Symbolic Reading", badgeHint: "Non-empirical astrological / HD synthesis" },
  DIRECT_OBSERVATION: { displayLabel: "Observed", badgeHint: "Direct personal observation logged" },
  VERIFIED_RESULT: { displayLabel: "Verified Result", badgeHint: "Repeatedly verified across trials" },
};

export type SocialReactionKind = "RESONATE" | "INSIGHT" | "SPARK" | "CELEBRATE";

export const SOCIAL_REACTION_META: Record<SocialReactionKind, { label: string; emoji: string }> = {
  RESONATE: { label: "Resonate", emoji: "♥" },
  INSIGHT: { label: "Insight", emoji: "💡" },
  SPARK: { label: "Spark", emoji: "🔥" },
  CELEBRATE: { label: "Celebrate", emoji: "🎉" },
};

export type PodRole = "owner" | "admin" | "member";

export type PodResourceKind = "EXPERIMENT" | "FINDING" | "RESOURCE" | "ENDEAVOR" | "OPEN_POSITION";

export const POD_RESOURCE_META: Record<PodResourceKind, string> = {
  EXPERIMENT: "Experiment",
  FINDING: "Finding",
  RESOURCE: "Resource",
  ENDEAVOR: "Endeavor",
  OPEN_POSITION: "Open Role",
};

export type MyLifeVaultLayer =
  | "philosophy"
  | "purpose"
  | "craft"
  | "health_energy"
  | "relationships"
  | "endeavors"
  | "shadow_conditioning"
  | "legacy";

export const MY_LIFE_LAYERS: readonly {
  wireKey: MyLifeVaultLayer;
  label: string;
  subtitle: string;
}[] = [
  { wireKey: "philosophy", label: "Philosophy", subtitle: "First principles & worldview" },
  { wireKey: "purpose", label: "Life Purpose", subtitle: "North star & Incarnation arc" },
  { wireKey: "craft", label: "Craft & Calling", subtitle: "Vocation, mastery & delivery" },
  { wireKey: "health_energy", label: "Body & PHS", subtitle: "Vitality, sleep, digestion & nervous system" },
  { wireKey: "relationships", label: "Relationships", subtitle: "Aura boundaries & key bonds" },
  { wireKey: "endeavors", label: "Active Endeavors", subtitle: "Current commitments & experiments" },
  { wireKey: "shadow_conditioning", label: "Open-Center Audits", subtitle: "Not-self conditioning patterns" },
  { wireKey: "legacy", label: "Legacy & Service", subtitle: "What endures across cycles" },
] as const;

export interface ResidentProfile {
  id: string;
  userId: string;
  displayName: string;
  hdType: string;
  authority: string;
  profileCode: string;
  incarnationCross: string;
  incarnationQuarter: string;
  definedCenters: string[];
  activatedGates: number[];
  sunEarthGateLines: string[];
  draconicMeanSunGate: number;
  draconicTrueSunGate: number;
  faganSunGate: number;
  locationCity: string;
  timezoneId: string;
  utcOffsetMinutes: number;
  interests: string[];
  skills: string[];
  goalsAndDreams: string;
  energeticOffering: string;
  seekingSupport: string;
  endeavors: string;
  discoverable: boolean;
  shareLocation: boolean;
  openForExchange: boolean;
  avatarBase64?: string | null;
  digitalTwinEnabled: boolean;
  digitalTwinName: string;
  digitalTwinAddress: string;
  createdAt?: RecordTimestamp | null;
  updatedAt?: RecordTimestamp | null;
}

export interface CloudPostRecord {
  id: string;
  authorId: string;
  authorName: string;
  authorBadge: string;
  authorAvatarBase64?: string | null;
  tag: string;
  bodyText: string;
  imageBase64?: string | null;
  visibility: "public" | "private";
  provenanceState: ProvenanceEvidenceState;
  reactionMap: Record<string, string>;
  commentCount: number;
  createdAt?: RecordTimestamp | null;
  updatedAt?: RecordTimestamp | null;
}

export interface CloudCommentRecord {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt?: RecordTimestamp | null;
}

export interface CloudStoryRecord {
  id: string;
  authorId: string;
  authorName: string;
  authorBadge: string;
  headline: string;
  bodyText: string;
  imageBase64?: string | null;
  ringSegments: number;
  visibility: "public" | "private";
  createdAt?: RecordTimestamp | null;
}

export interface ChannelMessageRecord {
  id: string;
  channelId: string;
  senderId: string;
  senderName: string;
  text: string;
  imageBase64?: string | null;
  createdAt?: RecordTimestamp | null;
}

export interface DmMessageRecord {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  text: string;
  imageBase64?: string | null;
  createdAt?: RecordTimestamp | null;
}

export interface PodRecord {
  id: string;
  ownerUid: string;
  name: string;
  purpose: string;
  focusDomain: string;
  visibility: "public" | "invite_only";
  neededSkills: string[];
  openPositions: string[];
  pentaGatesCovered: number[];
  memberUids: string[];
  createdAt?: RecordTimestamp | null;
  updatedAt?: RecordTimestamp | null;
}

export interface PodMemberRecord {
  id: string;
  uid: string;
  displayName: string;
  role: PodRole;
  hdType: string;
  skills: string[];
  activatedGates: number[];
  joinedAt?: RecordTimestamp | null;
}

export interface PodMessageRecord {
  id: string;
  podId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt?: RecordTimestamp | null;
}

export interface PodResourceRecord {
  id: string;
  podId: string;
  authorId: string;
  authorName: string;
  kind: PodResourceKind;
  title: string;
  summary: string;
  provenanceState: ProvenanceEvidenceState;
  createdAt?: RecordTimestamp | null;
}

export interface MyLifeVaultEntry {
  id: string;
  userId: string;
  layerKey: string;
  title: string;
  content: string;
  moodOrEnergy: string;
  tags: string[];
  sharedToCircle: boolean;
  createdAt?: RecordTimestamp | null;
  updatedAt?: RecordTimestamp | null;
}

export interface InAppNotification {
  id: string;
  recipientUid: string;
  fromUid: string;
  fromName: string;
  kind: string;
  title: string;
  body: string;
  targetId: string;
  read: boolean;
  createdAt?: RecordTimestamp | null;
}

export type ClaimOutcomeStatus = "pending" | "confirmed" | "partial" | "falsified";

export const CLAIM_OUTCOME_LABELS: Record<ClaimOutcomeStatus, string> = {
  pending: "Pending Test",
  confirmed: "Confirmed",
  partial: "Partial Match",
  falsified: "Falsified",
};

export type LabFrameCategory =
  | "tropical"
  | "draconicMean"
  | "draconicTrue"
  | "siderealFagan"
  | "progression"
  | "transit"
  | "lifeCoach"
  | "booleanSquare";

export const ALL_LAB_FRAME_CATEGORIES: readonly LabFrameCategory[] = [
  "tropical",
  "draconicMean",
  "draconicTrue",
  "siderealFagan",
  "progression",
  "transit",
  "lifeCoach",
  "booleanSquare",
] as const;

export const LAB_FRAME_LABELS: Record<LabFrameCategory, string> = {
  tropical: "Tropical",
  draconicMean: "Drac. Mean (Indiv.)",
  draconicTrue: "Drac. True (Ego)",
  siderealFagan: "Fagan Sidereal (Mind)",
  progression: "Progressions",
  transit: "Transits",
  lifeCoach: "Life Coach",
  booleanSquare: "Boolean / Magic Sq.",
};

export interface StudyReferenceDoc {
  id: string;
  title: string;
  mimeType: string;
  storedFileName?: string | null;
  textContent: string;
  byteSize: number;
  enabled: boolean;
  addedAtMs: number;
}

export interface ClaimTrial {
  id: string;
  chartId: string;
  frameCategory: LabFrameCategory;
  claimStatement: string;
  observableCriterion: string;
  confidencePct: number;
  status: ClaimOutcomeStatus;
  evidenceNotes: string;
  createdAtMs: number;
  resolvedAtMs?: number | null;
}

export interface FrameAccuracyRow {
  category: LabFrameCategory;
  total: number;
  resolved: number;
  confirmed: number;
  partial: number;
  falsified: number;
  weightedAccuracyPct: number | null;
}

export interface ScienceCalibrationSummary {
  totalClaims: number;
  resolvedClaims: number;
  overallAccuracyPct: number | null;
  avgConfidenceResolvedPct: number | null;
  perFrame: FrameAccuracyRow[];
}

export type OpportunityStage =
  | "DISCOVERED"
  | "POSITIONED"
  | "OUTREACH_SENT"
  | "IN_DIALOGUE"
  | "ACTIVE_WIN"
  | "ARCHIVED";

export const ALL_OPPORTUNITY_STAGES: readonly OpportunityStage[] = [
  "DISCOVERED",
  "POSITIONED",
  "OUTREACH_SENT",
  "IN_DIALOGUE",
  "ACTIVE_WIN",
  "ARCHIVED",
] as const;

export const OPPORTUNITY_STAGE_LABELS: Record<OpportunityStage, string> = {
  DISCOVERED: "Discovered",
  POSITIONED: "Positioned",
  OUTREACH_SENT: "Outreach Sent",
  IN_DIALOGUE: "In Dialogue",
  ACTIVE_WIN: "Active Win",
  ARCHIVED: "Archived",
};

export type OutreachChannel = "EMAIL" | "LINKEDIN_DM" | "WARM_INTRO";

export interface OpportunityItem {
  id: string;
  title: string;
  category: string;
  targetEntity: string;
  signalSummary: string;
  problemGap: string;
  leverageScore: number;
  accessScore: number;
  alignmentScore: number;
  optionalityScore: number;
  compositeScore: number;
  tierLabel: string;
  positioningStatement: string;
  emailDraft: string;
  dmDraft: string;
  introDraft: string;
  stage: OpportunityStage;
  createdAtMs: number;
}

export interface SocialStoryEntry {
  id: string;
  authorChartId: string;
  authorName: string;
  authorBadge: string;
  headline: string;
  bodyText: string;
  imageUri?: string | null;
  ringSegments: number;
  viewedByUser: boolean;
  createdAtMs: number;
}

export interface SocialCommentEntry {
  id: string;
  authorName: string;
  text: string;
  createdAtMs: number;
}

export interface SocialPostEntry {
  id: string;
  authorChartId: string;
  authorName: string;
  authorBadge: string;
  tag: string;
  bodyText: string;
  imageUri?: string | null;
  reactionCounts: Partial<Record<SocialReactionKind, number>>;
  userReaction?: SocialReactionKind | null;
  comments: SocialCommentEntry[];
  createdAtMs: number;
}

export interface SocialChatMessage {
  id: string;
  threadId: string;
  senderName: string;
  isMine: boolean;
  text: string;
  imageUri?: string | null;
  createdAtMs: number;
}

export interface LocalChartCircleMeta {
  chartId: string;
  locationCity: string;
  goalsAndDreams: string;
  energeticOffering: string;
  seekingSupport: string;
  openForExchange: boolean;
}

export type CultivationLayer =
  | "PHILOSOPHY_OS"
  | "CRISIS_OS"
  | "CAREER_OS"
  | "BUSINESS_OS"
  | "RELATIONSHIP_OS"
  | "BODY_OS";

export const CULTIVATION_LAYERS: readonly {
  id: CultivationLayer;
  layerNumber: number;
  title: string;
  tagline: string;
}[] = [
  { id: "PHILOSOPHY_OS", layerNumber: 1, title: "Philosophy", tagline: "Personal ontology & value hierarchy" },
  { id: "CRISIS_OS", layerNumber: 2, title: "Crisis Protocol", tagline: "Calm recovery when plans collapse" },
  { id: "CAREER_OS", layerNumber: 3, title: "Career & Craft", tagline: "Right-work design & skill compounding" },
  { id: "BUSINESS_OS", layerNumber: 4, title: "Business & Value", tagline: "Pricing, promise clarity & exchange" },
  { id: "RELATIONSHIP_OS", layerNumber: 5, title: "Relationships", tagline: "Emotional boundaries & deep trust" },
  { id: "BODY_OS", layerNumber: 6, title: "Body & Nervous System", tagline: "PHS digestion, environment & recovery" },
] as const;

export type EvidenceProgressionState = "HYPOTHESIS" | "PREDICTED" | "OBSERVED" | "CONFIRMED" | "CONTRADICTED";

export const EVIDENCE_STATE_META: Record<EvidenceProgressionState, { label: string }> = {
  HYPOTHESIS: { label: "Hypothesis" },
  PREDICTED: { label: "Predicted" },
  OBSERVED: { label: "Observed" },
  CONFIRMED: { label: "Confirmed" },
  CONTRADICTED: { label: "Contradicted" },
};

export function nextEvidenceState(state: EvidenceProgressionState): EvidenceProgressionState {
  switch (state) {
    case "HYPOTHESIS":
      return "PREDICTED";
    case "PREDICTED":
      return "OBSERVED";
    case "OBSERVED":
      return "CONFIRMED";
    case "CONFIRMED":
      return "CONTRADICTED";
    case "CONTRADICTED":
      return "HYPOTHESIS";
  }
}

export interface EmotionalWaveLogEntry {
  id: string;
  chartId: string;
  timestampMs: number;
  waveLevel: number;
  note: string;
  contextTag: string;
}

export interface ConditioningAuditEntry {
  id: string;
  chartId: string;
  timestampMs: number;
  centerName: string;
  triggerNote: string;
  bodyResponse: string;
  boundaryShift: string;
}

export interface PhsExperimentEntry {
  id: string;
  chartId: string;
  timestampMs: number;
  focusDomain: string;
  protocolNote: string;
  observedDigestiveOrFocusResponse: string;
}

export interface DecisionDeliberationRecord {
  id: string;
  chartId: string;
  createdAtMs: number;
  issueTitle: string;
  optionA: string;
  optionB: string;
  chosenDirection: string;
  reversibilityNote: string;
  outcomeStatus: string;
  outcomeNotes: string;
}

export interface CultivationProfile {
  northStar: string;
  quarterGoal: string;
  currentPattern: string;
  riskSignal: string;
  soundingBoard: string;
  enabled: boolean;
  initialLayer: number;
}

export interface CultivationTrialEntry {
  id: string;
  layer: CultivationLayer;
  optionA: string;
  optionB: string;
  outcomeNote: string;
  createdAtMs: number;
}

export interface DailyCheckInEntry {
  id: string;
  chartId: string;
  logDate: string;
  resonanceScore: number;
  moodScore: number;
  note: string;
  selectedTags: string[];
  updatedAtMs: number;
}

export interface EndeavorEntry {
  id: string;
  chartId: string;
  title: string;
  domain: string;
  purpose: string;
  nextAction: string;
  milestone: string;
  reviewDate: string;
  completed: boolean;
  createdAtMs: number;
}

export interface PlayableExperimentEntry {
  id: string;
  chartId: string;
  title: string;
  source: string;
  predictionStatement: string;
  optionA: string;
  optionB: string;
  targetOption: string;
  prompts: string[];
  rounds: number;
  choices: string[];
  status: string;
  observedProportion?: number | null;
  outcomeSummary: string;
  layerNumber?: number | null;
  createdAtMs: number;
}

export interface CultivationCycleEntry {
  id: string;
  chartId: string;
  triggerSource: string;
  layerNumber: number;
  status: string;
  rationale: string;
  predictionId?: string | null;
  createdAtMs: number;
}

export interface SageCoachSessionEntry {
  id: string;
  chartId: string;
  skillId: string;
  title: string;
  answers: string[];
  createdAtMs: number;
}

export interface StellarExperimentEntry {
  id: string;
  systemId: string;
  title: string;
  question: string;
  hypothesis: string;
  program: string;
  createdAtMs: number;
}

export interface StellarObservationEntry {
  id: string;
  experimentId: string;
  observationText: string;
  sourceLabel: string;
  createdAtMs: number;
}

export interface StellarFindingEntry {
  id: string;
  systemId: string;
  statement: string;
  evidenceState: EvidenceProgressionState;
  verificationNote: string;
  updatedAtMs: number;
  experimentId?: string | null;
  reviewedPublic: boolean;
}

export interface ResidentExtensionEntry {
  id: string;
  name: string;
  kind: string;
  description: string;
  launchUrl: string;
  assessmentPrompt: string;
  enabled: boolean;
  builtin: boolean;
  createdAtMs: number;
}

export interface AssessmentSettings {
  enabled: boolean;
  assessmentTimeHhMm: string;
  extensionId: string;
  updatedAtMs: number;
}

export interface AssessmentRecordEntry {
  id: string;
  extensionId: string;
  extensionName: string;
  scheduledDate: string;
  response: string;
  createdAtMs: number;
}

export interface Resonance16Snapshot {
  mechanicNotes: Record<string, string>;
  emotionalWaveLogs: EmotionalWaveLogEntry[];
  conditioningAudits: ConditioningAuditEntry[];
  phsLogs: PhsExperimentEntry[];
  deliberations: DecisionDeliberationRecord[];
  cultivationProfile: CultivationProfile;
  cultivationTrials: CultivationTrialEntry[];
  stellarFindings: StellarFindingEntry[];
  dailyCheckIns: DailyCheckInEntry[];
  endeavors: EndeavorEntry[];
  playableExperiments: PlayableExperimentEntry[];
  cultivationCycles: CultivationCycleEntry[];
  coachSessions: SageCoachSessionEntry[];
  stellarExperiments: StellarExperimentEntry[];
  stellarObservations: StellarObservationEntry[];
  extensions: ResidentExtensionEntry[];
  assessmentSettings: AssessmentSettings;
  assessmentRecords: AssessmentRecordEntry[];
}

export const BUILTIN_STELLAR_EXTENSION: ResidentExtensionEntry = {
  id: "stellar-lab",
  name: "Stellar Proximology Lab",
  kind: "lab",
  description: "Native experiments, independent observations, reviewed findings, evidence states, and 7-system registry.",
  launchUrl: "",
  assessmentPrompt: "What did you observe in Stellar Lab today, and what evidence supports it?",
  enabled: true,
  builtin: true,
  createdAtMs: 0,
};

export function createDefaultResonance16Snapshot(): Resonance16Snapshot {
  return {
    mechanicNotes: {},
    emotionalWaveLogs: [],
    conditioningAudits: [],
    phsLogs: [],
    deliberations: [],
    cultivationProfile: {
      northStar: "",
      quarterGoal: "",
      currentPattern: "",
      riskSignal: "",
      soundingBoard: "",
      enabled: false,
      initialLayer: 2,
    },
    cultivationTrials: [],
    stellarFindings: [],
    dailyCheckIns: [],
    endeavors: [],
    playableExperiments: [],
    cultivationCycles: [],
    coachSessions: [],
    stellarExperiments: [],
    stellarObservations: [],
    extensions: [BUILTIN_STELLAR_EXTENSION],
    assessmentSettings: {
      enabled: false,
      assessmentTimeHhMm: "18:00",
      extensionId: "stellar-lab",
      updatedAtMs: 0,
    },
    assessmentRecords: [],
  };
}

export interface DraftSelfManual {
  version: number;
  title: string;
  valueHierarchy: string;
  decisionPrinciples: string;
  coreTension: string;
  operatingQuestions: string;
  fullMarkdown: string;
}

export interface ResonanceDistilledDraft {
  locationCity: string;
  goalsAndDreams: string;
  energeticOffering: string;
  seekingSupport: string;
}
