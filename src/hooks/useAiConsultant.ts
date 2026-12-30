import { useCallback, useEffect, useState } from "react";
import { LocalSynthesisAiRepository } from "../firebase/aiRepository";
import { StudyLibraryStore } from "../firebase/studyLibraryStore";
import {
  CONSULTANT_MODE_META,
  type ClaimTrial,
  type ConsultantMode,
  type ConsultationMessage,
  type DraftSelfManual,
  type ResonanceDistilledDraft,
  type SelfManualProfile,
  type StudyReferenceDoc,
} from "../types/models";
import { useAppState } from "./useAppState";

export type AiStreamState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "streaming"; text: string }
  | { status: "error"; message: string };

export function useAiConsultant() {
  const app = useAppState();
  const {
    currentUserId,
    humanDesignStore,
    selectedChartId,
    activeFrameChart,
    calculatedChart,
    allFrameCharts,
    secondaryProgression,
    studyDocs,
    claimTrials,
    selfManuals,
  } = app;

  const chart = activeFrameChart ?? calculatedChart;

  const [mode, setMode] = useState<ConsultantMode>("CHART_READER");
  const [messages, setMessages] = useState<ConsultationMessage[]>([]);
  const [streamState, setStreamState] = useState<AiStreamState>({ status: "idle" });
  const [draftSelfManual, setDraftSelfManual] = useState<DraftSelfManual | null>(null);
  const [isSynthesizingManual, setIsSynthesizingManual] = useState(false);
  const [draftResonanceProfile, setDraftResonanceProfile] =
    useState<ResonanceDistilledDraft | null>(null);
  const [isDistillingResonance, setIsDistillingResonance] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    setDraftSelfManual(null);
    setStreamState({ status: "idle" });
    if (!selectedChartId || app.sessionMode === "gate") {
      setMessages([]);
      return;
    }
    return humanDesignStore.subscribeConsultations(currentUserId, selectedChartId, setMessages);
  }, [app.sessionMode, currentUserId, humanDesignStore, selectedChartId]);

  const sendUserMessage = useCallback(
    async (text: string) => {
      const clean = text.trim();
      if (
        !clean ||
        !selectedChartId ||
        !chart ||
        streamState.status === "loading" ||
        streamState.status === "streaming"
      ) {
        return;
      }

      const activeManual = selfManuals.find((m) => m.consentedForChoiceSupport) ?? null;
      const priorMessages = messages.slice(-14);
      setStreamState({ status: "loading" });

      try {
        await humanDesignStore.addConsultationMessage({
          userId: currentUserId,
          chartId: selectedChartId,
          role: "user",
          content: clean,
          mapContext: CONSULTANT_MODE_META[mode].label,
        });

        const enabledDocs = StudyLibraryStore.getEnabledDocsSnapshot();
        const reply = await LocalSynthesisAiRepository.generateConsultation({
          mode,
          chart,
          frameCharts: allFrameCharts,
          progression: secondaryProgression,
          activeManual,
          claims: claimTrials,
          history: priorMessages,
          userMessage: clean,
          attachedDocTitles: enabledDocs.map((d) => d.title),
          attachedDocs: enabledDocs,
        });

        setStreamState({ status: "streaming", text: reply });

        await humanDesignStore.addConsultationMessage({
          userId: currentUserId,
          chartId: selectedChartId,
          role: "assistant",
          content: reply,
          mapContext: CONSULTANT_MODE_META[mode].label,
        });

        setStreamState({ status: "idle" });
      } catch (e) {
        setStreamState({
          status: "error",
          message: e instanceof Error ? e.message : "Consultation failed.",
        });
      }
    },
    [
      allFrameCharts,
      chart,
      claimTrials,
      currentUserId,
      humanDesignStore,
      messages,
      mode,
      secondaryProgression,
      selectedChartId,
      selfManuals,
      streamState.status,
    ]
  );

  const clearMessages = useCallback(async () => {
    if (!messages.length) return;
    await humanDesignStore.clearConsultations(
      currentUserId,
      messages.map((m) => m.id)
    );
  }, [currentUserId, humanDesignStore, messages]);

  const importStudyDocument = useCallback(async (file: File) => {
    try {
      const doc = await StudyLibraryStore.importDocumentFile(file);
      setInfoMessage(`Added '${doc.title}' to local Study Library.`);
    } catch (e) {
      setInfoMessage(e instanceof Error ? e.message : "Import failed.");
    }
  }, []);

  const addStudyNote = useCallback((title: string, body: string) => {
    if (!body.trim()) return;
    const doc = StudyLibraryStore.addNoteDoc(title, body);
    setInfoMessage(`Saved note '${doc.title}' to Study Library.`);
  }, []);

  const toggleStudyDoc = useCallback((docId: string, enabled: boolean) => {
    StudyLibraryStore.toggleDocEnabled(docId, enabled);
  }, []);

  const deleteStudyDoc = useCallback((docId: string) => {
    StudyLibraryStore.deleteDoc(docId);
  }, []);

  const synthesizeSelfManual = useCallback(async () => {
    if (!chart || isSynthesizingManual) return;
    const nextVersion = Math.max(0, ...selfManuals.map((m) => m.version)) + 1;
    const transcript = messages
      .slice(-24)
      .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
      .join("\n\n");
    setIsSynthesizingManual(true);
    try {
      const draft = await LocalSynthesisAiRepository.synthesizeSelfManual(
        chart,
        nextVersion,
        transcript
      );
      setDraftSelfManual(draft);
    } catch (e) {
      setInfoMessage(e instanceof Error ? e.message : "Could not synthesize manual.");
    } finally {
      setIsSynthesizingManual(false);
    }
  }, [chart, isSynthesizingManual, messages, selfManuals]);

  const saveSelfManual = useCallback(
    async (draft: DraftSelfManual, consentedForChoiceSupport: boolean) => {
      if (!selectedChartId) return;
      try {
        await humanDesignStore.saveSelfManual({
          userId: currentUserId,
          chartId: selectedChartId,
          version: draft.version,
          title: draft.title,
          valueHierarchy: draft.valueHierarchy,
          decisionPrinciples: draft.decisionPrinciples,
          coreTension: draft.coreTension,
          operatingQuestions: draft.operatingQuestions,
          fullMarkdown: draft.fullMarkdown,
          consentedForChoiceSupport,
        });
        setDraftSelfManual(null);
        setInfoMessage(`Saved ${draft.title}`);
      } catch (e) {
        setInfoMessage(e instanceof Error ? e.message : "Failed to save manual.");
      }
    },
    [currentUserId, humanDesignStore, selectedChartId]
  );

  const updateManualConsent = useCallback(
    async (manualId: string, consented: boolean) => {
      await humanDesignStore.updateManualConsent(currentUserId, manualId, consented);
      setInfoMessage(
        consented
          ? "Self-Manual enabled for Choice Assistant analysis."
          : "Self-Manual consent withdrawn from Choice Assistant."
      );
    },
    [currentUserId, humanDesignStore]
  );

  const deleteManual = useCallback(
    async (manualId: string) => {
      await humanDesignStore.deleteManual(currentUserId, manualId);
    },
    [currentUserId, humanDesignStore]
  );

  const distillResonanceBeacon = useCallback(async () => {
    if (!chart || isDistillingResonance) return;
    const activeManual =
      selfManuals.find((m) => m.consentedForChoiceSupport) ?? selfManuals[0] ?? null;
    const transcript = messages
      .slice(-24)
      .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
      .join("\n\n");
    setIsDistillingResonance(true);
    try {
      const draft = await LocalSynthesisAiRepository.distillResonanceProfile({
        chart,
        progression: secondaryProgression,
        activeManual,
        transcript,
      });
      setDraftResonanceProfile(draft);
    } catch (e) {
      setInfoMessage(e instanceof Error ? e.message : "Could not distill resonance draft.");
    } finally {
      setIsDistillingResonance(false);
    }
  }, [chart, isDistillingResonance, messages, secondaryProgression, selfManuals]);

  return {
    mode,
    setMode: (m: ConsultantMode) => {
      setMode(m);
      setStreamState({ status: "idle" });
    },
    messages,
    streamState,
    draftSelfManual,
    setDraftSelfManual,
    isSynthesizingManual,
    draftResonanceProfile,
    setDraftResonanceProfile,
    isDistillingResonance,
    savedManuals: selfManuals as SelfManualProfile[],
    studyDocs: studyDocs as StudyReferenceDoc[],
    claims: claimTrials as ClaimTrial[],
    infoMessage,
    clearInfoMessage: () => setInfoMessage(null),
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
  };
}
