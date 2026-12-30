import React, { useState } from "react";
import type { JyotishChartSummary } from "../engine/vedAstroExtensionsEngine";
import { PLANET_META } from "../types/models";

interface JyotishKundliCanvasProps {
  jyotish: JyotishChartSummary;
}

// South Indian fixed sign grid positions (col 0..3, row 0..3) for rashi 0..11
const SOUTH_GRID: Record<number, [number, number]> = {
  11: [0, 0],
  0: [1, 0],
  1: [2, 0],
  2: [3, 0],
  3: [3, 1],
  4: [3, 2],
  5: [3, 3],
  6: [2, 3],
  7: [1, 3],
  8: [0, 3],
  9: [0, 2],
  10: [0, 1],
};

const RASHI_SHORT = ["Ari", "Tau", "Gem", "Can", "Leo", "Vir", "Lib", "Sco", "Sag", "Cap", "Aqu", "Pis"];

// North Indian Diamond Kundli (320x320 coordinate space)
// Houses 1..12 run counterclockwise starting at House 1 (top-center diamond)
const NORTH_HOUSE_POSITIONS: Array<{
  house: number;
  x: number;
  y: number;
  signX: number;
  signY: number;
}> = [
  { house: 1, x: 160, y: 80, signX: 160, signY: 50 },
  { house: 2, x: 80, y: 36, signX: 80, signY: 20 },
  { house: 3, x: 36, y: 80, signX: 20, signY: 80 },
  { house: 4, x: 80, y: 160, signX: 52, signY: 160 },
  { house: 5, x: 36, y: 240, signX: 20, signY: 240 },
  { house: 6, x: 80, y: 284, signX: 80, signY: 300 },
  { house: 7, x: 160, y: 240, signX: 160, signY: 270 },
  { house: 8, x: 240, y: 284, signX: 240, signY: 300 },
  { house: 9, x: 284, y: 240, signX: 300, signY: 240 },
  { house: 10, x: 240, y: 160, signX: 268, signY: 160 },
  { house: 11, x: 284, y: 80, signX: 300, signY: 80 },
  { house: 12, x: 240, y: 36, signX: 240, signY: 20 },
];

function findLagnaIndex(lagnaRashi: string): number {
  const lower = lagnaRashi.toLowerCase();
  const idx = RASHI_SHORT.findIndex((s) => lower.includes(s.toLowerCase()));
  return idx >= 0 ? idx : 0;
}

