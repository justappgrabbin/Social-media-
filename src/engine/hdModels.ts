import type {
  CenterId,
  NodeCalculationMode,
  PlanetBodyId,
  ZodiacFrame,
} from "../types/models";
export type { PlanetBodyId };

export interface BirthInput {
  name: string;
  birthDate: string; // YYYY-MM-DD
  birthTime: string; // HH:mm
  timezoneId: string;
  utcOffsetMinutes: number;
  uncertaintyMinutes: number;
  nodeMode: NodeCalculationMode;
  placeLabel?: string | null;
  latitudeDeg?: number | null;
  longitudeDeg?: number | null;
}

export interface GateSubstructure {
  gate: number; // 1..64
  line: number; // 1..6
  color: number; // 1..6
  tone: number; // 1..6
  base: number; // 1..5
  degreeInGate: number;
  percentageInGate: number;
}

export interface PlanetaryActivation {
  body: PlanetBodyId;
  longitudeDeg: number;
  zodiacFormatted: string;
  sub: GateSubstructure;
}

export interface CenterGeometry {
  id: CenterId;
  label: string;
  shape: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ChannelSpec {
  id: string;
  gateA: number;
  gateB: number;
  centerA: CenterId;
  centerB: CenterId;
  name: string;
  circuit: string;
  keynote: string;
}

export interface DefinedChannel {
  spec: ChannelSpec;
  id: string;
  name: string;
  circuit: string;
  personalityCount: number;
  designCount: number;
}

export interface GateCoordinate {
  gate: number;
  center: CenterId;
  x: number;
  y: number;
}

export interface GateCatalogMeta {
  gate: number;
  name: string;
  ichingName: string;
  center: CenterId;
  circuit: string;
  summary: string;
  fearNote?: string | null;
}

export interface ProfileInfo {
  personalitySunLine: number;
  designSunLine: number;
  code: string;
  name: string;
  summary: string;
}

export interface IncarnationCrossInfo {
  name: string;
  angle: string;
  quarter: string;
  gates: number[];
  summary: string;
}

export interface HdType {
  name: string;
  strategy: string;
  signature: string;
  notSelfTheme: string;
  auraSummary: string;
}

export interface InnerAuthority {
  name: string;
  summary: string;
}

export interface ChartDefinition {
  label: string;
  componentCount: number;
  bridgingGates: number[];
}

export interface VariableArrow {
  shortCode: string;
  title: string;
  side: string;
  orientation: "Left" | "Right";
  toneNumber: number;
  colorNumber: number;
  colorName: string;
  sensoryNote: string;
  mindCognitiveFocus: string;
}

export interface VariablesProfile {
  code: string;
  topLeftDigestive: VariableArrow;
  bottomLeftEnvironment: VariableArrow;
  topRightAwareness: VariableArrow;
  bottomRightPerspective: VariableArrow;
  healthAndPhsBrief: string;
}

export interface ActivatedGateSummary {
  gate: number;
  meta: GateCatalogMeta;
  personalityBodies: PlanetBodyId[];
  designBodies: PlanetBodyId[];
  isHarmonicFilled: boolean;
  isDormantInOpenCenter: boolean;
}

export interface CelestialConjunctionHit {
  bodyName: string;
  orbDeg: number;
  aspectSymbol: string;
  aspectLabel: string;
}

export interface CelestialPlacement {
  kind: "asteroid" | "star";
  id: string;
  name: string;
  symbol: string;
  subtitle: string;
  groupKey: string;
  groupLabel: string;
  longitudeDeg: number;
  tropicalLongitudeDeg: number;
  zodiacFormatted: string;
  signName: string;
  signIndex: number;
  houseNumber?: number;
  isRetrograde: boolean;
  speedDegPerDay: number;
  magnitude?: number | null;
  spectralType?: string;
  constellation?: string;
  planetaryNature?: string;
  sub: GateSubstructure;
  gateName: string;
  ichingName: string;
  centerId: CenterId;
  centerName: string;
  circuit: string;
  harmonicGate: number | null;
  harmonicChannelId: string | null;
  harmonicChannelName: string | null;
  completesNatalChannel: boolean;
  lineTitle: string;
  exaltedPlanetSymbol: string;
  exaltedNote: string;
  detrimentPlanetSymbol: string;
  detrimentNote: string;
  geneKeyShadow: string;
  geneKeyGift: string;
  geneKeySiddhi: string;
  codonRing: string;
  conjunctions: CelestialConjunctionHit[];
  archetype: string;
  overviewExplanation: string;
  gatePositionExplanation: string;
  natalGuidance: string;
  shadowWarning: string;
}

export interface CalculatedChart {
  input: BirthInput;
  zodiacFrame: ZodiacFrame;
  frameShiftDeg: number;
  birthUtcFormatted: string;
  birthEpochMs: number;
  birthJulianDayUt: number;
  designUtcFormatted: string;
  designEpochMs: number;
  designJulianDayUt: number;
  resolvedUtcOffsetHours: number;
  personalityActivations: PlanetaryActivation[];
  designActivations: PlanetaryActivation[];
  asteroidPersonality: CelestialPlacement[];
  asteroidDesign: CelestialPlacement[];
  fixedStarsPersonality: CelestialPlacement[];
  fixedStarsDesign: CelestialPlacement[];
  allActivatedGates: Set<number>;
  personalityGates: Set<number>;
  designGates: Set<number>;
  definedChannels: DefinedChannel[];
  definedCenters: Set<CenterId>;
  openCenters: Set<CenterId>;
  hdType: HdType;
  authority: InnerAuthority;
  definition: ChartDefinition;
  profile: ProfileInfo;
  incarnationCross: IncarnationCrossInfo;
  variables: VariablesProfile;
  activatedGateSummaries: ActivatedGateSummary[];
  openCenterPressureNotes: Array<[CenterId, string]>;
}

export interface BoundarySnapshot {
  offsetMinutes: number;
  offsetLabel: string;
  typeName: string;
  authorityName: string;
  profileCode: string;
  pSunGate: number;
  pSunLine: number;
  dSunGate: number;
  dSunLine: number;
  differsFromCenter: boolean;
}

export interface SensitivityReport {
  hasChanges: boolean;
  uncertaintyMinutes: number;
  snapshots: BoundarySnapshot[];
  unstableBodies: string[];
  summary: string;
}

export interface TransitOverlayResult {
  transitTimeFormatted: string;
  zodiacFrame: ZodiacFrame;
  transitActivations: PlanetaryActivation[];
  transitAsteroids: CelestialPlacement[];
  transitFixedStars: CelestialPlacement[];
  transitPersonalChannels: DefinedChannel[];
  newlyActivatedCenters: Set<CenterId>;
  transitConditionedGates: number[];
}

export interface SecondaryProgressionResult {
  targetTimeFormatted: string;
  zodiacFrame: ZodiacFrame;
  ageYears: number;
  progressedMomentFormatted: string;
  progressedActivations: PlanetaryActivation[];
  progressedAsteroids: CelestialPlacement[];
  natalMinusProgressedSunDiffDeg: number;
  progressedCompletedChannels: DefinedChannel[];
  progressedActivatedCenters: Set<CenterId>;
  activeSolarArcSubTheme: string;
}

export interface LifeReturnEvent {
  title: string;
  cyclePeriod: string;
  ageApprox: string;
  exactUtcFormatted: string;
  epochMs: number;
  zodiacFrame: ZodiacFrame;
  chart: CalculatedChart;
  keynote: string;
  asteroidHighlights: CelestialPlacement[];
  starHighlights: CelestialPlacement[];
}

export interface LifeReturnsResult {
  referenceYear: number;
  events: LifeReturnEvent[];
}

export interface CompositeSynastryCelestialHit {
  category: "asteroid" | "star";
  title: string;
  detail: string;
  gateLabel: string;
  orbDeg: number;
}

export interface CompositeChartResult {
  primaryName: string;
  partnerName: string;
  compositeDefinedCenters: Set<CenterId>;
  compositeOpenCenters: Set<CenterId>;
  compositeChannels: DefinedChannel[];
  electromagneticChannels: DefinedChannel[];
  dominanceChannelsA: DefinedChannel[];
  dominanceChannelsB: DefinedChannel[];
  companionshipChannels: DefinedChannel[];
  compromiseNotes: string[];
  relationshipTheme: string;
  celestialSynastryHits: CompositeSynastryCelestialHit[];
}

export const HD_ZODIAC_SIGNS = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces",
] as const;

export function formatZodiacDegree(longitudeDeg: number): string {
  const norm = ((longitudeDeg % 360) + 360) % 360;
  const signIdx = Math.floor(norm / 30) % 12;
  const degInSign = norm % 30;
  const d = Math.floor(degInSign);
  const m = Math.floor((degInSign - d) * 60);
  const signSym = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"][signIdx];
  return `${d}°${String(m).padStart(2, "0")}' ${signSym} ${HD_ZODIAC_SIGNS[signIdx]}`;
}
