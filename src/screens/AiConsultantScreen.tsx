import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Bot,
  Building2,
  CheckCircle2,
  Compass,
  Download,
  FileUp,
  Layers,
  Lock,
  MessageSquarePlus,
  Network,
  Palette,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { IndiversePanel } from "../components/IndiversePanel";
import { TwinAgentCard } from "../components/TwinAgentCard";
import { TwinCharacterCard } from "../components/TwinCharacterCard";
import { TwinSwarmPanel } from "../components/TwinSwarmPanel";
import { TwinTraitsPanel } from "../components/TwinTraitsPanel";
import { TwinTriggersPanel } from "../components/TwinTriggersPanel";
import {
  DigitalTwinAndPodEngine,
  OntologicalAddressHelper,
} from "../engine/digitalTwinAndPodEngine";
import { useAiConsultant } from "../hooks/useAiConsultant";
import { useAppState } from "../hooks/useAppState";
import {
  ALL_ZODIAC_FRAMES,
  CONSULTANT_MODE_META,
  ZODIAC_FRAME_META,
  type ConsultantMode,
  type ZodiacFrame,
} from "../types/models";
import { MyLifeAndTwinSection } from "./MyLifeAndTwinSection";

export type TwinHubTab =
  | "SYNTHIA_WORLD"
  | "INDIVERSE_HOUSE"
  | "SWARM_SITUATIONS"
  | "TRAITS_WHEEL"
  | "DIALOGUE"
  | "INDIVERSE_SWARM"
  | "VAULT"
  | "MANUALS";

interface AiConsultantScreenProps {
  activeSubTab?: TwinHubTab;
  onSelectSubTab?: (tab: TwinHubTab) => void;
}

const INDIVERSE_DIMENSION_LABEL: Record<ZodiacFrame, { title: string; role: string }> = {
  tropical: { title: "Tropical", role: "Base Body · Form" },
  draconicMean: { title: "Draconic Mean", role: "Soul Arc · Memory" },
  draconicTrue: { title: "Draconic True", role: "Ego Axis · Present" },
  siderealFagan: { title: "Sidereal Fagan", role: "Deep Mind · Witness" },
};

const STARTER_PROMPTS: Record<ConsultantMode, string[]> = {
  CHART_READER: [
    "Compare my 4 Indiverse frames (Tropical Base vs Draconic Soul/Ego vs Sidereal Mind).",
    "How do my natal Big Fixed Stars and Asteroids influence my active BodyGraph Gates?",
    "Summarize my PHS Digestion, Environment, Perspective & Motivation Variables.",
  ],
  LIFE_COACH: [
    "Design a 7-day strategy & inner authority experiment for me.",
    "Review my Science Lab hit-rates and suggest my next falsifiable claim.",
    "Where does my open-center conditioning cause the most leaks?",
  ],
  MIMO_INTERVIEW: [
    "Start my Personal Self-Manual documentary interview.",
    "Ask me about a past irreversible decision and what it revealed about my values.",
    "Help clarify the core creative tension in my work right now.",
  ],
  CHOICE_ASSISTANT: [
    "Help me weigh two career directions using my Inner Authority & Self-Manual.",
    "Check whether this decision carries open-center urgency or true alignment.",
    "What cooling-off checklist should I follow before committing?",
  ],
};

