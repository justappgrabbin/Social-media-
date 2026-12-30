import React, { useMemo, useState } from "react";
import {
  Atom,
  BookOpenCheck,
  CheckCircle2,
  FlaskConical,
  Plus,
  Share2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { SourceCitationEngine } from "../engine/sourceCitationEngine";
import { Resonance16Store } from "../firebase/resonance16Store";
import { useAppState } from "../hooks/useAppState";
import {
  ALL_LAB_FRAME_CATEGORIES,
  CLAIM_OUTCOME_LABELS,
  EVIDENCE_STATE_META,
  EXPERIMENT_VERDICT_META,
  LAB_FRAME_LABELS,
  type ClaimOutcomeStatus,
  type ExperimentVerdict,
  type LabFrameCategory,
} from "../types/models";
import { AutoMindLabScreen } from "./AutoMindLabScreen";
import { BeerProbabilitySection } from "./BeerProbabilitySection";
import { MyLifeAndTwinSection } from "./MyLifeAndTwinSection";
import { NeuroWeaverSection } from "./NeuroWeaverSection";
import { R16CultivationAndLibrarySection } from "./R16CultivationAndLibrarySection";
import { R16ExtensionsAndSettingsSection } from "./R16ExtensionsAndSettingsSection";

type LabTab =
  | "experiments"
  | "automind"
  | "mylife"
  | "cultivation"
  | "matter48"
  | "neuroweaver"
  | "stellar";

const STELLAR_SYSTEMS = [
  "Tropical HD",
  "Draconic Mean",
  "Draconic True",
  "Fagan Sidereal",
  "Hellenistic",
  "VedAstro Jyotish",
  "Taibu BaZi",
];

export const ScienceLabScreen: React.FC = () => {
  const {
    activeFrameChart,
    experiments,
    claimTrials,
    calibrationSummary,
    r16State,
    addExperiment,
    updateExperimentOutcome,
    deleteExperiment,
    addClaimTrial,
    resolveClaimTrial,
    deleteClaimTrial,
    shareLabFindingToCircle,
    showMessage,
  } = useAppState();

  const [tab, setTab] = useState<LabTab>("experiments");

  // 14-day Experiment Log form
  const [dayNumber, setDayNumber] = useState(1);
  const [hypothesis, setHypothesis] = useState("");
  const [contextText, setContextText] = useState("");
  const [somaticSignal, setSomaticSignal] = useState("");
  const [actionTaken, setActionTaken] = useState("");
  const [outcome, setOutcome] = useState("");
  const [verdict, setVerdict] = useState<ExperimentVerdict>("observing");

  // Falsifiable Claim Trial form
  const [claimFrame, setClaimFrame] = useState<LabFrameCategory>("tropical");
  const [claimStatement, setClaimStatement] = useState("");
  const [observableCriterion, setObservableCriterion] = useState("");
  const [confidencePct, setConfidencePct] = useState(65);
  const [resolveNoteMap, setResolveNoteMap] = useState<Record<string, string>>({});

  // Stellar Lab forms
  const [stellarSys, setStellarSys] = useState(STELLAR_SYSTEMS[0]);
  const [stellarTitle, setStellarTitle] = useState("");
  const [stellarQuestion, setStellarQuestion] = useState("");
  const [stellarHyp, setStellarHyp] = useState("");
  const [obsExpId, setObsExpId] = useState("");
  const [obsText, setObsText] = useState("");
  const [findingStmt, setFindingStmt] = useState("");
  const [findingNote, setFindingNote] = useState("");

  const brierScore = useMemo(() => {
    const resolved = claimTrials.filter((c) => c.status !== "pending");
    if (resolved.length === 0) return null;
    const sum = resolved.reduce((acc, c) => {
      const p = c.confidencePct / 100;
      const y = c.status === "confirmed" ? 1 : c.status === "partial" ? 0.5 : 0;
      return acc + Math.pow(p - y, 2);
    }, 0);
    return Math.round((sum / resolved.length) * 1000) / 1000;
  }, [claimTrials]);

  const citations = useMemo(() => SourceCitationEngine.citationsForSection("science"), []);

  const handleAddExperiment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hypothesis.trim()) return;
    await addExperiment({
      dayNumber,
      hypothesis,
      contextText,
      somaticSignal,
      actionTaken,
      outcome,
      verdict,
    });
    setHypothesis("");
    setContextText("");
    setSomaticSignal("");
    setActionTaken("");
    setOutcome("");
    setDayNumber((d) => (d >= 14 ? 1 : d + 1));
  };

  const handleAddClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimStatement.trim()) return;
    addClaimTrial(claimFrame, claimStatement, observableCriterion, confidencePct);
    setClaimStatement("");
    setObservableCriterion("");
  };

  const handleAddStellarExp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stellarTitle.trim() || !stellarHyp.trim()) return;
    const created = Resonance16Store.addStellarExperiment({
      systemId: stellarSys,
      title: stellarTitle,
      question: stellarQuestion,
      hypothesis: stellarHyp,
    });
    setObsExpId(created.id);
    setStellarTitle("");
    setStellarQuestion("");
    setStellarHyp("");
    showMessage(`Registered Stellar experiment in ${stellarSys}.`);
  };

  const handleAddObservation = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = obsExpId || r16State.stellarExperiments[0]?.id;
    if (!targetId || !obsText.trim()) return;
    Resonance16Store.addStellarObservation(targetId, obsText, activeFrameChart?.input.name || "resident");
    setObsText("");
    showMessage("Logged empirical Stellar observation.");
  };

  const handleAddFinding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!findingStmt.trim()) return;
    Resonance16Store.addStellarFinding({
      systemId: stellarSys,
      statement: findingStmt,
      verificationNote: findingNote,
      evidenceState: "PREDICTED",
      experimentId: obsExpId || null,
    });
    setFindingStmt("");
    setFindingNote("");
    showMessage("Added Stellar finding to evidence state pipeline.");
  };

  const tabs: { id: LabTab; label: string }[] = [
    { id: "experiments", label: "14-Day Experiment & Claims" },
    { id: "automind", label: "AutoMind & Decision" },
    { id: "cultivation", label: "Cultivation & Library" },
    { id: "mylife", label: "My Life Vault & Twin" },
    { id: "matter48", label: "Beer & Matter48" },
    { id: "neuroweaver", label: "NeuroWeaver" },
    { id: "stellar", label: "Stellar Lab & Extensions" },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[var(--primary)]">
              <FlaskConical className="h-4 w-4 shrink-0" />
              Empirical Science & Cultivation Lab
            </div>
            <h1 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[var(--ink)] break-words">
              Falsifiable Practice & System Calibration
            </h1>
            <p className="mt-1 text-xs text-[var(--muted)] break-words">
              Test Human Design, Multi-Frame Zodiac, Jyotish, and BaZi hypotheses against real observations, Bayesian Brier calibration, and 6-layer cultivation protocols.
            </p>
          </div>
          {activeFrameChart && (
            <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] px-3.5 py-2 text-left sm:text-right w-full sm:w-auto shrink-0">
              <div className="text-[11px] font-mono text-[var(--muted)]">Active Subject</div>
              <div className="text-xs font-semibold text-[var(--ink)] break-words">
                {activeFrameChart.input.name} · {activeFrameChart.hdType.name}
              </div>
              <div className="text-[11px] text-[var(--primary)]">
                {activeFrameChart.authority.name}
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 flex gap-1.5 overflow-x-auto no-scrollbar md:flex-wrap pb-0.5 md:pb-0">
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`shrink-0 whitespace-nowrap rounded-lg border px-3 py-2 md:py-1.5 text-xs font-medium transition cursor-pointer ${
                  active
                    ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                    : "border-[var(--outline)] bg-[var(--surface-low)] text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: 14-Day Experiments & Falsifiable Claims */}
      {tab === "experiments" && (
        <div className="space-y-5">
          {/* Bayesian Scorecard */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[var(--muted)]">
                Total Claims
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-[var(--ink)]">
                {calibrationSummary.totalClaims}
              </div>
              <div className="text-[11px] text-[var(--muted)]">
                {calibrationSummary.resolvedClaims} resolved
              </div>
            </div>
            <div className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[var(--muted)]">
                Observed Hit Rate
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-[var(--primary)]">
                {calibrationSummary.overallAccuracyPct != null
                  ? `${calibrationSummary.overallAccuracyPct}%`
                  : "—"}
              </div>
              <div className="text-[11px] text-[var(--muted)]">Weighted outcome score</div>
            </div>
            <div className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[var(--muted)]">
                Mean Confidence
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-[var(--secondary)]">
                {calibrationSummary.avgConfidenceResolvedPct != null
                  ? `${calibrationSummary.avgConfidenceResolvedPct}%`
                  : "—"}
              </div>
              <div className="text-[11px] text-[var(--muted)]">Prior forecast avg</div>
            </div>
            <div className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[var(--muted)]">
                Brier Calibration
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-[var(--tertiary)]">
                {brierScore != null ? brierScore.toFixed(3) : "—"}
              </div>
              <div className="text-[11px] text-[var(--muted)]">0.000 = ideal · &lt;0.250 strong</div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Falsifiable Claim Logger + List */}
            <div className="space-y-4 lg:col-span-6">
              <form
                onSubmit={handleAddClaim}
                className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <Atom className="h-4 w-4 text-[var(--primary)]" />
                  <h3 className="font-display text-base font-semibold text-[var(--ink)]">
                    Register Falsifiable Hypothesis
                  </h3>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <select
                    value={claimFrame}
                    onChange={(e) => setClaimFrame(e.target.value as LabFrameCategory)}
                    className="rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
                  >
                    {ALL_LAB_FRAME_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {LAB_FRAME_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center gap-2 rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-1.5">
                    <span className="text-[11px] text-[var(--muted)]">Conf:</span>
                    <input
                      type="range"
                      min={10}
                      max={95}
                      step={5}
                      value={confidencePct}
                      onChange={(e) => setConfidencePct(Number(e.target.value))}
                      className="flex-1 accent-[var(--primary)]"
                    />
                    <span className="font-mono text-xs text-[var(--primary)]">
                      {confidencePct}%
                    </span>
                  </div>
                </div>
                <input
                  type="text"
                  value={claimStatement}
                  onChange={(e) => setClaimStatement(e.target.value)}
                  placeholder="Specific testable claim (e.g. Gate 37 transit triggers loyalty friction)"
                  className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
                />
                <input
                  type="text"
                  value={observableCriterion}
                  onChange={(e) => setObservableCriterion(e.target.value)}
                  placeholder="Falsification criterion (what counts as hit vs miss)"
                  className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--on-primary)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Log Hypothesis Trial
                </button>
              </form>

              <div className="space-y-2.5">
                {claimTrials.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[var(--outline)] bg-[var(--surface-low)] p-6 text-center text-xs text-[var(--muted)]">
                    No falsifiable claim trials logged for this chart yet.
                  </div>
                ) : (
                  claimTrials.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-3.5 space-y-2 min-w-0"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <span className="inline-block rounded bg-[var(--surface-low)] px-2 py-0.5 text-[10px] font-mono text-[var(--primary)]">
                            {LAB_FRAME_LABELS[c.frameCategory]} · {c.confidencePct}% prior
                          </span>
                          <h4 className="mt-1 text-xs font-semibold text-[var(--ink)] break-words">
                            {c.claimStatement}
                          </h4>
                          {c.observableCriterion && (
                            <p className="text-[11px] text-[var(--muted)] break-words">
                              Criterion: {c.observableCriterion}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => void shareLabFindingToCircle(c)}
                            title="Publish finding to Circle Social"
                            className="rounded p-1 text-[var(--muted)] hover:text-[var(--primary)]"
                          >
                            <Share2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteClaimTrial(c.id)}
                            title="Delete trial"
                            className="rounded p-1 text-[var(--muted)] hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {c.status === "pending" ? (
                        <div className="space-y-2 pt-1">
                          <input
                            type="text"
                            value={resolveNoteMap[c.id] ?? ""}
                            onChange={(e) =>
                              setResolveNoteMap((m) => ({ ...m, [c.id]: e.target.value }))
                            }
                            placeholder="Observed evidence note..."
                            className="w-full rounded border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-1 text-[11px] text-[var(--ink)]"
                          />
                          <div className="flex flex-wrap gap-1.5">
                            {(["confirmed", "partial", "falsified"] as ClaimOutcomeStatus[]).map(
                              (st) => (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() =>
                                    resolveClaimTrial(c.id, st, resolveNoteMap[c.id] ?? "")
                                  }
                                  className="rounded border border-[var(--outline)] bg-[var(--surface)] px-2.5 py-1 text-[11px] text-[var(--ink)] hover:border-[var(--primary)]"
                                >
                                  Mark {CLAIM_OUTCOME_LABELS[st]}
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[var(--surface-low)] px-2.5 py-1.5 text-[11px]">
                          <span className="font-mono font-semibold text-[var(--secondary)] shrink-0">
                            {CLAIM_OUTCOME_LABELS[c.status]}
                          </span>
                          <span className="text-[var(--muted)] break-words min-w-0">
                            {c.evidenceNotes || "Resolved"}
                          </span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 14-Day Strategy & Authority Journal */}
            <div className="space-y-4 lg:col-span-6">
              <form
                onSubmit={handleAddExperiment}
                className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Sparkles className="h-4 w-4 text-[var(--secondary)] shrink-0" />
                    <h3 className="font-display text-base font-semibold text-[var(--ink)]">
                      14-Day Authority Experiment Log
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-[var(--muted)]">Day</span>
                    <input
                      type="number"
                      min={1}
                      max={365}
                      value={dayNumber}
                      onChange={(e) => setDayNumber(Number(e.target.value) || 1)}
                      className="w-14 rounded border border-[var(--outline)] bg-[var(--surface-low)] px-2 py-1 text-center font-mono text-xs text-[var(--ink)]"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  value={hypothesis}
                  onChange={(e) => setHypothesis(e.target.value)}
                  placeholder="Hypothesis or situation tested today"
                  className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
                />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={somaticSignal}
                    onChange={(e) => setSomaticSignal(e.target.value)}
                    placeholder="Somatic signal (gut/wave/clarity)"
                    className="rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
                  />
                  <input
                    type="text"
                    value={actionTaken}
                    onChange={(e) => setActionTaken(e.target.value)}
                    placeholder="Action or pause taken"
                    className="rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
                  />
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    value={outcome}
                    onChange={(e) => setOutcome(e.target.value)}
                    placeholder="Observed outcome"
                    className="sm:col-span-2 rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
                  />
                  <select
                    value={verdict}
                    onChange={(e) => setVerdict(e.target.value as ExperimentVerdict)}
                    className="rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-2.5 py-2 text-xs text-[var(--ink)]"
                  >
                    {(Object.keys(EXPERIMENT_VERDICT_META) as ExperimentVerdict[]).map((v) => (
                      <option key={v} value={v}>
                        {EXPERIMENT_VERDICT_META[v]}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--secondary)] px-4 py-2 text-xs font-semibold text-[var(--on-secondary)]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Record Day {dayNumber} Entry
                </button>
              </form>

              <div className="space-y-2.5 max-h-[34rem] overflow-y-auto pr-1">
                {experiments.map((exp) => (
                  <div
                    key={exp.id}
                    className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-3.5 space-y-1.5 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-[11px] font-semibold text-[var(--primary)]">
                          Day {exp.dayNumber} · {EXPERIMENT_VERDICT_META[exp.verdict]}
                        </span>
                        <h4 className="font-semibold text-[var(--ink)]">{exp.hypothesis}</h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => void deleteExperiment(exp.id)}
                        className="text-[var(--muted)] hover:text-rose-400"
                        title="Delete entry"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {exp.somaticSignal && (
                      <p className="text-[var(--muted)]">Signal: {exp.somaticSignal}</p>
                    )}
                    {exp.actionTaken && (
                      <p className="text-[var(--muted)]">Action: {exp.actionTaken}</p>
                    )}
                    {exp.outcome && <p className="text-[var(--ink)]">Outcome: {exp.outcome}</p>}
                    {exp.verdict === "observing" && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(["supported", "refuted", "inconclusive"] as ExperimentVerdict[]).map(
                          (v) => (
                            <button
                              key={v}
                              type="button"
                              onClick={() =>
                                void updateExperimentOutcome(
                                  exp.id,
                                  exp.outcome || `Closed as ${v}`,
                                  v
                                )
                              }
                              className="rounded border border-[var(--outline)] bg-[var(--surface-low)] px-2 py-1 text-[10px] hover:border-[var(--primary)]"
                            >
                              Set {EXPERIMENT_VERDICT_META[v]}
                            </button>
                          )
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "automind" && <AutoMindLabScreen />}
      {tab === "cultivation" && <R16CultivationAndLibrarySection />}
      {tab === "mylife" && <MyLifeAndTwinSection />}
      {tab === "matter48" && <BeerProbabilitySection />}
      {tab === "neuroweaver" && <NeuroWeaverSection />}

      {tab === "stellar" && (
        <div className="space-y-6">
          {/* Stellar Proximology Evidence Pipeline */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <form
              onSubmit={handleAddStellarExp}
              className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-2.5 lg:col-span-4"
            >
              <h3 className="font-display text-base font-semibold text-[var(--ink)]">
                1 · Stellar Research Question
              </h3>
              <select
                value={stellarSys}
                onChange={(e) => setStellarSys(e.target.value)}
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
              >
                {STELLAR_SYSTEMS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={stellarTitle}
                onChange={(e) => setStellarTitle(e.target.value)}
                placeholder="Experiment title"
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
              />
              <input
                type="text"
                value={stellarQuestion}
                onChange={(e) => setStellarQuestion(e.target.value)}
                placeholder="Core research question"
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
              />
              <textarea
                rows={2}
                value={stellarHyp}
                onChange={(e) => setStellarHyp(e.target.value)}
                placeholder="Falsifiable Stellar Proximology hypothesis"
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-[var(--primary)] py-2 text-xs font-semibold text-[var(--on-primary)]"
              >
                Add Experiment
              </button>
            </form>

            <form
              onSubmit={handleAddObservation}
              className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-2.5 lg:col-span-4"
            >
              <h3 className="font-display text-base font-semibold text-[var(--ink)]">
                2 · Log Independent Observation
              </h3>
              <select
                value={obsExpId || r16State.stellarExperiments[0]?.id || ""}
                onChange={(e) => setObsExpId(e.target.value)}
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
              >
                {r16State.stellarExperiments.length === 0 ? (
                  <option value="">Create an experiment first</option>
                ) : (
                  r16State.stellarExperiments.map((exp) => (
                    <option key={exp.id} value={exp.id}>
                      {exp.systemId}: {exp.title}
                    </option>
                  ))
                )}
              </select>
              <textarea
                rows={3}
                value={obsText}
                onChange={(e) => setObsText(e.target.value)}
                placeholder="Raw observation text..."
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-[var(--secondary)] py-2 text-xs font-semibold text-[var(--on-secondary)]"
              >
                Log Observation ({r16State.stellarObservations.length})
              </button>
            </form>

            <form
              onSubmit={handleAddFinding}
              className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-2.5 lg:col-span-4"
            >
              <h3 className="font-display text-base font-semibold text-[var(--ink)]">
                3 · Evidence-State Finding
              </h3>
              <textarea
                rows={2}
                value={findingStmt}
                onChange={(e) => setFindingStmt(e.target.value)}
                placeholder="Finding statement..."
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
              />
              <input
                type="text"
                value={findingNote}
                onChange={(e) => setFindingNote(e.target.value)}
                placeholder="Verification note"
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
              />
              <button
                type="submit"
                className="w-full rounded-lg border border-[var(--primary)] bg-[var(--primary-container)] py-2 text-xs font-semibold text-[var(--on-primary-container)]"
              >
                Record Finding
              </button>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pt-1">
                {r16State.stellarFindings.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] p-2 text-xs flex flex-wrap items-start justify-between gap-2 min-w-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-[10px] text-[var(--primary)]">
                        {f.systemId} · {EVIDENCE_STATE_META[f.evidenceState].label}
                      </div>
                      <p className="text-[var(--ink)] break-words">{f.statement}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => Resonance16Store.advanceStellarFindingState(f.id)}
                      className="shrink-0 rounded border border-[var(--outline)] px-2 py-0.5 text-[10px] text-[var(--secondary)] hover:border-[var(--primary)]"
                    >
                      Advance
                    </button>
                  </div>
                ))}
              </div>
            </form>
          </div>

          <R16ExtensionsAndSettingsSection />
        </div>
      )}

      {/* Source Citations */}
      <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink)] mb-2">
          <BookOpenCheck className="h-3.5 w-3.5 text-[var(--primary)] shrink-0" />
          Methodological Sources & Confidence Bands
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {citations.map((cit) => (
            <div
              key={cit.id}
              className="rounded-lg border border-[var(--divider)] bg-[var(--card)] p-3 text-xs space-y-1 min-w-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[var(--ink)] break-words">{cit.system}</span>
                <span className="rounded bg-[var(--surface-low)] px-2 py-0.5 text-[10px] font-mono text-[var(--tertiary)] shrink-0">
                  {cit.confidenceBand}
                </span>
              </div>
              <div className="text-[11px] text-[var(--primary)] break-words">{cit.primarySource}</div>
              <p className="text-[11px] text-[var(--muted)] break-words">{cit.methodologyNote}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
