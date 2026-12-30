import {
  compareRecordTimestamp,
  nodeModeWire,
  nowRecordTimestamp,
  type ConsultationMessage,
  type ExperimentVerdict,
  type NodeCalculationMode,
  type SavedChart,
  type SelfExperimentEntry,
  type SelfManualProfile,
} from "../types/models";
import { newDocId } from "./config";
import type { HumanDesignStore, Unsubscribe } from "./humanDesignStore";

const STORAGE_KEY = "hd_local_human_design_store_v1";

export interface LocalStoreSnapshot {
  charts: SavedChart[];
  experiments: SelfExperimentEntry[];
  consultations: ConsultationMessage[];
  manuals: SelfManualProfile[];
}

function emptySnapshot(): LocalStoreSnapshot {
  return {
    charts: [],
    experiments: [],
    consultations: [],
    manuals: [],
  };
}

export class LocalHumanDesignRepository implements HumanDesignStore {
  private snapshot: LocalStoreSnapshot;
  private listeners = new Set<() => void>();

  constructor(private readonly storageKey = STORAGE_KEY) {
    this.snapshot = this.loadFromStorage();
  }

  private loadFromStorage(): LocalStoreSnapshot {
    try {
      const raw = typeof localStorage !== "undefined" ? localStorage.getItem(this.storageKey) : null;
      if (!raw) return emptySnapshot();
      const parsed = JSON.parse(raw) as Partial<LocalStoreSnapshot>;
      return {
        charts: Array.isArray(parsed.charts) ? parsed.charts : [],
        experiments: Array.isArray(parsed.experiments) ? parsed.experiments : [],
        consultations: Array.isArray(parsed.consultations) ? parsed.consultations : [],
        manuals: Array.isArray(parsed.manuals) ? parsed.manuals : [],
      };
    } catch {
      return emptySnapshot();
    }
  }

