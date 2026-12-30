import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import {
  BodyGraphAnalyzer,
  CompositeAnalyzer,
  CyclesCalculator,
  SensitivityAnalyzer,
} from "../engine/bodyGraphAnalyzer";
import {
  DefaultSynthiaSwarmBridge,
  OntologicalAddressHelper,
  type DigitalTwinAgent,
  type TwinSwarmProposal,
} from "../engine/digitalTwinAndPodEngine";
import {
  TwinTraitEngine,
  type TwinCharacterLook,
  type TwinTraits,
} from "../engine/twinTraitEngine";
import {
  TwinTriggerEngine,
  emptyTriggerState,
  type SwarmFinishedWordPayload,
  type TwinTriggerState,
} from "../engine/twinTriggerEngine";
import { TwinSwarm, type NamedEntity, type SwarmView } from "../engine/twinSwarm";
import type {
  ActivatedGateSummary,
  BirthInput,
  CalculatedChart,
  CelestialPlacement,
  CompositeChartResult,
  DefinedChannel,
  LifeReturnsResult,
  PlanetaryActivation,
  SecondaryProgressionResult,
  SensitivityReport,
  TransitOverlayResult,
} from "../engine/hdModels";
import { ResonanceEngine, type ResonanceMatchResult } from "../engine/resonanceEngine";
import {
  getFirebaseAuth,
  isCloudUid,
  signInWithGooglePopup,
  signOutUser,
  testFirestoreConnection,
} from "../firebase/config";
import { FirestoreHumanDesignStore } from "../firebase/firestoreHumanDesignStore";
import { FirestoreSocialAndPodsRepository } from "../firebase/firestoreSocialAndPodsRepository";
import type { HumanDesignStore } from "../firebase/humanDesignStore";
import { LocalHumanDesignRepository } from "../firebase/localHumanDesignRepository";
import { Resonance16Store } from "../firebase/resonance16Store";
import { ResonanceRepository } from "../firebase/resonanceRepository";
import { StudyLibraryStore } from "../firebase/studyLibraryStore";
import {
  ALL_ZODIAC_FRAMES,
  RESONANCE_LINK_STATUS_LABEL,
  type CenterId,
  type ClaimOutcomeStatus,
  type ClaimTrial,
  type DeepMapKind,
  type ExperimentVerdict,
  type InAppNotification,
  type LabFrameCategory,
  type MyLifeVaultEntry,
  type PodRecord,
  type QuestionLensKind,
  type ResidentProfile,
  type Resonance16Snapshot,
  type ResonanceBeacon,
  type ResonanceLink,
  type ResonanceLinkStatus,
  type SavedChart,
  type ScienceCalibrationSummary,
  type SelfExperimentEntry,
  type SelfManualProfile,
  type StudyReferenceDoc,
  type ThemePresetId,
  type TopicFocusKind,
  type ZodiacFrame,
} from "../types/models";

export type InspectorTarget =
  | { kind: "Center"; centerId: CenterId }
  | { kind: "Channel"; channel: DefinedChannel }
  | { kind: "Gate"; gate: ActivatedGateSummary }
  | { kind: "RawGate"; gateNumber: number }
  | { kind: "Activation"; sideLabel: "Personality" | "Design"; activation: PlanetaryActivation }
  | { kind: "Celestial"; item: CelestialPlacement; sideLabel?: string }
  | { kind: "Variable"; shortCode: string };

export function savedChartToBirthInput(ch: SavedChart): BirthInput {
  return {
    name: ch.name || "Chart",
    birthDate: ch.birthDate,
    birthTime: ch.birthTime,
    timezoneId: ch.timezoneId,
    utcOffsetMinutes: ch.utcOffsetMinutes,
    uncertaintyMinutes: ch.uncertaintyMinutes,
    nodeMode: ch.nodeMode === "mean" ? "MEAN" : "TRUE",
    placeLabel: ch.placeLabel,
    latitudeDeg: ch.latitudeDeg,
    longitudeDeg: ch.longitudeDeg,
  };
}

const THEME_STORAGE_KEY = "hd_theme_preset_v1";
const GUEST_MODE_STORAGE_KEY = "hd_guest_mode_active_v1";
const TWIN_TRIGGER_STORAGE_KEY_PREFIX = "hd_twin_triggers_v1_";
const TWIN_SWARM_STORAGE_KEY_PREFIX = "hd_twin_swarm_v1_";
const TWIN_CHARACTER_STORAGE_KEY_PREFIX = "hd_twin_character_v1_";

function loadInitialTheme(): ThemePresetId {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY) as ThemePresetId | null;
    if (saved && ["celestial", "venom", "siren", "prime", "echo"].includes(saved)) {
      return saved;
    }
  } catch {
    // ignore
  }
  return "celestial";
}

export interface AppStateContextValue {
  // Session & Auth
  authReady: boolean;
  firebaseUser: User | null;
  sessionMode: "gate" | "guest" | "cloud";
  currentUserId: string;
  isSignedInUser: boolean;
  cloudSyncActive: boolean;
  authError: string | null;
  authLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  continueAsGuest: () => void;
  signOutSession: () => Promise<void>;

  // Repositories
  humanDesignStore: HumanDesignStore;
  socialAndPodsRepo: FirestoreSocialAndPodsRepository | null;

  // Theme
  themePreset: ThemePresetId;
  setThemePreset: (preset: ThemePresetId) => void;

  // Charts & frames
  charts: SavedChart[];
  chartsLoading: boolean;
  selectedChartId: string | null;
  calculatedChart: CalculatedChart | null;
  selectedZodiacFrame: ZodiacFrame;
  allFrameCharts: Map<ZodiacFrame, CalculatedChart>;
  activeFrameChart: CalculatedChart | null;
  sensitivityReport: SensitivityReport | null;
  isCalculatingChart: boolean;
  chartCalculationError: string | null;

  // Active chart children
  experiments: SelfExperimentEntry[];
  claimTrials: ClaimTrial[];
  calibrationSummary: ScienceCalibrationSummary;
  selfManuals: SelfManualProfile[];

  // Reading lenses
  selectedMapKind: DeepMapKind;
  selectedQuestionLens: QuestionLensKind;
  selectedTopicFocus: TopicFocusKind;
  selectMapKind: (k: DeepMapKind) => void;
  selectQuestionLens: (l: QuestionLensKind) => void;
  selectTopicFocus: (t: TopicFocusKind) => void;

  // Cycles, Returns & Synastry
  transitEpochMs: number;
  transitFrame: ZodiacFrame;
  transitOverlay: TransitOverlayResult | null;
  progressionEpochMs: number;
  progressionFrame: ZodiacFrame;
  secondaryProgression: SecondaryProgressionResult | null;
  returnsReferenceYear: number;
  lifeReturns: LifeReturnsResult | null;
  partnerChartId: string | null;
  customPartnerInput: BirthInput;
  useCustomPartner: boolean;
  compositeResult: CompositeChartResult | null;

  // Inspector
  inspectorTarget: InspectorTarget | null;
  openInspector: (target: InspectorTarget | null) => void;

  // Resonance & Social
  selfResonanceBeacon: ResonanceBeacon | null;
  resonanceMatches: ResonanceMatchResult[];
  cloudBeaconsCount: number;
  myResonanceLinks: ResonanceLink[];
  r16State: Resonance16Snapshot;
  studyDocs: StudyReferenceDoc[];
  ownResidentProfile: ResidentProfile | null;
  discoverableResidents: ResidentProfile[];
  publicPods: PodRecord[];
  myPods: PodRecord[];
  myLifeVaultEntries: MyLifeVaultEntry[];
  notifications: InAppNotification[];
  blockedUids: Set<StringOrId>;
  digitalTwinAgent: DigitalTwinAgent;
  swarmProposalHistory: TwinSwarmProposal[];
  twinTraits: TwinTraits | null;
  twinWithChartId: string | null;
  twinTriggerState: TwinTriggerState;
  twinCanGoBack: boolean;
  swarmView: SwarmView | null;
  swarmActive: boolean;
  twinCharacter: TwinCharacterLook | null;
  twinLookCanGoBack: boolean;

  // Snackbar
  snackbarMessage: string | null;
  showMessage: (msg: string) => void;
  clearSnackbar: () => void;

