import React, { useMemo, useState } from "react";
import { PLANET_META } from "../types/models";
import { ASPECT_META, type AspectPair, type AstrologyChartResult } from "../engine/astrologyEngine";

interface AspectGridCanvasProps {
  chart: AstrologyChartResult;
}

export const AspectGridCanvas: React.FC<AspectGridCanvasProps> = ({ chart }) => {
  const [selectedAspect, setSelectedAspect] = useState<AspectPair | null>(null);

  const bodies = useMemo(
    () =>
      chart.placements
        .filter((p) => p.body !== "EARTH" && p.body !== "SOUTH_NODE")
        .map((p) => p.body),
    [chart]
  );

  const pairMap = useMemo(() => {
    const map = new Map<string, AspectPair>();
    for (const a of chart.aspects) {
      map.set(`${a.bodyA}_${a.bodyB}`, a);
      map.set(`${a.bodyB}_${a.bodyA}`, a);
    }
    return map;
  }, [chart.aspects]);

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto max-w-full pb-1">
        <table className="border-collapse text-center font-mono text-[10px] sm:text-xs mx-auto">
          <tbody>
            {bodies.map((rowBody, rIdx) => (
              <tr key={rowBody}>
                {bodies.slice(0, rIdx + 1).map((colBody, cIdx) => {
                  if (cIdx === rIdx) {
                    return (
                      <td
                        key={colBody}
                        className="h-6 w-6 sm:h-8 sm:w-8 border border-[var(--divider)] bg-[var(--surface)] font-semibold text-[var(--primary)]"
                        title={PLANET_META[rowBody].displayName}
                      >
                        {PLANET_META[rowBody].symbol}
                      </td>
                    );
                  }
                  const asp = pairMap.get(`${rowBody}_${colBody}`);
                  return (
                    <td
                      key={colBody}
                      onClick={() => asp && setSelectedAspect(asp)}
                      className={`h-6 w-6 sm:h-8 sm:w-8 border border-[var(--divider)] transition ${
                        asp
                          ? "cursor-pointer bg-[var(--surface-low)] hover:bg-[var(--primary-container)] text-[var(--ink)] font-semibold"
                          : "bg-transparent text-transparent"
                      }`}
                      title={
                        asp
                          ? `${PLANET_META[asp.bodyA].displayName} ${ASPECT_META[asp.aspect].label} ${PLANET_META[asp.bodyB].displayName} (${asp.orbDeg.toFixed(1)}°)`
                          : undefined
                      }
                    >
                      {asp ? ASPECT_META[asp.aspect].symbol : ""}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedAspect && (
        <div className="rounded-xl border border-[var(--primary)]/40 bg-[var(--surface-low)] px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 break-words">
            <span className="font-semibold text-[var(--primary)]">
              {PLANET_META[selectedAspect.bodyA].symbol} {PLANET_META[selectedAspect.bodyA].displayName}{" "}
              {ASPECT_META[selectedAspect.aspect].symbol} {ASPECT_META[selectedAspect.aspect].label}{" "}
              {PLANET_META[selectedAspect.bodyB].symbol} {PLANET_META[selectedAspect.bodyB].displayName}
            </span>
            <span className="ml-2 font-mono text-[var(--muted)]">
              Orb {selectedAspect.orbDeg.toFixed(2)}° · {selectedAspect.applying ? "Applying" : "Separating"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedAspect(null)}
            className="text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
};
