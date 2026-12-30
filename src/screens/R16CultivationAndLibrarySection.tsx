import React, { useMemo, useState } from "react";
import {
  Activity,
  BookOpen,
  CheckCircle2,
  Compass,
  FileUp,
  Flame,
  Layers,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import { DecisionAndCultivationEngine } from "../engine/decisionAndCultivationEngine";
import { R16WorkflowsEngine } from "../engine/r16WorkflowsEngine";
import { Resonance16Store } from "../firebase/resonance16Store";
import { StudyLibraryStore } from "../firebase/studyLibraryStore";
import { useAppState } from "../hooks/useAppState";
import {
  CENTER_META,
  CULTIVATION_LAYERS,
  type CultivationLayer,
  type CultivationProfile,
} from "../types/models";

type SubSection = "wave" | "cultivation" | "blind" | "library";

export const R16CultivationAndLibrarySection: React.FC = () => {
  const { activeFrameChart, selectedChartId, r16State, studyDocs, showMessage } = useAppState();
  const [subTab, setSubTab] = useState<SubSection>("cultivation");

  // Wave / Conditioning / PHS forms
  const [waveLevel, setWaveLevel] = useState(0);
  const [waveTag, setWaveTag] = useState("Decision check-in");
  const [waveNote, setWaveNote] = useState("");

  const [auditCenter, setAuditCenter] = useState("Solar Plexus");
  const [auditTrigger, setAuditTrigger] = useState("");
  const [auditBody, setAuditBody] = useState("");
  const [auditShift, setAuditShift] = useState("");

  const [phsDomain, setPhsDomain] = useState("Digestion");
  const [phsProtocol, setPhsProtocol] = useState("");
  const [phsResponse, setPhsResponse] = useState("");

  // Cultivation profile state
  const [profileDraft, setProfileDraft] = useState<CultivationProfile>(() => ({
    ...r16State.cultivationProfile,
  }));

  // 3-Round Playable Blind Trial
  const [blindTopic, setBlindTopic] = useState("Solar Plexus cooling window");
  const [activeChoices, setActiveChoices] = useState<Record<string, Record<number, string>>>({});

  // Study Library
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [uploading, setUploading] = useState(false);

  const chartId = selectedChartId || "default";

  const sixLayerPlan = useMemo(
    () => (activeFrameChart ? DecisionAndCultivationEngine.sixLayerPlan(activeFrameChart) : []),
    [activeFrameChart]
  );

  const waveLogs = useMemo(
    () => r16State.emotionalWaveLogs.filter((l) => !selectedChartId || l.chartId === selectedChartId),
    [r16State.emotionalWaveLogs, selectedChartId]
  );

  const conditioningAudits = useMemo(
    () => r16State.conditioningAudits.filter((a) => !selectedChartId || a.chartId === selectedChartId),
    [r16State.conditioningAudits, selectedChartId]
  );

  const phsLogs = useMemo(
    () => r16State.phsLogs.filter((p) => !selectedChartId || p.chartId === selectedChartId),
    [r16State.phsLogs, selectedChartId]
  );

  const playableExperiments = useMemo(
    () =>
      r16State.playableExperiments.filter(
        (p) => !selectedChartId || p.chartId === selectedChartId
      ),
    [r16State.playableExperiments, selectedChartId]
  );

  const handleLogWave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waveNote.trim()) return;
    Resonance16Store.addEmotionalWaveLog(chartId, waveLevel, waveNote, waveTag);
    setWaveNote("");
    showMessage("Emotional wave state logged.");
  };

  const handleAddAudit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!auditTrigger.trim()) return;
    Resonance16Store.addConditioningAudit(chartId, auditCenter, auditTrigger, auditBody, auditShift);
    setAuditTrigger("");
    setAuditBody("");
    setAuditShift("");
    showMessage("Open-center conditioning audit recorded.");
  };

  const handleAddPhs = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phsProtocol.trim()) return;
    Resonance16Store.addPhsLog(chartId, phsDomain, phsProtocol, phsResponse);
    setPhsProtocol("");
    setPhsResponse("");
    showMessage("PHS somatic observation saved.");
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    Resonance16Store.saveCultivationProfile(profileDraft, chartId);
    showMessage(
      profileDraft.enabled
        ? "6-Layer Cultivation OS updated & adaptive dose evaluated."
        : "Cultivation profile saved."
    );
  };

  const handleTriggerCycle = () => {
    const cycle = Resonance16Store.triggerCultivationCycle(chartId, "manual-session");
    showMessage(`Cycle triggered for L${cycle.layerNumber}: ${cycle.status}`);
  };

  const handleSeedBlindTrial = (e: React.FormEvent) => {
    e.preventDefault();
    const chartName = activeFrameChart?.input.name || "Explorer";
    const seed = R16WorkflowsEngine.generateAutoMindExperiment(blindTopic, chartName);
    Resonance16Store.sealPlayableExperiment({
      chartId,
      title: seed.title,
      source: "AutoMind Blind Trial",
      predictionStatement: seed.predictionStatement,
      optionA: seed.optionA,
      optionB: seed.optionB,
      targetOption: seed.targetOption,
      prompts: seed.prompts,
      rounds: 3,
      layerNumber: profileDraft.initialLayer,
    });
    setBlindTopic("");
    showMessage("3-Round blind prediction sealed.");
  };

  const handleCompleteBlind = (expId: string, rounds: number) => {
    const map = activeChoices[expId] ?? {};
    const choices: string[] = [];
    for (let i = 0; i < rounds; i++) {
      if (!map[i]) {
        showMessage(`Select an observed response for Round ${i + 1} first.`);
        return;
      }
      choices.push(map[i]);
    }
    const result = Resonance16Store.completePlayableExperiment(expId, choices);
    if (result) {
      showMessage(`Blind session evaluated: ${result.status}`);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const doc = await StudyLibraryStore.importDocumentFile(file);
      showMessage(`Indexed '${doc.title}' for BM25 Consultant search.`);
    } catch (err) {
      showMessage(err instanceof Error ? err.message : "Could not import document.");
    } finally {
      setUploading(false);
    }
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteBody.trim()) return;
    const doc = StudyLibraryStore.addNoteDoc(noteTitle || "Study Note", noteBody);
    setNoteTitle("");
    setNoteBody("");
    showMessage(`Saved note '${doc.title}' to Study Library.`);
  };

  const subTabs: { id: SubSection; label: string; badge?: number }[] = [
    { id: "cultivation", label: "6-Layer Cultivation OS" },
    { id: "blind", label: "3-Round Blind Trials", badge: playableExperiments.filter((p) => p.status === "Sealed").length },
    { id: "wave", label: "Wave · Audits · PHS", badge: waveLogs.length + conditioningAudits.length + phsLogs.length },
    { id: "library", label: "Study Library", badge: studyDocs.length },
  ];

  return (
    <div className="space-y-5">
      {/* Navigation strip */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5 sm:pb-0">
        {subTabs.map((t) => {
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 sm:py-1.5 text-xs font-medium transition cursor-pointer ${
                active
                  ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                  : "border-[var(--outline)] bg-[var(--surface-low)] text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              {t.label}
              {typeof t.badge === "number" && t.badge > 0 && (
                <span className="rounded bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-mono text-[var(--ink)]">
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 6-Layer Cultivation OS */}
      {subTab === "cultivation" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <form
              onSubmit={handleSaveProfile}
              className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Compass className="h-4 w-4 text-[var(--primary)] shrink-0" />
                  <h3 className="font-display text-base font-semibold text-[var(--ink)]">
                    Cultivation Operating Profile
                  </h3>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-[var(--muted)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profileDraft.enabled}
                    onChange={(e) =>
                      setProfileDraft((p) => ({ ...p, enabled: e.target.checked }))
                    }
                    className="accent-[var(--primary)]"
                  />
                  Auto-seed adaptive doses
                </label>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[var(--muted)] mb-1">
                  Active Layer Focus (1–6)
                </label>
                <select
                  value={profileDraft.initialLayer}
                  onChange={(e) =>
                    setProfileDraft((p) => ({ ...p, initialLayer: Number(e.target.value) }))
                  }
                  className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
                >
                  {CULTIVATION_LAYERS.map((l) => (
                    <option key={l.id} value={l.layerNumber}>
                      L{l.layerNumber} · {l.title} — {l.tagline}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[var(--muted)] mb-1">
                  North Star Direction
                </label>
                <input
                  type="text"
                  value={profileDraft.northStar}
                  onChange={(e) =>
                    setProfileDraft((p) => ({ ...p, northStar: e.target.value }))
                  }
                  placeholder="Core creative & ethical aim across this cycle"
                  className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[var(--muted)] mb-1">
                  Quarter Focus Goal
                </label>
                <input
                  type="text"
                  value={profileDraft.quarterGoal}
                  onChange={(e) =>
                    setProfileDraft((p) => ({ ...p, quarterGoal: e.target.value }))
                  }
                  placeholder="Measurable horizon for this 90-day window"
                  className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[var(--muted)] mb-1">
                    Shadow Pattern
                  </label>
                  <input
                    type="text"
                    value={profileDraft.currentPattern}
                    onChange={(e) =>
                      setProfileDraft((p) => ({ ...p, currentPattern: e.target.value }))
                    }
                    placeholder="e.g. Over-explaining under pressure"
                    className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[var(--muted)] mb-1">
                    Early Drift Signal
                  </label>
                  <input
                    type="text"
                    value={profileDraft.riskSignal}
                    onChange={(e) =>
                      setProfileDraft((p) => ({ ...p, riskSignal: e.target.value }))
                    }
                    placeholder="e.g. Saying yes before exhaling"
                    className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--on-primary)] hover:opacity-90"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Save Operating Profile
                </button>
                <button
                  type="button"
                  onClick={handleTriggerCycle}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--ink)] hover:border-[var(--primary)]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[var(--secondary)]" />
                  Seed Cultivation Dose
                </button>
              </div>
            </form>

            {/* Recent Cycles */}
            <div className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Adaptive Cultivation History ({r16State.cultivationCycles.length})
              </h4>
              {r16State.cultivationCycles.length === 0 ? (
                <p className="text-xs text-[var(--muted)]">
                  No cultivation doses triggered yet. Save your profile or click &ldquo;Seed Cultivation Dose&rdquo;.
                </p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {r16State.cultivationCycles.slice(0, 8).map((c) => (
                    <div
                      key={c.id}
                      className="rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] p-2.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[var(--primary)]">
                        <span>Layer {c.layerNumber} · {c.status}</span>
                        <span className="text-[var(--muted)]">
                          {new Date(c.createdAtMs).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-1 text-[var(--ink)] leading-relaxed break-words">{c.rationale}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Chart-specific 6-Layer Recommendations */}
          <div className="space-y-3 lg:col-span-7">
            <div className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4">
              <div className="flex items-center gap-2 mb-3">
                <Layers className="h-4 w-4 text-[var(--secondary)] shrink-0" />
                <h3 className="font-display text-base font-semibold text-[var(--ink)] break-words">
                  6-Layer Mechanical Protocol ({activeFrameChart?.input.name ?? "Chart"})
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {sixLayerPlan.map((item) => {
                  const isFocused = item.layerNumber === profileDraft.initialLayer;
                  return (
                    <div
                      key={item.layer}
                      className={`rounded-xl border p-3.5 space-y-2 min-w-0 ${
                        isFocused
                          ? "border-[var(--primary)] bg-[var(--surface)]"
                          : "border-[var(--divider)] bg-[var(--surface-low)]"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--ink)] break-words">
                          L{item.layerNumber} · {item.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const proto = R16WorkflowsEngine.protocolForLayer(item.layer as CultivationLayer);
                            Resonance16Store.sealPlayableExperiment({
                              chartId,
                              title: `L${proto.layerNumber} · ${proto.protocolTitle}`,
                              source: "Cultivation Practice",
                              predictionStatement: `In this 3-round check-in, '${proto.defaultTarget}' holds at least 2/3 rounds.`,
                              optionA: proto.defaultTarget,
                              optionB: proto.alternativeOption,
                              targetOption: proto.defaultTarget,
                              prompts: proto.prompts,
                              rounds: 3,
                              layerNumber: proto.layerNumber,
                            });
                            setSubTab("blind");
                            showMessage(`Sealed L${proto.layerNumber} blind session.`);
                          }}
                          className="rounded border border-[var(--outline)] px-2 py-0.5 text-[10px] font-medium text-[var(--primary)] hover:bg-[var(--primary-container)]"
                        >
                          Test 3-Round
                        </button>
                      </div>
                      <p className="text-[11px] text-[var(--muted)]">{item.tagline}</p>
                      <p className="text-xs text-[var(--ink)] leading-relaxed">{item.protocolStep}</p>
                      <p className="rounded bg-[var(--card)] px-2.5 py-1.5 text-[11px] text-[var(--tertiary)]">
                        Micro-experiment: {item.microExperiment}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3-Round Playable Blind Trials */}
      {subTab === "blind" && (
        <div className="space-y-4">
          <form
            onSubmit={handleSeedBlindTrial}
            className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4 flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1 min-w-0">
              <label className="block text-[11px] uppercase tracking-wider text-[var(--muted)] mb-1">
                Hypothesis / Situation Topic for 3-Round Blind Trial
              </label>
              <input
                type="text"
                value={blindTopic}
                onChange={(e) => setBlindTopic(e.target.value)}
                placeholder="e.g. Waiting 24h on unexpected invites, Morning quiet meals..."
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--on-primary)] hover:opacity-90 shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              Seal New 3-Round Prediction
            </button>
          </form>

          {playableExperiments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--outline)] bg-[var(--surface-low)] p-8 text-center text-xs text-[var(--muted)]">
              No blind playable trials sealed yet. Create one above or click &ldquo;Test 3-Round&rdquo; on any Cultivation OS layer.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {playableExperiments.map((exp) => {
                const isSealed = exp.status === "Sealed";
                const picked = activeChoices[exp.id] ?? {};
                return (
                  <div
                    key={exp.id}
                    className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-3 min-w-0"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--secondary)]">
                          {exp.source} {exp.layerNumber ? `· L${exp.layerNumber}` : ""}
                        </span>
                        <h4 className="font-display text-sm font-semibold text-[var(--ink)] break-words">
                          {exp.title}
                        </h4>
                      </div>
                      <span
                        className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-mono font-semibold ${
                          exp.status === "Supported"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : exp.status === "Contradicted"
                            ? "bg-rose-500/20 text-rose-300"
                            : "bg-[var(--primary-container)] text-[var(--on-primary-container)]"
                        }`}
                      >
                        {exp.status}
                      </span>
                    </div>

                    <p className="text-xs text-[var(--muted)] italic break-words">{exp.predictionStatement}</p>

                    {isSealed ? (
                      <div className="space-y-2.5">
                        {exp.prompts.slice(0, exp.rounds).map((prompt, rIdx) => (
                          <div
                            key={rIdx}
                            className="rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] p-2.5 space-y-2"
                          >
                            <p className="text-xs text-[var(--ink)] break-words">{prompt}</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {[exp.optionA, exp.optionB].map((opt) => {
                                const selected = picked[rIdx] === opt;
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() =>
                                      setActiveChoices((prev) => ({
                                        ...prev,
                                        [exp.id]: { ...(prev[exp.id] ?? {}), [rIdx]: opt },
                                      }))
                                    }
                                    className={`rounded border px-2.5 py-1.5 text-left text-[11px] transition ${
                                      selected
                                        ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                                        : "border-[var(--outline)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--ink)]"
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => handleCompleteBlind(exp.id, exp.rounds)}
                          className="w-full rounded-lg bg-[var(--primary)] py-2 text-xs font-semibold text-[var(--on-primary)] hover:opacity-90"
                        >
                          Evaluate Blind Session
                        </button>
                      </div>
                    ) : (
                      <div className="rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] p-3 space-y-1.5 text-xs">
                        <div className="font-mono text-[11px] text-[var(--ink)]">
                          Match rate:{" "}
                          {exp.observedProportion != null
                            ? `${Math.round(exp.observedProportion * 100)}%`
                            : "—"}
                        </div>
                        <p className="text-[var(--muted)]">{exp.outcomeSummary}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Wave Logs, Conditioning Audits & PHS Logs */}
      {subTab === "wave" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Emotional Wave Tracker */}
          <div className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[var(--tertiary)]" />
              <h3 className="font-display text-sm font-semibold text-[var(--ink)]">
                Emotional Wave Log
              </h3>
            </div>
            <form onSubmit={handleLogWave} className="space-y-2.5">
              <div>
                <div className="flex justify-between text-[11px] text-[var(--muted)] mb-1">
                  <span>Wave Level (-3 trough to +3 peak)</span>
                  <span className="font-mono text-[var(--ink)]">
                    {waveLevel > 0 ? `+${waveLevel}` : waveLevel}
                  </span>
                </div>
                <input
                  type="range"
                  min={-3}
                  max={3}
                  step={1}
                  value={waveLevel}
                  onChange={(e) => setWaveLevel(Number(e.target.value))}
                  className="w-full accent-[var(--tertiary)]"
                />
              </div>
              <input
                type="text"
                value={waveTag}
                onChange={(e) => setWaveTag(e.target.value)}
                placeholder="Context tag"
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
              />
              <textarea
                rows={2}
                value={waveNote}
                onChange={(e) => setWaveNote(e.target.value)}
                placeholder="What emotional clarity or pressure is present?"
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-[var(--primary)] py-1.5 text-xs font-semibold text-[var(--on-primary)]"
              >
                Log Wave Snapshot
              </button>
            </form>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {waveLogs.map((w) => (
                <div
                  key={w.id}
                  className="rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] p-2.5 text-xs flex justify-between gap-2"
                >
                  <div>
                    <div className="font-mono text-[11px] text-[var(--tertiary)]">
                      Wave {w.waveLevel > 0 ? `+${w.waveLevel}` : w.waveLevel} · {w.contextTag}
                    </div>
                    <p className="mt-0.5 text-[var(--ink)]">{w.note}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => Resonance16Store.deleteEmotionalWaveLog(w.id)}
                    className="text-[var(--muted)] hover:text-rose-400 self-start"
                    title="Delete entry"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Open Center Conditioning Audit */}
          <div className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-[var(--design-accent)]" />
              <h3 className="font-display text-sm font-semibold text-[var(--ink)]">
                Open-Center Conditioning Audit
              </h3>
            </div>
            <form onSubmit={handleAddAudit} className="space-y-2">
              <select
                value={auditCenter}
                onChange={(e) => setAuditCenter(e.target.value)}
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
              >
                {Object.values(CENTER_META).map((c) => (
                  <option key={c.id} value={c.displayName}>
                    {c.displayName} Center
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={auditTrigger}
                onChange={(e) => setAuditTrigger(e.target.value)}
                placeholder="External pressure / trigger source"
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
              />
              <input
                type="text"
                value={auditBody}
                onChange={(e) => setAuditBody(e.target.value)}
                placeholder="Observed body response"
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
              />
              <input
                type="text"
                value={auditShift}
                onChange={(e) => setAuditShift(e.target.value)}
                placeholder="Boundary shift applied"
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-[var(--secondary)] py-1.5 text-xs font-semibold text-[var(--on-secondary)]"
              >
                Record Conditioning Audit
              </button>
            </form>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {conditioningAudits.map((a) => (
                <div
                  key={a.id}
                  className="rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] p-2.5 text-xs flex justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="font-semibold text-[var(--design-accent)]">{a.centerName}</div>
                    <p className="text-[var(--ink)]">Trigger: {a.triggerNote}</p>
                    {a.bodyResponse && (
                      <p className="text-[var(--muted)]">Body: {a.bodyResponse}</p>
                    )}
                    {a.boundaryShift && (
                      <p className="text-emerald-300">Shift: {a.boundaryShift}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => Resonance16Store.deleteConditioningAudit(a.id)}
                    className="text-[var(--muted)] hover:text-rose-400 self-start"
                    title="Delete audit"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* PHS Protocol Log */}
          <div className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-[var(--primary)]" />
              <h3 className="font-display text-sm font-semibold text-[var(--ink)]">
                PHS & Environment Log
              </h3>
            </div>
            <form onSubmit={handleAddPhs} className="space-y-2">
              <select
                value={phsDomain}
                onChange={(e) => setPhsDomain(e.target.value)}
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
              >
                <option value="Digestion">PHS Digestion</option>
                <option value="Environment">Aura Environment</option>
                <option value="Perspective">Perspective View</option>
                <option value="Awareness">Motivation / Awareness</option>
              </select>
              <input
                type="text"
                value={phsProtocol}
                onChange={(e) => setPhsProtocol(e.target.value)}
                placeholder="Condition tested (e.g. Quiet room, single food)"
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
              />
              <textarea
                rows={2}
                value={phsResponse}
                onChange={(e) => setPhsResponse(e.target.value)}
                placeholder="Observed clarity, energy, and digestion response"
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-[var(--primary)] py-1.5 text-xs font-semibold text-[var(--on-primary)]"
              >
                Save PHS Observation
              </button>
            </form>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {phsLogs.map((p) => (
                <div
                  key={p.id}
                  className="rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] p-2.5 text-xs space-y-0.5"
                >
                  <div className="font-mono text-[11px] text-[var(--primary)]">{p.focusDomain}</div>
                  <p className="text-[var(--ink)]">{p.protocolNote}</p>
                  {p.observedDigestiveOrFocusResponse && (
                    <p className="text-[var(--muted)]">{p.observedDigestiveOrFocusResponse}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Study Library */}
      {subTab === "library" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-3">
              <div className="flex items-center gap-2">
                <FileUp className="h-4 w-4 text-[var(--primary)]" />
                <h3 className="font-display text-base font-semibold text-[var(--ink)]">
                  Import Reference Document
                </h3>
              </div>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Upload local study PDFs, markdown handbooks, or text transcripts. Enabled documents are indexed locally for offline BM25 retrieval inside Consultant Mode.
              </p>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--primary)] bg-[var(--surface-low)] px-4 py-4 text-xs font-medium text-[var(--primary)] hover:bg-[var(--primary-container)]/40">
                <FileUp className="h-4 w-4" />
                <span>{uploading ? "Indexing document..." : "Choose .pdf, .txt, .md, or .json"}</span>
                <input
                  type="file"
                  accept=".pdf,.txt,.md,.json,.csv"
                  onChange={handleImportFile}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>

            <form
              onSubmit={handleAddNote}
              className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-2.5"
            >
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[var(--secondary)]" />
                <h3 className="font-display text-sm font-semibold text-[var(--ink)]">
                  Add Study Note to Index
                </h3>
              </div>
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note title (e.g. Gate 34 Keynotes)"
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
              />
              <textarea
                rows={4}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Paste excerpts, synthesis notes, or empirical benchmarks..."
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-[var(--primary)] py-2 text-xs font-semibold text-[var(--on-primary)]"
              >
                Save & Index Note
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <h3 className="font-display text-base font-semibold text-[var(--ink)]">
              Indexed Study Library ({studyDocs.length})
            </h3>
            {studyDocs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--outline)] bg-[var(--surface-low)] p-8 text-center text-xs text-[var(--muted)]">
                Your local Study Library is empty. Upload a file or save a note to ground Consultant replies in your own material.
              </div>
            ) : (
              studyDocs.map((doc) => {
                const meta = R16WorkflowsEngine.extractSummaryAndKeywords(doc);
                return (
                  <div
                    key={doc.id}
                    className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-2 min-w-0"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h4 className="font-medium text-sm text-[var(--ink)] break-words">{doc.title}</h4>
                        <div className="text-[11px] font-mono text-[var(--muted)] break-all">
                          {doc.mimeType} · {Math.max(1, Math.round(doc.byteSize / 1024))} KB · sha256:{" "}
                          {meta.sha256.slice(0, 10)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <label className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={doc.enabled}
                            onChange={(e) =>
                              StudyLibraryStore.toggleDocEnabled(doc.id, e.target.checked)
                            }
                            className="accent-[var(--primary)]"
                          />
                          Active
                        </label>
                        <button
                          type="button"
                          onClick={() => StudyLibraryStore.deleteDoc(doc.id)}
                          className="rounded p-1 text-[var(--muted)] hover:text-rose-400"
                          title="Remove document"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-[var(--muted)] line-clamp-3">{meta.summary}</p>
                    {meta.keywords.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {meta.keywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded bg-[var(--surface-low)] border border-[var(--divider)] px-2 py-0.5 text-[10px] font-mono text-[var(--primary)]"
                          >
                            #{kw}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
