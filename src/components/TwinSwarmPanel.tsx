import React, { useState } from "react";
import { Pause, Play, Sparkles, StepForward, Volume2 } from "lucide-react";
import { BASE_DIMENSIONS, type BaseDimensionKey } from "../engine/twinCore";
import { carriedWordKey } from "../engine/twinSwarm";
import { useAppState } from "../hooks/useAppState";

const DIM_COLOR: Record<BaseDimensionKey, string> = {
  MOVEMENT: "#38bdf8",
  EVOLUTION: "#a78bfa",
  BEING: "#34d399",
  DESIGN: "#fbbf24",
  SPACE: "#f472b6",
};

export const TwinSwarmPanel: React.FC = () => {
  const { swarmView, swarmActive, toggleSwarmActive, stepTwinSwarm } = useAppState();
  const [showLetters, setShowLetters] = useState(false);

  if (!swarmView) {
    return (
      <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 text-xs text-[var(--muted)]">
        Calculate a chart to wake its Clerc-Kennedy & Pure Synthia letter swarm across all 5 BANTU dimensions.
      </div>
    );
  }

  const leadingColor = swarmView.leading
    ? DIM_COLOR[swarmView.leading.dimension]
    : "var(--primary)";

  return (
    <div className="space-y-4">
      <details className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4">
        <summary className="cursor-pointer text-sm font-semibold">
          Chart words · {swarmView.activeCount} active of {Object.values(swarmView.carried).flat().length}
        </summary>
        {Object.entries(swarmView.carried).map(([dimension, items]) => items.length > 0 && (
          <details key={dimension} className="mt-3 text-sm">
            <summary className="cursor-pointer py-2">{dimension} · {items.length}</summary>
            {items.map(word => (
              <p className="py-1" key={carriedWordKey(word)}>
                <span className="font-mono text-[var(--secondary)]">{word.gate}.{word.line}</span>{" "}
                {word.title} {swarmView.activeKeys.has(carriedWordKey(word)) && <strong>· active</strong>}
              </p>
            ))}
          </details>
        ))}
      </details>
      <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-[var(--ink)]">
              <Sparkles className="h-4 w-4 text-[var(--secondary)] shrink-0" />
              Its Synthia Letter Swarm (Step {swarmView.step})
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Particles explore 26 chart placement words & titles across Movement, Evolution, Being, Design & Space, unlocking 14 Seed Tools and landing finished words into Situations.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => toggleSwarmActive()}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                swarmActive
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  : "border-[var(--outline)] bg-[var(--surface-low)] text-[var(--ink)]"
              }`}
            >
              {swarmActive ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {swarmActive ? "Running" : "Paused"}
            </button>
            <button
              type="button"
              onClick={() => stepTwinSwarm()}
              className="inline-flex items-center gap-1 rounded-xl bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-[var(--on-primary)] cursor-pointer"
            >
              <StepForward className="h-3.5 w-3.5" />
              Step
            </button>
          </div>
        </div>

        {/* Radar + Leading Summary + Latest Word */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-5 flex justify-center">
            <svg
              viewBox="-1.25 -1.25 2.5 2.5"
              className="w-full max-w-[250px] rounded-full border border-[var(--divider)] bg-[var(--surface-low)]"
              role="img"
              aria-label="Swarm radar across BANTU dimensions"
            >
              <circle cx={0} cy={0} r={1} fill="none" stroke="currentColor" strokeOpacity={0.14} strokeWidth={0.015} />
              <circle cx={0} cy={0} r={0.55} fill="none" stroke="currentColor" strokeOpacity={0.12} strokeWidth={0.015} />
              {/* Spots */}
              {swarmView.spots.map((sp, i) => (
                <g key={`sp_${i}`}>
                  <circle
                    cx={sp.x}
                    cy={sp.y}
                    r={0.055}
                    fill="var(--card)"
                    stroke="var(--primary)"
                    strokeWidth={0.018}
                  />
                  <text
                    x={sp.x}
                    y={sp.y - 0.08}
                    textAnchor="middle"
                    fontSize={0.075}
                    fill="var(--muted)"
                    className="font-mono"
                  >
                    {sp.name.slice(0, 10)}
                  </text>
                </g>
              ))}
              {/* Particles */}
              {swarmView.particles.map((p, i) => (
                <circle
                  key={`pt_${i}`}
                  cx={p.x}
                  cy={p.y}
                  r={0.025 + p.energy * 0.02}
                  fill={DIM_COLOR[p.dimension]}
                  fillOpacity={0.85}
                >
                  <title>{`${p.letter.toUpperCase()} (${p.dimension}) · ${p.title}`}</title>
                </circle>
              ))}
            </svg>
          </div>

          <div className="lg:col-span-7 space-y-2.5 min-w-0 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink)]">
                {swarmView.activeCount} particles moving
              </span>
              {swarmView.leading && (
                <span
                  className="rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold"
                  style={{ borderColor: leadingColor, color: leadingColor }}
                >
                  Leading: {BASE_DIMENSIONS[swarmView.leading.dimension].dimension} (
                  {swarmView.leading.letter.toUpperCase()})
                </span>
              )}
              {swarmView.meetingNext.length > 0 && (
                <span className="rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-1 font-mono text-[11px] text-[var(--muted)]">
                  Near: {swarmView.meetingNext.join(", ")}
                </span>
              )}
            </div>

            {swarmView.words[0] && (
              <div className="rounded-xl border border-[var(--primary)]/50 bg-[var(--surface-low)] p-3 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-[var(--ink)]">
                    &ldquo;{swarmView.words[0].title.spoken}&rdquo;
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--secondary)]">
                    <Volume2 className="h-3.5 w-3.5" />
                    {swarmView.words[0].sound}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-[var(--muted)]">
                  Via {BASE_DIMENSIONS[swarmView.words[0].leading].dimension} · Strength{" "}
                  {Math.round(swarmView.words[0].strength * 100)}% · Gates{" "}
                  {swarmView.words[0].gates.join(", ")}
                </div>
              </div>
            )}

            {/* Senses across 5 dimensions */}
            {swarmView.senses.length > 0 && (
              <div className="space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--muted)]">
                  What It Senses Now
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {swarmView.senses.map((s) => (
                    <div
                      key={`${s.dimension}_${s.of}`}
                      className="rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-1.5 text-[11px] flex items-center justify-between gap-2"
                    >
                      <span className="truncate text-[var(--ink)]">
                        <strong style={{ color: DIM_COLOR[s.dimension] }}>{s.sense}:</strong>{" "}
                        {s.of}
                      </span>
                      {s.how && (
                        <span className="font-mono text-[10px] text-[var(--muted)] shrink-0">
                          {s.how}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lit Now & Seed Tools + Growing Words */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-2.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
            Lit Now & Unlocked Seed Tools ({swarmView.lit.length})
          </div>
          {swarmView.lit.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">
              Let the swarm step for a moment to light up active placement titles and unlock Seed Tools.
            </p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {swarmView.lit.slice(0, 8).map((l, idx) => (
                <div
                  key={`lit_${idx}`}
                  className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-2.5 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--ink)]">{l.title.spoken}</span>
                    <span className="font-mono text-[10px] text-emerald-300">
                      {l.steady ? "Steady" : `${Math.round(l.reliability * 100)}% lit`}
                    </span>
                  </div>
                  {l.tools.length > 0 && (
                    <div className="text-[10px] text-[var(--muted)]">
                      Seed Tools: {l.tools.map((t) => `${t.label} (Gate ${t.gate})`).join(" · ")}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 space-y-2.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
            Growing Words & Walked Log ({swarmView.growing.length})
          </div>
          {swarmView.growing.length > 0 && (
            <div className="space-y-1.5">
              {swarmView.growing.map((g, idx) => (
                <div
                  key={`grow_${idx}`}
                  className="rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-1.5 text-xs flex items-center justify-between gap-2"
                >
                  <span className="font-mono text-[var(--ink)]">
                    &ldquo;{g.piece}&rdquo; → <strong>{g.toward}</strong>
                  </span>
                  <span className="font-mono text-[10px] text-[var(--muted)] shrink-0">
                    needs {g.needs}
                  </span>
                </div>
              ))}
            </div>
          )}

          {swarmView.walked.length > 0 && (
            <div className="space-y-1 pt-1">
              <div className="text-[10px] font-mono uppercase text-[var(--muted)]">
                Recent Walked Words
              </div>
              {swarmView.walked.slice(0, 5).map((w, idx) => (
                <div
                  key={`wk_${idx}`}
                  className="flex items-center justify-between text-[11px] font-mono text-[var(--muted)]"
                >
                  <span className="text-[var(--ink)] truncate">
                    {w.word} · {w.place}
                  </span>
                  <span className="shrink-0">{BASE_DIMENSIONS[w.led].dimension}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Collapsible Letters & Emergent Channels */}
      <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            Held Letters & Promoted Channels ({swarmView.channels.length})
          </span>
          <button
            type="button"
            onClick={() => setShowLetters((v) => !v)}
            className="text-xs text-[var(--primary)] underline cursor-pointer"
          >
            {showLetters ? "Hide letters" : "Show the letters"}
          </button>
        </div>

        {showLetters && (
          <div className="space-y-3 text-xs">
            {(Object.keys(swarmView.held) as BaseDimensionKey[]).map((dim) => {
              const items = swarmView.held[dim];
              if (items.length === 0) return null;
              return (
                <div key={dim} className="space-y-1">
                  <div
                    className="font-mono text-[11px] font-semibold"
                    style={{ color: DIM_COLOR[dim] }}
                  >
                    {BASE_DIMENSIONS[dim].dimension} ({BASE_DIMENSIONS[dim].mode})
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {items.map((lc) => (
                      <span
                        key={`${dim}_${lc.letter}`}
                        className="rounded border border-[var(--divider)] bg-[var(--surface-low)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink)]"
                      >
                        {lc.letter.toUpperCase()}×{lc.count}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}

            {swarmView.channels.length > 0 && (
              <div className="space-y-1 pt-2 border-t border-[var(--divider)]">
                <div className="text-[11px] font-semibold text-[var(--secondary)]">
                  Became a Channel
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {swarmView.channels.slice(0, 8).map((ch, i) => (
                    <span
                      key={`ec_${i}`}
                      className="rounded-lg border border-[var(--secondary)]/40 bg-[var(--surface-low)] px-2 py-1 font-mono text-[10px] text-[var(--ink)]"
                    >
                      {ch.a} ⇄ {ch.b} ({ch.uses}×)
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
