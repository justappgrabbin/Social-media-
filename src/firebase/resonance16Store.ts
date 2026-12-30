import { R16WorkflowsEngine } from "../engine/r16WorkflowsEngine";
import {
  BUILTIN_STELLAR_EXTENSION,
  createDefaultResonance16Snapshot,
  nextEvidenceState,
  type AssessmentRecordEntry,
  type AssessmentSettings,
  type ConditioningAuditEntry,
  type CultivationCycleEntry,
  type CultivationLayer,
  type CultivationProfile,
  type CultivationTrialEntry,
  type DailyCheckInEntry,
  type DecisionDeliberationRecord,
  type EmotionalWaveLogEntry,
  type EndeavorEntry,
  type EvidenceProgressionState,
  type PhsExperimentEntry,
  type PlayableExperimentEntry,
  type ResidentExtensionEntry,
  type Resonance16Snapshot,
  type SageCoachSessionEntry,
  type StellarExperimentEntry,
  type StellarFindingEntry,
  type StellarObservationEntry,
} from "../types/models";
import { newDocId } from "./config";

const STORAGE_KEY = "hd_resonance16_store_v1";

class Resonance16StoreImpl {
  private snapshot: Resonance16Snapshot;
  private listeners = new Set<() => void>();

  constructor() {
    this.snapshot = this.load();
  }

  private load(): Resonance16Snapshot {
    const defaults = createDefaultResonance16Snapshot();
    try {
      const raw = typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return defaults;
      const parsed = JSON.parse(raw) as Partial<Resonance16Snapshot>;
      const exts = Array.isArray(parsed.extensions) ? parsed.extensions : [];
      const hasBuiltin = exts.some((e) => e.id === "stellar-lab");
      return {
        ...defaults,
        ...parsed,
        mechanicNotes: parsed.mechanicNotes && typeof parsed.mechanicNotes === "object" ? parsed.mechanicNotes : {},
        cultivationProfile: {
          ...defaults.cultivationProfile,
          ...(parsed.cultivationProfile ?? {}),
        },
        extensions: hasBuiltin ? exts : [BUILTIN_STELLAR_EXTENSION, ...exts],
        assessmentSettings: {
          ...defaults.assessmentSettings,
          ...(parsed.assessmentSettings ?? {}),
        },
      };
    } catch {
      return defaults;
    }
  }

