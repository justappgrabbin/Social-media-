import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentSnapshot,
  type Firestore,
} from "firebase/firestore";
import {
  compareRecordTimestamp,
  nodeModeWire,
  type ConsultationMessage,
  type ExperimentVerdict,
  type NodeCalculationMode,
  type SavedChart,
  type SelfExperimentEntry,
  type SelfManualProfile,
} from "../types/models";
import {
  getFirebaseDb,
  logFirestoreError,
  newDocId,
  OperationType,
  timestampToRecord,
} from "./config";
import type { HumanDesignStore, Unsubscribe } from "./humanDesignStore";
import { LocalHumanDesignRepository } from "./localHumanDesignRepository";

function snapToSavedChart(snap: DocumentSnapshot): SavedChart | null {
  const d = snap.data({ serverTimestamps: "estimate" });
  if (!d) return null;
  return {
    id: snap.id,
    userId: String(d.userId ?? ""),
    name: String(d.name ?? "Chart"),
    birthDate: String(d.birthDate ?? "1990-06-15"),
    birthTime: String(d.birthTime ?? "12:00"),
    timezoneId: String(d.timezoneId ?? "UTC"),
    utcOffsetMinutes: Number(d.utcOffsetMinutes ?? 0),
    uncertaintyMinutes: Number(d.uncertaintyMinutes ?? 0),
    nodeMode: d.nodeMode === "mean" ? "mean" : "true",
    placeLabel: typeof d.placeLabel === "string" ? d.placeLabel : null,
    latitudeDeg: typeof d.latitudeDeg === "number" ? d.latitudeDeg : null,
    longitudeDeg: typeof d.longitudeDeg === "number" ? d.longitudeDeg : null,
    primaryChart: Boolean(d.primaryChart),
    createdAt: timestampToRecord(d.createdAt),
    updatedAt: timestampToRecord(d.updatedAt),
  };
}

function snapToExperiment(snap: DocumentSnapshot): SelfExperimentEntry | null {
  const d = snap.data({ serverTimestamps: "estimate" });
  if (!d) return null;
  const v = String(d.verdict ?? "observing");
  const verdict: ExperimentVerdict =
    v === "supported" || v === "refuted" || v === "inconclusive" ? v : "observing";
  return {
    id: snap.id,
    userId: String(d.userId ?? ""),
    chartId: String(d.chartId ?? ""),
    dayNumber: Number(d.dayNumber ?? 1),
    hypothesis: String(d.hypothesis ?? ""),
    context: String(d.context ?? ""),
    somaticSignal: String(d.somaticSignal ?? ""),
    actionTaken: String(d.actionTaken ?? ""),
    outcome: String(d.outcome ?? ""),
    verdict,
    createdAt: timestampToRecord(d.createdAt),
    updatedAt: timestampToRecord(d.updatedAt),
  };
}

function snapToConsultation(snap: DocumentSnapshot): ConsultationMessage | null {
  const d = snap.data({ serverTimestamps: "estimate" });
  if (!d) return null;
  const r = String(d.role ?? "assistant");
  const role: ConsultationMessage["role"] =
    r === "user" || r === "model" || r === "assistant" || r === "system" ? r : "assistant";
  return {
    id: snap.id,
    userId: String(d.userId ?? ""),
    chartId: String(d.chartId ?? ""),
    role,
    content: String(d.content ?? ""),
    mapContext: typeof d.mapContext === "string" ? d.mapContext : null,
    createdAt: timestampToRecord(d.createdAt),
  };
}

function snapToManual(snap: DocumentSnapshot): SelfManualProfile | null {
  const d = snap.data({ serverTimestamps: "estimate" });
  if (!d) return null;
  return {
    id: snap.id,
    userId: String(d.userId ?? ""),
    chartId: String(d.chartId ?? ""),
    version: Number(d.version ?? 1),
    title: String(d.title ?? "Personal Self-Manual"),
    valueHierarchy: String(d.valueHierarchy ?? ""),
    decisionPrinciples: String(d.decisionPrinciples ?? ""),
    coreTension: String(d.coreTension ?? ""),
    operatingQuestions: String(d.operatingQuestions ?? ""),
    fullMarkdown: String(d.fullMarkdown ?? ""),
    consentedForChoiceSupport: Boolean(d.consentedForChoiceSupport),
    createdAt: timestampToRecord(d.createdAt),
    updatedAt: timestampToRecord(d.updatedAt),
  };
}