export const JyotishKundliCanvas: React.FC<JyotishKundliCanvasProps> = ({ jyotish }) => {
  const [style, setStyle] = useState<"NORTH" | "SOUTH">("NORTH");
  const lagnaIdx = findLagnaIndex(jyotish.lagnaRashi);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--muted)]">
          Lahiri Ayanamsa {jyotish.lahiriAyanamsaDeg.toFixed(2)}° · Lagna {jyotish.lagnaRashi}
        </span>
        <div className="flex gap-1.5">
          {(["NORTH", "SOUTH"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStyle(s)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer ${
                style === s
                  ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                  : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]"
              }`}
            >
              {s === "NORTH" ? "North Indian Diamond" : "South Indian Square"}
            </button>
          ))}
        </div>
      </div>

      {style === "NORTH" ? (
        <div className="flex flex-col items-center">
          <svg
            viewBox="0 0 320 320"
            className="w-full max-w-[340px] rounded-2xl border border-[var(--outline)] bg-[var(--canvas)] p-1 select-none"
            role="img"
            aria-label="North Indian Diamond Kundli Chart"
          >
            {/* Outer square */}
            <rect
              x={4}
              y={4}
              width={312}
              height={312}
              fill="none"
              stroke="var(--outline)"
              strokeWidth={1.5}
            />
            {/* Two main diagonals */}
            <line x1={4} y1={4} x2={316} y2={316} stroke="var(--divider)" strokeWidth={1.2} />
            <line x1={316} y1={4} x2={4} y2={316} stroke="var(--divider)" strokeWidth={1.2} />
            {/* Inner inscribed diamond */}
            <polygon
              points="160,4 316,160 160,316 4,160"
              fill="none"
              stroke="var(--primary)"
              strokeOpacity={0.55}
              strokeWidth={1.4}
            />

            {NORTH_HOUSE_POSITIONS.map((slot) => {
              const rIdx = (lagnaIdx + slot.house - 1) % 12;
              const bodies = jyotish.placements.filter((p) => p.rashiIndex === rIdx);
              const isLagna = slot.house === 1;
              return (
                <g key={slot.house}>
                  <text
                    x={slot.signX}
                    y={slot.signY}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={9}
                    fontWeight={isLagna ? 700 : 500}
                    fill={isLagna ? "var(--primary)" : "var(--muted)"}
                    className="font-mono"
                  >
                    {rIdx + 1}·{RASHI_SHORT[rIdx]}
                    {isLagna ? " Lagna" : ""}
                  </text>
                  <text
                    x={slot.x}
                    y={slot.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={11}
                    fontWeight={600}
                    fill="var(--ink)"
                    className="font-mono"
                  >
                    {bodies.length > 0
                      ? bodies.map((b) => PLANET_META[b.body].symbol).join(" ")
                      : `H${slot.house}`}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-1 rounded-2xl border border-[var(--outline)] bg-[var(--canvas)] p-1.5 sm:p-2 w-full max-w-md mx-auto min-h-[300px] sm:aspect-square">
          {Array.from({ length: 16 }, (_, idx) => {
            const col = idx % 4;
            const row = Math.floor(idx / 4);
            const rashiEntry = Object.entries(SOUTH_GRID).find(([, [c, r]]) => c === col && r === row);
            if (!rashiEntry) {
              if (col === 1 && row === 1) {
                return (
                  <div
                    key={idx}
                    className="col-span-2 row-span-2 flex flex-col items-center justify-center rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-2 text-center"
                  >
                    <span className="font-display text-sm font-semibold text-[var(--primary)]">
                      Rashi Kundli
                    </span>
                    <span className="mt-1 text-[11px] text-[var(--muted)]">
                      Moon: {jyotish.moonRashi.split(" ")[0]}
                    </span>
                    <span className="mt-0.5 text-[10px] font-mono text-[var(--secondary)]">
                      {jyotish.birthNakshatra}
                    </span>
                  </div>
                );
              }
              return null;
            }

            const rIdx = Number(rashiEntry[0]);
            const bodies = jyotish.placements.filter((p) => p.rashiIndex === rIdx);
            const isLagna = jyotish.lagnaRashi.toLowerCase().includes(RASHI_SHORT[rIdx].toLowerCase());
            const houseNum = ((rIdx - lagnaIdx + 12) % 12) + 1;

            return (
              <div
                key={idx}
                className={`rounded-lg border p-1.5 flex flex-col justify-between text-[10px] ${
                  isLagna
                    ? "border-[var(--primary)] bg-[var(--primary-container)]/30"
                    : "border-[var(--divider)] bg-[var(--surface)]"
                }`}
              >
                <div className="flex items-center justify-between text-[9px] font-mono text-[var(--muted)]">
                  <span>
                    {RASHI_SHORT[rIdx]}·H{houseNum}
                  </span>
                  {isLagna && <span className="text-[var(--primary)] font-bold">ASC</span>}
                </div>
                <div className="flex flex-wrap gap-1 mt-1">
                  {bodies.map((b) => (
                    <span
                      key={b.body}
                      className="rounded bg-[var(--canvas)] px-1 py-0.5 font-mono text-[10px] text-[var(--ink)]"
                      title={`${b.planetLabel} (${b.degreeInRashi.toFixed(1)}° ${b.nakshatra})`}
                    >
                      {PLANET_META[b.body].symbol}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sarvashtakavarga 337-pt House Strength Bar */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
          Sarvashtakavarga Sign Strength (Bindus)
        </h4>
        <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-1.5">
          {jyotish.ashtakavarga.map((s) => (
            <div
              key={s.rashiIndex}
              className="flex flex-col items-center rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] p-1.5"
              title={`${s.rashiName}: ${s.sarvaBindus} bindus (${s.strengthLabel})`}
            >
              <div className="h-12 w-full flex items-end justify-center">
                <div
                  className="w-3 rounded-t"
                  style={{
                    height: `${Math.min(100, Math.round((s.sarvaBindus / 44) * 100))}%`,
                    backgroundColor:
                      s.sarvaBindus >= 30
                        ? "var(--primary)"
                        : s.sarvaBindus >= 25
                        ? "var(--secondary)"
                        : "var(--muted)",
                  }}
                />
              </div>
              <span className="mt-1 font-mono text-[10px] font-semibold text-[var(--ink)]">
                {s.sarvaBindus}
              </span>
              <span className="text-[9px] text-[var(--muted)]">{RASHI_SHORT[s.rashiIndex]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
