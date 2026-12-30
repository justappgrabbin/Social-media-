import React, { useMemo } from "react";
import { HdAssetLoader } from "../engine/hdAssetLoader";
import type { PlanetaryActivation } from "../engine/hdModels";
import type { FixingState } from "../engine/lineMechanicsEngine";
import type { TwinFrameTraits, TwinTrait } from "../engine/twinTraitEngine";
import { traitStrengthWithNudge, type TwinTriggerState } from "../engine/twinTriggerEngine";
import { PLANET_META } from "../types/models";

const WHEEL_START_DEG = 302;

interface TwinWheelCanvasProps {
  frameTraits: TwinFrameTraits;
  triggerState: TwinTriggerState;
  selectedGate: number | null;
  onSelectGate: (gate: number) => void;
}

function polar(cx: number, cy: number, radius: number, angleDeg: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180;
  return [cx + Math.cos(rad) * radius, cy + Math.sin(rad) * radius];
}

function gateCenterAngleDeg(gateIndex: number): number {
  const span = 360 / 64;
  return WHEEL_START_DEG - (gateIndex + 0.5) * span;
}

function lineAngleDeg(gateIndex: number, line: number): number {
  const span = 360 / 64;
  return WHEEL_START_DEG - (gateIndex + (line - 0.5) / 6) * span;
}

function fixingColor(fixing: FixingState, hasOwnLine: boolean): string {
  switch (fixing) {
    case "EXALTED":
      return "#34d399";
    case "DETRIMENT":
      return "#fb7185";
    case "JUXTAPOSED":
      return "#fbbf24";
    case "BASE":
      return hasOwnLine ? "#e2e8f0" : "#94a3b8";
  }
}

