import React, { useMemo, useState } from "react";
import { Compass, ExternalLink, Scale, Search, Sparkles } from "lucide-react";
import { AutoMindSearchEngine } from "../engine/autoMindSearchEngine";
import { DecisionAndCultivationEngine } from "../engine/decisionAndCultivationEngine";
import { Resonance16Store } from "../firebase/resonance16Store";
import { useAppState } from "../hooks/useAppState";

export const AutoMindLabScreen: React.FC = () => {
  const { activeFrameChart, selectedChartId, studyDocs, r16State, showMessage } = useAppState();
  const [query, setQuery] = useState("resonance coherence graph reasoning");
  const [issueTitle, setIssueTitle] = useState("Joining a new collaborative research pod");
  const [optionA, setOptionA] = useState("Commit this week to weekly syncs");
  const [optionB, setOptionB] = useState("Wait one emotional/tidal cycle and prototype asynchronously");

  const hits = useMemo(
    () => AutoMindSearchEngine.searchBm25(query, studyDocs, 15),
    [query, studyDocs]
  );

  const dilemmaAnalysis = useMemo(() => {
    if (!activeFrameChart) return null;
    return DecisionAndCultivationEngine.analyzeDilemma({
      chart: activeFrameChart,
      issueTitle,
      optionA,
      optionB,
    });
  }, [activeFrameChart, issueTitle, optionA, optionB]);

  const handleSaveDeliberation = () => {
    if (!activeFrameChart) return;
    Resonance16Store.saveDecisionDeliberation({
      chartId: selectedChartId ?? "default",
      issueTitle,
      optionA,
      optionB,
      chosenDirection: optionB,
      reversibilityNote: dilemmaAnalysis?.recommendedCoolingWindow ?? "24-72h check",
    });
    showMessage("Deliberation logged to Decision Cabinet");
  };

  return (
    <div className="space-y-5">
      {/* BM25 AutoMind Corpus Search */}
      <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
              <Sparkles className="h-4 w-4 shrink-0" />
              AutoMind Offline BM25 Corpus Search (488+ Papers & Techniques + Your Docs)
            </span>
            <p className="mt-1 text-xs text-[var(--muted)] break-words">
              Zero network calls — ranks research abstracts, structured techniques, and uploaded PDF/TXT notes locally.
            </p>
          </div>
          <span className="font-mono text-xs text-[var(--secondary)] shrink-0">
            {hits.length} matched
          </span>
        </div>

        <div className="relative">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[var(--muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Query papers, cognitive heuristics, graph algorithms, or study notes..."
            className="w-full rounded-xl border border-[var(--outline)] bg-[var(--surface)] pl-10 pr-4 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
          {hits.map((h) => (
            <div
              key={`${h.kind}_${h.id}`}
              className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3.5 text-xs space-y-1.5 min-w-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded bg-[var(--surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--primary)]">
                  {h.kind}
                </span>
                <span className="font-mono text-[10px] text-[var(--muted)]">
                  BM25 {h.score.toFixed(2)}
                </span>
              </div>
              <div className="font-semibold text-sm text-[var(--ink)] line-clamp-2 break-words">{h.title}</div>
              <div className="text-[11px] text-[var(--secondary)] truncate">{h.subtitle}</div>
              <p className="text-[var(--muted)] line-clamp-3 break-words">{h.snippet}</p>
              {h.url && (
                <a
                  href={h.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-[var(--primary)] hover:underline pt-1 break-all"
                >
                  Open Source <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Somatic Decision Cabinet */}
      {dilemmaAnalysis && (
        <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
              <Scale className="h-4 w-4" />
              Somatic Decision Deliberation Cabinet
            </span>
            <button
              type="button"
              onClick={handleSaveDeliberation}
              className="rounded-xl bg-[var(--secondary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--on-secondary)] cursor-pointer"
            >
              Log Cooling Window
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <input
              type="text"
              value={issueTitle}
              onChange={(e) => setIssueTitle(e.target.value)}
              placeholder="Decision / Dilemma"
              className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)]"
            />
            <input
              type="text"
              value={optionA}
              onChange={(e) => setOptionA(e.target.value)}
              placeholder="Option A"
              className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)]"
            />
            <input
              type="text"
              value={optionB}
              onChange={(e) => setOptionB(e.target.value)}
              placeholder="Option B"
              className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)]"
            />
          </div>

          <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-4 space-y-2 text-xs">
            <div className="font-semibold text-[var(--primary)]">{dilemmaAnalysis.authorityProtocol}</div>
            <div className="text-[var(--ink)]">
              <strong>Cooling Window:</strong> {dilemmaAnalysis.recommendedCoolingWindow}
            </div>
            <ul className="space-y-1 text-[var(--muted)] pt-1">
              {dilemmaAnalysis.bodyCheckQuestions.map((q, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Compass className="h-3.5 w-3.5 text-[var(--secondary)] shrink-0 mt-0.5" />
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </div>

          {r16State.deliberations.length > 0 && (
            <div className="space-y-1.5 text-xs">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                Recent Logged Deliberations ({r16State.deliberations.length})
              </div>
              {r16State.deliberations.slice(0, 4).map((d) => (
                <div
                  key={d.id}
                  className="rounded-lg bg-[var(--surface-low)] px-3 py-2 flex flex-wrap items-center justify-between gap-2 min-w-0"
                >
                  <span className="text-[var(--ink)] font-medium break-words min-w-0">{d.issueTitle}</span>
                  <span className="font-mono text-[10px] text-[var(--primary)] shrink-0">{d.outcomeStatus}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
