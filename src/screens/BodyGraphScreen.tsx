import React, { useMemo, useState } from "react";
import { AlertTriangle, BookOpen, Layers, Sparkles } from "lucide-react";
import { ALL_ZODIAC_FRAMES, PLANET_META, ZODIAC_FRAME_META } from "../types/models";
import { BodyGraphCanvas } from "../components/BodyGraphCanvas";
import { LineMechanicsEngine } from "../engine/lineMechanicsEngine";
import { ReadingContentEngine } from "../engine/readingContentEngine";
import { useAppState } from "../hooks/useAppState";
import { CyclesAndSynastryScreen } from "./CyclesAndSynastryScreen";
import { DailyHoroscopeSection } from "./DailyHoroscopeSection";
import { GeneKeysAndYiJingScreen } from "./GeneKeysAndYiJingScreen";
import { MandalaAstrologyScreen, type AstrologySubTab } from "./MandalaAstrologyScreen";
import { ReadingsAndLabScreen } from "./ReadingsAndLabScreen";
import { TaibuBaZiSection } from "./TaibuBaZiSection";
import { VariablesAndFormsScreen } from "./VariablesAndFormsScreen";

export type BodyGraphSubTab =
  | "GRAPH"
  | "READINGS"
  | "ASTROLOGY"
  | "CYCLES"
  | "VARIABLES"
  | "GENE_KEYS"
  | "HOROSCOPE"
  | "BAZI";

const SUB_TABS: Array<[BodyGraphSubTab, string]> = [
  ["GRAPH", "BodyGraph"],
  ["READINGS", "Deep Readings"],
  ["ASTROLOGY", "Mandala & Astrology"],
  ["CYCLES", "Cycles & Synastry"],
  ["VARIABLES", "Variables & Forms"],
  ["GENE_KEYS", "Gene Keys & I Ching"],
  ["HOROSCOPE", "Daily Weather"],
  ["BAZI", "Taibu BaZi"],
];

interface BodyGraphScreenProps {
  activeSubTab?: BodyGraphSubTab;
  onSelectSubTab?: (tab: BodyGraphSubTab) => void;
  astrologyTab?: AstrologySubTab;
  onSelectAstrologyTab?: (tab: AstrologySubTab) => void;
}