export const TwinWheelCanvas: React.FC<TwinWheelCanvasProps> = ({
  frameTraits,
  triggerState,
  selectedGate,
  onSelectGate,
}) => {
  const tmpl = useMemo(() => HdAssetLoader.bodyGraphTemplate(), []);
  const gateIndexMap = useMemo(() => {
    const map = new Map<number, number>();
    tmpl.mandalaGateOrder.forEach((g, idx) => map.set(g, idx));
    return map;
  }, [tmpl.mandalaGateOrder]);

  const gateNameMap = useMemo(() => {
    const map = new Map<number, string>();
    for (const g of tmpl.gateCatalog) map.set(g.gate, g.name);
    return map;
  }, [tmpl.gateCatalog]);

  const size = 340;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.44;
  const innerR = outerR * 0.52;
  const labelR = outerR * 0.44;

  const linesByGate = useMemo(() => {
    const m = new Map<number, TwinTrait[]>();
    for (const t of frameTraits.traits) {
      const list = m.get(t.gate) ?? [];
      list.push(t);
      m.set(t.gate, list);
    }
    return m;
  }, [frameTraits.traits]);

  const ownDots = useMemo(() => {
    const collect = (acts: PlanetaryActivation[], color: string, ringR: number) =>
      acts.map((act, idx) => {
        const gIdx = gateIndexMap.get(act.sub.gate) ?? 0;
        const a = lineAngleDeg(gIdx, act.sub.line);
        const [x, y] = polar(cx, cy, ringR, a);
        return {
          key: `${color}_${act.body}_${idx}`,
          x,
          y,
          color,
          gate: act.sub.gate,
          label: `${PLANET_META[act.body].symbol} G${act.sub.gate}.${act.sub.line}`,
        };
      });
    return [
      ...collect(frameTraits.chart.designActivations, "#f43f5e", outerR * 0.89),
      ...collect(frameTraits.chart.personalityActivations, "#e2e8f0", outerR * 0.94),
      ...collect(frameTraits.company, "#f59e0b", outerR * 0.99),
    ];
  }, [cx, cy, frameTraits, gateIndexMap, outerR]);

  const skyHands = useMemo(() => {
    return frameTraits.sky.map((act, idx) => {
      const gIdx = gateIndexMap.get(act.sub.gate) ?? 0;
      const a = lineAngleDeg(gIdx, act.sub.line);
      const [x1, y1] = polar(cx, cy, innerR * 0.35, a);
      const [x2, y2] = polar(cx, cy, outerR * 1.03, a);
      const [lx, ly] = polar(cx, cy, outerR * 1.08, a);
      return {
        key: `sky_${act.body}_${idx}`,
        x1,
        y1,
        x2,
        y2,
        lx,
        ly,
        gate: act.sub.gate,
        symbol: PLANET_META[act.body].symbol,
        isMoon: act.body === "MOON",
      };
    });
  }, [cx, cy, frameTraits.sky, gateIndexMap, innerR, outerR]);

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[340px] select-none"
        role="img"
        aria-label="384 Twin Trait & Sky Transit Wheel"
      >
        {/* Concentric rings */}
        {[0.25, 0.5, 0.75, 1.0].map((frac) => (
          <circle
            key={frac}
            cx={cx}
            cy={cy}
            r={innerR + (outerR - innerR) * frac}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.14}
            strokeWidth={0.75}
          />
        ))}
        <circle
          cx={cx}
          cy={cy}
          r={innerR}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.25}
          strokeWidth={1}
        />

        {/* 64 Gates & 384 Lines */}
        {tmpl.mandalaGateOrder.map((gate, gIdx) => {
          const isSel = selectedGate === gate;
          const gateTraits = linesByGate.get(gate) ?? [];
          const divAngle = WHEEL_START_DEG - gIdx * (360 / 64);
          const [dx1, dy1] = polar(cx, cy, innerR, divAngle);
          const [dx2, dy2] = polar(cx, cy, outerR, divAngle);
          const midAngle = gateCenterAngleDeg(gIdx);
          const [gx, gy] = polar(cx, cy, labelR, midAngle);

          return (
            <g
              key={gate}
              onClick={() => onSelectGate(gate)}
              className="cursor-pointer"
            >
              <line
                x1={dx1}
                y1={dy1}
                x2={dx2}
                y2={dy2}
                stroke={isSel ? "var(--primary)" : "currentColor"}
                strokeOpacity={isSel ? 0.75 : 0.12}
                strokeWidth={isSel ? 1.3 : 0.6}
              />
              {gateTraits.map((t) => {
                const eff = traitStrengthWithNudge(triggerState, frameTraits.frame, t);
                const reach = innerR + (outerR - innerR) * eff;
                const a = lineAngleDeg(gIdx, t.line);
                const [lx1, ly1] = polar(cx, cy, innerR, a);
                const [lx2, ly2] = polar(cx, cy, reach, a);
                const strokeColor = fixingColor(t.fixing, t.own.line);
                return (
                  <line
                    key={t.gateLine}
                    x1={lx1}
                    y1={ly1}
                    x2={lx2}
                    y2={ly2}
                    stroke={strokeColor}
                    strokeOpacity={eff > 0 ? 0.35 + eff * 0.65 : 0.12}
                    strokeWidth={t.isWoken ? 1.6 : t.own.line ? 1.4 : 0.85}
                    strokeLinecap="round"
                  />
                );
              })}
              <text
                x={gx}
                y={gy}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={isSel ? 7.5 : 6}
                fontWeight={isSel ? 700 : 500}
                fill={isSel ? "var(--primary)" : "var(--muted)"}
                className="font-mono pointer-events-none"
              >
                {gate}
              </text>
              <title>
                Gate {gate}: {gateNameMap.get(gate) ?? ""}
              </title>
            </g>
          );
        })}

        {/* Own + Company Planetary Dots */}
        {ownDots.map((d) => (
          <circle
            key={d.key}
            cx={d.x}
            cy={d.y}
            r={2.5}
            fill={d.color}
            onClick={() => onSelectGate(d.gate)}
            className="cursor-pointer"
          >
            <title>{d.label}</title>
          </circle>
        ))}

        {/* Live Sky Transit Hands */}
        {skyHands.map((h) => (
          <g
            key={h.key}
            onClick={() => onSelectGate(h.gate)}
            className="cursor-pointer"
          >
            <line
              x1={h.x1}
              y1={h.y1}
              x2={h.x2}
              y2={h.y2}
              stroke="#38bdf8"
              strokeOpacity={h.isMoon ? 0.7 : 0.35}
              strokeWidth={h.isMoon ? 1.4 : 0.85}
            />
            <text
              x={h.lx}
              y={h.ly}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={7.5}
              fill="#38bdf8"
              className="font-mono"
            >
              {h.symbol}
            </text>
          </g>
        ))}

        {/* Center badge */}
        <circle
          cx={cx}
          cy={cy}
          r={innerR * 0.34}
          fill="var(--surface-low)"
          stroke="var(--outline)"
          strokeWidth={1}
        />
        <text
          x={cx}
          y={cy - 4}
          textAnchor="middle"
          fontSize={8}
          fontWeight={700}
          fill="var(--ink)"
          className="font-display"
        >
          {frameTraits.carried.length} own
        </text>
        <text
          x={cx}
          y={cy + 7}
          textAnchor="middle"
          fontSize={7}
          fill="#38bdf8"
          className="font-mono"
        >
          +{frameTraits.traits.filter((t) => t.isWoken).length} woken
        </text>
      </svg>

      {/* Compact legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] font-mono text-[var(--muted)]">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#e2e8f0]" /> Personality
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#f43f5e]" /> Design
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#38bdf8]" /> Live Sky
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#34d399]" /> Exalted
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#fb7185]" /> Detriment
        </span>
      </div>
    </div>
  );
};
