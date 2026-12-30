import React, { useMemo, useState } from "react";
import { Building2, Compass, Layers, Sparkles, UserCheck } from "lucide-react";
import type { BirthInput } from "../engine/hdModels";
import { HdAssetLoader } from "../engine/hdAssetLoader";
import {
  BEING_FIRST_ORDER,
  INDIVERSE_DIMENSIONS,
  IndiverseView,
  MOVEMENT_FIRST_ORDER,
  type SeenDimension,
} from "../engine/indiverseView";
import { TwinTraitEngine, type TwinTraits } from "../engine/twinTraitEngine";
import { hexagramGlyph } from "../engine/twinTriggerEngine";
import { savedChartToBirthInput, useAppState } from "../hooks/useAppState";
import { ZODIAC_FRAME_META, type ZodiacFrame } from "../types/models";
import { AstroHousesPanel } from "./AstroHousesPanel";

const FRAME_DIM_TITLES: Record<ZodiacFrame, string> = {
  draconicMean: "Movement",
  siderealFagan: "Evolution",
  tropical: "Being",
  draconicTrue: "Design",
};

function GateFloorBox({ bits, gate, label }: { bits: string; gate: number; label: string }) {
  // bits is bottom-to-top (index 0 = floor 1, index 5 = floor 6)
  const floors = [6, 5, 4, 3, 2, 1];
  return (
    <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 space-y-1.5 min-w-0">
      <div className="flex items-center justify-between gap-1 text-[11px] font-mono">
        <span className="font-semibold text-[var(--primary)] truncate">{label}</span>
        <span className="text-[var(--ink)] shrink-0">
          {hexagramGlyph(gate)} G{gate}
        </span>
      </div>
      <div className="space-y-1">
        {floors.map((line) => {
          const yang = bits[line - 1] === "1";
          return (
            <div key={line} className="flex items-center gap-1.5">
              <span className="w-3 text-[9px] font-mono text-[var(--muted)]">{line}</span>
              {yang ? (
                <div className="h-1.5 flex-1 rounded-sm bg-[var(--primary)]/85" />
              ) : (
                <div className="flex flex-1 gap-1.5">
                  <div className="h-1.5 flex-1 rounded-sm bg-[var(--secondary)]/80" />
                  <div className="h-1.5 flex-1 rounded-sm bg-[var(--secondary)]/80" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SeenDimensionCard({
  seen,
  gateNames,
}: {
  seen: SeenDimension;
  gateNames: Map<number, string>;
}) {
  const floorsTopDown = [...seen.pieces].sort((a, b) => b.line - a.line);
  const meshPct = Math.round(seen.mesh.strength * 100);
  const meshBadgeClass =
    seen.mesh.kind === "RESONANCE"
      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
      : seen.mesh.kind === "HARMONY"
      ? "border-[#38bdf8]/40 bg-[#38bdf8]/10 text-[#38bdf8]"
      : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]";

  return (
    <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-3 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-sm font-bold text-[var(--ink)]">
              {seen.dimension.title}
            </span>
            <span className="font-mono text-[11px] text-[var(--muted)]">
              {seen.dimension.frame
                ? ZODIAC_FRAME_META[seen.dimension.frame].shortLabel
                : "4-Frame Consensus Space"}
            </span>
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--muted)]">
            Host Gate {seen.hostGate} ({gateNames.get(seen.hostGate) ?? ""}) · Visitor Gate{" "}
            {seen.visitorGate} ({gateNames.get(seen.visitorGate) ?? ""})
          </div>
        </div>
        <span className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold shrink-0 ${meshBadgeClass}`}>
          {seen.mesh.kind} · {meshPct}% ({seen.mesh.agree}/6 agree)
        </span>
      </div>

      {/* 6-floor Architectural House + 6-piece Visitor Map */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-7 space-y-1">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--muted)]">
            House (6 Floors · Roof → Foundation)
          </div>
          {floorsTopDown.map((p) => {
            const boxStyle =
              p.relation === "SAME_PLACE"
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                : p.relation === "OPPOSITE_SIDE"
                ? "border-amber-500/40 bg-amber-500/10 text-amber-200"
                : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]";
            return (
              <div
                key={`floor_${p.line}`}
                className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1 text-[11px] font-mono ${boxStyle}`}
              >
                <span>Floor {p.line}</span>
                <span>
                  {p.foundAt != null
                    ? `piece ${p.foundAt} (built at ${p.builtAt})`
                    : "not found · dissonance"}
                </span>
              </div>
            );
          })}
        </div>

        <div className="md:col-span-5 space-y-1">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--muted)]">
            Visitor&apos;s Map of You
          </div>
          <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-2.5 space-y-1">
            {seen.pieces.map((p) => (
              <div
                key={`map_${p.line}`}
                className="flex items-center justify-between text-[11px] font-mono"
              >
                <span className="text-[var(--muted)]">Room {p.line}</span>
                <span
                  className={
                    p.relation === "SAME_PLACE"
                      ? "text-emerald-300 font-semibold"
                      : p.relation === "OPPOSITE_SIDE"
                      ? "text-amber-300 font-semibold"
                      : "text-[var(--muted)]"
                  }
                >
                  {p.relation === "SAME_PLACE"
                    ? `${p.line} = ${p.line} (Same spot)`
                    : p.relation === "OPPOSITE_SIDE"
                    ? `${p.line} → ${p.foundAt} (Flipped side)`
                    : `${p.line} · ? (Missing)`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export const IndiversePanel: React.FC = () => {
  const { charts, selectedChartId, twinTraits, twinWithChartId, twinMeets } = useAppState();
  const [movementFirst, setMovementFirst] = useState(true);
  const [visitorMode, setVisitorMode] = useState<"SAVED" | "CUSTOM">("SAVED");
  const [customVisitor, setCustomVisitor] = useState<BirthInput>({
    name: "Visitor Explorer",
    birthDate: "1992-07-14",
    birthTime: "14:20",
    timezoneId: "America/New_York",
    utcOffsetMinutes: -240,
    uncertaintyMinutes: 0,
    nodeMode: "TRUE",
    placeLabel: "New York",
    latitudeDeg: 40.7128,
    longitudeDeg: -74.006,
  });

  const tmpl = useMemo(() => HdAssetLoader.bodyGraphTemplate(), []);
  const gateNames = useMemo(() => {
    const m = new Map<number, string>();
    for (const g of tmpl.gateCatalog) m.set(g.gate, g.name);
    return m;
  }, [tmpl.gateCatalog]);

  const otherCharts = useMemo(
    () => charts.filter((c) => c.id !== selectedChartId),
    [charts, selectedChartId]
  );

  const selectedVisitorChart = useMemo(
    () => otherCharts.find((c) => c.id === twinWithChartId) ?? otherCharts[0] ?? null,
    [otherCharts, twinWithChartId]
  );

  const effectiveMode = otherCharts.length === 0 ? "CUSTOM" : visitorMode;

  const visitorTraits: TwinTraits | null = useMemo(() => {
    if (!twinTraits) return null;
    try {
      if (effectiveMode === "SAVED" && selectedVisitorChart) {
        return TwinTraitEngine.fromBirth(savedChartToBirthInput(selectedVisitorChart));
      }
      return TwinTraitEngine.fromBirth(customVisitor);
    } catch {
      return null;
    }
  }, [customVisitor, effectiveMode, selectedVisitorChart, twinTraits]);

  if (!twinTraits) {
    return (
      <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 text-xs text-[var(--muted)]">
        Calculate a chart first to generate its 5-dimension Indiverse House.
      </div>
    );
  }

  const hostGates = IndiverseView.houseGates(twinTraits);
  const spaceLines = IndiverseView.wholeLines(hostGates);
  const spaceGate = IndiverseView.linesIn("SPACE", hostGates);
  const order = movementFirst ? MOVEMENT_FIRST_ORDER : BEING_FIRST_ORDER;

  const visit = visitorTraits
    ? IndiverseView.visitTraits(twinTraits, visitorTraits, order)
    : null;

  return (
    <div className="space-y-4">
      {/* Own 5-Dimension House Blueprint */}
      <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-[var(--ink)]">
              <Building2 className="h-4 w-4 text-[var(--primary)] shrink-0" />
              Indiverse House Generator (4 Frames + Space)
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Your Personality Sun across all 4 frames generates your 5-room Indiverse House, showing where any visitor meshes by Resonance, flips sides by Harmony, or meets blank walls.
            </p>
          </div>
          <div className="flex rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-1 text-[11px] font-mono">
            <button
              type="button"
              onClick={() => setMovementFirst(true)}
              className={`rounded-lg px-2.5 py-1 cursor-pointer ${
                movementFirst
                  ? "bg-[var(--primary)] text-[var(--on-primary)] font-semibold"
                  : "text-[var(--muted)]"
              }`}
            >
              Movement First
            </button>
            <button
              type="button"
              onClick={() => setMovementFirst(false)}
              className={`rounded-lg px-2.5 py-1 cursor-pointer ${
                !movementFirst
                  ? "bg-[var(--secondary)] text-[var(--on-secondary)] font-semibold"
                  : "text-[var(--muted)]"
              }`}
            >
              Being First
            </button>
          </div>
        </div>

        {/* 5 Generated House Hexagrams */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {(["draconicMean", "siderealFagan", "tropical", "draconicTrue"] as ZodiacFrame[]).map(
            (frame) => {
              const gate = hostGates[frame];
              return (
                <GateFloorBox
                  key={frame}
                  gate={gate}
                  bits={IndiverseView.linesOfGate(gate)}
                  label={FRAME_DIM_TITLES[frame]}
                />
              );
            }
          )}
          <GateFloorBox
            gate={IndiverseView.visitGates(hostGates, hostGates).dimensions.find((d) => d.dimension.key === "SPACE")?.hostGate ?? hostGates.tropical}
            bits={spaceLines}
            label={INDIVERSE_DIMENSIONS.SPACE.title}
          />
        </div>
        <div className="text-[11px] font-mono text-[var(--muted)]">
          Space majority line code: {spaceGate} · Computed across{" "}
          {order.map((k) => INDIVERSE_DIMENSIONS[k].title).join(" → ")}
        </div>
      </div>

      {/* Visitor House Generator Controls */}
      <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
            <UserCheck className="h-4 w-4 shrink-0" />
            Visitor Entering Your House ({visitorTraits?.sourceInput.name ?? "Visitor"})
          </span>
          {otherCharts.length > 0 && (
            <div className="flex rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-1 text-[11px]">
              <button
                type="button"
                onClick={() => setVisitorMode("SAVED")}
                className={`rounded-lg px-2.5 py-1 cursor-pointer ${
                  effectiveMode === "SAVED"
                    ? "bg-[var(--secondary)] text-[var(--on-secondary)] font-semibold"
                    : "text-[var(--muted)]"
                }`}
              >
                Saved Chart ({otherCharts.length})
              </button>
              <button
                type="button"
                onClick={() => setVisitorMode("CUSTOM")}
                className={`rounded-lg px-2.5 py-1 cursor-pointer ${
                  effectiveMode === "CUSTOM"
                    ? "bg-[var(--secondary)] text-[var(--on-secondary)] font-semibold"
                    : "text-[var(--muted)]"
                }`}
              >
                Generate Custom Visitor
              </button>
            </div>
          )}
        </div>

        {effectiveMode === "SAVED" && otherCharts.length > 0 ? (
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5 sm:pb-0">
            {otherCharts.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => twinMeets(c.id)}
                className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs cursor-pointer ${
                  selectedVisitorChart?.id === c.id
                    ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                    : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--ink)]"
                }`}
              >
                {c.name} ({c.birthDate})
              </button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <input
              type="text"
              value={customVisitor.name}
              onChange={(e) =>
                setCustomVisitor((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="Visitor Name"
              className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)]"
            />
            <input
              type="date"
              value={customVisitor.birthDate}
              onChange={(e) =>
                setCustomVisitor((prev) => ({ ...prev, birthDate: e.target.value }))
              }
              className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)]"
            />
            <input
              type="time"
              value={customVisitor.birthTime}
              onChange={(e) =>
                setCustomVisitor((prev) => ({ ...prev, birthTime: e.target.value }))
              }
              className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)]"
            />
          </div>
        )}
      </div>

      {/* Rendered 5-Dimension Visit Cards */}
      {visit && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted)] px-1">
            <Compass className="h-3.5 w-3.5 text-[var(--primary)]" />
            <span>
              {twinTraits.sourceInput.name} & {visitorTraits?.sourceInput.name} — 5 House Rooms
            </span>
          </div>
          {visit.dimensions.map((dim) => (
            <SeenDimensionCard
              key={dim.dimension.key}
              seen={dim}
              gateNames={gateNames}
            />
          ))}
        </div>
      )}

      {!visit && (
        <div className="rounded-2xl border border-dashed border-[var(--outline)] bg-[var(--surface-low)] p-6 text-center text-xs text-[var(--muted)]">
          <Sparkles className="mx-auto h-5 w-5 text-[var(--primary)] mb-2" />
          Enter a visitor date &amp; time or select another saved chart above to generate the full 5-dimension House &amp; Room Mesh.
          <Layers className="hidden" />
        </div>
      )}

      {/* 12 Birth Astrology & Indian Vedic Houses loaded directly from active natal chart */}
      <AstroHousesPanel />
    </div>
  );
};
