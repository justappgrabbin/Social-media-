import React from "react";
import { BrainCircuit, Compass, MoonStar, Users } from "lucide-react";
import { DreamRaveEngine } from "../engine/dreamRaveEngine";
import { GroupAndFormsEngine } from "../engine/groupAndFormsEngine";
import { useAppState } from "../hooks/useAppState";

export const VariablesAndFormsScreen: React.FC = () => {
  const { activeFrameChart, allFrameCharts, openInspector } = useAppState();

  if (!activeFrameChart) return null;

  const dream = DreamRaveEngine.analyze(activeFrameChart);
  const groupCharts = [
    activeFrameChart,
    ...Array.from(allFrameCharts.values()).filter(
      (c) => c.zodiacFrame !== activeFrameChart.zodiacFrame
    ),
  ].slice(0, 4);
  const penta = GroupAndFormsEngine.analyzePenta(groupCharts);
  const wa = GroupAndFormsEngine.analyzeWa(groupCharts);
  const forms = GroupAndFormsEngine.evolutionaryFormsOverview(activeFrameChart);

  const arrows = [
    activeFrameChart.variables.topLeftDigestive,
    activeFrameChart.variables.bottomLeftEnvironment,
    activeFrameChart.variables.topRightAwareness,
    activeFrameChart.variables.bottomRightPerspective,
  ];

  return (
    <div className="space-y-4">
      {/* PHS & 4 Variable Arrows */}
      <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">
              Primary Health System & Cognitive Architecture
            </span>
            <h3 className="mt-1 font-display text-2xl font-semibold text-[var(--ink)]">
              Variable Signature: {activeFrameChart.variables.code}
            </h3>
          </div>
          <span className="rounded-xl bg-[var(--surface-low)] px-3 py-1.5 font-mono text-xs text-[var(--secondary)]">
            4 Substructure Arrows
          </span>
        </div>

        <p className="text-xs leading-relaxed text-[var(--muted)]">
          {activeFrameChart.variables.healthAndPhsBrief}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {arrows.map((arrow) => (
            <button
              key={arrow.shortCode}
              type="button"
              onClick={() => openInspector({ kind: "Variable", shortCode: arrow.shortCode })}
              className="rounded-2xl border border-[var(--divider)] bg-[var(--surface-low)] p-4 text-left hover:border-[var(--primary)] cursor-pointer transition min-w-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[var(--primary)]">
                  {arrow.shortCode} · {arrow.side}
                </span>
                <span className="rounded-md bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink)]">
                  {arrow.orientation === "Left" ? "◀ Left" : "▶ Right"} · C{arrow.colorNumber}.T
                  {arrow.toneNumber}
                </span>
              </div>
              <div className="mt-1 font-semibold text-sm text-[var(--ink)] break-words">{arrow.title}</div>
              <div className="mt-1 text-xs text-[var(--muted)] break-words">{arrow.sensoryNote}</div>
              <div className="mt-1 text-xs text-[var(--secondary)] break-words">{arrow.mindCognitiveFocus}</div>
            </button>
          ))}
        </div>
      </div>

      {/* DreamRave 15-Gate Matrix */}
      <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-3 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
            <MoonStar className="h-4 w-4 shrink-0" />
            DreamRave Nocturnal 5-Center Matrix
          </span>
          <span className="font-mono text-xs text-[var(--muted)]">
            {dream.dreamMatrixCenterCount}/5 Dream Centers · Weak Point {dream.weakPointCenter}
          </span>
        </div>
        <p className="text-sm text-[var(--ink)]">{dream.conditioningSummary}</p>
        <p className="text-xs text-[var(--muted)] rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3">
          <strong className="text-[var(--primary)]">Sleep Hygiene Strategy:</strong>{" "}
          {dream.sleepHygieneStrategy}
        </p>

        {dream.completedPortals.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {dream.completedPortals.map((portal) => (
              <span
                key={portal.channelId}
                className="rounded-xl border border-[var(--primary)]/40 bg-[var(--primary-container)]/30 px-3 py-1 text-xs text-[var(--ink)]"
              >
                Portal {portal.channelId}: {portal.name}
              </span>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {dream.dreamGates.map((dg) => (
            <button
              key={dg.gate}
              type="button"
              onClick={() => openInspector({ kind: "RawGate", gateNumber: dg.gate })}
              className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 text-left text-xs hover:border-[var(--primary)] cursor-pointer min-w-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="font-mono font-semibold text-[var(--primary)]">Gate {dg.gate}</span>
                <span className="text-[10px] text-[var(--muted)]">{dg.domain.split(" ")[0]}</span>
              </div>
              <div className="mt-0.5 font-medium text-[var(--ink)] break-words">{dg.label}</div>
              <div className="mt-1 text-[11px] text-[var(--muted)] break-words">{dg.dreamKeynote}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Penta & Evolutionary Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
              <Users className="h-4 w-4 shrink-0" />
              Penta / Wa Group Mechanics (4-Frame Matrix)
            </span>
            <span className="font-mono text-xs text-[var(--secondary)]">
              {penta.functionalScorePct}% Covered
            </span>
          </div>
          <p className="text-xs text-[var(--muted)] break-words">{penta.shadowRiskSummary}</p>
          <p className="text-xs text-[var(--ink)] break-words">{wa.collectiveForceSummary}</p>
          <div className="flex flex-wrap gap-1.5">
            {penta.missingGates.slice(0, 6).map((mg) => (
              <span
                key={mg.gate}
                className="rounded-lg border border-amber-400/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] text-amber-200 max-w-full break-words"
              >
                Gap Gate {mg.gate}: {mg.roleTitle}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-2.5 min-w-0">
          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--tertiary)]">
            <BrainCircuit className="h-4 w-4 shrink-0" />
            Evolutionary Forms Spectrum
          </span>
          {forms.map((f) => (
            <div
              key={f.formTitle}
              className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 text-xs min-w-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[var(--ink)] break-words">{f.formTitle}</span>
                <Compass className="h-3.5 w-3.5 text-[var(--primary)] shrink-0" />
              </div>
              <div className="text-[11px] text-[var(--primary)] break-words">{f.centers}</div>
              <p className="mt-1 text-[var(--muted)] break-words">{f.chartResonanceNote}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