export class FirestoreHumanDesignStore implements HumanDesignStore {
  private readonly localBackup = new LocalHumanDesignRepository();
  private readonly db: Firestore;

  constructor(db?: Firestore) {
    this.db = db ?? getFirebaseDb();
  }

  private chartsCol(userId: string) {
    return collection(this.db, "users", userId, "charts");
  }

  private experimentsCol(userId: string) {
    return collection(this.db, "users", userId, "experiments");
  }

  private consultationsCol(userId: string) {
    return collection(this.db, "users", userId, "consultations");
  }

  private manualsCol(userId: string) {
    return collection(this.db, "users", userId, "manuals");
  }

  async ensureUserRoot(userId: string, displayName: string, email?: string | null): Promise<void> {
    if (!userId.trim()) return;
    const path = `users/${userId}`;
    const payload: Record<string, unknown> = {
      displayName: displayName.trim().slice(0, 120) || "Resident",
      updatedAt: serverTimestamp(),
    };
    const cleanEmail = email?.trim().slice(0, 200);
    if (cleanEmail) payload.email = cleanEmail;
    try {
      await setDoc(doc(this.db, "users", userId), payload);
    } catch (e) {
      logFirestoreError(e, OperationType.WRITE, path);
    }
  }

  async migrateLocalRecordsIfCloudEmpty(userId: string): Promise<void> {
    if (!userId.trim()) return;
    try {
      const existing = await getDocs(query(this.chartsCol(userId), limit(1)));
      if (!existing.empty) return;

      const localSnap = this.localBackup.getSnapshot();
      if (
        localSnap.charts.length === 0 &&
        localSnap.experiments.length === 0 &&
        localSnap.manuals.length === 0
      ) {
        return;
      }

      const batch = writeBatch(this.db);
      const chartIdMap = new Map<string, string>();

      localSnap.charts.forEach((c, idx) => {
        const cleanOld = c.id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48);
        if (!cleanOld) return;
        const newId = `mig_${cleanOld}`;
        chartIdMap.set(c.id, newId);
        const payload: Record<string, unknown> = {
          userId,
          name: (c.name || "Chart").trim().slice(0, 100),
          birthDate: c.birthDate.slice(0, 20),
          birthTime: c.birthTime.slice(0, 20),
          timezoneId: (c.timezoneId || "UTC").trim().slice(0, 100),
          utcOffsetMinutes: Math.max(-840, Math.min(840, Math.round(c.utcOffsetMinutes))),
          uncertaintyMinutes: Math.max(0, Math.min(1440, Math.round(c.uncertaintyMinutes))),
          nodeMode: c.nodeMode === "mean" ? "mean" : "true",
          primaryChart: c.primaryChart ?? idx === 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (c.placeLabel?.trim()) payload.placeLabel = c.placeLabel.trim().slice(0, 160);
        if (typeof c.latitudeDeg === "number") payload.latitudeDeg = c.latitudeDeg;
        if (typeof c.longitudeDeg === "number") payload.longitudeDeg = c.longitudeDeg;
        batch.set(doc(this.chartsCol(userId), newId), payload);
      });

      localSnap.experiments.forEach((exp) => {
        const cleanOld = exp.id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48);
        if (!cleanOld) return;
        const newId = `mig_${cleanOld}`;
        const mappedChartId = chartIdMap.get(exp.chartId) ?? (exp.chartId || "default");
        batch.set(doc(this.experimentsCol(userId), newId), {
          userId,
          chartId: mappedChartId,
          dayNumber: Math.max(1, Math.min(3650, Math.round(exp.dayNumber))),
          hypothesis: exp.hypothesis.slice(0, 600),
          context: exp.context.slice(0, 800),
          somaticSignal: exp.somaticSignal.slice(0, 600),
          actionTaken: exp.actionTaken.slice(0, 800),
          outcome: exp.outcome.slice(0, 800),
          verdict: exp.verdict,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      localSnap.manuals.forEach((man) => {
        const cleanOld = man.id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48);
        if (!cleanOld) return;
        const newId = `mig_${cleanOld}`;
        const mappedChartId = chartIdMap.get(man.chartId) ?? (man.chartId || "default");
        batch.set(doc(this.manualsCol(userId), newId), {
          userId,
          chartId: mappedChartId,
          version: Math.max(1, Math.round(man.version)),
          title: (man.title || "Personal Self-Manual").slice(0, 200),
          valueHierarchy: man.valueHierarchy.slice(0, 4000),
          decisionPrinciples: man.decisionPrinciples.slice(0, 4000),
          coreTension: man.coreTension.slice(0, 3000),
          operatingQuestions: man.operatingQuestions.slice(0, 3000),
          fullMarkdown: man.fullMarkdown.slice(0, 32000),
          consentedForChoiceSupport: Boolean(man.consentedForChoiceSupport),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      await batch.commit();
    } catch (e) {
      logFirestoreError(e, OperationType.WRITE, `users/${userId}/migration`);
    }
  }

  subscribeCharts(userId: string, onData: (charts: SavedChart[]) => void): Unsubscribe {
    const path = `users/${userId}/charts`;
    const q = query(this.chartsCol(userId), limit(50));
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => snapToSavedChart(d))
          .filter((c): c is SavedChart => c !== null)
          .sort((a, b) => {
            if (a.primaryChart !== b.primaryChart) return a.primaryChart ? -1 : 1;
            return compareRecordTimestamp(b.updatedAt ?? b.createdAt, a.updatedAt ?? a.createdAt);
          });
        onData(list);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, path);
        onData([]);
      }
    );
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
    const path = `users/${params.userId}/charts/${id}`;
    const payload: Record<string, unknown> = {
      userId: params.userId,
      name: params.name.trim().slice(0, 100) || "Chart",
      birthDate: params.birthDate.slice(0, 20),
      birthTime: params.birthTime.slice(0, 20),
      timezoneId: params.timezoneId.trim().slice(0, 100) || "UTC",
      utcOffsetMinutes: Math.max(-840, Math.min(840, Math.round(params.utcOffsetMinutes))),
      uncertaintyMinutes: Math.max(0, Math.min(1440, Math.round(params.uncertaintyMinutes))),
      nodeMode: nodeModeWire(params.nodeMode),
      primaryChart: params.primaryChart,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const cleanPlace = params.placeLabel?.trim().slice(0, 160);
    if (cleanPlace) payload.placeLabel = cleanPlace;
    if (typeof params.latitudeDeg === "number") payload.latitudeDeg = params.latitudeDeg;
    if (typeof params.longitudeDeg === "number") payload.longitudeDeg = params.longitudeDeg;

    try {
      await setDoc(doc(this.chartsCol(params.userId), id), payload);
      await this.localBackup.createChart(params);
      return id;
    } catch (e) {
      logFirestoreError(e, OperationType.CREATE, path);
      throw e;
    }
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
    const path = `users/${params.userId}/charts/${params.chartId}`;
    try {
      const ref = doc(this.chartsCol(params.userId), params.chartId);
      const existing = await getDoc(ref).catch(() => null);
      const createdAtVal = existing?.get("createdAt") ?? serverTimestamp();

      const payload: Record<string, unknown> = {
        userId: params.userId,
        name: params.name.trim().slice(0, 100) || "Chart",
        birthDate: params.birthDate.slice(0, 20),
        birthTime: params.birthTime.slice(0, 20),
        timezoneId: params.timezoneId.trim().slice(0, 100) || "UTC",
        utcOffsetMinutes: Math.max(-840, Math.min(840, Math.round(params.utcOffsetMinutes))),
        uncertaintyMinutes: Math.max(0, Math.min(1440, Math.round(params.uncertaintyMinutes))),
        nodeMode: nodeModeWire(params.nodeMode),
        primaryChart: params.primaryChart,
        createdAt: createdAtVal,
        updatedAt: serverTimestamp(),
      };
      const cleanPlace = params.placeLabel?.trim().slice(0, 160);
      if (cleanPlace) payload.placeLabel = cleanPlace;
      if (typeof params.latitudeDeg === "number") payload.latitudeDeg = params.latitudeDeg;
      if (typeof params.longitudeDeg === "number") payload.longitudeDeg = params.longitudeDeg;

      await setDoc(ref, payload);
    } catch (e) {
      logFirestoreError(e, OperationType.UPDATE, path);
      throw e;
    }
  }

  async deleteChart(userId: string, chartId: string): Promise<void> {
    const path = `users/${userId}/charts/${chartId}`;
    try {
      await deleteDoc(doc(this.chartsCol(userId), chartId));
    } catch (e) {
      logFirestoreError(e, OperationType.DELETE, path);
      throw e;
    }
  }

  subscribeExperiments(
    userId: string,
    chartId: string,
    onData: (entries: SelfExperimentEntry[]) => void
  ): Unsubscribe {
    const path = `users/${userId}/experiments`;
    const q = query(this.experimentsCol(userId), where("chartId", "==", chartId), limit(100));
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => snapToExperiment(d))
          .filter((x): x is SelfExperimentEntry => x !== null)
          .sort((a, b) => {
            if (a.dayNumber !== b.dayNumber) return a.dayNumber - b.dayNumber;
            return compareRecordTimestamp(b.updatedAt ?? b.createdAt, a.updatedAt ?? a.createdAt);
          });
        onData(list);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, path);
        onData([]);
      }
    );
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
    const path = `users/${params.userId}/experiments/${id}`;
    try {
      await setDoc(doc(this.experimentsCol(params.userId), id), {
        userId: params.userId,
        chartId: params.chartId,
        dayNumber: Math.max(1, Math.min(3650, Math.round(params.dayNumber))),
        hypothesis: params.hypothesis.trim().slice(0, 600),
        context: params.contextText.trim().slice(0, 800),
        somaticSignal: params.somaticSignal.trim().slice(0, 600),
        actionTaken: params.actionTaken.trim().slice(0, 800),
        outcome: params.outcome.trim().slice(0, 800),
        verdict: params.verdict,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return id;
    } catch (e) {
      logFirestoreError(e, OperationType.CREATE, path);
      throw e;
    }
  }

  async updateExperimentOutcome(params: {
    userId: string;
    experimentId: string;
    outcome: string;
    verdict: ExperimentVerdict;
  }): Promise<void> {
    const path = `users/${params.userId}/experiments/${params.experimentId}`;
    try {
      const ref = doc(this.experimentsCol(params.userId), params.experimentId);
      const existing = await getDoc(ref).catch(() => null);
      const d = existing?.data();
      if (!d) {
        await updateDoc(ref, {
          outcome: params.outcome.trim().slice(0, 800),
          verdict: params.verdict,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          ...d,
          outcome: params.outcome.trim().slice(0, 800),
          verdict: params.verdict,
          createdAt: existing?.get("createdAt") ?? serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (e) {
      logFirestoreError(e, OperationType.UPDATE, path);
      throw e;
    }
  }

  async deleteExperiment(userId: string, experimentId: string): Promise<void> {
    const path = `users/${userId}/experiments/${experimentId}`;
    try {
      await deleteDoc(doc(this.experimentsCol(userId), experimentId));
    } catch (e) {
      logFirestoreError(e, OperationType.DELETE, path);
      throw e;
    }
  }

  subscribeConsultations(
    userId: string,
    chartId: string,
    onData: (messages: ConsultationMessage[]) => void
  ): Unsubscribe {
    const path = `users/${userId}/consultations`;
    const q = query(this.consultationsCol(userId), where("chartId", "==", chartId), limit(100));
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => snapToConsultation(d))
          .filter((x): x is ConsultationMessage => x !== null)
          .sort((a, b) => compareRecordTimestamp(a.createdAt, b.createdAt));
        onData(list);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, path);
        onData([]);
      }
    );
  }

  async addConsultationMessage(params: {
    userId: string;
    chartId: string;
    role: ConsultationMessage["role"];
    content: string;
    mapContext?: string | null;
  }): Promise<string> {
    const id = newDocId(20);
    const path = `users/${params.userId}/consultations/${id}`;
    const payload: Record<string, unknown> = {
      userId: params.userId,
      chartId: params.chartId,
      role: params.role,
      content: params.content.trim().slice(0, 24000) || "...",
      createdAt: serverTimestamp(),
    };
    const cleanCtx = params.mapContext?.trim().slice(0, 300);
    if (cleanCtx) payload.mapContext = cleanCtx;
    try {
      await setDoc(doc(this.consultationsCol(params.userId), id), payload);
      return id;
    } catch (e) {
      logFirestoreError(e, OperationType.CREATE, path);
      throw e;
    }
  }

  async clearConsultations(userId: string, messageIds: string[]): Promise<void> {
    const path = `users/${userId}/consultations/batchDelete`;
    try {
      const batch = writeBatch(this.db);
      for (const mid of messageIds) {
        batch.delete(doc(this.consultationsCol(userId), mid));
      }
      await batch.commit();
    } catch (e) {
      logFirestoreError(e, OperationType.DELETE, path);
      throw e;
    }
  }

  subscribeSelfManuals(
    userId: string,
    chartId: string,
    onData: (manuals: SelfManualProfile[]) => void
  ): Unsubscribe {
    const path = `users/${userId}/manuals`;
    const q = query(this.manualsCol(userId), where("chartId", "==", chartId), limit(25));
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => snapToManual(d))
          .filter((x): x is SelfManualProfile => x !== null)
          .sort((a, b) => b.version - a.version);
        onData(list);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, path);
        onData([]);
      }
    );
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
    const path = `users/${params.userId}/manuals/${id}`;
    try {
      await setDoc(doc(this.manualsCol(params.userId), id), {
        userId: params.userId,
        chartId: params.chartId,
        version: Math.max(1, Math.round(params.version)),
        title: params.title.trim().slice(0, 200) || `Personal Self-Manual V${params.version}`,
        valueHierarchy: params.valueHierarchy.trim().slice(0, 4000),
        decisionPrinciples: params.decisionPrinciples.trim().slice(0, 4000),
        coreTension: params.coreTension.trim().slice(0, 3000),
        operatingQuestions: params.operatingQuestions.trim().slice(0, 3000),
        fullMarkdown: params.fullMarkdown.trim().slice(0, 32000),
        consentedForChoiceSupport: Boolean(params.consentedForChoiceSupport),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return id;
    } catch (e) {
      logFirestoreError(e, OperationType.CREATE, path);
      throw e;
    }
  }

  async updateManualConsent(userId: string, manualId: string, consented: boolean): Promise<void> {
    const path = `users/${userId}/manuals/${manualId}`;
    try {
      const ref = doc(this.manualsCol(userId), manualId);
      const snap = await getDoc(ref);
      const d = snap.data();
      if (!d) return;
      await setDoc(ref, {
        ...d,
        consentedForChoiceSupport: consented,
        createdAt: snap.get("createdAt") ?? serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (e) {
      logFirestoreError(e, OperationType.UPDATE, path);
      throw e;
    }
  }

  async deleteManual(userId: string, manualId: string): Promise<void> {
    const path = `users/${userId}/manuals/${manualId}`;
    try {
      await deleteDoc(doc(this.manualsCol(userId), manualId));
    } catch (e) {
      logFirestoreError(e, OperationType.DELETE, path);
      throw e;
    }
  }
}
