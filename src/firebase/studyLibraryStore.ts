import { R16WorkflowsEngine } from "../engine/r16WorkflowsEngine";
import {
  ALL_LAB_FRAME_CATEGORIES,
  type ClaimOutcomeStatus,
  type ClaimTrial,
  type FrameAccuracyRow,
  type LabFrameCategory,
  type ScienceCalibrationSummary,
  type StudyReferenceDoc,
} from "../types/models";
import { newDocId } from "./config";

const STORAGE_KEY = "hd_study_library_store_v1";

interface StudySnapshot {
  docs: StudyReferenceDoc[];
  claims: ClaimTrial[];
}

function emptySnapshot(): StudySnapshot {
  return { docs: [], claims: [] };
}

class StudyLibraryStoreImpl {
  private snapshot: StudySnapshot;
  private listeners = new Set<() => void>();

  constructor() {
    this.snapshot = this.load();
  }

  private load(): StudySnapshot {
    try {
      const raw = typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return emptySnapshot();
      const parsed = JSON.parse(raw) as Partial<StudySnapshot>;
      return {
        docs: Array.isArray(parsed.docs) ? parsed.docs : [],
        claims: Array.isArray(parsed.claims) ? parsed.claims : [],
      };
    } catch {
      return emptySnapshot();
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

  private mutate(updater: (prev: StudySnapshot) => StudySnapshot): void {
    this.snapshot = updater(this.snapshot);
    this.persist();
    for (const l of this.listeners) l();
  }

  subscribeDocs(cb: (docs: StudyReferenceDoc[]) => void): () => void {
    const emit = () => {
      cb([...this.snapshot.docs].sort((a, b) => b.addedAtMs - a.addedAtMs));
    };
    this.listeners.add(emit);
    emit();
    return () => {
      this.listeners.delete(emit);
    };
  }

  subscribeClaims(chartId: string, cb: (claims: ClaimTrial[]) => void): () => void {
    const emit = () => {
      cb(
        this.snapshot.claims
          .filter((c) => c.chartId === chartId)
          .sort((a, b) => b.createdAtMs - a.createdAtMs)
      );
    };
    this.listeners.add(emit);
    emit();
    return () => {
      this.listeners.delete(emit);
    };
  }

  getEnabledDocsSnapshot(): StudyReferenceDoc[] {
    return this.snapshot.docs.filter((d) => d.enabled);
  }

  addNoteDoc(title: string, body: string): StudyReferenceDoc {
    const cleanTitle = title.trim().slice(0, 120) || "Study Note";
    const cleanBody = body.trim().slice(0, 48_000);
    const doc: StudyReferenceDoc = {
      id: newDocId(16),
      title: cleanTitle,
      mimeType: "text/plain",
      storedFileName: null,
      textContent: cleanBody,
      byteSize: new TextEncoder().encode(cleanBody).length,
      enabled: true,
      addedAtMs: Date.now(),
    };
    this.mutate((snap) => ({ ...snap, docs: [...snap.docs, doc] }));
    return doc;
  }

  async importDocumentFile(file: File): Promise<StudyReferenceDoc> {
    if (file.size > 18 * 1024 * 1024) {
      throw new Error("File exceeds 18 MB limit. Split large documents before importing.");
    }
    const isPdf = file.type.includes("pdf") || file.name.toLowerCase().endsWith(".pdf");
    let rawText = await file.text().catch(() => "");
    if (isPdf) {
      // Extract printable ASCII / UTF-8 text spans from PDF stream if uncompressed, plus metadata
      const extractedStrings = rawText.match(/[A-Za-z0-9 ,.;:?!'()\-\n]{16,}/g) ?? [];
      rawText =
        extractedStrings.slice(0, 220).join("\n") ||
        `Imported PDF reference (${file.name}, ${Math.round(file.size / 1024)} KB). Add summary notes below for deeper BM25 indexing.`;
    }
    const cleaned = R16WorkflowsEngine.cleanUploadedText(file.name, rawText).slice(0, 48_000);
    const doc: StudyReferenceDoc = {
      id: newDocId(16),
      title: file.name.slice(0, 120),
      mimeType: isPdf ? "application/pdf" : file.type || "text/plain",
      storedFileName: file.name.slice(0, 120),
      textContent: cleaned,
      byteSize: file.size,
      enabled: true,
      addedAtMs: Date.now(),
    };
    this.mutate((snap) => ({ ...snap, docs: [...snap.docs, doc] }));
    return doc;
  }

  toggleDocEnabled(docId: string, enabled: boolean): void {
    this.mutate((snap) => ({
      ...snap,
      docs: snap.docs.map((d) => (d.id === docId ? { ...d, enabled } : d)),
    }));
  }

  deleteDoc(docId: string): void {
    this.mutate((snap) => ({
      ...snap,
      docs: snap.docs.filter((d) => d.id !== docId),
    }));
  }

  addClaimTrial(params: {
    chartId: string;
    frameCategory: LabFrameCategory;
    claimStatement: string;
    observableCriterion: string;
    confidencePct: number;
    status?: ClaimOutcomeStatus;
    evidenceNotes?: string;
  }): ClaimTrial {
    const now = Date.now();
    const status = params.status ?? "pending";
    const claim: ClaimTrial = {
      id: newDocId(16),
      chartId: params.chartId,
      frameCategory: params.frameCategory,
      claimStatement: params.claimStatement.trim().slice(0, 500),
      observableCriterion: params.observableCriterion.trim().slice(0, 400),
      confidencePct: Math.max(5, Math.min(100, Math.round(params.confidencePct))),
      status,
      evidenceNotes: (params.evidenceNotes ?? "").trim().slice(0, 800),
      createdAtMs: now,
      resolvedAtMs: status === "pending" ? null : now,
    };
    this.mutate((snap) => ({ ...snap, claims: [...snap.claims, claim] }));
    return claim;
  }

  resolveClaimTrial(claimId: string, status: ClaimOutcomeStatus, evidenceNotes: string): void {
    const now = Date.now();
    this.mutate((snap) => ({
      ...snap,
      claims: snap.claims.map((c) =>
        c.id !== claimId
          ? c
          : {
              ...c,
              status,
              evidenceNotes: evidenceNotes.trim().slice(0, 800),
              resolvedAtMs: status === "pending" ? null : now,
            }
      ),
    }));
  }

  deleteClaimTrial(claimId: string): void {
    this.mutate((snap) => ({
      ...snap,
      claims: snap.claims.filter((c) => c.id !== claimId),
    }));
  }

  computeCalibration(claims: ClaimTrial[]): ScienceCalibrationSummary {
    const resolved = claims.filter((c) => c.status !== "pending");
    const overallAcc =
      resolved.length === 0
        ? null
        : Math.round(
            (resolved.reduce(
              (acc, c) =>
                acc + (c.status === "confirmed" ? 1 : c.status === "partial" ? 0.5 : 0),
              0
            ) /
              resolved.length) *
              100
          );
    const avgConf =
      resolved.length === 0
        ? null
        : Math.round(
            resolved.reduce((acc, c) => acc + c.confidencePct, 0) / resolved.length
          );

    const perFrame: FrameAccuracyRow[] = ALL_LAB_FRAME_CATEGORIES.map((cat) => {
      const catClaims = claims.filter((c) => c.frameCategory === cat);
      const catRes = catClaims.filter((c) => c.status !== "pending");
      const confirmed = catClaims.filter((c) => c.status === "confirmed").length;
      const partial = catClaims.filter((c) => c.status === "partial").length;
      const falsified = catClaims.filter((c) => c.status === "falsified").length;
      const weightedAccuracyPct =
        catRes.length === 0
          ? null
          : Math.round(((confirmed + partial * 0.5) / catRes.length) * 100);
      return {
        category: cat,
        total: catClaims.length,
        resolved: catRes.length,
        confirmed,
        partial,
        falsified,
        weightedAccuracyPct,
      };
    });

    return {
      totalClaims: claims.length,
      resolvedClaims: resolved.length,
      overallAccuracyPct: overallAcc,
      avgConfidenceResolvedPct: avgConf,
      perFrame,
    };
  }
}

export const StudyLibraryStore = new StudyLibraryStoreImpl();