export const AiConsultantScreen: React.FC<AiConsultantScreenProps> = ({
  activeSubTab,
  onSelectSubTab,
}) => {
  const {
    activeFrameChart,
    allFrameCharts,
    selectedZodiacFrame,
    selectZodiacFrame,
    digitalTwinAgent,
    twinCharacter,
    twinTriggerState,
    swarmView,
    swarmProposalHistory,
    toggleDigitalTwin,
    dispatchSwarmProposal,
    discoverableResidents,
    myPods,
    publicPods,
    saveResonanceBeaconProfile,
    openInspector,
    showMessage,
  } = useAppState();

  const {
    mode,
    setMode,
    messages,
    streamState,
    draftSelfManual,
    setDraftSelfManual,
    isSynthesizingManual,
    draftResonanceProfile,
    setDraftResonanceProfile,
    isDistillingResonance,
    savedManuals,
    studyDocs,
    infoMessage,
    clearInfoMessage,
    sendUserMessage,
    clearMessages,
    importStudyDocument,
    addStudyNote,
    toggleStudyDoc,
    deleteStudyDoc,
    synthesizeSelfManual,
    saveSelfManual,
    updateManualConsent,
    deleteManual,
    distillResonanceBeacon,
  } = useAiConsultant();

  const [internalHubTab, setInternalHubTab] = useState<TwinHubTab>("SYNTHIA_WORLD");
  const hubTab = activeSubTab ?? internalHubTab;
  const setHubTab = (tab: TwinHubTab) => {
    if (onSelectSubTab) onSelectSubTab(tab);
    setInternalHubTab(tab);
  };
  const [showLookStudio, setShowLookStudio] = useState(false);
  const [twinNameDraft, setTwinNameDraft] = useState(digitalTwinAgent.name);
  const [inputText, setInputText] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [manualConsent, setManualConsent] = useState(true);

  // Indiverse Swarm Dispatcher
  const [targetUri, setTargetUri] = useState(
    "onto://humandesign.circle/harmonic-systems/mirror-twin"
  );
  const [swarmIntent, setSwarmIntent] = useState(
    "Explore Penta synergy, shared channels & study exchange"
  );
  const [requireApproval, setRequireApproval] = useState(true);

  const enabledDocsCount = useMemo(
    () => studyDocs.filter((d) => d.enabled).length,
    [studyDocs]
  );

  const activeStarCount = useMemo(
    () =>
      activeFrameChart?.fixedStarsPersonality.filter((s) => s.conjunctions.length > 0).length ?? 0,
    [activeFrameChart]
  );

  const podGaps = useMemo(
    () =>
      [...myPods, ...publicPods].slice(0, 4).map((pod) => ({
        pod,
        gaps: DigitalTwinAndPodEngine.analyzePodGaps(pod, discoverableResidents),
      })),
    [discoverableResidents, myPods, publicPods]
  );

  const handleToggleTwin = async () => {
    const nextEnabled = !digitalTwinAgent.enabled;
    const cleanName = twinNameDraft.trim() || digitalTwinAgent.name || "Mirror Companion";
    await toggleDigitalTwin(nextEnabled, cleanName, selectedZodiacFrame);
    showMessage(
      nextEnabled
        ? `${cleanName} activated in Indiverse Swarm (${ZODIAC_FRAME_META[selectedZodiacFrame].shortLabel})`
        : `${cleanName} paused (Local standby)`
    );
  };

  const handleFocusFrame = async (frame: ZodiacFrame) => {
    selectZodiacFrame(frame);
    if (digitalTwinAgent.enabled) {
      await toggleDigitalTwin(true, twinNameDraft.trim() || digitalTwinAgent.name, frame);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const text = inputText;
    setInputText("");
    await sendUserMessage(text);
  };

  const handleUploadStudyFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    await importStudyDocument(file);
  };

  const handleSaveManual = async () => {
    if (!draftSelfManual) return;
    await saveSelfManual(draftSelfManual, manualConsent);
  };

  const handleDownloadManual = (title: string, md: string) => {
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleApplyResonanceDraft = async () => {
    if (!draftResonanceProfile) return;
    await saveResonanceBeaconProfile({
      displayName: activeFrameChart?.input.name || "Explorer",
      locationCity: draftResonanceProfile.locationCity,
      goalsAndDreams: draftResonanceProfile.goalsAndDreams,
      energeticOffering: draftResonanceProfile.energeticOffering,
      seekingSupport: draftResonanceProfile.seekingSupport,
      openForExchange: true,
      alsoPublishToCloud: false,
    });
    setDraftResonanceProfile(null);
    showMessage("Distilled Resonance Beacon applied locally.");
  };

  return (
    <div className="space-y-4">
      {/* Digital Twin / Indiverse Identity Hero */}
      <div className="rounded-3xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            {twinCharacter?.pictureDataUrl ? (
              <img
                src={twinCharacter.pictureDataUrl}
                alt={digitalTwinAgent.name}
                className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl border border-[var(--primary)]/50 object-cover shrink-0"
              />
            ) : null}
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[var(--primary)]">
                <span className="inline-flex items-center gap-1.5">
                  <Bot className="h-3.5 w-3.5 shrink-0" />
                  Indiverse Digital Twin
                </span>
                <span>·</span>
                <span className={digitalTwinAgent.enabled ? "text-emerald-300" : "text-[var(--muted)]"}>
                  {digitalTwinAgent.enabled ? "Online in Swarm" : "Standby Mirror"}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 text-[var(--secondary)]">
                  <ShieldCheck className="h-3 w-3 shrink-0" />
                  Vault Sealed
                </span>
              </div>

              <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink)] break-words">
                {digitalTwinAgent.name}
                {activeFrameChart ? ` · ${activeFrameChart.input.name}` : ""}
              </h1>

              <p className="font-mono text-[11px] text-[var(--muted)] break-all">
                {digitalTwinAgent.address.uri}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
            <input
              type="text"
              aria-label="Digital Twin Name"
              value={twinNameDraft}
              onChange={(e) => setTwinNameDraft(e.target.value)}
              placeholder="Twin Name..."
              className="rounded-xl border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)] outline-none sm:w-40"
            />
            <button
              type="button"
              onClick={() => setShowLookStudio((v) => !v)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer shrink-0 ${
                showLookStudio
                  ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)]"
                  : "border-[var(--outline)] bg-[var(--surface-low)] text-[var(--ink)]"
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              Look
            </button>
            <button
              type="button"
              onClick={() => void handleToggleTwin()}
              className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer transition shrink-0 ${
                digitalTwinAgent.enabled
                  ? "bg-emerald-600 text-white hover:bg-emerald-500"
                  : "bg-[var(--primary)] text-[var(--on-primary)] hover:opacity-90"
              }`}
            >
              {digitalTwinAgent.enabled ? "Twin Active · Pause" : "Activate Digital Twin"}
            </button>
          </div>
        </div>

        {showLookStudio && <TwinCharacterCard />}

        {/* 4 Indiverse Multi-Frame Dimensions */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              <Layers className="h-3.5 w-3.5 text-[var(--primary)]" />
              4 Indiverse Coordinate Dimensions (Body · Soul · Ego · Mind)
            </span>
            {activeFrameChart && (
              <span className="font-mono text-[11px] text-[var(--muted)]">
                {activeStarCount} Active Star Parans · {activeFrameChart.asteroidPersonality.length} Asteroids
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {ALL_ZODIAC_FRAMES.map((frame) => {
              const fc = allFrameCharts.get(frame);
              const active = selectedZodiacFrame === frame;
              const dim = INDIVERSE_DIMENSION_LABEL[frame];
              const pSun = fc?.personalityActivations.find((a) => a.body === "SUN");
              const chiron = fc?.asteroidPersonality.find((a) => a.id === "CHIRON");

              return (
                <button
                  key={frame}
                  type="button"
                  onClick={() => void handleFocusFrame(frame)}
                  className={`min-w-0 rounded-xl border p-2.5 text-left transition cursor-pointer ${
                    active
                      ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)]"
                      : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--ink)] hover:border-[var(--outline)]"
                  }`}
                >
                  <div className="text-[10px] font-semibold uppercase tracking-wider opacity-85 truncate">
                    {dim.title} · {dim.role}
                  </div>
                  {fc && (
                    <>
                      <div className="mt-1 font-mono text-xs font-semibold truncate">
                        {fc.hdType.name} · {fc.profile.code}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] opacity-80 truncate">
                        ☉ G{pSun?.sub.gate}.{pSun?.sub.line}
                        {chiron ? ` · ⚷ G${chiron.sub.gate}.${chiron.sub.line}` : ""}
                      </div>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Twin Sub-Tabs */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pt-1 pb-0.5 sm:pb-0">
          {(
            [
              ["SYNTHIA_WORLD", "Synthia & 3D World", Sparkles],
              ["INDIVERSE_HOUSE", "Indiverse House", Building2],
              [
                "SWARM_SITUATIONS",
                `Swarm & Situations (${twinTriggerState.situations.length}/${swarmView?.lit.length ?? 0})`,
                Layers,
              ],
              ["TRAITS_WHEEL", "384 Traits & Sky", Compass],
              ["DIALOGUE", "Twin Dialogue", Bot],
              ["INDIVERSE_SWARM", `Mesh & Pods (${swarmProposalHistory.length})`, Network],
              ["VAULT", "My Life Vault", Lock],
              ["MANUALS", `Manuals & Docs (${savedManuals.length}/${studyDocs.length})`, BookOpen],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setHubTab(id)}
              className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer transition ${
                hubTab === id
                  ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--on-primary)] font-semibold"
                  : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              {label}
            </button>
          ))}
        </div>

        {infoMessage && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--primary)] bg-[var(--primary-container)]/40 px-3 py-2 text-xs text-[var(--ink)]">
            <span className="min-w-0 break-words">{infoMessage}</span>
            <button
              type="button"
              onClick={clearInfoMessage}
              className="text-[11px] underline text-[var(--primary)] shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* TAB: SYNTHIA LIVING ORGANISM, 3D WORLD & 3D AVATAR STATION */}
      {hubTab === "SYNTHIA_WORLD" && (
        <div className="space-y-4">
          <TwinAgentCard defaultOpen />
          <TwinCharacterCard />
          <IndiversePanel />
        </div>
      )}

      {/* TAB: TWIN DIALOGUE & COACHING */}
      {hubTab === "DIALOGUE" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-display text-base font-semibold text-[var(--ink)]">
                  {CONSULTANT_MODE_META[mode].label}
                </h2>
                <p className="text-xs text-[var(--muted)]">{CONSULTANT_MODE_META[mode].subtitle}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void distillResonanceBeacon()}
                  disabled={isDistillingResonance}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--primary)] bg-[var(--primary-container)] px-3 py-1.5 text-xs font-medium text-[var(--on-primary-container)] cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5" />
                  Distill Resonance Beacon
                </button>
                <button
                  type="button"
                  onClick={() => setHubTab("MANUALS")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[var(--tertiary)]" />
                  {enabledDocsCount} Docs Active
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(Object.keys(CONSULTANT_MODE_META) as ConsultantMode[]).map((m) => {
                const active = mode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`min-w-0 break-words rounded-xl border px-3 py-2 text-left text-xs transition cursor-pointer ${
                      active
                        ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                        : "border-[var(--outline)] bg-[var(--surface-low)] text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {CONSULTANT_MODE_META[m].label}
                  </button>
                );
              })}
            </div>
          </div>

          {draftResonanceProfile && (
            <div className="rounded-2xl border border-[var(--secondary)] bg-[var(--card)] p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[var(--secondary)]">
                  Distilled Twin Resonance Beacon
                </span>
                <button
                  type="button"
                  onClick={() => setDraftResonanceProfile(null)}
                  className="text-[var(--muted)] underline cursor-pointer"
                >
                  Close
                </button>
              </div>
              <p className="text-[var(--ink)]">
                <strong>Goals & Dreams:</strong> {draftResonanceProfile.goalsAndDreams}
              </p>
              <p className="text-[var(--ink)]">
                <strong>Energetic Offering:</strong> {draftResonanceProfile.energeticOffering}
              </p>
              <p className="text-[var(--ink)]">
                <strong>Seeking Support:</strong> {draftResonanceProfile.seekingSupport}
              </p>
              <button
                type="button"
                onClick={() => void handleApplyResonanceDraft()}
                className="rounded-lg bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-[var(--on-primary)] cursor-pointer"
              >
                Apply to Resonance Beacon
              </button>
            </div>
          )}

          {/* Chat Thread + Composer */}
          <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex flex-wrap gap-1.5 min-w-0">
                {STARTER_PROMPTS[mode].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendUserMessage(prompt)}
                    className="inline-flex items-start gap-1.5 rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-1.5 text-left text-[11px] text-[var(--muted)] hover:border-[var(--primary)] hover:text-[var(--ink)] whitespace-normal break-words max-w-full cursor-pointer"
                  >
                    <MessageSquarePlus className="h-3 w-3 text-[var(--primary)] shrink-0 mt-0.5" />
                    <span>{prompt}</span>
                  </button>
                ))}
              </div>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => void clearMessages()}
                  className="shrink-0 text-[11px] text-[var(--muted)] hover:text-rose-400 cursor-pointer"
                >
                  Clear Thread
                </button>
              )}
            </div>

            <div className="space-y-3 max-h-[28rem] overflow-y-auto pr-1">
              {messages.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--outline)] bg-[var(--surface-low)] p-6 text-center text-xs text-[var(--muted)]">
                  Converse with <strong>{digitalTwinAgent.name}</strong> in{" "}
                  {ZODIAC_FRAME_META[selectedZodiacFrame].label} frame. Grounded deterministically in your chart gates, Stars & Asteroids, Self-Manuals, and Study Library documents.
                </div>
              ) : (
                messages.map((msg) => {
                  const isUser = msg.role === "user";
                  return (
                    <div
                      key={msg.id}
                      className={`rounded-xl p-3.5 text-xs min-w-0 break-words overflow-hidden ${
                        isUser
                          ? "ml-auto max-w-[88%] border border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)]"
                          : "mr-auto max-w-[95%] border border-[var(--divider)] bg-[var(--surface-low)] text-[var(--ink)]"
                      }`}
                    >
                      <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono opacity-75">
                        <span>{isUser ? "You" : digitalTwinAgent.name}</span>
                        {msg.mapContext && <span className="break-all">{msg.mapContext}</span>}
                      </div>
                      <div className="whitespace-pre-wrap leading-relaxed break-words">
                        {msg.content}
                      </div>
                    </div>
                  );
                })
              )}
              {streamState.status === "loading" && (
                <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 text-xs text-[var(--muted)]">
                  Synthesizing chart mechanics and study references...
                </div>
              )}
              {streamState.status === "error" && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200 break-words">
                  {streamState.message}
                </div>
              )}
            </div>

            <form onSubmit={handleSend} className="flex gap-2 pt-1">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Ask ${digitalTwinAgent.name} (${CONSULTANT_MODE_META[mode].label})...`}
                className="flex-1 min-w-0 rounded-xl border border-[var(--outline)] bg-[var(--surface-low)] px-3.5 py-2.5 text-xs text-[var(--ink)] focus:border-[var(--primary)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || streamState.status === "loading"}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-semibold text-[var(--on-primary)] disabled:opacity-50 cursor-pointer shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
                Send
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB: INDIVERSE HOUSE GENERATOR & VISITOR MESH */}
      {hubTab === "INDIVERSE_HOUSE" && <IndiversePanel />}

      {/* TAB: SYNTHIA LETTER SWARM & SITUATIONS */}
      {hubTab === "SWARM_SITUATIONS" && (
        <div className="space-y-4">
          <TwinSwarmPanel />
          <TwinTriggersPanel />
        </div>
      )}

      {/* TAB: 384 TRAITS, COLOR/TONE/BASE & SKY WHEEL */}
      {hubTab === "TRAITS_WHEEL" && <TwinTraitsPanel />}

      {/* TAB 2: INDIVERSE SWARM BRIDGE & POD SYNERGY */}
      {hubTab === "INDIVERSE_SWARM" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
            <div className="min-w-0">
              <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
                <Network className="h-4 w-4 shrink-0" />
                Ontological Twin-to-Twin Swarm Bridge
              </span>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Dispatch read-only skill & Penta gap discovery proposals between Resident Twins using structured <code className="font-mono text-[var(--primary)]">onto://</code> URIs. Your My Life Vault remains sealed unless you approve explicit sharing.
              </p>
            </div>

            {discoverableResidents.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] block">
                  Quick Target Resident Twins
                </span>
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5 sm:pb-0">
                  {discoverableResidents.slice(0, 8).map((r) => {
                    const uri =
                      r.digitalTwinAddress ||
                      OntologicalAddressHelper.forResidentTwin(r.userId).uri;
                    return (
                      <button
                        key={r.userId}
                        type="button"
                        onClick={() => setTargetUri(uri)}
                        className={`shrink-0 rounded-xl border px-2.5 py-1.5 text-left text-xs cursor-pointer ${
                          targetUri === uri
                            ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                            : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--ink)]"
                        }`}
                      >
                        <div>{r.displayName}</div>
                        <div className="text-[10px] opacity-75">
                          {r.digitalTwinName || "Twin"} · {r.hdType}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <input
                type="text"
                value={targetUri}
                onChange={(e) => setTargetUri(e.target.value)}
                placeholder="onto://humandesign.circle/resident-id/mirror-twin"
                className="min-w-0 rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 font-mono text-[var(--ink)]"
              />
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={swarmIntent}
                  onChange={(e) => setSwarmIntent(e.target.value)}
                  placeholder="Handoff intent / proposal"
                  className="w-full sm:flex-1 min-w-0 rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)]"
                />
                <button
                  type="button"
                  onClick={() => dispatchSwarmProposal(targetUri, swarmIntent, requireApproval)}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-[var(--secondary)] px-4 py-2 font-semibold text-[var(--on-secondary)] cursor-pointer shrink-0"
                >
                  <Send className="h-3.5 w-3.5" /> Dispatch
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-[var(--muted)] cursor-pointer">
              <input
                type="checkbox"
                checked={requireApproval}
                onChange={(e) => setRequireApproval(e.target.checked)}
                className="accent-[var(--primary)]"
              />
              Require Human Authority Approval before external twin exchange
            </label>

            {swarmProposalHistory.length > 0 && (
              <div className="space-y-2 text-xs pt-2 border-t border-[var(--divider)]">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] block">
                  Recent Swarm Proposals
                </span>
                {swarmProposalHistory.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 space-y-1 min-w-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-[var(--primary)] break-all">
                        {p.targetAddress}
                      </span>
                      <span className="font-mono text-[10px] text-[var(--secondary)] shrink-0">
                        {p.approvedState}
                      </span>
                    </div>
                    <div className="text-[var(--ink)] break-words">{p.intent}</div>
                    <div className="text-[11px] text-[var(--muted)] break-words">{p.protocolNote}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pod & Penta Readiness + Celestial Anchor Bridges */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-2.5">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                <Users className="h-4 w-4 shrink-0" />
                Penta & Pod Collaboration Readiness
              </span>
              {podGaps.length === 0 ? (
                <p className="text-xs text-[var(--muted)]">
                  Create or join a Pod in the Resonance tab to see which residents complete your missing 12-Gate Penta mechanics.
                </p>
              ) : (
                <div className="space-y-2">
                  {podGaps.map(({ pod, gaps }) => (
                    <div
                      key={pod.id}
                      className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 font-semibold text-[var(--ink)]">
                        <span className="truncate">{pod.name}</span>
                        <span className="font-mono text-[var(--primary)] shrink-0">
                          {gaps.coveredCount}/12 Penta
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--muted)] break-words">
                        Missing Gates: {gaps.missingPentaGates.join(", ") || "Full Penta Complete"}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {activeFrameChart && (
              <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-2.5">
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
                  <Sparkles className="h-4 w-4 shrink-0" />
                  Twin Harmonic Star & Asteroid Gate Anchors
                </span>
                <p className="text-[11px] text-[var(--muted)]">
                  Tap any placement to inspect its deep gate meaning within your Digital Twin&apos;s {ZODIAC_FRAME_META[selectedZodiacFrame].shortLabel} geometry.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    ...activeFrameChart.asteroidPersonality.filter((a) =>
                      ["CHIRON", "JUNO", "VESTA", "PALLAS", "ERIS", "BML_MEAN"].includes(a.id)
                    ),
                    ...activeFrameChart.fixedStarsPersonality
                      .filter((s) => s.conjunctions.length > 0 || s.groupKey === "ROYAL_PERSIA")
                      .slice(0, 4),
                  ].map((item) => (
                    <button
                      key={`twin_cel_${item.kind}_${item.id}`}
                      type="button"
                      onClick={() => openInspector({ kind: "Celestial", item, sideLabel: "Twin Anchor" })}
                      className="rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
                    >
                      {item.symbol} {item.name} · G{item.sub.gate}.{item.sub.line}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: MY LIFE PRIVATE VAULT */}
      {hubTab === "VAULT" && <MyLifeAndTwinSection mode="VAULT_ONLY" />}

      {/* TAB 4: SELF-MANUALS & STUDY LIBRARY DOCS */}
      {hubTab === "MANUALS" && (
        <div className="space-y-4">
          {/* Self-Manuals */}
          <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-display text-base font-semibold text-[var(--ink)]">
                  Personal Self-Manuals (MiMo Value Synthesis)
                </h3>
                <p className="text-xs text-[var(--muted)]">
                  Synthesize your chart and interview reflections into a versioned value & decision manual. Consented manuals guide Choice Assistant responses.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void synthesizeSelfManual()}
                disabled={isSynthesizingManual}
                className="rounded-xl bg-[var(--secondary)] px-3.5 py-2 text-xs font-semibold text-[var(--on-secondary)] cursor-pointer shrink-0"
              >
                {isSynthesizingManual ? "Synthesizing..." : "Synthesize New Manual"}
              </button>
            </div>

            {draftSelfManual && (
              <div className="rounded-xl border border-[var(--primary)] bg-[var(--surface-low)] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--primary)] break-words">
                    Draft Ready: {draftSelfManual.title}
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-xs text-[var(--ink)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={manualConsent}
                      onChange={(e) => setManualConsent(e.target.checked)}
                      className="accent-[var(--primary)]"
                    />
                    Consent for Choice Assistant
                  </label>
                </div>
                <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap rounded-lg bg-[var(--card)] p-3 text-[11px] font-mono text-[var(--ink)]">
                  {draftSelfManual.fullMarkdown}
                </pre>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void handleSaveManual()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-[var(--on-primary)] cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Save Manual v{draftSelfManual.version}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraftSelfManual(null)}
                    className="rounded-lg border border-[var(--outline)] px-3 py-1.5 text-xs text-[var(--muted)] cursor-pointer"
                  >
                    Discard
                  </button>
                </div>
              </div>
            )}

            {savedManuals.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">
                No Self-Manuals saved yet. Run a MiMo Interview or click &quot;Synthesize New Manual&quot; above.
              </p>
            ) : (
              <div className="space-y-2">
                {savedManuals.map((man) => (
                  <div
                    key={man.id}
                    className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-[var(--ink)]">{man.title}</div>
                      <div className="text-[11px] text-[var(--muted)] line-clamp-1">
                        {man.coreTension}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <label className="inline-flex items-center gap-1.5 text-[11px] text-[var(--muted)] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={man.consentedForChoiceSupport}
                          onChange={(e) => void updateManualConsent(man.id, e.target.checked)}
                          className="accent-[var(--primary)]"
                        />
                        Consented
                      </label>
                      <button
                        type="button"
                        onClick={() => handleDownloadManual(man.title, man.fullMarkdown)}
                        className="inline-flex items-center gap-1 rounded border border-[var(--outline)] px-2 py-1 text-[11px] text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
                      >
                        <Download className="h-3 w-3" />
                        .md
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteManual(man.id)}
                        className="p-1 text-[var(--muted)] hover:text-rose-400 cursor-pointer"
                        title="Delete manual"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Study Library Documents */}
          <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-semibold text-[var(--ink)]">
                  Twin Study Library Documents (Local BM25 Context)
                </h3>
                <p className="text-xs text-[var(--muted)]">
                  Upload Human Design, Astrology, Gene Keys, or research PDFs/Markdown notes so your Twin cites them accurately.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--primary)] px-3 py-1.5 text-xs font-medium text-[var(--primary)]">
                <FileUp className="h-3.5 w-3.5" />
                Import .pdf / .txt / .md
                <input
                  type="file"
                  accept=".pdf,.txt,.md,.json,.csv"
                  onChange={handleUploadStudyFile}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Quick note title"
                className="rounded-xl border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
              />
              <input
                type="text"
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Paste keynote or study passage..."
                className="rounded-xl border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
              />
              <button
                type="button"
                onClick={() => {
                  if (!noteBody.trim()) return;
                  addStudyNote(noteTitle || "Reference Note", noteBody);
                  setNoteTitle("");
                  setNoteBody("");
                }}
                className="rounded-xl bg-[var(--primary)] px-3 py-2 text-xs font-semibold text-[var(--on-primary)] cursor-pointer"
              >
                Add Note to Context
              </button>
            </div>

            {studyDocs.length > 0 && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {studyDocs.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] px-3 py-2 text-xs"
                  >
                    <label className="flex items-center gap-2 cursor-pointer min-w-0">
                      <input
                        type="checkbox"
                        checked={d.enabled}
                        onChange={(e) => toggleStudyDoc(d.id, e.target.checked)}
                        className="accent-[var(--primary)]"
                      />
                      <span className="truncate text-[var(--ink)]">{d.title}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => deleteStudyDoc(d.id)}
                      className="text-[var(--muted)] hover:text-rose-400 cursor-pointer"
                      title="Delete doc"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
