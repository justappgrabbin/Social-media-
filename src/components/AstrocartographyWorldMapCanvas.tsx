import React, { useState } from "react";
import { PLANET_META, type PlanetBodyId } from "../types/models";
import type { AstrologyChartResult } from "../engine/astrologyEngine";
import { EphemerisEngine } from "../engine/ephemerisEngine";
import type { AcgCityLine } from "../engine/hellenisticAndAcgReferenceEngine";

interface AstrocartographyWorldMapCanvasProps {
  chart: AstrologyChartResult;
  cities: AcgCityLine[];
}

function lonToX(lonDeg: number, width = 720): number {
  const norm = ((lonDeg + 180) % 360 + 360) % 360;
  return (norm / 360) * width;
}

function latToY(latDeg: number, height = 340): number {
  const clamped = Math.max(-80, Math.min(80, latDeg));
  return ((90 - clamped) / 180) * height;
}

const CONTINENT_SILHOUETTES = [
  // North America
  "M 82,42 L 155,34 L 225,52 L 240,76 L 200,104 L 185,134 L 160,152 L 142,135 L 116,112 L 96,74 Z",
  // South America
  "M 190,174 L 242,190 L 268,225 L 244,280 L 220,318 L 205,280 L 194,220 Z",
  // Europe + Asia
  "M 335,62 L 420,44 L 540,40 L 650,56 L 674,88 L 620,126 L 566,154 L 512,148 L 468,166 L 434,132 L 392,126 L 348,110 Z",
  // Africa
  "M 342,136 L 418,136 L 456,174 L 442,240 L 406,276 L 382,250 L 368,204 L 336,174 Z",
  // Australia
  "M 578,220 L 642,216 L 664,252 L 628,278 L 584,264 Z",
];

const KEY_BODIES: Array<{ body: PlanetBodyId; color: string }> = [
  { body: "SUN", color: "#facc15" },
  { body: "MOON", color: "#93c5fd" },
  { body: "VENUS", color: "#34d399" },
  { body: "MARS", color: "#f87171" },
  { body: "JUPITER", color: "#c084fc" },
];

export const AstrocartographyWorldMapCanvas: React.FC<AstrocartographyWorldMapCanvasProps> = ({
  chart,
  cities,
}) => {
  const [selectedCity, setSelectedCity] = useState<AcgCityLine | null>(cities[0] ?? null);

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-2xl border border-[var(--divider)] bg-[var(--canvas)] p-2">
        <svg viewBox="0 0 720 340" className="w-full h-auto select-none">
          {/* Latitude / Longitude Graticule */}
          {[-60, -30, 0, 30, 60].map((lat) => (
            <line
              key={lat}
              x1={0}
              y1={latToY(lat)}
              x2={720}
              y2={latToY(lat)}
              stroke="var(--divider)"
              strokeDasharray={lat === 0 ? undefined : "3 4"}
              strokeWidth={lat === 0 ? 1 : 0.6}
            />
          ))}
          {[-120, -60, 0, 60, 120].map((lon) => (
            <line
              key={lon}
              x1={lonToX(lon)}
              y1={0}
              x2={lonToX(lon)}
              y2={340}
              stroke="var(--divider)"
              strokeDasharray="3 4"
              strokeWidth={0.6}
            />
          ))}

          {/* Stylized World Continent Outlines */}
          {CONTINENT_SILHOUETTES.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="var(--surface)"
              stroke="var(--outline)"
              strokeWidth={1}
              fillOpacity={0.85}
            />
          ))}

          {/* Vertical MC / IC Planetary Meridians */}
          {KEY_BODIES.map(({ body, color }) => {
            const pl = chart.placements.find((p) => p.body === body);
            if (!pl) return null;
            const shifted = EphemerisEngine.normDeg(pl.longitudeDeg - chart.midheavenDeg);
            const mcLon = shifted > 180 ? shifted - 360 : shifted;
            const icLon = mcLon > 0 ? mcLon - 180 : mcLon + 180;
            const xMc = lonToX(mcLon);
            const xIc = lonToX(icLon);
            return (
              <g key={body}>
                <line x1={xMc} y1={0} x2={xMc} y2={340} stroke={color} strokeWidth={1.6} strokeOpacity={0.85} />
                <text x={xMc + 4} y={14} fontSize="9" fontFamily="JetBrains Mono, monospace" fill={color}>
                  {PLANET_META[body].symbol} MC
                </text>
                <line
                  x1={xIc}
                  y1={0}
                  x2={xIc}
                  y2={340}
                  stroke={color}
                  strokeWidth={1.2}
                  strokeOpacity={0.5}
                  strokeDasharray="4 3"
                />
                <text x={xIc + 4} y={332} fontSize="9" fontFamily="JetBrains Mono, monospace" fill={color} opacity={0.75}>
                  {PLANET_META[body].symbol} IC
                </text>
              </g>
            );
          })}

          {/* Major City Pins */}
          {cities.map((c) => {
            const cx = lonToX(c.lonDeg);
            const cy = latToY(c.latDeg);
            const active = selectedCity?.city === c.city;
            return (
              <g
                key={c.city}
                className="cursor-pointer"
                onClick={() => setSelectedCity(c)}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={active ? 6.5 : 4.5}
                  fill={active ? "var(--primary)" : "var(--secondary)"}
                  stroke="var(--canvas)"
                  strokeWidth={1.5}
                />
                <text
                  x={cx + 7}
                  y={cy + 3}
                  fontSize="9"
                  fill={active ? "var(--ink)" : "var(--muted)"}
                  fontWeight={active ? 700 : 500}
                >
                  {c.city}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {selectedCity && (
        <div className="rounded-xl border border-[var(--outline)] bg-[var(--surface-low)] p-3.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-sm text-[var(--ink)]">{selectedCity.city}</span>
            <span className="font-mono text-[var(--primary)]">
              {selectedCity.closestLine} ({selectedCity.distanceDeg.toFixed(1)}°)
            </span>
          </div>
          <p className="mt-1 text-[var(--muted)]">{selectedCity.interpretation}</p>
        </div>
      )}
    </div>
  );
};