export const BodyGraphScreen: React.FC<BodyGraphScreenProps> = ({
  activeSubTab,
  onSelectSubTab,
  astrologyTab,
  onSelectAstrologyTab,
}) => {
  const {
    activeFrameChart,
    allFrameCharts,
    selectedZodiacFrame,
    selectZodiacFrame,
    sensitivityReport,
    isCalculatingChart,
    chartCalculationError,
    openInspector,
  } = useAppState();

  const [localSubTab, setLocalSubTab] = useState<BodyGraphSubTab>("GRAPH");
  const subTab = activeSubTab ?? localSubTab;
  const setSubTab = (next: BodyGraphSubTab) => {
    setLocalSubTab(next);
    onSelectSubTab?.(next);
  };

  const bodyReading = useMemo(
    () => (activeFrameChart ? ReadingContentEngine.buildDeepMapReading(activeFrameChart, "BODY") : null),
    [activeFrameChart]
  );

  const lineFixings = useMemo(
    () => (activeFrameChart ? LineMechanicsEngine.computeChartLineFixings(activeFrameChart) : []),
    [activeFrameChart]
  );

  if (chartCalculationError) {
    return (
      <div className="rounded-2xl border border-red-400/40 bg-red-500/10 p-6 text-sm text-red-200">
        {chartCalculationError}
      </div>
    );
  }

  if (isCalculatingChart || !activeFrameChart) {
    return (
      <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-8 text-center text-sm text-[var(--muted)]">
        Computing VSOP87D planetary longitudes & -88° Design arc...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Sub-navigation bar */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar md:flex-wrap rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-2">
        {SUB_TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium transition cursor-pointer ${
              subTab === id
                ? "bg-[var(--primary)] text-[var(--on-primary)] font-semibold"
                : "text-[var(--muted)] hover:bg-[var(--surface-low)] hover:text-[var(--ink)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 4-Frame Coordinate Comparison Strip */}
      <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-3 sm:p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            <Layers className="h-3.5 w-3.5 text-[var(--primary)] shrink-0" />
            Coordinate Frame Comparison
          </span>
          <span className="font-mono text-[11px] text-[var(--muted)] break-words">
            Birth {activeFrameChart.birthUtcFormatted} · Design {activeFrameChart.designUtcFormatted}
          </span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {ALL_ZODIAC_FRAMES.map((frame) => {
            const fc = allFrameCharts.get(frame);
            const active = selectedZodiacFrame === frame;
            return (
              <button
                key={frame}
                type="button"
                onClick={() => selectZodiacFrame(frame)}
                className={`min-w-0 rounded-xl border p-2.5 text-left transition cursor-pointer ${
                  active
                    ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)]"
                    : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--ink)] hover:border-[var(--outline)]"
                }`}
              >
                <div className="text-[11px] font-semibold uppercase tracking-wider opacity-85 truncate">
                  {ZODIAC_FRAME_META[frame].label}
                </div>
                {fc && (
                  <div className="mt-1 font-mono text-xs truncate">
                    {fc.hdType.name} · {fc.profile.code}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {subTab === "GRAPH" && (
        <div className="space-y-4">
          {/* Type / Authority / Profile / Cross Summary Strip */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5">
            <div className="min-w-0 rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-3 sm:p-3.5">
              <span className="text-[10px] uppercase tracking-wider text-[var(--muted)]">Type & Strategy</span>
              <div className="mt-1 font-display text-sm sm:text-base font-semibold text-[var(--ink)] break-words">
                {activeFrameChart.hdType.name}
              </div>
              <div className="text-[11px] text-[var(--primary)] break-words">{activeFrameChart.hdType.strategy}</div>
            </div>
            <div className="min-w-0 rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-3 sm:p-3.5">
              <span className="text-[10px] uppercase tracking-wider text-[var(--muted)]">Inner Authority</span>
              <div className="mt-1 font-display text-sm sm:text-base font-semibold text-[var(--ink)] break-words">
                {activeFrameChart.authority.name}
              </div>
              <div className="text-[11px] text-[var(--muted)] line-clamp-1">
                {activeFrameChart.authority.summary}
              </div>
            </div>
            <div className="min-w-0 rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-3 sm:p-3.5">
              <span className="text-[10px] uppercase tracking-wider text-[var(--muted)]">Profile</span>
              <div className="mt-1 font-mono text-sm sm:text-base font-semibold text-[var(--ink)]">
                {activeFrameChart.profile.code}
              </div>
              <div className="text-[11px] text-[var(--muted)] truncate">{activeFrameChart.profile.name}</div>
            </div>
            <div className="min-w-0 rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-3 sm:p-3.5">
              <span className="text-[10px] uppercase tracking-wider text-[var(--muted)]">Definition</span>
              <div className="mt-1 text-sm font-semibold text-[var(--ink)] break-words">
                {activeFrameChart.definition.label}
              </div>
              <div className="text-[11px] text-[var(--muted)]">
                {activeFrameChart.definedCenters.size}/9 Defined Centers
              </div>
            </div>
            <div className="col-span-2 md:col-span-1 min-w-0 rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-3 sm:p-3.5">
              <span className="text-[10px] uppercase tracking-wider text-[var(--muted)]">Variable</span>
              <button
                type="button"
                onClick={() =>
                  openInspector({
                    kind: "Variable",
                    shortCode: activeFrameChart.variables.topLeftDigestive.shortCode,
                  })
                }
                className="mt-1 block font-mono text-base font-semibold text-[var(--secondary)] hover:underline cursor-pointer"
              >
                {activeFrameChart.variables.code}
              </button>
              <div className="text-[11px] text-[var(--muted)] truncate">
                {activeFrameChart.incarnationCross.name}
              </div>
            </div>
          </div>

          {sensitivityReport && sensitivityReport.hasChanges && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <div className="min-w-0 break-words">
                  <strong>Birth-Time Boundary Alert (±{activeFrameChart.input.uncertaintyMinutes}m):</strong>{" "}
                  {sensitivityReport.summary}
                </div>
              </div>
            )}

          <div className="rounded-3xl border border-[var(--outline)] bg-[var(--card)] p-2.5 sm:p-5">
            <BodyGraphCanvas chart={activeFrameChart} />
          </div>

          {/* Open Center Pressure Notes */}
          {activeFrameChart.openCenterPressureNotes.length > 0 && (
            <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 space-y-2.5">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
                <Sparkles className="h-3.5 w-3.5" />
                Open Center Conditioning Receptors (Tap Center to Inspect)
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {activeFrameChart.openCenterPressureNotes.map(([cid, note]) => (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => openInspector({ kind: "Center", centerId: cid })}
                    className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 text-left text-xs hover:border-[var(--primary)] cursor-pointer"
                  >
                    <p className="text-[var(--ink)]">{note}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* In-Depth Incarnation Cross, Channels, Substructure & Line Fixings */}
          {bodyReading && (
            <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                    <BookOpen className="h-4 w-4 shrink-0" />
                    In-Depth Mechanics · {activeFrameChart.incarnationCross.quarter}
                  </span>
                  <h3 className="mt-1 font-display text-base font-semibold text-[var(--ink)]">
                    {activeFrameChart.incarnationCross.name}
                  </h3>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSubTab("READINGS")}
                    className="rounded-xl bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-[var(--on-primary)] cursor-pointer"
                  >
                    Deep Readings & .md →
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubTab("ASTROLOGY")}
                    className="rounded-xl border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-1.5 text-xs text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
                  >
                    Mandala & Astrology →
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {bodyReading.sections.map((sec) => (
                  <div
                    key={sec.title}
                    className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3.5 space-y-1 min-w-0"
                  >
                    <div className="text-xs font-semibold text-[var(--secondary)] break-words">
                      {sec.title}
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--ink)] whitespace-pre-line break-words">
                      {sec.body}
                    </p>
                  </div>
                ))}
              </div>

              {bodyReading.channelDetails.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Defined Channel Mechanics ({bodyReading.channelDetails.length})
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {bodyReading.channelDetails.map((ch) => (
                      <div
                        key={ch.id}
                        className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 text-xs space-y-1"
                      >
                        <div className="font-semibold text-[var(--primary)]">
                          {ch.title} · <span className="font-mono text-[10px]">{ch.circuit}</span>
                        </div>
                        <p className="text-[var(--ink)]">{ch.embodiedExpression}</p>
                        <p className="text-[11px] text-[var(--muted)]">{ch.realLifePractice}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {lineFixings.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Planetary Line Fixings & Substructure (Gate.Line.Color.Tone.Base)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {lineFixings.map((fx, idx) => (
                      <button
                        key={`bg_fx_${fx.sideLabel}_${fx.activation.body}_${idx}`}
                        type="button"
                        onClick={() =>
                          openInspector({
                            kind: "Activation",
                            sideLabel: fx.sideLabel,
                            activation: fx.activation,
                          })
                        }
                        className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-2.5 text-left text-xs hover:border-[var(--primary)] cursor-pointer space-y-1 min-w-0"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[var(--ink)] truncate">
                            {fx.sideLabel === "Personality" ? "P" : "D"} ·{" "}
                            {PLANET_META[fx.activation.body].symbol}{" "}
                            {PLANET_META[fx.activation.body].displayName}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] font-semibold text-[var(--primary)]">
                            {LineMechanicsEngine.fixingStateLabel(fx.fixingState)}
                          </span>
                        </div>
                        <div className="font-mono text-[11px] text-[var(--secondary)]">
                          G{fx.activation.sub.gate}.{fx.activation.sub.line}.C{fx.activation.sub.color}
                          .T{fx.activation.sub.tone}.B{fx.activation.sub.base}
                        </div>
                        <div className="text-[11px] text-[var(--muted)] truncate">
                          {fx.lineSpec.title}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {subTab === "READINGS" && <ReadingsAndLabScreen />}
      {subTab === "ASTROLOGY" && (
        <MandalaAstrologyScreen
          activeTab={astrologyTab}
          onSelectTab={onSelectAstrologyTab}
        />
      )}
      {subTab === "CYCLES" && <CyclesAndSynastryScreen />}
      {subTab === "VARIABLES" && <VariablesAndFormsScreen />}
      {subTab === "GENE_KEYS" && <GeneKeysAndYiJingScreen />}
      {subTab === "HOROSCOPE" && <DailyHoroscopeSection />}
      {subTab === "BAZI" && <TaibuBaZiSection />}
    </div>
  );
};
