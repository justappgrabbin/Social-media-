import React, { useMemo, useState } from "react";
import { BookOpen, Download, Printer, ShieldCheck } from "lucide-react";
import {
  ALL_DEEP_MAP_KINDS,
  ALL_QUESTION_LENS_KINDS,
  ALL_TOPIC_FOCUS_KINDS,
  DEEP_MAP_META,
  PLANET_META,
  QUESTION_LENS_META,
  TOPIC_FOCUS_META,
} from "../types/models";
import { LineMechanicsEngine } from "../engine/lineMechanicsEngine";
import { ReadingContentEngine } from "../engine/readingContentEngine";
import { downloadChartMarkdownReport } from "../engine/reportExporter";
import { SourceCitationEngine } from "../engine/sourceCitationEngine";
import { useAppState } from "../hooks/useAppState";

export const ReadingsAndLabScreen: React.FC = () => {
  const {
    activeFrameChart,
    selectedMapKind,
    selectedQuestionLens,
    selectedTopicFocus,
    selectMapKind,
    selectQuestionLens,
    selectTopicFocus,
    openInspector,
  } = useAppState();

  const [mode, setMode] = useState<"DEEP_MAP" | "QUESTION_LENS" | "TOPIC" | "LINE_FIXINGS">("DEEP_MAP");

  const activeReading = useMemo(() => {
    if (!activeFrameChart) return null;
    if (mode === "QUESTION_LENS") {
      return ReadingContentEngine.buildQuestionLensReading(activeFrameChart, selectedQuestionLens);
    }
    if (mode === "TOPIC") {
      return ReadingContentEngine.buildTopicFocusReading(activeFrameChart, selectedTopicFocus);
    }
    return ReadingContentEngine.buildDeepMapReading(activeFrameChart, selectedMapKind);
  }, [activeFrameChart, mode, selectedMapKind, selectedQuestionLens, selectedTopicFocus]);

  const fixings = useMemo(() => {
    if (!activeFrameChart) return [];
    return LineMechanicsEngine.computeChartLineFixings(activeFrameChart);
  }, [activeFrameChart]);

  const citations = useMemo(() => SourceCitationEngine.citationsForSection("readings"), []);

  if (!activeFrameChart || !activeReading) return null;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
              <BookOpen className="h-4 w-4" />
              Structured Mechanics Readings & Export
            </span>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Deterministic multi-lens synthesis grounded directly in your chart&apos;s channels, lines, and planets.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 no-print">
            <button
              type="button"
              onClick={() => downloadChartMarkdownReport(activeFrameChart)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[var(--primary)]" />
              Export .md Report
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5 text-[var(--secondary)]" />
              Print / Save PDF
            </button>
          </div>
        </div>

        {/* Lens Mode Switcher */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5 sm:pb-0">
          {(
            [
              ["DEEP_MAP", "Deep Map"],
              ["QUESTION_LENS", "Question Lens"],
              ["TOPIC", "Life Topics"],
              ["LINE_FIXINGS", "Planetary Line Fixings"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`shrink-0 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                mode === id
                  ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                  : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === "DEEP_MAP" && (
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pt-1 pb-0.5 sm:pb-0">
            {ALL_DEEP_MAP_KINDS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => selectMapKind(k)}
                className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer ${
                  selectedMapKind === k
                    ? "border-[var(--secondary)] bg-[var(--surface)] text-[var(--secondary)] font-semibold"
                    : "border-[var(--divider)] text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {DEEP_MAP_META[k].title}
              </button>
            ))}
          </div>
        )}

        {mode === "QUESTION_LENS" && (
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pt-1 pb-0.5 sm:pb-0">
            {ALL_QUESTION_LENS_KINDS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => selectQuestionLens(q)}
                className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer ${
                  selectedQuestionLens === q
                    ? "border-[var(--secondary)] bg-[var(--surface)] text-[var(--secondary)] font-semibold"
                    : "border-[var(--divider)] text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {QUESTION_LENS_META[q].title}
              </button>
            ))}
          </div>
        )}

        {mode === "TOPIC" && (
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pt-1 pb-0.5 sm:pb-0">
            {ALL_TOPIC_FOCUS_KINDS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => selectTopicFocus(t)}
                className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer ${
                  selectedTopicFocus === t
                    ? "border-[var(--secondary)] bg-[var(--surface)] text-[var(--secondary)] font-semibold"
                    : "border-[var(--divider)] text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {TOPIC_FOCUS_META[t].title}
              </button>
            ))}
          </div>
        )}
      </div>

      {mode !== "LINE_FIXINGS" ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5">
            <h3 className="font-display text-xl font-semibold text-[var(--ink)]">
              {activeReading.headline}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
              {activeReading.introSummary}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeReading.sections.map((sec) => (
              <div
                key={sec.title}
                className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 space-y-2"
              >
                <h4 className="font-display text-base font-semibold text-[var(--primary)]">
                  {sec.title}
                </h4>
                <p className="text-xs leading-relaxed text-[var(--ink)] whitespace-pre-line">
                  {sec.body}
                </p>
              </div>
            ))}
          </div>

          {activeReading.channelDetails.length > 0 && (
            <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
                Defined Channel Mechanics ({activeReading.channelDetails.length})
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeReading.channelDetails.map((ch) => (
                  <div
                    key={ch.id}
                    className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3.5 text-xs space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-semibold text-[var(--ink)]">{ch.title}</span>
                      <span className="font-mono text-[10px] text-[var(--primary)]">{ch.circuit}</span>
                    </div>
                    <p className="text-[var(--ink)]">{ch.embodiedExpression}</p>
                    <p className="text-[var(--muted)]">Watch for: {ch.misusePattern}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {fixings.map((f, i) => (
            <button
              key={i}
              type="button"
              onClick={() =>
                openInspector({
                  kind: "Activation",
                  sideLabel: f.sideLabel,
                  activation: f.activation,
                })
              }
              className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 text-left hover:border-[var(--primary)] cursor-pointer transition space-y-1.5 min-w-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
                <span className="font-mono font-semibold text-[var(--ink)]">
                  {f.sideLabel} {PLANET_META[f.activation.body].symbol}{" "}
                  {PLANET_META[f.activation.body].displayName} · {f.activation.sub.gate}.
                  {f.activation.sub.line}
                </span>
                <span
                  className={`font-mono text-[11px] font-semibold ${
                    f.fixingState === "EXALTED"
                      ? "text-emerald-300"
                      : f.fixingState === "DETRIMENT"
                      ? "text-rose-300"
                      : f.fixingState === "JUXTAPOSED"
                      ? "text-amber-300"
                      : "text-[var(--muted)]"
                  }`}
                >
                  {LineMechanicsEngine.fixingStateLabel(f.fixingState)}
                </span>
              </div>
              <div className="text-xs font-medium text-[var(--primary)]">{f.lineSpec.title}</div>
              <p className="text-[11px] text-[var(--muted)]">{f.fixingTriggerReason}</p>
            </button>
          ))}
        </div>
      )}

      {/* Source Provenance Strip */}
      <div className="rounded-2xl border border-[var(--divider)] bg-[var(--surface-low)] p-4 flex flex-wrap gap-3">
        {citations.map((c) => (
          <div key={c.id} className="text-[11px] text-[var(--muted)] flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--primary)]" />
            <span>
              <strong className="text-[var(--ink)]">{c.system}:</strong> {c.primarySource} (
              {c.confidenceBand})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