  // Mutations
  selectChart: (chartId: string) => void;
  selectZodiacFrame: (frame: ZodiacFrame) => void;
  saveChart: (existingId: string | null, input: BirthInput, primaryChart: boolean) => Promise<void>;
  deleteChart: (chartId: string) => Promise<void>;
  updateTransitEpochMs: (ms: number) => void;
  selectTransitFrame: (frame: ZodiacFrame) => void;
  updateProgressionEpochMs: (ms: number) => void;
  selectProgressionFrame: (frame: ZodiacFrame) => void;
  updateReturnsYear: (year: number) => void;
  selectPartnerSavedChart: (chartId: string) => void;
  applyCustomPartnerInput: (input: BirthInput) => void;
  addExperiment: (params: {
    dayNumber: number;
    hypothesis: string;
    contextText: string;
    somaticSignal: string;
    actionTaken: string;
    outcome: string;
    verdict: ExperimentVerdict;
  }) => Promise<void>;
  updateExperimentOutcome: (
    experimentId: string,
    outcome: string,
    verdict: ExperimentVerdict
  ) => Promise<void>;
  deleteExperiment: (experimentId: string) => Promise<void>;
  addClaimTrial: (
    frameCategory: LabFrameCategory,
    claimStatement: string,
    observableCriterion: string,
    confidencePct: number
  ) => void;
  resolveClaimTrial: (claimId: string, status: ClaimOutcomeStatus, evidenceNotes: string) => void;
  deleteClaimTrial: (claimId: string) => void;
  saveResonanceBeaconProfile: (params: {
    displayName: string;
    locationCity: string;
    goalsAndDreams: string;
    energeticOffering: string;
    seekingSupport: string;
    openForExchange: boolean;
    alsoPublishToCloud: boolean;
  }) => Promise<void>;
  saveFullResidentIdentity: (params: {
    displayName: string;
    locationCity: string;
    interestsCsv: string;
    skillsCsv: string;
    goalsAndDreams: string;
    energeticOffering: string;
    seekingSupport: string;
    endeavors: string;
    discoverable: boolean;
    shareLocation: boolean;
    openForExchange: boolean;
    avatarBase64: string | null;
    digitalTwinEnabled: boolean;
    digitalTwinName: string;
  }) => Promise<void>;
  saveMyLifeVaultEntry: (params: {
    id: string | null;
    layerKey: string;
    title: string;
    content: string;
    moodOrEnergy: string;
    tagsCsv: string;
  }) => Promise<void>;
  deleteMyLifeVaultEntry: (entryId: string) => Promise<void>;
  shareMyLifeEntryToCircle: (entry: MyLifeVaultEntry) => Promise<void>;
  shareLabFindingToCircle: (claim: ClaimTrial) => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  blockResident: (targetUid: string, reason?: string) => Promise<void>;
  reportContent: (
    targetType: "post" | "resident" | "message" | "pod",
    targetId: string,
    reason: string
  ) => Promise<void>;
  toggleDigitalTwin: (enabled: boolean, name: string, frameFocus: ZodiacFrame) => Promise<void>;
  dispatchSwarmProposal: (
    targetAddressUri: string,
    intent: string,
    requiresHumanApproval: boolean
  ) => void;
  twinMeets: (chartId: string | null) => void;
  twinHears: (text: string) => void;
  twinGoesBack: () => void;
  toggleSwarmActive: (active?: boolean) => void;
  stepTwinSwarm: (places?: string[]) => void;
  twinWears: (name: string, lookJson: string, pictureDataUrl: string) => void;
  twinLookGoesBack: () => void;
  proposeResonanceExchange: (match: ResonanceMatchResult, customProposal: string) => Promise<void>;
  respondToResonanceLink: (linkId: string, nextStatus: ResonanceLinkStatus) => Promise<void>;
  saveMechanicNote: (key: string, note: string) => void;
}

