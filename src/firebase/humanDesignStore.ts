import type {
  ConsultationMessage,
  ExperimentVerdict,
  NodeCalculationMode,
  SavedChart,
  SelfExperimentEntry,
  SelfManualProfile,
} from "../types/models";

export type Unsubscribe = () => void;

export interface HumanDesignStore {
  subscribeCharts(userId: StringOrEmpty, onData: (charts: SavedChart[]) => void): Unsubscribe;

  createChart(params: {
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
  }): Promise<string>;

  updateChart(params: {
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
  }): Promise<void>;

  deleteChart(userId: string, chartId: string): Promise<void>;

  subscribeExperiments(
    userId: string,
    chartId: string,
    onData: (entries: SelfExperimentEntry[]) => void
  ): Unsubscribe;

  addExperiment(params: {
    userId: string;
    chartId: string;
    dayNumber: number;
    hypothesis: string;
    contextText: string;
    somaticSignal: string;
    actionTaken: string;
    outcome: string;
    verdict: ExperimentVerdict;
  }): Promise<string>;

  updateExperimentOutcome(params: {
    userId: string;
    experimentId: string;
    outcome: string;
    verdict: ExperimentVerdict;
  }): Promise<void>;

  deleteExperiment(userId: string, experimentId: string): Promise<void>;

  subscribeConsultations(
    userId: string,
    chartId: string,
    onData: (messages: ConsultationMessage[]) => void
  ): Unsubscribe;

  addConsultationMessage(params: {
    userId: string;
    chartId: string;
    role: ConsultationMessage["role"];
    content: string;
    mapContext?: string | null;
  }): Promise<string>;

  clearConsultations(userId: string, messageIds: string[]): Promise<void>;

  subscribeSelfManuals(
    userId: string,
    chartId: string,
    onData: (manuals: SelfManualProfile[]) => void
  ): Unsubscribe;

  saveSelfManual(params: {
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
  }): Promise<string>;

  updateManualConsent(userId: string, manualId: string, consented: boolean): Promise<void>;

  deleteManual(userId: string, manualId: string): Promise<void>;
}

type StringOrEmpty = string;
