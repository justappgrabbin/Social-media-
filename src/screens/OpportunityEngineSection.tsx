import React, { useEffect, useState } from "react";
import { Briefcase, Copy, Plus, Sparkles, Trash2 } from "lucide-react";
import {
  ALL_OPPORTUNITY_STAGES,
  OPPORTUNITY_STAGE_LABELS,
  type OpportunityStage,
} from "../types/models";
import { OpportunityEngine } from "../engine/opportunityEngine";
import {
  OpportunityAndSocialStore,
  type OpportunityAndSocialSnapshot,
} from "../firebase/opportunityAndSocialStore";
import { useAppState } from "../hooks/useAppState";

export const OpportunityEngineSection: React.FC = () => {
  const { activeFrameChart, showMessage } = useAppState();
  const [snap, setSnap] = useState<OpportunityAndSocialSnapshot>(() =>
    OpportunityAndSocialStore.getSnapshot()
  );
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Strategic Advisory");
  const [targetEntity, setTargetEntity] = useState("");
  const [signalSummary, setSignalSummary] = useState("");
  const [problemGap, setProblemGap] = useState("");
  const [leverage, setLeverage] = useState(82);
  const [access, setAccess] = useState(75);
  const [alignment, setAlignment] = useState(88);
  const [optionality, setOptionality] = useState(80);

  useEffect(() => OpportunityAndSocialStore.subscribe(setSnap), []);

  useEffect(() => {
    if (activeFrameChart && snap.opportunities.length === 0) {
      OpportunityAndSocialStore.seedOpportunitiesIfEmpty(
        OpportunityEngine.seedFromChart(activeFrameChart)
      );
    }
  }, [activeFrameChart, snap.opportunities.length]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item = OpportunityEngine.createCustomOpportunity({
      title,
      category,
      targetEntity,
      signalSummary: signalSummary || `${activeFrameChart?.hdType.name ?? "Chart"} core talent`,
      problemGap: problemGap || "Decision misalignment",
      leverageScore: leverage,
      accessScore: access,
      alignmentScore: alignment,
      optionalityScore: optionality,
      senderName: activeFrameChart?.input.name ?? "Explorer",
    });
    OpportunityAndSocialStore.addOrUpdateOpportunity(item);
    setTitle("");
    setTargetEntity("");
    setSignalSummary("");
    setProblemGap("");
    setShowAdd(false);
    showMessage("Opportunity scored & added to Enkronos CRM");
  };

  const copyOutreach = (text: string, label: string) => {
    void navigator.clipboard?.writeText(text);
    showMessage(`${label} copied to clipboard`);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
            <Briefcase className="h-4 w-4" />
            Enkronos Opportunity & Value-Creation Engine
          </span>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Scores leverage, access, Inner Authority alignment, and optionality with ready-to-send outreach drafts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--on-primary)] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          New Opportunity
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-[var(--primary)]/40 bg-[var(--card)] p-5 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Opportunity Title"
              className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] outline-none"
            />
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Category"
              className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] outline-none"
            />
            <input
              type="text"
              value={targetEntity}
              onChange={(e) => setTargetEntity(e.target.value)}
              placeholder="Target Partner / Studio"
              className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={signalSummary}
              onChange={(e) => setSignalSummary(e.target.value)}
              placeholder="Your distinct mechanic/skill signal"
              className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] outline-none"
            />
            <input
              type="text"
              value={problemGap}
              onChange={(e) => setProblemGap(e.target.value)}
              placeholder="Specific bottleneck or gap you solve"
              className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] outline-none"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {[
              ["Leverage", leverage, setLeverage],
              ["Access", access, setAccess],
              ["Authority Fit", alignment, setAlignment],
              ["Optionality", optionality, setOptionality],
            ].map(([lbl, val, setter]: any) => (
              <label key={lbl} className="rounded-xl bg-[var(--surface-low)] p-2.5">
                <div className="flex justify-between text-[var(--muted)]">
                  <span>{lbl}</span>
                  <span className="font-mono text-[var(--primary)]">{val}</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={val}
                  onChange={(e) => setter(Number(e.target.value))}
                  className="mt-1 w-full accent-[var(--primary)]"
                />
              </label>
            ))}
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--on-primary)] cursor-pointer"
            >
              Score & Save
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {snap.opportunities.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-3 min-w-0"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-display text-lg font-semibold text-[var(--ink)] break-words">
                    {item.title}
                  </h4>
                  <span className="rounded-md bg-[var(--primary-container)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--on-primary-container)]">
                    {item.compositeScore}/100 · {item.tierLabel}
                  </span>
                </div>
                <div className="text-xs text-[var(--muted)] mt-0.5 break-words">
                  {item.category} → {item.targetEntity}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <select
                  value={item.stage}
                  onChange={(e) =>
                    OpportunityAndSocialStore.updateOpportunityStage(
                      item.id,
                      e.target.value as OpportunityStage
                    )
                  }
                  className="flex-1 sm:flex-none min-w-0 rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
                >
                  {ALL_OPPORTUNITY_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {OPPORTUNITY_STAGE_LABELS[st]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => OpportunityAndSocialStore.deleteOpportunity(item.id)}
                  className="rounded-lg p-1.5 text-[var(--muted)] hover:text-red-300 cursor-pointer shrink-0"
                  aria-label="Delete opportunity"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <p className="text-xs text-[var(--ink)] flex items-start gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[var(--secondary)] shrink-0 mt-0.5" />
              <span>{item.positioningStatement}</span>
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => copyOutreach(item.emailDraft, "Email draft")}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-1 text-[11px] text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
              >
                <Copy className="h-3 w-3" /> Copy Email Draft
              </button>
              <button
                type="button"
                onClick={() => copyOutreach(item.dmDraft, "DM opener")}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-1 text-[11px] text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
              >
                <Copy className="h-3 w-3" /> Copy DM Opener
              </button>
              <button
                type="button"
                onClick={() => copyOutreach(item.introDraft, "Warm intro ask")}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-1 text-[11px] text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
              >
                <Copy className="h-3 w-3" /> Copy Intro Ask
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