type StringOrId = string;

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [guestActive, setGuestActive] = useState<boolean>(() => {
    try {
      return localStorage.getItem(GUEST_MODE_STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [themePreset, setThemePresetState] = useState<ThemePresetId>(loadInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = themePreset;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themePreset);
    } catch {
      // ignore
    }
  }, [themePreset]);

  const setThemePreset = useCallback((preset: ThemePresetId) => {
    setThemePresetState(preset);
  }, []);

  const connectionCheckedRef = useRef(false);
  useEffect(() => {
    if (!connectionCheckedRef.current) {
      connectionCheckedRef.current = true;
      void testFirestoreConnection();
    }
    const auth = getFirebaseAuth();
    const unsub = onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const sessionMode: "gate" | "guest" | "cloud" = firebaseUser
    ? "cloud"
    : guestActive
    ? "guest"
    : "gate";

  const currentUserId = firebaseUser?.uid ?? "local-guest";
  const isCloudAccount = isCloudUid(firebaseUser?.uid);

  const localRepoRef = useRef<LocalHumanDesignRepository | null>(null);
  if (!localRepoRef.current) localRepoRef.current = new LocalHumanDesignRepository();
  const firestoreRepoRef = useRef<FirestoreHumanDesignStore | null>(null);
  if (!firestoreRepoRef.current) firestoreRepoRef.current = new FirestoreHumanDesignStore();
  const socialRepoRef = useRef<FirestoreSocialAndPodsRepository | null>(null);
  if (!socialRepoRef.current) socialRepoRef.current = new FirestoreSocialAndPodsRepository();
  const swarmBridgeRef = useRef(new DefaultSynthiaSwarmBridge());

  const humanDesignStore: HumanDesignStore = isCloudAccount
    ? firestoreRepoRef.current
    : localRepoRef.current;

  const socialAndPodsRepo = isCloudAccount ? socialRepoRef.current : null;

  const resonanceRepo = useMemo(
    () => new ResonanceRepository(isCloudAccount),
    [isCloudAccount]
  );

  // Sync user root & migrate local records once when cloud account signs in
  const migratedUidRef = useRef<string | null>(null);
  useEffect(() => {
    if (!isCloudAccount || !firebaseUser) return;
    if (migratedUidRef.current === firebaseUser.uid) return;
    migratedUidRef.current = firebaseUser.uid;
    const store = firestoreRepoRef.current!;
    void (async () => {
      await store.ensureUserRoot(
        firebaseUser.uid,
        firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Resident",
        firebaseUser.email
      );
      await store.migrateLocalRecordsIfCloudEmpty(firebaseUser.uid);
    })();
  }, [isCloudAccount, firebaseUser]);

  // Core UI states
  const [charts, setCharts] = useState<SavedChart[]>([]);
  const [chartsLoading, setChartsLoading] = useState(true);
  const [selectedChartId, setSelectedChartId] = useState<string | null>(null);
  const [calculatedChart, setCalculatedChart] = useState<CalculatedChart | null>(null);
  const [selectedZodiacFrame, setSelectedZodiacFrame] = useState<ZodiacFrame>("tropical");
  const [allFrameCharts, setAllFrameCharts] = useState<Map<ZodiacFrame, CalculatedChart>>(
    () => new Map()
  );
  const [sensitivityReport, setSensitivityReport] = useState<SensitivityReport | null>(null);
  const [isCalculatingChart, setIsCalculatingChart] = useState(false);
  const [chartCalculationError, setChartCalculationError] = useState<string | null>(null);

  const [experiments, setExperiments] = useState<SelfExperimentEntry[]>([]);
  const [claimTrials, setClaimTrials] = useState<ClaimTrial[]>([]);
  const [selfManuals, setSelfManuals] = useState<SelfManualProfile[]>([]);

  const [selectedMapKind, setSelectedMapKind] = useState<DeepMapKind>("BODY");
  const [selectedQuestionLens, setSelectedQuestionLens] =
    useState<QuestionLensKind>("COMPREHENSIVE");
  const [selectedTopicFocus, setSelectedTopicFocus] = useState<TopicFocusKind>("OVERVIEW");

  const [transitEpochMs, setTransitEpochMs] = useState<number>(() => Date.now());
  const [transitFrame, setTransitFrame] = useState<ZodiacFrame>("tropical");
  const [transitOverlay, setTransitOverlay] = useState<TransitOverlayResult | null>(null);

  const [progressionEpochMs, setProgressionEpochMs] = useState<number>(() => Date.now());
  const [progressionFrame, setProgressionFrame] = useState<ZodiacFrame>("tropical");
  const [secondaryProgression, setSecondaryProgression] =
    useState<SecondaryProgressionResult | null>(null);

  const [returnsReferenceYear, setReturnsReferenceYear] = useState<number>(() =>
    new Date().getUTCFullYear()
  );
  const [lifeReturns, setLifeReturns] = useState<LifeReturnsResult | null>(null);

  const [partnerChartId, setPartnerChartId] = useState<string | null>(null);
  const [customPartnerInput, setCustomPartnerInput] = useState<BirthInput>({
    name: "Partner Chart",
    birthDate: "1992-01-03",
    birthTime: "18:45",
    timezoneId: "Asia/Shanghai",
    utcOffsetMinutes: 480,
    uncertaintyMinutes: 0,
    nodeMode: "TRUE",
    placeLabel: "Shanghai",
    latitudeDeg: 31.2304,
    longitudeDeg: 121.4737,
  });
  const [useCustomPartner, setUseCustomPartner] = useState(false);
  const [compositeResult, setCompositeResult] = useState<CompositeChartResult | null>(null);

  const [inspectorTarget, setInspectorTarget] = useState<InspectorTarget | null>(null);

  const [localCircleMeta, setLocalCircleMeta] = useState(() =>
    resonanceRepo.getLocalCircleMetaSnapshot()
  );
  const [ownCloudBeacon, setOwnCloudBeacon] = useState<ResonanceBeacon | null>(null);
  const [openCloudBeacons, setOpenCloudBeacons] = useState<ResonanceBeacon[]>([]);
  const [myResonanceLinks, setMyResonanceLinks] = useState<ResonanceLink[]>([]);

  const [r16State, setR16State] = useState<Resonance16Snapshot>(() =>
    Resonance16Store.getSnapshot()
  );
  const [studyDocs, setStudyDocs] = useState<StudyReferenceDoc[]>([]);

  const [ownResidentProfile, setOwnResidentProfile] = useState<ResidentProfile | null>(null);
  const [discoverableResidents, setDiscoverableResidents] = useState<ResidentProfile[]>([]);
  const [allAccessiblePods, setAllAccessiblePods] = useState<PodRecord[]>([]);
  const [myLifeVaultEntries, setMyLifeVaultEntries] = useState<MyLifeVaultEntry[]>([]);
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [blockedUids, setBlockedUids] = useState<Set<string>>(() => new Set());

  const [digitalTwinAgent, setDigitalTwinAgent] = useState<DigitalTwinAgent>(() => ({
    ownerUid: currentUserId,
    name: "Mirror Companion",
    address: OntologicalAddressHelper.forResidentTwin(currentUserId),
    enabled: false,
    activeFrameFocus: "tropical",
    readOnlyVaultBoundary: true,
    developmentalNotes: [],
    lastUpdatedMs: Date.now(),
  }));
  const [swarmProposalHistory, setSwarmProposalHistory] = useState<TwinSwarmProposal[]>([]);
  const [twinWithChartId, setTwinWithChartId] = useState<string | null>(null);
  const [twinTriggerState, setTwinTriggerState] = useState<TwinTriggerState>(() =>
    emptyTriggerState()
  );
  const [twinTriggerPast, setTwinTriggerPast] = useState<TwinTriggerState[]>([]);
  const swarmRef = useRef<TwinSwarm | null>(null);
  if (!swarmRef.current) swarmRef.current = new TwinSwarm();
  const [swarmView, setSwarmView] = useState<SwarmView | null>(null);
  const [swarmActive, setSwarmActive] = useState<boolean>(true);
  const [twinCharacter, setTwinCharacter] = useState<TwinCharacterLook | null>(null);
  const [twinLookPast, setTwinLookPast] = useState<TwinCharacterLook[]>([]);
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);

  useEffect(() => {
    setDigitalTwinAgent((prev) => ({
      ...prev,
      ownerUid: currentUserId,
      address: OntologicalAddressHelper.forResidentTwin(currentUserId),
    }));
  }, [currentUserId]);

  const showMessage = useCallback((msg: string) => {
    setSnackbarMessage(msg);
  }, []);

  const clearSnackbar = useCallback(() => {
    setSnackbarMessage(null);
  }, []);

  // Recompute charts across all 4 zodiac frames + sensitivity + cycles + composite
  const recomputeAllForChart = useCallback(
    (chosen: SavedChart, allCharts: SavedChart[]) => {
      setIsCalculatingChart(true);
      setChartCalculationError(null);
      try {
        const input = savedChartToBirthInput(chosen);
        const frameMap = new Map<ZodiacFrame, CalculatedChart>();
        for (const frame of ALL_ZODIAC_FRAMES) {
          frameMap.set(frame, BodyGraphAnalyzer.calculateChartInFrame(input, frame));
        }
        const tropical = frameMap.get("tropical")!;
        const sens = SensitivityAnalyzer.analyzeSensitivity(tropical);
        const transit = CyclesCalculator.calculateTransitOverlay(
          frameMap.get(transitFrame) ?? tropical,
          transitEpochMs,
          transitFrame
        );
        const prog = CyclesCalculator.calculateSecondaryProgression(
          frameMap.get(progressionFrame) ?? tropical,
          progressionEpochMs,
          progressionFrame
        );
        const returns = CyclesCalculator.calculateLifeReturns(tropical, returnsReferenceYear);

        const partnerSaved =
          allCharts.find((c) => c.id === partnerChartId) ??
          allCharts.find((c) => c.id !== chosen.id) ??
          null;
        let comp: CompositeChartResult | null = null;
        let resolvedPartnerId = partnerSaved?.id ?? null;
        if (useCustomPartner || !partnerSaved) {
          const pChart = BodyGraphAnalyzer.calculateChart(customPartnerInput);
          comp = CompositeAnalyzer.analyzeComposite(tropical, pChart);
        } else {
          const pChart = BodyGraphAnalyzer.calculateChart(savedChartToBirthInput(partnerSaved));
          comp = CompositeAnalyzer.analyzeComposite(tropical, pChart);
        }

        setCalculatedChart(tropical);
        setAllFrameCharts(frameMap);
        setSensitivityReport(sens);
        setTransitOverlay(transit);
        setSecondaryProgression(prog);
        setLifeReturns(returns);
        setPartnerChartId(resolvedPartnerId);
        setCompositeResult(comp);
        setIsCalculatingChart(false);
      } catch (e) {
        setIsCalculatingChart(false);
        setChartCalculationError(
          e instanceof Error ? e.message : "Failed to calculate astronomical chart."
        );
      }
    },
    [
      customPartnerInput,
      partnerChartId,
      progressionEpochMs,
      progressionFrame,
      returnsReferenceYear,
      transitEpochMs,
      transitFrame,
      useCustomPartner,
    ]
  );

  const seededForSessionRef = useRef<string | null>(null);
  const savedBeaconCacheRef = useRef<Map<string, ResonanceBeacon>>(new Map());

  // Subscribe to charts (never re-subscribe on cycle parameter changes)
  useEffect(() => {
    if (sessionMode === "gate") return;
    setChartsLoading(true);
    const unsub = humanDesignStore.subscribeCharts(currentUserId, (list) => {
      if (list.length === 0) {
        const localFallback = localRepoRef.current?.getSnapshot().charts ?? [];
        if (localFallback.length > 0 && isCloudAccount) {
          setCharts(localFallback);
          setChartsLoading(false);
        }
        if (seededForSessionRef.current !== currentUserId) {
          seededForSessionRef.current = currentUserId;
          const seedPayload = {
            userId: currentUserId,
            name: isCloudAccount
              ? firebaseUser?.displayName || "My Natal Chart"
              : "Sample Explorer",
            birthDate: "1988-10-09",
            birthTime: "09:15",
            timezoneId: "America/New_York",
            utcOffsetMinutes: -240,
            uncertaintyMinutes: 15,
            nodeMode: "TRUE" as const,
            placeLabel: "New York, NY",
            primaryChart: true,
            latitudeDeg: 40.7128,
            longitudeDeg: -74.006,
          };
          void humanDesignStore.createChart(seedPayload).catch(async () => {
            if (localRepoRef.current) {
              await localRepoRef.current.seedDefaultSampleChart(currentUserId);
              setCharts(localRepoRef.current.getSnapshot().charts);
              setChartsLoading(false);
            }
          });
          return;
        }
        if (localFallback.length === 0) {
          setCharts([]);
          setChartsLoading(false);
        }
        return;
      }

      setCharts(list);
      setChartsLoading(false);
      setSelectedChartId((prevId) => {
        if (prevId && list.some((c) => c.id === prevId)) return prevId;
        return (list.find((c) => c.primaryChart) ?? list[0])?.id ?? null;
      });
    });
    return unsub;
  }, [currentUserId, firebaseUser, humanDesignStore, isCloudAccount, sessionMode]);

  // Recompute all 4 frame charts, cycles, returns, sensitivity & synastry cleanly
  useEffect(() => {
    if (sessionMode === "gate") return;
    if (charts.length === 0) {
      setSelectedChartId(null);
      setCalculatedChart(null);
      setAllFrameCharts(new Map());
      return;
    }
    const chosen =
      charts.find((c) => c.id === selectedChartId) ??
      charts.find((c) => c.primaryChart) ??
      charts[0];
    if (!chosen) return;
    if (chosen.id !== selectedChartId) {
      setSelectedChartId(chosen.id);
    }
    recomputeAllForChart(chosen, charts);
  }, [charts, recomputeAllForChart, selectedChartId, sessionMode]);

  // Subscribe to chart children (experiments, claimTrials, manuals)
  useEffect(() => {
    if (sessionMode === "gate" || !selectedChartId) {
      setExperiments([]);
      setClaimTrials([]);
      setSelfManuals([]);
      return;
    }
    const u1 = humanDesignStore.subscribeExperiments(currentUserId, selectedChartId, setExperiments);
    const u2 = StudyLibraryStore.subscribeClaims(selectedChartId, setClaimTrials);
    const u3 = humanDesignStore.subscribeSelfManuals(currentUserId, selectedChartId, setSelfManuals);
    return () => {
      u1();
      u2();
      u3();
    };
  }, [currentUserId, humanDesignStore, selectedChartId, sessionMode]);

  // Subscribe to global stores (R16 & StudyDocs)
  useEffect(() => {
    const u1 = Resonance16Store.subscribe(setR16State);
    const u2 = StudyLibraryStore.subscribeDocs(setStudyDocs);
    return () => {
      u1();
      u2();
    };
  }, []);

  // Subscribe to Resonance network
  useEffect(() => {
    if (sessionMode === "gate") return;
    const u1 = resonanceRepo.subscribeLocalCircleMeta(setLocalCircleMeta);
    const u2 = resonanceRepo.subscribeOwnCloudBeacon(currentUserId, setOwnCloudBeacon);
    const u3 = resonanceRepo.subscribeOpenCloudBeacons(currentUserId, setOpenCloudBeacons);
    const u4 = resonanceRepo.subscribeMyResonanceLinks(currentUserId, setMyResonanceLinks);
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, [currentUserId, resonanceRepo, sessionMode]);

  // Subscribe to cloud Social, Pods, Vault, Notifications & Blocks
  useEffect(() => {
    if (!socialAndPodsRepo || !isCloudAccount) {
      setOwnResidentProfile(null);
      setDiscoverableResidents([]);
      setAllAccessiblePods([]);
      setMyLifeVaultEntries([]);
      setNotifications([]);
      setBlockedUids(new Set());
      return;
    }
    const u1 = socialAndPodsRepo.subscribeBlockedUids(currentUserId, setBlockedUids);
    const u2 = socialAndPodsRepo.subscribeOwnResidentProfile(currentUserId, (own) => {
      setOwnResidentProfile(own);
      if (own) {
        setDigitalTwinAgent((prev) => ({
          ...prev,
          enabled: own.digitalTwinEnabled,
          name: own.digitalTwinName || prev.name,
          address:
            OntologicalAddressHelper.parse(own.digitalTwinAddress) ??
            OntologicalAddressHelper.forResidentTwin(currentUserId),
        }));
      }
    });
    const u3 = socialAndPodsRepo.subscribeDiscoverableResidents(currentUserId, setDiscoverableResidents);
    const u4 = socialAndPodsRepo.subscribeAccessiblePods(currentUserId, setAllAccessiblePods);
    const u5 = socialAndPodsRepo.subscribeMyLifeVault(currentUserId, setMyLifeVaultEntries);
    const u6 = socialAndPodsRepo.subscribeNotifications(currentUserId, setNotifications);
    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
      u6();
    };
  }, [currentUserId, isCloudAccount, socialAndPodsRepo]);

  // Derive selfResonanceBeacon & resonanceMatches reactively
  const { selfResonanceBeacon, resonanceMatches } = useMemo(() => {
    if (!calculatedChart || !selectedChartId) {
      return { selfResonanceBeacon: null, resonanceMatches: [] as ResonanceMatchResult[] };
    }
    const activeMeta = localCircleMeta[selectedChartId];
    const selfBeacon = ResonanceEngine.beaconFromCharts({
      userId: currentUserId,
      displayName:
        ownCloudBeacon?.displayName || calculatedChart.input.name || "Explorer",
      tropicalChart: calculatedChart,
      allFrameCharts,
      locationCity:
        activeMeta?.locationCity ||
        ownCloudBeacon?.locationCity ||
        calculatedChart.input.placeLabel ||
        "",
      goalsAndDreams: activeMeta?.goalsAndDreams || ownCloudBeacon?.goalsAndDreams || "",
      energeticOffering:
        activeMeta?.energeticOffering || ownCloudBeacon?.energeticOffering || "",
      seekingSupport: activeMeta?.seekingSupport || ownCloudBeacon?.seekingSupport || "",
      openForExchange: activeMeta?.openForExchange ?? ownCloudBeacon?.openForExchange ?? true,
    });

    const localResults: ResonanceMatchResult[] = [];
    for (const saved of charts) {
      if (saved.id === selectedChartId) continue;
      const cacheKey = `${saved.id}_${saved.updatedAt?.seconds ?? 0}`;
      let base = savedBeaconCacheRef.current.get(cacheKey);
      if (!base) {
        base = ResonanceEngine.savedChartToBeacon(saved);
        savedBeaconCacheRef.current.set(cacheKey, base);
      }
      const meta = localCircleMeta[saved.id];
      const merged: ResonanceBeacon = meta
        ? {
            ...base,
            locationCity: meta.locationCity || base.locationCity,
            goalsAndDreams: meta.goalsAndDreams,
            energeticOffering: meta.energeticOffering || base.energeticOffering,
            seekingSupport: meta.seekingSupport,
            openForExchange: meta.openForExchange,
          }
        : base;
      localResults.push(ResonanceEngine.scoreMatch(selfBeacon, merged, true));
    }

    const cloudResults = openCloudBeacons
      .filter((b) => !blockedUids.has(b.userId))
      .map((b) => ResonanceEngine.scoreMatch(selfBeacon, b, false));

    const combined = [...cloudResults, ...localResults].sort(
      (a, b) => b.totalScore - a.totalScore
    );
    return { selfResonanceBeacon: selfBeacon, resonanceMatches: combined };
  }, [
    allFrameCharts,
    blockedUids,
    calculatedChart,
    charts,
    currentUserId,
    localCircleMeta,
    openCloudBeacons,
    ownCloudBeacon,
    selectedChartId,
  ]);

  const calibrationSummary = useMemo(
    () => StudyLibraryStore.computeCalibration(claimTrials),
    [claimTrials]
  );

  const filteredDiscoverableResidents = useMemo(
    () => discoverableResidents.filter((r) => !blockedUids.has(r.userId)),
    [blockedUids, discoverableResidents]
  );

  const myPods = useMemo(
    () => allAccessiblePods.filter((p) => p.memberUids.includes(currentUserId)),
    [allAccessiblePods, currentUserId]
  );

  const publicPods = useMemo(
    () => allAccessiblePods.filter((p) => p.visibility === "public"),
    [allAccessiblePods]
  );

  const activeFrameChart = useMemo(
    () => allFrameCharts.get(selectedZodiacFrame) ?? calculatedChart,
    [allFrameCharts, calculatedChart, selectedZodiacFrame]
  );

  // Derive 4-frame 384-trait Twin state under sky + optional companion chart
  const twinTraits = useMemo<TwinTraits | null>(() => {
    if (allFrameCharts.size === 0) return null;
    try {
      const own = TwinTraitEngine.fromCharts(allFrameCharts);
      const partnerSaved = twinWithChartId
        ? charts.find((c) => c.id === twinWithChartId && c.id !== selectedChartId) ?? null
        : null;
      const company = partnerSaved
        ? TwinTraitEngine.fromBirth(savedChartToBirthInput(partnerSaved))
        : null;
      return TwinTraitEngine.underSky(own, Date.now(), company);
    } catch {
      return null;
    }
  }, [allFrameCharts, charts, selectedChartId, twinWithChartId]);

  const twinTriggerStorageKey = `${TWIN_TRIGGER_STORAGE_KEY_PREFIX}${currentUserId}_${selectedChartId ?? "default"}`;
  const twinSwarmStorageKey = `${TWIN_SWARM_STORAGE_KEY_PREFIX}${currentUserId}_${selectedChartId ?? "default"}`;
  const twinCharacterStorageKey = `${TWIN_CHARACTER_STORAGE_KEY_PREFIX}${currentUserId}`;

  // Load persisted trigger state & character look
  useEffect(() => {
    if (sessionMode === "gate") return;
    try {
      const raw = localStorage.getItem(twinTriggerStorageKey);
      const loaded = TwinTriggerEngine.deserialize(raw);
      setTwinTriggerState(twinTraits ? TwinTriggerEngine.rest(loaded, Date.now()) : loaded);
      setTwinTriggerPast([]);
    } catch {
      setTwinTriggerState(emptyTriggerState());
      setTwinTriggerPast([]);
    }
  }, [sessionMode, twinTriggerStorageKey, selectedChartId]);

  useEffect(() => {
    if (sessionMode === "gate") return;
    try {
      const rawLook = localStorage.getItem(twinCharacterStorageKey);
      if (rawLook) {
        const parsed = JSON.parse(rawLook) as TwinCharacterLook;
        if (parsed && typeof parsed.lookJson === "string") {
          setTwinCharacter(parsed);
          return;
        }
      }
      setTwinCharacter(null);
    } catch {
      setTwinCharacter(null);
    }
  }, [sessionMode, twinCharacterStorageKey]);

  // Wake swarm whenever twinTraits or persisted swarm memory changes
  useEffect(() => {
    if (!twinTraits || !swarmRef.current) {
      setSwarmView(null);
      return;
    }
    try {
      const savedSwarm = localStorage.getItem(twinSwarmStorageKey);
      swarmRef.current.remember(savedSwarm, twinTraits);
    } catch {
      swarmRef.current.wake(twinTraits);
    }
    setSwarmView(swarmRef.current.view());
  }, [twinSwarmStorageKey, twinTraits]);

  // Auth Actions
  const signInWithGoogle = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithGooglePopup();
      try {
        localStorage.removeItem(GUEST_MODE_STORAGE_KEY);
      } catch {
        // ignore
      }
      setGuestActive(false);
    } catch (e) {
      setAuthError(e instanceof Error ? e.message : "Google Sign-In cancelled or blocked.");
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const continueAsGuest = useCallback(() => {
    setAuthError(null);
    setGuestActive(true);
    try {
      localStorage.setItem(GUEST_MODE_STORAGE_KEY, "1");
    } catch {
      // ignore
    }
  }, []);

  const signOutSession = useCallback(async () => {
    try {
      localStorage.removeItem(GUEST_MODE_STORAGE_KEY);
    } catch {
      // ignore
    }
    setGuestActive(false);
    if (firebaseUser) {
      await signOutUser();
    }
  }, [firebaseUser]);

  // Chart & Cycle Actions
  const selectChart = useCallback(
    (chartId: string) => {
      const chosen = charts.find((c) => c.id === chartId);
      if (!chosen) return;
      setSelectedChartId(chosen.id);
      recomputeAllForChart(chosen, charts);
    },
    [charts, recomputeAllForChart]
  );

  const selectZodiacFrame = useCallback((frame: ZodiacFrame) => {
    setSelectedZodiacFrame(frame);
    setInspectorTarget(null);
  }, []);

  const saveChart = useCallback(
    async (existingId: string | null, input: BirthInput, primaryChart: boolean) => {
      try {
        let id = existingId;
        if (!id) {
          id = await humanDesignStore.createChart({
            userId: currentUserId,
            name: input.name,
            birthDate: input.birthDate,
            birthTime: input.birthTime,
            timezoneId: input.timezoneId,
            utcOffsetMinutes: input.utcOffsetMinutes,
            uncertaintyMinutes: input.uncertaintyMinutes,
            nodeMode: input.nodeMode,
            placeLabel: input.placeLabel,
            primaryChart,
            latitudeDeg: input.latitudeDeg,
            longitudeDeg: input.longitudeDeg,
          });
        } else {
          await humanDesignStore.updateChart({
            userId: currentUserId,
            chartId: id,
            name: input.name,
            birthDate: input.birthDate,
            birthTime: input.birthTime,
            timezoneId: input.timezoneId,
            utcOffsetMinutes: input.utcOffsetMinutes,
            uncertaintyMinutes: input.uncertaintyMinutes,
            nodeMode: input.nodeMode,
            placeLabel: input.placeLabel,
            primaryChart,
            latitudeDeg: input.latitudeDeg,
            longitudeDeg: input.longitudeDeg,
          });
        }
        setSelectedChartId(id);
        showMessage("Chart saved and synchronized.");
      } catch (e) {
        showMessage(e instanceof Error ? e.message : "Unable to save chart.");
      }
    },
    [currentUserId, humanDesignStore, showMessage]
  );

  const deleteChart = useCallback(
    async (chartId: string) => {
      try {
        await humanDesignStore.deleteChart(currentUserId, chartId);
        showMessage("Chart deleted.");
      } catch (e) {
        showMessage(e instanceof Error ? e.message : "Delete failed.");
      }
    },
    [currentUserId, humanDesignStore, showMessage]
  );

  const recomputeTransit = useCallback(
    (ms: number, frame: ZodiacFrame) => {
      setTransitEpochMs(ms);
      setTransitFrame(frame);
      const base = allFrameCharts.get(frame) ?? calculatedChart;
      if (!base) return;
      setTransitOverlay(CyclesCalculator.calculateTransitOverlay(base, ms, frame));
    },
    [allFrameCharts, calculatedChart]
  );

  const updateTransitEpochMs = useCallback(
    (ms: number) => recomputeTransit(ms, transitFrame),
    [recomputeTransit, transitFrame]
  );

  const selectTransitFrame = useCallback(
    (frame: ZodiacFrame) => recomputeTransit(transitEpochMs, frame),
    [recomputeTransit, transitEpochMs]
  );

  const recomputeProgression = useCallback(
    (ms: number, frame: ZodiacFrame) => {
      setProgressionEpochMs(ms);
      setProgressionFrame(frame);
      const base = allFrameCharts.get(frame) ?? calculatedChart;
      if (!base) return;
      setSecondaryProgression(CyclesCalculator.calculateSecondaryProgression(base, ms, frame));
    },
    [allFrameCharts, calculatedChart]
  );

  const updateProgressionEpochMs = useCallback(
    (ms: number) => recomputeProgression(ms, progressionFrame),
    [progressionFrame, recomputeProgression]
  );

  const selectProgressionFrame = useCallback(
    (frame: ZodiacFrame) => recomputeProgression(progressionEpochMs, frame),
    [progressionEpochMs, recomputeProgression]
  );

  const updateReturnsYear = useCallback(
    (year: number) => {
      const clamped = Math.max(1900, Math.min(2100, year));
      setReturnsReferenceYear(clamped);
      if (!calculatedChart) return;
      setLifeReturns(CyclesCalculator.calculateLifeReturns(calculatedChart, clamped));
    },
    [calculatedChart]
  );

  const selectPartnerSavedChart = useCallback(
    (chartId: string) => {
      const partner = charts.find((c) => c.id === chartId);
      if (!partner || !calculatedChart) return;
      setPartnerChartId(chartId);
      setUseCustomPartner(false);
      const pChart = BodyGraphAnalyzer.calculateChart(savedChartToBirthInput(partner));
      setCompositeResult(CompositeAnalyzer.analyzeComposite(calculatedChart, pChart));
    },
    [calculatedChart, charts]
  );

  const applyCustomPartnerInput = useCallback(
    (input: BirthInput) => {
      setCustomPartnerInput(input);
      setUseCustomPartner(true);
      if (!calculatedChart) return;
      const pChart = BodyGraphAnalyzer.calculateChart(input);
      setCompositeResult(CompositeAnalyzer.analyzeComposite(calculatedChart, pChart));
    },
    [calculatedChart]
  );

  const addExperiment = useCallback(
    async (params: {
      dayNumber: number;
      hypothesis: string;
      contextText: string;
      somaticSignal: string;
      actionTaken: string;
      outcome: string;
      verdict: ExperimentVerdict;
    }) => {
      if (!selectedChartId) return;
      try {
        await humanDesignStore.addExperiment({
          userId: currentUserId,
          chartId: selectedChartId,
          ...params,
        });
        showMessage("Experiment day logged.");
      } catch (e) {
        showMessage(e instanceof Error ? e.message : "Failed to save log.");
      }
    },
    [currentUserId, humanDesignStore, selectedChartId, showMessage]
  );

  const updateExperimentOutcome = useCallback(
    async (experimentId: string, outcome: string, verdict: ExperimentVerdict) => {
      try {
        await humanDesignStore.updateExperimentOutcome({
          userId: currentUserId,
          experimentId,
          outcome,
          verdict,
        });
        showMessage("Experiment outcome updated.");
      } catch (e) {
        showMessage(e instanceof Error ? e.message : "Update failed.");
      }
    },
    [currentUserId, humanDesignStore, showMessage]
  );

  const deleteExperiment = useCallback(
    async (experimentId: string) => {
      await humanDesignStore.deleteExperiment(currentUserId, experimentId);
    },
    [currentUserId, humanDesignStore]
  );

  const addClaimTrial = useCallback(
    (
      frameCategory: LabFrameCategory,
      claimStatement: string,
      observableCriterion: string,
      confidencePct: number
    ) => {
      if (!selectedChartId) return;
      StudyLibraryStore.addClaimTrial({
        chartId: selectedChartId,
        frameCategory,
        claimStatement,
        observableCriterion,
        confidencePct,
      });
      showMessage("Hypothesis logged in Science Lab.");
    },
    [selectedChartId, showMessage]
  );

  const resolveClaimTrial = useCallback(
    (claimId: string, status: ClaimOutcomeStatus, evidenceNotes: string) => {
      StudyLibraryStore.resolveClaimTrial(claimId, status, evidenceNotes);
      showMessage("Science Lab verdict recorded.");
    },
    [showMessage]
  );

  const deleteClaimTrial = useCallback((claimId: string) => {
    StudyLibraryStore.deleteClaimTrial(claimId);
  }, []);

  const saveResonanceBeaconProfile = useCallback(
    async (params: {
      displayName: string;
      locationCity: string;
      goalsAndDreams: string;
      energeticOffering: string;
      seekingSupport: string;
      openForExchange: boolean;
      alsoPublishToCloud: boolean;
    }) => {
      if (!selectedChartId || !calculatedChart) return;
      resonanceRepo.saveLocalCircleMeta({
        chartId: selectedChartId,
        locationCity: params.locationCity.trim(),
        goalsAndDreams: params.goalsAndDreams.trim(),
        energeticOffering: params.energeticOffering.trim(),
        seekingSupport: params.seekingSupport.trim(),
        openForExchange: params.openForExchange,
      });
      if (!params.alsoPublishToCloud) {
        showMessage("Resonance Beacon saved locally for Saved Circle matching.");
        return;
      }
      if (!isCloudAccount) {
        showMessage("Saved locally. Sign in with Google to publish on the Cloud Resonance Network.");
        return;
      }
      try {
        const beacon = ResonanceEngine.beaconFromCharts({
          userId: currentUserId,
          displayName: params.displayName,
          tropicalChart: calculatedChart,
          allFrameCharts,
          locationCity: params.locationCity,
          goalsAndDreams: params.goalsAndDreams,
          energeticOffering: params.energeticOffering,
          seekingSupport: params.seekingSupport,
          openForExchange: params.openForExchange,
        });
        await resonanceRepo.upsertOwnCloudBeacon(beacon);
        showMessage("Resonance Beacon published to Cloud Network.");
      } catch (e) {
        showMessage(e instanceof Error ? e.message : "Cloud Beacon sync failed.");
      }
    },
    [
      allFrameCharts,
      calculatedChart,
      currentUserId,
      isCloudAccount,
      resonanceRepo,
      selectedChartId,
      showMessage,
    ]
  );

  const saveFullResidentIdentity = useCallback(
    async (params: {
      displayName: string;
      locationCity: string;
      interestsCsv: string;
      skillsCsv: string;
      goalsAndDreams: string;
      energeticOffering: string;
      seekingSupport: string;
      endeavors: string;
      discoverable: boolean;
      shareLocation: boolean;
      openForExchange: boolean;
      avatarBase64: string | null;
      digitalTwinEnabled: boolean;
      digitalTwinName: string;
    }) => {
      if (!selectedChartId || !calculatedChart) return;
      const beacon = ResonanceEngine.beaconFromCharts({
        userId: currentUserId,
        displayName: params.displayName,
        tropicalChart: calculatedChart,
        allFrameCharts,
        locationCity: params.locationCity,
        goalsAndDreams: params.goalsAndDreams,
        energeticOffering: params.energeticOffering,
        seekingSupport: params.seekingSupport,
        openForExchange: params.openForExchange,
      });
      resonanceRepo.saveLocalCircleMeta({
        chartId: selectedChartId,
        locationCity: params.locationCity.trim(),
        goalsAndDreams: params.goalsAndDreams.trim(),
        energeticOffering: params.energeticOffering.trim(),
        seekingSupport: params.seekingSupport.trim(),
        openForExchange: params.openForExchange,
      });
      const twinName = params.digitalTwinName.trim() || "Mirror Companion";
      const profile: ResidentProfile = {
        id: currentUserId,
        userId: currentUserId,
        displayName: beacon.displayName,
        hdType: beacon.hdType,
        authority: beacon.authority,
        profileCode: beacon.profileCode,
        incarnationCross: beacon.incarnationCross,
        incarnationQuarter: beacon.incarnationQuarter,
        definedCenters: beacon.definedCenters,
        activatedGates: beacon.activatedGates,
        sunEarthGateLines: beacon.sunEarthGateLines,
        draconicMeanSunGate: beacon.draconicMeanSunGate,
        draconicTrueSunGate: beacon.draconicTrueSunGate,
        faganSunGate: beacon.faganSunGate,
        locationCity: params.locationCity.trim(),
        timezoneId: beacon.timezoneId,
        utcOffsetMinutes: beacon.utcOffsetMinutes,
        interests: params.interestsCsv
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        skills: params.skillsCsv
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        goalsAndDreams: params.goalsAndDreams.trim(),
        energeticOffering: params.energeticOffering.trim(),
        seekingSupport: params.seekingSupport.trim(),
        endeavors: params.endeavors.trim(),
        discoverable: params.discoverable,
        shareLocation: params.shareLocation,
        openForExchange: params.openForExchange,
        avatarBase64: params.avatarBase64,
        digitalTwinEnabled: params.digitalTwinEnabled,
        digitalTwinName: twinName,
        digitalTwinAddress: OntologicalAddressHelper.forResidentTwin(currentUserId).uri,
      };
      setOwnResidentProfile(profile);
      setDigitalTwinAgent((prev) => ({
        ...prev,
        enabled: params.digitalTwinEnabled,
        name: twinName,
        lastUpdatedMs: Date.now(),
      }));
      if (!isCloudAccount || !socialAndPodsRepo) {
        showMessage("Resident identity saved locally.");
        return;
      }
      try {
        await socialAndPodsRepo.upsertResidentProfile(profile);
        showMessage("Resident identity saved & synchronized to Resonance Network.");
      } catch (e) {
        showMessage(e instanceof Error ? e.message : "Resident identity sync failed.");
      }
    },
    [
      allFrameCharts,
      calculatedChart,
      currentUserId,
      isCloudAccount,
      resonanceRepo,
      selectedChartId,
      showMessage,
      socialAndPodsRepo,
    ]
  );

  const persistTriggerState = useCallback(
    (next: TwinTriggerState) => {
      try {
        localStorage.setItem(twinTriggerStorageKey, TwinTriggerEngine.serialize(next));
      } catch {
        // ignore storage quota
      }
    },
    [twinTriggerStorageKey]
  );

  const twinHears = useCallback(
    (text: string) => {
      if (!twinTraits || !text.trim()) return;
      setTwinTriggerState((prev) => {
        const next = TwinTriggerEngine.trigger(prev, twinTraits, text, Date.now());
        setTwinTriggerPast((past) => [...past.slice(-59), prev]);
        persistTriggerState(next);
        return next;
      });
    },
    [persistTriggerState, twinTraits]
  );

  const twinGoesBack = useCallback(() => {
    setTwinTriggerPast((past) => {
      if (past.length === 0) return past;
      const last = past[past.length - 1];
      setTwinTriggerState(last);
      persistTriggerState(last);
      return past.slice(0, -1);
    });
  }, [persistTriggerState]);

  const twinMatchedWords = useCallback(
    (finished: SwarmFinishedWordPayload[]) => {
      if (!twinTraits || finished.length === 0) return;
      setTwinTriggerState((prev) => {
        let next = prev;
        const nowMs = Date.now();
        for (const payload of finished) {
          next = TwinTriggerEngine.matched(next, twinTraits, payload, nowMs);
        }
        persistTriggerState(next);
        return next;
      });
    },
    [persistTriggerState, twinTraits]
  );

  const twinMeets = useCallback((chartId: string | null) => {
    setTwinWithChartId(chartId);
  }, []);

  const stepTwinSwarm = useCallback(
    (places?: string[]) => {
      if (!twinTraits || !swarmRef.current) return;
      const named: NamedEntity[] = [
        ...(places && places.length > 0
          ? places.map((name, idx) => ({ name, kind: "PLACE" as const, here: idx === 0 }))
          : [
              { name: "Indiverse House", kind: "PLACE" as const, here: true },
              { name: "BodyGraph", kind: "PLACE" as const, here: false },
              { name: "Swarm", kind: "PLACE" as const, here: true },
              { name: "Situations", kind: "PLACE" as const, here: false },
            ]),
        ...charts
          .filter((c) => c.id !== selectedChartId)
          .slice(0, 8)
          .map((c) => ({
            name: c.name,
            kind: "PERSON" as const,
            here: c.id === twinWithChartId,
          })),
        ...myPods.slice(0, 6).map((p) => ({
          name: p.name,
          kind: "THING" as const,
          here: true,
        })),
      ];
      swarmRef.current.surround(twinTraits, named);
      const finished = swarmRef.current.move(Date.now());
      try {
        localStorage.setItem(twinSwarmStorageKey, swarmRef.current.toJson());
      } catch {
        // ignore
      }
      setSwarmView(swarmRef.current.view());
      if (finished.length > 0) {
        twinMatchedWords(finished);
      }
    },
    [charts, myPods, selectedChartId, twinMatchedWords, twinSwarmStorageKey, twinTraits, twinWithChartId]
  );

  useEffect(() => {
    if (sessionMode === "gate" || !digitalTwinAgent.enabled || !swarmActive || !twinTraits) return;
    const timer = setInterval(() => {
      stepTwinSwarm();
    }, 1500);
    return () => clearInterval(timer);
  }, [digitalTwinAgent.enabled, sessionMode, stepTwinSwarm, swarmActive, twinTraits]);

  const toggleSwarmActive = useCallback((active?: boolean) => {
    setSwarmActive((prev) => (typeof active === "boolean" ? active : !prev));
  }, []);

  const twinWears = useCallback(
    (name: string, lookJson: string, pictureDataUrl: string) => {
      const nextLook: TwinCharacterLook = {
        name: name.trim() || digitalTwinAgent.name || "Mirror Companion",
        lookJson,
        pictureDataUrl,
        savedAtMs: Date.now(),
      };
      setTwinCharacter((prev) => {
        if (prev) setTwinLookPast((past) => [...past.slice(-15), prev]);
        return nextLook;
      });
      try {
        localStorage.setItem(twinCharacterStorageKey, JSON.stringify(nextLook));
      } catch {
        // ignore
      }
      showMessage(`Given new look to ${nextLook.name}.`);
    },
    [digitalTwinAgent.name, showMessage, twinCharacterStorageKey]
  );

  const twinLookGoesBack = useCallback(() => {
    setTwinLookPast((past) => {
      if (past.length === 0) return past;
      const last = past[past.length - 1];
      setTwinCharacter(last);
      try {
        localStorage.setItem(twinCharacterStorageKey, JSON.stringify(last));
      } catch {
        // ignore
      }
      showMessage("Restored previous Twin look.");
      return past.slice(0, -1);
    });
  }, [showMessage, twinCharacterStorageKey]);

  const saveMyLifeVaultEntry = useCallback(
    async (params: {
      id: string | null;
      layerKey: string;
      title: string;
      content: string;
      moodOrEnergy: string;
      tagsCsv: string;
    }) => {
      if (digitalTwinAgent.enabled && twinTraits) {
        twinHears(`${params.title}\n${params.content}`);
      }
      if (!isCloudAccount || !socialAndPodsRepo) {
        showMessage(
          digitalTwinAgent.enabled
            ? "Twin absorbed the note locally. Sign in with Google to sync Vault to cloud."
            : "Sign in with Google to save to cloud My Life Vault."
        );
        return;
      }
      try {
        await socialAndPodsRepo.upsertMyLifeVaultEntry({
          id: params.id ?? "",
          userId: currentUserId,
          layerKey: params.layerKey,
          title: params.title,
          content: params.content,
          moodOrEnergy: params.moodOrEnergy,
          tags: params.tagsCsv
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          sharedToCircle: false,
        });
        showMessage("Saved to private My Life Vault.");
      } catch (e) {
        showMessage(e instanceof Error ? e.message : "Vault save failed.");
      }
    },
    [
      currentUserId,
      digitalTwinAgent.enabled,
      isCloudAccount,
      showMessage,
      socialAndPodsRepo,
      twinHears,
      twinTraits,
    ]
  );

  const deleteMyLifeVaultEntry = useCallback(
    async (entryId: string) => {
      if (!isCloudAccount || !socialAndPodsRepo) return;
      await socialAndPodsRepo.deleteMyLifeVaultEntry(currentUserId, entryId);
      showMessage("Removed from My Life Vault.");
    },
    [currentUserId, isCloudAccount, showMessage, socialAndPodsRepo]
  );

  const shareMyLifeEntryToCircle = useCallback(
    async (entry: MyLifeVaultEntry) => {
      if (!isCloudAccount || !socialAndPodsRepo) {
        showMessage("Sign in with Google to share deliberately to Circle Social.");
        return;
      }
      const authorName =
        ownResidentProfile?.displayName?.trim() || calculatedChart?.input.name || "Resident";
      const badge = calculatedChart
        ? `${calculatedChart.hdType.name} · ${calculatedChart.profile.code}`
        : "Resident";
      try {
        await socialAndPodsRepo.createPost({
          authorId: currentUserId,
          authorName,
          authorBadge: badge,
          authorAvatarBase64: ownResidentProfile?.avatarBase64 ?? null,
          tag: "MyLife Milestone",
          bodyText: `${entry.title}\n\n${entry.content}`,
          imageBase64: null,
          visibility: "public",
          provenanceState: "DIRECT_OBSERVATION",
        });
        await socialAndPodsRepo.upsertMyLifeVaultEntry({ ...entry, sharedToCircle: true });
        showMessage("Shared selected milestone to Circle Social.");
      } catch (e) {
        showMessage(e instanceof Error ? e.message : "Share failed.");
      }
    },
    [
      calculatedChart,
      currentUserId,
      isCloudAccount,
      ownResidentProfile,
      showMessage,
      socialAndPodsRepo,
    ]
  );

  const shareLabFindingToCircle = useCallback(
    async (claim: ClaimTrial) => {
      if (!isCloudAccount || !socialAndPodsRepo) {
        showMessage("Sign in with Google to publish Science Lab findings to Circle Social.");
        return;
      }
      const prov =
        claim.status === "pending"
          ? "HYPOTHESIS"
          : claim.status === "confirmed"
          ? "VERIFIED_RESULT"
          : "DIRECT_OBSERVATION";
      const authorName =
        ownResidentProfile?.displayName?.trim() || calculatedChart?.input.name || "Researcher";
      const badge = calculatedChart
        ? `${calculatedChart.hdType.name} · ${calculatedChart.profile.code}`
        : "Science Lab";
      const body = [
        `[${claim.frameCategory} · ${prov} · ${claim.confidencePct}% confidence]`,
        `Claim: ${claim.claimStatement}`,
        claim.observableCriterion ? `Criterion: ${claim.observableCriterion}` : "",
        claim.evidenceNotes ? `Evidence: ${claim.evidenceNotes}` : "",
      ]
        .filter(Boolean)
        .join("\n");
      try {
        await socialAndPodsRepo.createPost({
          authorId: currentUserId,
          authorName,
          authorBadge: badge,
          authorAvatarBase64: ownResidentProfile?.avatarBase64 ?? null,
          tag: "Science Lab Finding",
          bodyText: body,
          imageBase64: null,
          visibility: "public",
          provenanceState: prov,
        });
        showMessage("Published Science Lab finding to Circle.");
      } catch (e) {
        showMessage(e instanceof Error ? e.message : "Publish failed.");
      }
    },
    [
      calculatedChart,
      currentUserId,
      isCloudAccount,
      ownResidentProfile,
      showMessage,
      socialAndPodsRepo,
    ]
  );

  const markNotificationRead = useCallback(
    async (notificationId: string) => {
      if (!isCloudAccount || !socialAndPodsRepo) return;
      await socialAndPodsRepo.markNotificationRead(currentUserId, notificationId);
    },
    [currentUserId, isCloudAccount, socialAndPodsRepo]
  );

  const blockResident = useCallback(
    async (targetUid: string, reason = "Hidden by resident") => {
      if (!isCloudAccount || !socialAndPodsRepo || targetUid === currentUserId) return;
      await socialAndPodsRepo.blockResident(currentUserId, targetUid, reason);
      showMessage("Resident blocked and removed from feeds.");
    },
    [currentUserId, isCloudAccount, showMessage, socialAndPodsRepo]
  );

  const reportContent = useCallback(
    async (
      targetType: "post" | "resident" | "message" | "pod",
      targetId: string,
      reason: string
    ) => {
      if (!isCloudAccount || !socialAndPodsRepo) return;
      await socialAndPodsRepo.submitReport(currentUserId, targetType, targetId, reason);
      showMessage("Report submitted for review.");
    },
    [currentUserId, isCloudAccount, showMessage, socialAndPodsRepo]
  );

  const toggleDigitalTwin = useCallback(
    async (enabled: boolean, name: string, frameFocus: ZodiacFrame) => {
      const cleanName = name.trim() || "Mirror Companion";
      const note = enabled
        ? `Twin enabled with read-only vault boundary (${cleanName})`
        : "Twin paused by resident";
      setDigitalTwinAgent((prev) => ({
        ...prev,
        enabled,
        name: cleanName,
        activeFrameFocus: frameFocus,
        developmentalNotes: [note, ...prev.developmentalNotes].slice(0, 12),
        lastUpdatedMs: Date.now(),
      }));
      showMessage(
        enabled
          ? "Mirror Twin active (requires approval for external dispatches)."
          : "Mirror Twin paused."
      );
      if (isCloudAccount && socialAndPodsRepo && ownResidentProfile) {
        await socialAndPodsRepo.upsertResidentProfile({
          ...ownResidentProfile,
          digitalTwinEnabled: enabled,
          digitalTwinName: cleanName,
          digitalTwinAddress: OntologicalAddressHelper.forResidentTwin(currentUserId).uri,
        });
      }
    },
    [currentUserId, isCloudAccount, ownResidentProfile, showMessage, socialAndPodsRepo]
  );

  const dispatchSwarmProposal = useCallback(
    (targetAddressUri: string, intent: string, requiresHumanApproval: boolean) => {
      const target = swarmBridgeRef.current.resolveAddress(targetAddressUri);
      if (!target) {
        showMessage("Invalid ontological address. Use onto://namespace/id/aspect.");
        return;
      }
      const proposal = swarmBridgeRef.current.proposeHandoff({
        twin: digitalTwinAgent,
        targetAddress: target,
        intent,
        requiresExplicitApproval: requiresHumanApproval,
      });
      setSwarmProposalHistory((prev) => [proposal, ...prev].slice(0, 10));
      showMessage(proposal.protocolNote);
    },
    [digitalTwinAgent, showMessage]
  );

  const proposeResonanceExchange = useCallback(
    async (match: ResonanceMatchResult, customProposal: string) => {
      if (match.isLocalCircle) {
        showMessage(
          "Saved Circle chart — ask the Life Coach for a joint plan or share the exchange card directly."
        );
        return;
      }
      if (!selfResonanceBeacon) return;
      const proposalText = customProposal.trim() || match.suggestedExchange;
      try {
        await resonanceRepo.proposeResonanceLink({
          toBeacon: match.candidate,
          fromName: selfResonanceBeacon.displayName,
          resonanceScore: match.totalScore,
          electromagneticChannels: match.electromagneticChannels,
          exchangeProposal: proposalText,
          locationNote: match.locationMatchNote,
        });
        showMessage(`Energetic exchange link proposed to ${match.candidate.displayName}.`);
      } catch (e) {
        showMessage(e instanceof Error ? e.message : "Unable to propose link.");
      }
    },
    [resonanceRepo, selfResonanceBeacon, showMessage]
  );

  const respondToResonanceLink = useCallback(
    async (linkId: string, nextStatus: ResonanceLinkStatus) => {
      try {
        await resonanceRepo.updateLinkStatus(linkId, nextStatus);
        showMessage(`Resonance link updated: ${RESONANCE_LINK_STATUS_LABEL[nextStatus]}.`);
      } catch (e) {
        showMessage(e instanceof Error ? e.message : "Unable to update link.");
      }
    },
    [resonanceRepo, showMessage]
  );

  const saveMechanicNote = useCallback(
    (key: string, note: string) => {
      Resonance16Store.saveMechanicNote(key, note);
      showMessage("Mechanic note saved.");
    },
    [showMessage]
  );

  const value: AppStateContextValue = {
    authReady,
    firebaseUser,
    sessionMode,
    currentUserId,
    isSignedInUser: isCloudAccount,
    cloudSyncActive: isCloudAccount,
    authError,
    authLoading,
    signInWithGoogle,
    continueAsGuest,
    signOutSession,

    humanDesignStore,
    socialAndPodsRepo,

    themePreset,
    setThemePreset,

    charts,
    chartsLoading,
    selectedChartId,
    calculatedChart,
    selectedZodiacFrame,
    allFrameCharts,
    activeFrameChart,
    sensitivityReport,
    isCalculatingChart,
    chartCalculationError,

    experiments,
    claimTrials,
    calibrationSummary,
    selfManuals,

    selectedMapKind,
    selectedQuestionLens,
    selectedTopicFocus,
    selectMapKind: setSelectedMapKind,
    selectQuestionLens: setSelectedQuestionLens,
    selectTopicFocus: setSelectedTopicFocus,

    transitEpochMs,
    transitFrame,
    transitOverlay,
    progressionEpochMs,
    progressionFrame,
    secondaryProgression,
    returnsReferenceYear,
    lifeReturns,
    partnerChartId,
    customPartnerInput,
    useCustomPartner,
    compositeResult,

    inspectorTarget,
    openInspector: setInspectorTarget,

    selfResonanceBeacon,
    resonanceMatches,
    cloudBeaconsCount: openCloudBeacons.length,
    myResonanceLinks,
    r16State,
    studyDocs,
    ownResidentProfile,
    discoverableResidents: filteredDiscoverableResidents,
    publicPods,
    myPods,
    myLifeVaultEntries,
    notifications,
    blockedUids,
    digitalTwinAgent,
    swarmProposalHistory,
    twinTraits,
    twinWithChartId,
    twinTriggerState,
    twinCanGoBack: twinTriggerPast.length > 0,
    swarmView,
    swarmActive,
    twinCharacter,
    twinLookCanGoBack: twinLookPast.length > 0,

    snackbarMessage,
    showMessage,
    clearSnackbar,

    selectChart,
    selectZodiacFrame,
    saveChart,
    deleteChart,
    updateTransitEpochMs,
    selectTransitFrame,
    updateProgressionEpochMs,
    selectProgressionFrame,
    updateReturnsYear,
    selectPartnerSavedChart,
    applyCustomPartnerInput,
    addExperiment,
    updateExperimentOutcome,
    deleteExperiment,
    addClaimTrial,
    resolveClaimTrial,
    deleteClaimTrial,
    saveResonanceBeaconProfile,
    saveFullResidentIdentity,
    saveMyLifeVaultEntry,
    deleteMyLifeVaultEntry,
    shareMyLifeEntryToCircle,
    shareLabFindingToCircle,
    markNotificationRead,
    blockResident,
    reportContent,
    toggleDigitalTwin,
    dispatchSwarmProposal,
    twinMeets,
    twinHears,
    twinGoesBack,
    toggleSwarmActive,
    stepTwinSwarm,
    twinWears,
    twinLookGoesBack,
    proposeResonanceExchange,
    respondToResonanceLink,
    saveMechanicNote,
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used inside AppStateProvider");
  return ctx;
}
