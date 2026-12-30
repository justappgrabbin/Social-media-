import React, { useMemo, useState } from "react";
import { Atom, Dices, Flame, RotateCcw } from "lucide-react";
import { BeerProbabilityEngine } from "../engine/beerProbabilityEngine";
import {
  ProgrammableMatterEngine,
  type LatticeMode,
  type MatterSimulationState,
} from "../engine/programmableMatterEngine";

export const BeerProbabilitySection: React.FC = () => {
  // Beer Bayesian Monte Carlo State
  const [priorPct, setPriorPct] = useState(50);
  const [trials, setTrials] = useState(60);
  const [successes, setSuccesses] = useState(39);
  const [runs, setRuns] = useState(4000);
  const [seed, setSeed] = useState(1337);

  const mc = useMemo(
    () =>
      BeerProbabilityEngine.runMonteCarlo({
        priorProbabilityPct: priorPct,
        sampleTrials: trials,
        observedSuccesses: successes,
        monteCarloRuns: runs,
        seed,
      }),
    [priorPct, trials, successes, runs, seed]
  );

  // Programmable Matter Lattice (24x24 / 48x48)
  const [latticeMode, setLatticeMode] = useState<LatticeMode>("L24");
  const [sim, setSim] = useState<MatterSimulationState>(() =>
    ProgrammableMatterEngine.createInitialState("L24", 42)
  );

  const switchMode = (m: LatticeMode) => {
    setLatticeMode(m);
    setSim(ProgrammableMatterEngine.createInitialState(m, 42));
  };

  const maxBin = Math.max(1, ...mc.histogramBins);

  return (
    <div className="space-y-5">
      {/* Monte Carlo Coincidence / Bayesian Simulator */}
      <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
              <Dices className="h-4 w-4" />
              Beer Probability & Monte Carlo Empirical Calibration
            </span>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Beta-Binomial posterior resampling testing whether observed chart-guided outcomes beat chance baseline.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSeed((s) => s + 17)}
            className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
          >
            Re-roll Seed #{seed}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <label className="rounded-xl bg-[var(--surface-low)] p-3">
            <div className="flex justify-between text-[var(--muted)]">
              <span>Prior Baseline</span>
              <span className="font-mono text-[var(--ink)]">{priorPct}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={95}
              value={priorPct}
              onChange={(e) => setPriorPct(Number(e.target.value))}
              className="mt-1.5 w-full accent-[var(--primary)]"
            />
          </label>
          <label className="rounded-xl bg-[var(--surface-low)] p-3">
            <div className="flex justify-between text-[var(--muted)]">
              <span>Sample Trials (N)</span>
              <span className="font-mono text-[var(--ink)]">{trials}</span>
            </div>
            <input
              type="range"
              min={1}
              max={300}
              value={trials}
              onChange={(e) => {
                const n = Number(e.target.value);
                setTrials(n);
                if (successes > n) setSuccesses(n);
              }}
              className="mt-1.5 w-full accent-[var(--primary)]"
            />
          </label>
          <label className="rounded-xl bg-[var(--surface-low)] p-3">
            <div className="flex justify-between text-[var(--muted)]">
              <span>Observed Hits (k)</span>
              <span className="font-mono text-[var(--primary)]">{successes}</span>
            </div>
            <input
              type="range"
              min={0}
              max={trials}
              value={successes}
              onChange={(e) => setSuccesses(Number(e.target.value))}
              className="mt-1.5 w-full accent-[var(--primary)]"
            />
          </label>
          <label className="rounded-xl bg-[var(--surface-low)] p-3">
            <div className="flex justify-between text-[var(--muted)]">
              <span>Monte Carlo Runs</span>
              <span className="font-mono text-[var(--secondary)]">{runs}</span>
            </div>
            <input
              type="range"
              min={500}
              max={10000}
              step={500}
              value={runs}
              onChange={(e) => setRuns(Number(e.target.value))}
              className="mt-1.5 w-full accent-[var(--secondary)]"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-center">
          <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3">
            <div className="text-[10px] uppercase text-[var(--muted)]">Posterior Mean Rate</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[var(--primary)]">
              {mc.posteriorMeanPct}%
            </div>
          </div>
          <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3">
            <div className="text-[10px] uppercase text-[var(--muted)]">95% Credible Interval</div>
            <div className="mt-1 font-mono text-xl font-semibold text-[var(--ink)]">
              [{mc.credibleIntervalLowPct}% – {mc.credibleIntervalHighPct}%]
            </div>
          </div>
          <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3">
            <div className="text-[10px] uppercase text-[var(--muted)]">P(Effect &gt; 50%)</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[var(--secondary)]">
              {mc.probabilityAbove50Pct}%
            </div>
          </div>
        </div>

        {/* 10-bin posterior histogram */}
        <div className="flex items-end gap-1 sm:gap-1.5 h-24 rounded-xl border border-[var(--divider)] bg-[var(--canvas)] p-2 sm:p-3 overflow-hidden">
          {mc.histogramBins.map((count, i) => (
            <div key={i} className="flex-1 min-w-0 flex flex-col items-center gap-1 h-full justify-end">
              <div
                className="w-full rounded-t bg-[var(--primary)] transition-all"
                style={{ height: `${Math.max(4, Math.round((count / maxBin) * 100))}%` }}
                title={`${i * 10}–${(i + 1) * 10}%: ${count} samples`}
              />
              <span className="font-mono text-[8px] sm:text-[9px] text-[var(--muted)]">{i * 10}%</span>
            </div>
          ))}
        </div>

        <p className="text-xs text-[var(--ink)] break-words">{mc.brierCalibrationNote}</p>
      </div>

      {/* Programmable Matter Latin Square Lattice */}
      <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
              <Atom className="h-4 w-4 shrink-0" />
              Programmable Matter Spring Lattice ({sim.sideLen}×{sim.sideLen})
            </span>
            <p className="mt-1 font-mono text-xs text-[var(--muted)] break-words">
              Step {sim.stepCount} · Kinetic E = {sim.thermalEnergyJ} J · Mean |v| = {sim.meanVelocity} · Magic Row Sum = {sim.magicRowSum}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["L24", "L48"] as LatticeMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                className={`rounded-xl border px-3 py-1.5 font-mono text-xs cursor-pointer ${
                  latticeMode === m
                    ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                    : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]"
                }`}
              >
                {m === "L24" ? "24×24 Lattice" : "48×48 Lattice"}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSim((s) => ProgrammableMatterEngine.applyImpulse(s, 0.75))}
              className="inline-flex items-center gap-1 rounded-xl bg-[var(--secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--on-secondary)] cursor-pointer"
            >
              <Flame className="h-3.5 w-3.5" /> Impulse
            </button>
            <button
              type="button"
              onClick={() => setSim((s) => ProgrammableMatterEngine.stepSimulation(s))}
              className="rounded-xl bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-[var(--on-primary)] cursor-pointer"
            >
              Step Dt
            </button>
            <button
              type="button"
              onClick={() => setSim(ProgrammableMatterEngine.createInitialState(latticeMode, 42))}
              className="rounded-xl border border-[var(--outline)] px-2.5 py-1.5 text-xs text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              title="Reset lattice"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <svg
          viewBox={`${-sim.sideLen * 0.56} ${-sim.sideLen * 0.56} ${sim.sideLen * 1.12} ${sim.sideLen * 1.12}`}
          className="w-full max-h-[320px] rounded-2xl border border-[var(--divider)] bg-[var(--canvas)]"
        >
          {sim.particles.map((p) => {
            const energy = Math.min(1, Math.abs(p.z) * 1.8);
            const r = sim.sideLen === 24 ? 0.34 : 0.24;
            return (
              <circle
                key={p.id}
                cx={p.x}
                cy={p.y}
                r={r}
                fill={energy > 0.25 ? "var(--secondary)" : "var(--primary)"}
                fillOpacity={0.35 + energy * 0.65}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
};
