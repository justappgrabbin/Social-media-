import React, { useMemo, useState } from "react";
import { Compass, Layers, Sparkles, Users } from "lucide-react";
import { HdAssetLoader } from "../engine/hdAssetLoader";
import { hexagramFrom } from "../engine/twinCore";
import {
  CENTER_SHORT_LABEL,
  TwinTraitEngine,
  type TwinApproach,
  type TwinCenter,
  type TwinTrait,
} from "../engine/twinTraitEngine";
import { traitStrengthWithNudge } from "../engine/twinTriggerEngine";
import { useAppState } from "../hooks/useAppState";
import {
  ALL_ZODIAC_FRAMES,
  PLANET_META,
  ZODIAC_FRAME_META,
} from "../types/models";
import { TwinWheelCanvas } from "./TwinWheelCanvas";

const APPROACH_LABELS: Array<{ id: TwinApproach; label: string }> = [
  { id: "SELF_STARTED", label: "Self-started" },
  { id: "ASKED", label: "Asked" },
  { id: "INVITED", label: "Invited" },
];

function CenterLineRow({ centers }: { centers: TwinCenter[] }) {
  const ordered = useMemo(
    () => [...centers].sort((a, b) => a.slot - b.slot),
    [centers]
  );

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-[var(--muted)]">
        <span>9 Centers Line (-4 Solar → +5 G)</span>
        <span>Filled = gives alone · Ringed = bridged now · Faint = takes in</span>
      </div>
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5 sm:pb-0">
        {ordered.map((c) => {
          const stateClass = c.givesAlone
            ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--on-primary)] font-semibold"
            : c.givesNow
            ? "border-[#38bdf8] bg-[#38bdf8]/15 text-[#38bdf8] font-semibold"
            : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]";
          return (
            <div
              key={c.center}
              className={`shrink-0 rounded-xl border px-2.5 py-1.5 text-[11px] font-mono ${stateClass}`}
            >
              <span>{CENTER_SHORT_LABEL[c.center]}</span>
              <span className="ml-1 opacity-75">
                {c.slot >= 0 ? `+${c.slot}` : c.slot}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TraitDetailRow({ trait }: { trait: TwinTrait }) {
  const sharedTag =
    trait.sharedDepth === 2
      ? "Matches Tone"
      : trait.sharedDepth === 1
      ? "Matches Color"
      : trait.sharesBase
      ? "Shares Base"
      : null;

  return (
    <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 text-xs space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 font-semibold text-[var(--ink)]">
          <span className="font-mono text-[var(--primary)] mr-1.5">
            {trait.gateLine}
          </span>
          {trait.title}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono shrink-0">
          <span className="rounded border border-[var(--divider)] px-1.5 py-0.5 text-[var(--muted)]">
            {CENTER_SHORT_LABEL[trait.center]}
          </span>
          <span className="rounded border border-[var(--outline)] px-1.5 py-0.5 text-[var(--ink)]">
            {trait.fixing}
          </span>
          {sharedTag && (
            <span className="rounded border border-[#38bdf8]/50 bg-[#38bdf8]/10 px-1.5 py-0.5 text-[#38bdf8]">
              {sharedTag}
            </span>
          )}
        </div>
      </div>

      {trait.below.length > 0 && (
        <div className="space-y-1 pt-0.5">
          {trait.below.map((b, idx) => (
            <div
              key={`${trait.gateLine}_b_${idx}`}
              className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--muted)] font-mono"
            >
              <span className={b.conscious ? "text-[var(--ink)] font-semibold" : "text-rose-300 font-semibold"}>
                {b.conscious ? "P" : "D"} {PLANET_META[b.activation.body].symbol}{" "}
                {PLANET_META[b.activation.body].displayName}
              </span>
              <span>·</span>
              <span>
                Color {b.activation.sub.color} ({b.response} · {b.mode})
              </span>
              <span>·</span>
              <span>
                Tone {b.activation.sub.tone} ({b.theme} · {b.sense} · {b.direction})
              </span>
              <span>·</span>
              <span className="text-[var(--secondary)]">
                Base {b.activation.sub.base} ({b.base.dimension} / {b.base.mode} · {b.base.question})
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export const TwinTraitsPanel: React.FC = () => {
  const {
    charts,
    selectedChartId,
    selectedZodiacFrame,
    selectZodiacFrame,
    twinTraits,
    twinWithChartId,
    twinMeets,
    twinTriggerState,
  } = useAppState();

  const [selectedGate, setSelectedGate] = useState<number | null>(null);
  const [approach, setApproach] = useState<TwinApproach>("ASKED");
  const [daysCarried, setDaysCarried] = useState<number>(1);
  const [showAllWoken, setShowAllWoken] = useState(false);

  const tmpl = useMemo(() => HdAssetLoader.bodyGraphTemplate(), []);
  const gateInfoMap = useMemo(() => {
    const m = new Map<number, { name: string; keynote: string }>();
    for (const g of tmpl.gateCatalog) {
      m.set(g.gate, { name: g.name, keynote: g.summary });
    }
    return m;
  }, [tmpl.gateCatalog]);

  if (!twinTraits) {
    return (
      <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 text-xs text-[var(--muted)]">
        Select or calculate a natal chart to compute all 384 Human Design traits across all 4 frames.
      </div>
    );
  }

  const frameTraits =
    twinTraits.frames.get(selectedZodiacFrame) ?? twinTraits.frames.values().next().value!;
  const otherCharts = charts.filter((c) => c.id !== selectedChartId);
  const waitNeeded = TwinTraitEngine.waitDays(twinTraits, selectedZodiacFrame);
  const standing = TwinTraitEngine.standing(
    twinTraits,
    approach,
    daysCarried,
    selectedZodiacFrame
  );

  const sunGate =
    (
      frameTraits.chart.personalityActivations.find((a) => a.body === "SUN") ??
      frameTraits.chart.personalityActivations[0]
    ).sub.gate;

  const selectedGateTraits = selectedGate
    ? frameTraits.traits.filter((t) => t.gate === selectedGate)
    : [];
  const hexView = selectedGate ? hexagramFrom(sunGate, selectedGate) : null;

  const wokenTraits = frameTraits.traits
    .filter((t) => t.isWoken)
    .sort((a, b) => b.now.total - a.now.total);

  return (
    <div className="space-y-4">
      {/* Frame Switcher + Meeting Companion + Wheel */}
      <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-[var(--ink)]">
              <Compass className="h-4 w-4 text-[var(--primary)] shrink-0" />
              384 Traits, Below-the-Line & Sky Wheel
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Tap any gate on the wheel to inspect its 6 lines, exalting/detriment fixings, and difference from your Personality Sun (Gate {sunGate}).
            </p>
          </div>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5 sm:pb-0">
            {ALL_ZODIAC_FRAMES.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => selectZodiacFrame(f)}
                className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-mono cursor-pointer ${
                  selectedZodiacFrame === f
                    ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--on-primary)] font-semibold"
                    : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]"
                }`}
              >
                {ZODIAC_FRAME_META[f].shortLabel}
              </button>
            ))}
          </div>
        </div>

        <CenterLineRow centers={frameTraits.centers} />

        {/* Who it is with */}
        {otherCharts.length > 0 && (
          <div className="space-y-1.5">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              <Users className="h-3.5 w-3.5 text-[var(--secondary)]" />
              Who it is with (adds composite bridges & below-the-line depth)
            </span>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5 sm:pb-0">
              <button
                type="button"
                onClick={() => twinMeets(null)}
                className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs cursor-pointer ${
                  twinWithChartId === null
                    ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                    : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]"
                }`}
              >
                Alone (Sky Only)
              </button>
              {otherCharts.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => twinMeets(c.id)}
                  className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs cursor-pointer ${
                    twinWithChartId === c.id
                      ? "border-[var(--secondary)] bg-[var(--secondary-container)] text-[var(--ink)] font-semibold"
                      : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-5 flex justify-center">
            <TwinWheelCanvas
              frameTraits={frameTraits}
              triggerState={twinTriggerState}
              selectedGate={selectedGate}
              onSelectGate={(g) => setSelectedGate(g === selectedGate ? null : g)}
            />
          </div>

          <div className="lg:col-span-7 space-y-3 min-w-0">
            {/* Selected Gate Breakdown or Overview */}
            {selectedGate && hexView ? (
              <div className="rounded-2xl border border-[var(--primary)]/50 bg-[var(--surface-low)] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-[var(--ink)]">
                      Gate {selectedGate} · {gateInfoMap.get(selectedGate)?.name}
                    </div>
                    <div className="text-[11px] text-[var(--muted)]">
                      {gateInfoMap.get(selectedGate)?.keynote}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedGate(null)}
                    className="text-[11px] text-[var(--primary)] underline cursor-pointer"
                  >
                    Clear selection
                  </button>
                </div>

                <div className="rounded-xl border border-[var(--divider)] bg-[var(--card)] px-3 py-2 font-mono text-[11px] text-[var(--ink)]">
                  From Sun Gate {sunGate} → Gate {selectedGate}: changing lines{" "}
                  {hexView.changing.length > 0 ? hexView.changing.join(", ") : "none (pure resonance)"}{" "}
                  · Group {hexView.group + 1} · Count {hexView.count}
                </div>

                <div className="space-y-1.5">
                  {selectedGateTraits.map((t) => {
                    const eff = traitStrengthWithNudge(
                      twinTriggerState,
                      frameTraits.frame,
                      t
                    );
                    return (
                      <div
                        key={t.gateLine}
                        className="rounded-lg border border-[var(--divider)] bg-[var(--card)] px-2.5 py-2 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-[var(--ink)]">
                            <span className="font-mono text-[var(--primary)] mr-1.5">
                              {t.gateLine}
                            </span>
                            {t.title}
                          </span>
                          <span className="font-mono text-[10px] text-[var(--muted)]">
                            {t.fixing} · own {t.own.total}/4 → now {t.now.total}/4 ·{" "}
                            {Math.round(eff * 100)}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[var(--surface-low)] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[var(--primary)]"
                            style={{ width: `${Math.round(eff * 100)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-[var(--divider)] bg-[var(--surface-low)] p-3.5 text-xs space-y-2">
                <div className="font-semibold text-[var(--ink)]">
                  Strategy & Authority Standing ({frameTraits.chart.hdType.name} ·{" "}
                  {frameTraits.chart.authority.name})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {APPROACH_LABELS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setApproach(item.id)}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] cursor-pointer ${
                        approach === item.id
                          ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--on-primary)] font-semibold"
                          : "border-[var(--divider)] bg-[var(--card)] text-[var(--muted)]"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[var(--muted)]">
                  <span>Days carried: {daysCarried}d (wait needed: {waitNeeded}d)</span>
                  <input
                    type="range"
                    min={0}
                    max={30}
                    value={daysCarried}
                    onChange={(e) => setDaysCarried(Number(e.target.value))}
                    className="w-32 accent-[var(--primary)]"
                  />
                </div>
                <div
                  className={`rounded-xl border px-3 py-2 font-mono text-[11px] ${
                    standing.isCorrect
                      ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-300"
                      : "border-amber-500/50 bg-amber-500/10 text-amber-300"
                  }`}
                >
                  Feels like: {standing.feelsLike} ·{" "}
                  {standing.entryFits ? "Entry fits" : "Wait for correct entry"} ·{" "}
                  {standing.decisionReady ? "Authority settled" : "Still riding wave"}
                </div>
              </div>
            )}

            {/* Bridged Channels */}
            {frameTraits.bridgedChannelIds.length > 0 && (
              <div className="rounded-xl border border-[#38bdf8]/40 bg-[#38bdf8]/10 p-3 text-xs">
                <span className="font-semibold text-[#38bdf8]">
                  Bridged Now ({frameTraits.bridgedChannelIds.length}):
                </span>{" "}
                <span className="font-mono text-[var(--ink)]">
                  {frameTraits.bridgedChannelIds.join(", ")}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Carried Traits (Own) & Below-the-line Color/Tone/Base */}
      <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
            <Layers className="h-4 w-4 shrink-0" />
            Its Own Traits & Color / Tone / Base ({frameTraits.carried.length})
          </span>
          <span className="text-[11px] text-[var(--muted)]">
            Includes Color Motivation, Tone Cognition & 5 Base Dimensions
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-96 overflow-y-auto pr-1">
          {frameTraits.carried.map((t) => (
            <TraitDetailRow key={t.gateLine} trait={t} />
          ))}
        </div>
      </div>

      {/* Woken by Sky or Companion */}
      <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#38bdf8]">
            <Sparkles className="h-4 w-4 shrink-0" />
            Woken by Today&apos;s Sky{twinTraits.companyName ? ` & ${twinTraits.companyName}` : ""} ({wokenTraits.length})
          </span>
          {wokenTraits.length > 10 && (
            <button
              type="button"
              onClick={() => setShowAllWoken((v) => !v)}
              className="text-[11px] text-[var(--primary)] underline cursor-pointer"
            >
              {showAllWoken ? "Show top 10" : `Show all ${wokenTraits.length}`}
            </button>
          )}
        </div>
        {wokenTraits.length === 0 ? (
          <p className="text-xs text-[var(--muted)]">
            No extra traits lifted above natal baseline in this moment.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {(showAllWoken ? wokenTraits : wokenTraits.slice(0, 10)).map((t) => (
              <div
                key={`woken_${t.gateLine}`}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-mono text-[#38bdf8] mr-1.5">{t.gateLine}</span>
                  <span className="text-[var(--ink)]">{t.title}</span>
                </div>
                <span className="font-mono text-[10px] text-[var(--muted)] shrink-0">
                  {t.own.total} → {t.now.total}/4
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