  private persist(): void {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.snapshot));
      }
    } catch {
      // Ignore quota issues
    }
  }

  private mutate(transform: (snap: Resonance16Snapshot) => Resonance16Snapshot): void {
    this.snapshot = transform(this.snapshot);
    this.persist();
    for (const l of this.listeners) l();
  }

  getSnapshot(): Resonance16Snapshot {
    return this.snapshot;
  }

  subscribe(cb: (snap: Resonance16Snapshot) => void): () => void {
    const emit = () => cb(this.snapshot);
    this.listeners.add(emit);
    emit();
    return () => {
      this.listeners.delete(emit);
    };
  }

  saveMechanicNote(key: string, note: string): void {
    this.mutate((snap) => {
      const nextNotes = { ...snap.mechanicNotes };
      const trimmed = note.trim().slice(0, 2000);
      if (!trimmed) delete nextNotes[key];
      else nextNotes[key] = trimmed;
      return { ...snap, mechanicNotes: nextNotes };
    });
  }

  addEmotionalWaveLog(chartId: string, waveLevel: number, note: string, contextTag: string): void {
    const entry: EmotionalWaveLogEntry = {
      id: newDocId(16),
      chartId,
      timestampMs: Date.now(),
      waveLevel: Math.max(-3, Math.min(3, Math.round(waveLevel))),
      note: note.trim().slice(0, 500),
      contextTag: contextTag.trim().slice(0, 80),
    };
    this.mutate((snap) => ({
      ...snap,
      emotionalWaveLogs: [entry, ...snap.emotionalWaveLogs],
    }));
  }

  deleteEmotionalWaveLog(id: string): void {
    this.mutate((snap) => ({
      ...snap,
      emotionalWaveLogs: snap.emotionalWaveLogs.filter((e) => e.id !== id),
    }));
  }

  addConditioningAudit(
    chartId: string,
    centerName: string,
    triggerNote: string,
    bodyResponse: string,
    boundaryShift: string
  ): void {
    const entry: ConditioningAuditEntry = {
      id: newDocId(16),
      chartId,
      timestampMs: Date.now(),
      centerName: centerName.trim().slice(0, 60),
      triggerNote: triggerNote.trim().slice(0, 400),
      bodyResponse: bodyResponse.trim().slice(0, 400),
      boundaryShift: boundaryShift.trim().slice(0, 400),
    };
    this.mutate((snap) => ({
      ...snap,
      conditioningAudits: [entry, ...snap.conditioningAudits],
    }));
  }

  deleteConditioningAudit(id: string): void {
    this.mutate((snap) => ({
      ...snap,
      conditioningAudits: snap.conditioningAudits.filter((e) => e.id !== id),
    }));
  }

  addPhsLog(chartId: string, focusDomain: string, protocolNote: string, responseNote: string): void {
    const entry: PhsExperimentEntry = {
      id: newDocId(16),
      chartId,
      timestampMs: Date.now(),
      focusDomain: focusDomain.trim().slice(0, 40),
      protocolNote: protocolNote.trim().slice(0, 400),
      observedDigestiveOrFocusResponse: responseNote.trim().slice(0, 500),
    };
    this.mutate((snap) => ({
      ...snap,
      phsLogs: [entry, ...snap.phsLogs],
    }));
  }

  saveDecisionDeliberation(params: {
    chartId: string;
    issueTitle: string;
    optionA: string;
    optionB: string;
    chosenDirection: string;
    reversibilityNote: string;
  }): void {
    const entry: DecisionDeliberationRecord = {
      id: newDocId(16),
      chartId: params.chartId,
      createdAtMs: Date.now(),
      issueTitle: params.issueTitle.trim().slice(0, 200),
      optionA: params.optionA.trim().slice(0, 300),
      optionB: params.optionB.trim().slice(0, 300),
      chosenDirection: params.chosenDirection.trim().slice(0, 200),
      reversibilityNote: params.reversibilityNote.trim().slice(0, 300),
      outcomeStatus: "Pending Review",
      outcomeNotes: "",
    };
    this.mutate((snap) => ({
      ...snap,
      deliberations: [entry, ...snap.deliberations],
    }));
  }

  updateDeliberationOutcome(id: string, status: string, notes: string): void {
    this.mutate((snap) => ({
      ...snap,
      deliberations: snap.deliberations.map((d) =>
        d.id !== id ? d : { ...d, outcomeStatus: status, outcomeNotes: notes.trim().slice(0, 600) }
      ),
    }));
  }

  saveCultivationProfile(profile: CultivationProfile, chartId = "default"): void {
    const wasEnabled = this.snapshot.cultivationProfile.enabled;
    this.mutate((snap) => ({ ...snap, cultivationProfile: profile }));
    if (profile.enabled) {
      this.triggerCultivationCycle(chartId, !wasEnabled ? "cultivation-enabled" : "profile-updated");
    }
  }

  triggerCultivationCycle(chartId: string, triggerSource: string): CultivationCycleEntry {
    const snap = this.snapshot;
    const layerOrder: CultivationLayer[] = [
      "PHILOSOPHY_OS",
      "CRISIS_OS",
      "CAREER_OS",
      "BUSINESS_OS",
      "RELATIONSHIP_OS",
      "BODY_OS",
    ];
    const layerIdx = Math.max(0, Math.min(5, (snap.cultivationProfile.initialLayer || 2) - 1));
    const layerEnum = layerOrder[layerIdx] ?? "CRISIS_OS";
    const proto = R16WorkflowsEngine.protocolForLayer(layerEnum);

    const existingOpen = snap.playableExperiments.find(
      (p) => p.chartId === chartId && p.source === "Cultivation Practice" && p.status === "Sealed"
    );
    const latestCompleted = snap.playableExperiments.find(
      (p) => p.chartId === chartId && p.source === "Cultivation Practice" && p.status !== "Sealed"
    );

    if (existingOpen && triggerSource === "profile-updated") {
      const cycle: CultivationCycleEntry = {
        id: newDocId(16),
        chartId,
        triggerSource,
        layerNumber: proto.layerNumber,
        status: "active_prediction_retained",
        rationale: `Retained active sealed prediction '${existingOpen.title}' for observation before issuing a new dose.`,
        predictionId: existingOpen.id,
        createdAtMs: Date.now(),
      };
      this.mutate((s) => ({ ...s, cultivationCycles: [cycle, ...s.cultivationCycles] }));
      return cycle;
    }

    const target =
      latestCompleted?.status === "Contradicted"
        ? R16WorkflowsEngine.flipTargetOnContradiction(proto, latestCompleted.targetOption)
        : proto.defaultTarget;

    const sealed: PlayableExperimentEntry = {
      id: newDocId(16),
      chartId,
      title: `MyLife L${proto.layerNumber} · ${proto.protocolTitle}`,
      source: "Cultivation Practice",
      predictionStatement: `In this 3-response session only, resident will choose '${target}' at least twice (>= 0.67).`,
      optionA: proto.defaultTarget,
      optionB: proto.alternativeOption,
      targetOption: target,
      prompts: proto.prompts,
      rounds: 3,
      choices: [],
      status: "Sealed",
      observedProportion: null,
      outcomeSummary: "",
      layerNumber: proto.layerNumber,
      createdAtMs: Date.now(),
    };

    const rationale =
      latestCompleted?.status === "Contradicted"
        ? `Prior practice expectation was contradicted; switched next hypothesis to '${target}'.`
        : `Seeded L${proto.layerNumber} (${proto.protocolTitle}) 3-round observation session from profile & daily evidence.`;

    const cycle: CultivationCycleEntry = {
      id: newDocId(16),
      chartId,
      triggerSource,
      layerNumber: proto.layerNumber,
      status: "prediction_seeded",
      rationale,
      predictionId: sealed.id,
      createdAtMs: Date.now(),
    };

    this.mutate((s) => ({
      ...s,
      playableExperiments: [sealed, ...s.playableExperiments],
      cultivationCycles: [cycle, ...s.cultivationCycles],
    }));
    return cycle;
  }

  sealPlayableExperiment(params: {
    chartId: string;
    title: string;
    source: string;
    predictionStatement: string;
    optionA: string;
    optionB: string;
    targetOption: string;
    prompts: string[];
    rounds?: number;
    layerNumber?: number | null;
  }): PlayableExperimentEntry {
    const rounds = Math.max(1, Math.min(5, params.rounds ?? 3));
    const cleanPrompts =
      params.prompts.length > 0
        ? params.prompts
        : Array.from(
            { length: rounds },
            (_, r) => `Round ${r + 1}: On '${params.title}', which response matched your actual observation?`
          );

    const entry: PlayableExperimentEntry = {
      id: newDocId(16),
      chartId: params.chartId,
      title: params.title.trim().slice(0, 180),
      source: params.source.trim().slice(0, 60),
      predictionStatement: params.predictionStatement.trim().slice(0, 500),
      optionA: params.optionA.trim().slice(0, 240),
      optionB: params.optionB.trim().slice(0, 240),
      targetOption: params.targetOption.trim().slice(0, 240),
      prompts: cleanPrompts,
      rounds,
      choices: [],
      status: "Sealed",
      observedProportion: null,
      outcomeSummary: "",
      layerNumber: params.layerNumber ?? null,
      createdAtMs: Date.now(),
    };
    this.mutate((s) => ({
      ...s,
      playableExperiments: [entry, ...s.playableExperiments],
    }));
    return entry;
  }

  completePlayableExperiment(experimentId: string, choices: string[]): PlayableExperimentEntry | null {
    const targetExp = this.snapshot.playableExperiments.find((p) => p.id === experimentId);
    if (!targetExp) return null;
    const outcome = R16WorkflowsEngine.evaluatePlaySession({
      targetOption: targetExp.targetOption,
      operator: ">=",
      expectedValue: 2 / 3,
      expectedRounds: targetExp.rounds,
      choices,
    });
    const updated: PlayableExperimentEntry = {
      ...targetExp,
      choices,
      status: outcome.status,
      observedProportion: outcome.observedProportion,
      outcomeSummary: outcome.summary,
    };
    this.mutate((snap) => ({
      ...snap,
      playableExperiments: snap.playableExperiments.map((p) =>
        p.id === experimentId ? updated : p
      ),
    }));
    if (updated.source === "Cultivation Practice" && this.snapshot.cultivationProfile.enabled) {
      this.triggerCultivationCycle(updated.chartId, "observed-outcome");
    }
    return updated;
  }

  saveDailyCheckIn(params: {
    chartId: string;
    logDate: string;
    resonanceScore: number;
    moodScore: number;
    note: string;
    tags: string[];
  }): DailyCheckInEntry {
    const entry: DailyCheckInEntry = {
      id: newDocId(16),
      chartId: params.chartId,
      logDate: params.logDate.trim(),
      resonanceScore: Math.max(0, Math.min(4, Math.round(params.resonanceScore))),
      moodScore: Math.max(0, Math.min(4, Math.round(params.moodScore))),
      note: params.note.trim().slice(0, 1500),
      selectedTags: Array.from(new Set(params.tags.map((t) => t.trim()).filter(Boolean))),
      updatedAtMs: Date.now(),
    };
    this.mutate((snap) => ({
      ...snap,
      dailyCheckIns: [
        entry,
        ...snap.dailyCheckIns.filter(
          (c) => !(c.chartId === params.chartId && c.logDate === entry.logDate)
        ),
      ].sort((a, b) => b.logDate.localeCompare(a.logDate)),
    }));
    return entry;
  }

  addEndeavor(params: {
    chartId: string;
    title: string;
    domain: string;
    purpose: string;
    nextAction: string;
    milestone: string;
    reviewDate: string;
  }): EndeavorEntry {
    const entry: EndeavorEntry = {
      id: newDocId(16),
      chartId: params.chartId,
      title: params.title.trim().slice(0, 200),
      domain: params.domain.trim() || "project",
      purpose: params.purpose.trim().slice(0, 600),
      nextAction: params.nextAction.trim().slice(0, 400),
      milestone: params.milestone.trim().slice(0, 240),
      reviewDate: params.reviewDate.trim().slice(0, 32),
      completed: false,
      createdAtMs: Date.now(),
    };
    this.mutate((snap) => ({ ...snap, endeavors: [entry, ...snap.endeavors] }));
    return entry;
  }

  toggleEndeavorCompleted(id: string): void {
    this.mutate((snap) => ({
      ...snap,
      endeavors: snap.endeavors.map((e) => (e.id === id ? { ...e, completed: !e.completed } : e)),
    }));
  }

  addCultivationTrial(
    layer: CultivationLayer,
    optionA: string,
    optionB: string,
    outcomeNote: string
  ): void {
    const entry: CultivationTrialEntry = {
      id: newDocId(16),
      layer,
      optionA: optionA.trim().slice(0, 300),
      optionB: optionB.trim().slice(0, 300),
      outcomeNote: outcomeNote.trim().slice(0, 400),
      createdAtMs: Date.now(),
    };
    this.mutate((snap) => ({
      ...snap,
      cultivationTrials: [entry, ...snap.cultivationTrials],
    }));
  }

  saveCoachSession(
    chartId: string,
    skillId: string,
    title: string,
    answers: string[]
  ): SageCoachSessionEntry {
    const entry: SageCoachSessionEntry = {
      id: newDocId(16),
      chartId,
      skillId,
      title: title.trim().slice(0, 120),
      answers: answers.map((a) => a.trim().slice(0, 1000)),
      createdAtMs: Date.now(),
    };
    this.mutate((snap) => ({ ...snap, coachSessions: [entry, ...snap.coachSessions] }));
    return entry;
  }

  addStellarExperiment(params: {
    systemId: string;
    title: string;
    question: string;
    hypothesis: string;
    program?: string;
  }): StellarExperimentEntry {
    const entry: StellarExperimentEntry = {
      id: newDocId(16),
      systemId: params.systemId,
      title: params.title.trim().slice(0, 200),
      question: params.question.trim().slice(0, 1000),
      hypothesis: params.hypothesis.trim().slice(0, 1000),
      program: (params.program ?? "Stellar Proximology").trim().slice(0, 120) || "Stellar Proximology",
      createdAtMs: Date.now(),
    };
    this.mutate((snap) => ({
      ...snap,
      stellarExperiments: [entry, ...snap.stellarExperiments],
    }));
    return entry;
  }

  addStellarObservation(
    experimentId: string,
    observationText: string,
    sourceLabel = "resident"
  ): StellarObservationEntry {
    const entry: StellarObservationEntry = {
      id: newDocId(16),
      experimentId,
      observationText: observationText.trim().slice(0, 1500),
      sourceLabel: sourceLabel.trim().slice(0, 80),
      createdAtMs: Date.now(),
    };
    this.mutate((snap) => ({
      ...snap,
      stellarObservations: [entry, ...snap.stellarObservations],
    }));
    return entry;
  }

  addStellarFinding(params: {
    systemId: string;
    statement: string;
    verificationNote: string;
    evidenceState?: EvidenceProgressionState;
    experimentId?: string | null;
    reviewedPublic?: boolean;
  }): void {
    const entry: StellarFindingEntry = {
      id: newDocId(16),
      systemId: params.systemId,
      statement: params.statement.trim().slice(0, 400),
      evidenceState: params.evidenceState ?? "PREDICTED",
      verificationNote: params.verificationNote.trim().slice(0, 400),
      updatedAtMs: Date.now(),
      experimentId: params.experimentId ?? null,
      reviewedPublic: Boolean(params.reviewedPublic),
    };
    this.mutate((snap) => ({ ...snap, stellarFindings: [entry, ...snap.stellarFindings] }));
  }

  advanceStellarFindingState(id: string): void {
    this.mutate((snap) => ({
      ...snap,
      stellarFindings: snap.stellarFindings.map((f) =>
        f.id !== id
          ? f
          : { ...f, evidenceState: nextEvidenceState(f.evidenceState), updatedAtMs: Date.now() }
      ),
    }));
  }

  addResidentExtension(params: {
    name: string;
    kind: string;
    description: string;
    launchUrl: string;
    assessmentPrompt: string;
  }): ResidentExtensionEntry {
    const cleanName = params.name.trim();
    if (!cleanName) throw new Error("Extension name is required");
    const cleanKind = params.kind.trim().toLowerCase();
    if (!["app", "game", "functionality", "activity"].includes(cleanKind)) {
      throw new Error("Unknown extension kind");
    }
    const urlCheck = R16WorkflowsEngine.validateExtensionUrl(params.launchUrl);
    if (!urlCheck.ok) throw new Error(urlCheck.error);
    const entry: ResidentExtensionEntry = {
      id: newDocId(16),
      name: cleanName.slice(0, 120),
      kind: cleanKind,
      description: params.description.trim().slice(0, 600),
      launchUrl: urlCheck.value,
      assessmentPrompt:
        params.assessmentPrompt.trim().slice(0, 500) ||
        `What did you notice while using ${cleanName}?`,
      enabled: true,
      builtin: false,
      createdAtMs: Date.now(),
    };
    this.mutate((snap) => ({ ...snap, extensions: [...snap.extensions, entry] }));
    return entry;
  }

  setExtensionEnabled(extensionId: string, enabled: boolean): boolean {
    if (extensionId === "stellar-lab") return false;
    this.mutate((snap) => ({
      ...snap,
      extensions: snap.extensions.map((e) => (e.id === extensionId ? { ...e, enabled } : e)),
    }));
    return true;
  }

  saveAssessmentSettings(enabled: boolean, timeHhMm: string, extensionId: string): AssessmentSettings {
    const cleanTime = timeHhMm.trim();
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(cleanTime)) {
      throw new Error("Time must be 24-hour HH:MM (e.g. 18:00)");
    }
    const next: AssessmentSettings = {
      enabled,
      assessmentTimeHhMm: cleanTime,
      extensionId,
      updatedAtMs: Date.now(),
    };
    this.mutate((snap) => ({ ...snap, assessmentSettings: next }));
    return next;
  }

  recordAssessmentResponse(
    extensionId: string,
    scheduledDate: string,
    responseText: string
  ): AssessmentRecordEntry {
    const ext = this.snapshot.extensions.find((e) => e.id === extensionId);
    if (!ext) throw new Error("Extension not found");
    if (
      this.snapshot.assessmentRecords.some(
        (r) => r.extensionId === extensionId && r.scheduledDate === scheduledDate
      )
    ) {
      throw new Error(`Assessment already recorded for '${ext.name}' on ${scheduledDate}`);
    }
    const clean = responseText.trim();
    if (!clean) throw new Error("Enter your observation before storing");
    const entry: AssessmentRecordEntry = {
      id: newDocId(16),
      extensionId: ext.id,
      extensionName: ext.name,
      scheduledDate,
      response: clean.slice(0, 2000),
      createdAtMs: Date.now(),
    };
    this.mutate((snap) => ({
      ...snap,
      assessmentRecords: [entry, ...snap.assessmentRecords],
    }));
    return entry;
  }
}

export const Resonance16Store = new Resonance16StoreImpl();
