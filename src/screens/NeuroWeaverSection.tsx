import React, { useMemo, useState } from "react";
import { Activity, Sparkles } from "lucide-react";
import { NeuroWeaverEngine } from "../engine/neuroWeaverEngine";
import { useAppState } from "../hooks/useAppState";

export const NeuroWeaverSection: React.FC = () => {
  const { activeFrameChart, openInspector } = useAppState();
  const [pulsePhase, setPulsePhase] = useState(1);

  const graph = useMemo(() => {
    if (!activeFrameChart) return null;
    return NeuroWeaverEngine.buildGraph(activeFrameChart);
  }, [activeFrameChart]);

  if (!activeFrameChart || !graph) return null;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
            <Activity className="h-4 w-4 shrink-0" />
            NeuroWeaver Coherence Topology
          </span>
          <p className="mt-1 text-xs text-[var(--muted)] break-words">{graph.somaticPatternNote}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
          <div className="text-left sm:text-right">
            <div className="text-[10px] uppercase text-[var(--muted)]">Coherence Index</div>
            <div className="font-mono text-xl font-bold text-[var(--primary)]">
              {graph.coherenceIndexPct}%
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPulsePhase((p) => (p % 3) + 1)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--on-primary)] cursor-pointer shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" /> Cycle Harmonic ({pulsePhase}/3)
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 flex flex-col items-center">
        <svg viewBox="0 0 420 460" className="w-full max-w-[380px] h-auto select-none">
          {graph.edges.map((e, idx) => {
            const na = graph.nodes.find((n) => n.id === e.from);
            const nb = graph.nodes.find((n) => n.id === e.to);
            if (!na || !nb) return null;
            return (
              <line
                key={`${e.channelId}_${idx}`}
                x1={na.x * 360 + 30}
                y1={na.y * 410 + 25}
                x2={nb.x * 360 + 30}
                y2={nb.y * 410 + 25}
                stroke="var(--primary)"
                strokeWidth={1.5 + e.weight * 2.5}
                strokeOpacity={0.55 + (pulsePhase === 2 ? 0.3 : 0)}
              />
            );
          })}

          {graph.nodes.map((node) => {
            const nx = node.x * 360 + 30;
            const ny = node.y * 410 + 25;
            return (
              <g
                key={node.id}
                className="cursor-pointer"
                onClick={() => openInspector({ kind: "Center", centerId: node.centerId })}
              >
                <circle
                  cx={nx}
                  cy={ny}
                  r={node.defined ? 22 : 16}
                  fill={node.defined ? "var(--primary-container)" : "var(--surface)"}
                  stroke={node.defined ? "var(--primary)" : "var(--outline)"}
                  strokeWidth={node.defined ? 2.4 : 1.2}
                />
                <text
                  x={nx}
                  y={ny + 3}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight={node.defined ? 700 : 500}
                  fill="var(--ink)"
                >
                  {node.label.split(" ")[0]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