  private persist(): void {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(this.storageKey, JSON.stringify(this.snapshot));
      }
    } catch {
      // Ignore storage quota errors
    }
  }

  private mutate(updater: (prev: LocalStoreSnapshot) => LocalStoreSnapshot): void {
    this.snapshot = updater(this.snapshot);
    this.persist();
    for (const listener of this.listeners) {
      listener();
    }
  }

  getSnapshot(): LocalStoreSnapshot {
    return this.snapshot;
  }

  private sortedCharts(): SavedChart[] {
    return [...this.snapshot.charts].sort((a, b) => {
      if (a.primaryChart !== b.primaryChart) return a.primaryChart ? -1 : 1;
      return compareRecordTimestamp(b.updatedAt ?? b.createdAt, a.updatedAt ?? a.createdAt);
    });
  }

  subscribeCharts(_userId: string, onData: (charts: SavedChart[]) => void): Unsubscribe {
    const emit = () => onData(this.sortedCharts());
    this.listeners.add(emit);
    emit();
    return () => {
      this.listeners.delete(emit);
    };
  }

  async createChart(params: {
    userId: string;
    name: string;
    birthDate: string;
    birthTime: string;
    timezoneId: string;
    utcOffsetMinutes: number;
    uncertaintyMinutes: number;
    nodeMode: NodeCalculationMode;
    placeLabel?: string | null;
    primaryChart: boolean;
    latitudeDeg?: number | null;
    longitudeDeg?: number | null;
  }): Promise<string> {
    const id = newDocId(20);
    const now = nowRecordTimestamp();
    const entry: SavedChart = {
      id,
      userId: params.userId,
      name: params.name.trim().slice(0, 80) || "Chart",
      birthDate: params.birthDate,
      birthTime: params.birthTime,
      timezoneId: params.timezoneId.trim().slice(0, 80) || "UTC",
      utcOffsetMinutes: Math.round(params.utcOffsetMinutes),
      uncertaintyMinutes: Math.max(0, Math.round(params.uncertaintyMinutes)),
      nodeMode: nodeModeWire(params.nodeMode),
      placeLabel: params.placeLabel?.trim().slice(0, 120) || null,
      latitudeDeg: params.latitudeDeg ?? null,
      longitudeDeg: params.longitudeDeg ?? null,
      primaryChart: params.primaryChart,
      createdAt: now,
      updatedAt: now,
    };
    this.mutate((snap) => ({
      ...snap,
      charts: [...snap.charts, entry],
    }));
    return id;
  }

  async updateChart(params: {
    userId: string;
    chartId: string;
    name: string;
    birthDate: string;
    birthTime: string;
    timezoneId: string;
    utcOffsetMinutes: number;
    uncertaintyMinutes: number;
    nodeMode: NodeCalculationMode;
    placeLabel?: string | null;
    primaryChart: boolean;
    latitudeDeg?: number | null;
    longitudeDeg?: number | null;
  }): Promise<void> {
    const now = nowRecordTimestamp();
    this.mutate((snap) => ({
      ...snap,
      charts: snap.charts.map((ch) =>
        ch.id !== params.chartId
          ? ch
          : {
              ...ch,
              name: params.name.trim().slice(0, 80) || ch.name,
              birthDate: params.birthDate,
              birthTime: params.birthTime,
              timezoneId: params.timezoneId.trim().slice(0, 80) || "UTC",
              utcOffsetMinutes: Math.round(params.utcOffsetMinutes),
              uncertaintyMinutes: Math.max(0, Math.round(params.uncertaintyMinutes)),
              nodeMode: nodeModeWire(params.nodeMode),
              placeLabel: params.placeLabel?.trim().slice(0, 120) || null,
              latitudeDeg: params.latitudeDeg ?? null,
              longitudeDeg: params.longitudeDeg ?? null,
              primaryChart: params.primaryChart,
              updatedAt: now,
            }
      ),
    }));
  }

  async deleteChart(_userId: string, chartId: string): Promise<void> {
    this.mutate((snap) => ({
      charts: snap.charts.filter((c) => c.id !== chartId),
      experiments: snap.experiments.filter((e) => e.chartId !== chartId),
      consultations: snap.consultations.filter((m) => m.chartId !== chartId),
      manuals: snap.manuals.filter((m) => m.chartId !== chartId),
    }));
  }

  subscribeExperiments(
    _userId: string,
    chartId: string,
    onData: (entries: SelfExperimentEntry[]) => void
  ): Unsubscribe {
    const emit = () => {
      const list = this.snapshot.experiments
        .filter((e) => e.chartId === chartId)
        .sort((a, b) => {
          if (a.dayNumber !== b.dayNumber) return a.dayNumber - b.dayNumber;
          return compareRecordTimestamp(b.updatedAt ?? b.createdAt, a.updatedAt ?? a.createdAt);
        });
      onData(list);
    };
    this.listeners.add(emit);
    emit();
    return () => {
      this.listeners.delete(emit);
    };
  }

  async addExperiment(params: {
    userId: string;
    chartId: string;
    dayNumber: number;
    hypothesis: string;
    contextText: string;
    somaticSignal: string;
    actionTaken: string;
    outcome: string;
    verdict: ExperimentVerdict;
  }): Promise<string> {
    const id = newDocId(20);
    const now = nowRecordTimestamp();
    const entry: SelfExperimentEntry = {
      id,
      userId: params.userId,
      chartId: params.chartId,
      dayNumber: Math.max(1, Math.min(3650, Math.round(params.dayNumber))),
      hypothesis: params.hypothesis.trim().slice(0, 600),
      context: params.contextText.trim().slice(0, 800),
      somaticSignal: params.somaticSignal.trim().slice(0, 600),
      actionTaken: params.actionTaken.trim().slice(0, 800),
      outcome: params.outcome.trim().slice(0, 800),
      verdict: params.verdict,
      createdAt: now,
      updatedAt: now,
    };
    this.mutate((snap) => ({
      ...snap,
      experiments: [...snap.experiments, entry],
    }));
    return id;
  }

  async updateExperimentOutcome(params: {
    userId: string;
    experimentId: string;
    outcome: string;
    verdict: ExperimentVerdict;
  }): Promise<void> {
    const now = nowRecordTimestamp();
    this.mutate((snap) => ({
      ...snap,
      experiments: snap.experiments.map((exp) =>
        exp.id !== params.experimentId
          ? exp
          : {
              ...exp,
              outcome: params.outcome.trim().slice(0, 800),
              verdict: params.verdict,
              updatedAt: now,
            }
      ),
    }));
  }

  async deleteExperiment(_userId: string, experimentId: string): Promise<void> {
    this.mutate((snap) => ({
      ...snap,
      experiments: snap.experiments.filter((e) => e.id !== experimentId),
    }));
  }

  subscribeConsultations(
    _userId: string,
    chartId: string,
    onData: (messages: ConsultationMessage[]) => void
  ): Unsubscribe {
    const emit = () => {
      const list = this.snapshot.consultations
        .filter((m) => m.chartId === chartId)
        .sort((a, b) => compareRecordTimestamp(a.createdAt, b.createdAt));
      onData(list);
    };
    this.listeners.add(emit);
    emit();
    return () => {
      this.listeners.delete(emit);
    };
  }

  async addConsultationMessage(params: {
    userId: string;
    chartId: string;
    role: ConsultationMessage["role"];
    content: string;
    mapContext?: string | null;
  }): Promise<string> {
    const id = newDocId(20);
    const now = nowRecordTimestamp();
    const msg: ConsultationMessage = {
      id,
      userId: params.userId,
      chartId: params.chartId,
      role: params.role,
      content: params.content.trim().slice(0, 24000) || "...",
      mapContext: params.mapContext?.trim().slice(0, 300) || null,
      createdAt: now,
    };
    this.mutate((snap) => ({
      ...snap,
      consultations: [...snap.consultations, msg],
    }));
    return id;
  }

  async clearConsultations(_userId: string, messageIds: string[]): Promise<void> {
    const idSet = new Set(messageIds);
    this.mutate((snap) => ({
      ...snap,
      consultations: snap.consultations.filter((m) => !idSet.has(m.id)),
    }));
  }

  subscribeSelfManuals(
    _userId: string,
    chartId: string,
    onData: (manuals: SelfManualProfile[]) => void
  ): Unsubscribe {
    const emit = () => {
      const list = this.snapshot.manuals
        .filter((m) => m.chartId === chartId)
        .sort((a, b) => b.version - a.version);
      onData(list);
    };
    this.listeners.add(emit);
    emit();
    return () => {
      this.listeners.delete(emit);
    };
  }

  async saveSelfManual(params: {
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
  }): Promise<string> {
    const id = newDocId(20);
    const now = nowRecordTimestamp();
    const manual: SelfManualProfile = {
      id,
      userId: params.userId,
      chartId: params.chartId,
      version: Math.max(1, Math.round(params.version)),
      title: params.title.trim().slice(0, 200) || `Personal Self-Manual V${params.version}`,
      valueHierarchy: params.valueHierarchy.trim().slice(0, 4000) || "Pending calibration",
      decisionPrinciples: params.decisionPrinciples.trim().slice(0, 4000) || "Follow Inner Authority",
      coreTension: params.coreTension.trim().slice(0, 3000) || "Autonomy vs Security",
      operatingQuestions: params.operatingQuestions.trim().slice(0, 3000) || "What am I protecting right now?",
      fullMarkdown: params.fullMarkdown.trim().slice(0, 32000) || "Draft Manual",
      consentedForChoiceSupport: params.consentedForChoiceSupport,
      createdAt: now,
      updatedAt: now,
    };
    this.mutate((snap) => ({
      ...snap,
      manuals: [...snap.manuals, manual],
    }));
    return id;
  }

  async updateManualConsent(_userId: string, manualId: string, consented: boolean): Promise<void> {
    const now = nowRecordTimestamp();
    this.mutate((snap) => ({
      ...snap,
      manuals: snap.manuals.map((m) =>
        m.id !== manualId ? m : { ...m, consentedForChoiceSupport: consented, updatedAt: now }
      ),
    }));
  }

  async deleteManual(_userId: string, manualId: string): Promise<void> {
    this.mutate((snap) => ({
      ...snap,
      manuals: snap.manuals.filter((m) => m.id !== manualId),
    }));
  }

  async seedDefaultSampleChart(userId: string): Promise<void> {
    if (this.snapshot.charts.length > 0) return;
    await this.createChart({
      userId,
      name: "Sample Explorer",
      birthDate: "1988-10-09",
      birthTime: "09:15",
      timezoneId: "America/New_York",
      utcOffsetMinutes: -240,
      uncertaintyMinutes: 15,
      nodeMode: "TRUE",
      placeLabel: "New York, NY",
      primaryChart: true,
      latitudeDeg: 40.7128,
      longitudeDeg: -74.006,
    });
  }
}
