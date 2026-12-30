import React, { useMemo, useState } from "react";
import { PLANET_META, type PlanetBodyId } from "../types/models";
import {
  ASPECT_META,
  AstrologyEngine,
  type AstrologyChartResult,
  type MajorAspectKind,
} from "../engine/astrologyEngine";
import { GeneticCodonCatalog } from "../engine/geneticCodonCatalog";
import { HdAssetLoader } from "../engine/hdAssetLoader";
import type { CalculatedChart, CelestialPlacement } from "../engine/hdModels";
import { useAppState } from "../hooks/useAppState";

const ZODIAC_GLYPHS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
const ZODIAC_NAMES = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

const MANDALA_START_DEG = 302.0; // Gate 41 starts at 2°00' Aquarius (302°)

function polarToXy(cx: number, cy: number, r: number, angleDeg: number): [number, number] {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function eclipticToCanvasAngle(lonDeg: number, ascendantDeg = 0): number {
  // Orient Ascendant at 9 o'clock (270° CSS / 180° left) or standard zodiac wheel
  return (180 - (lonDeg - ascendantDeg) + 720) % 360;
}

interface RaveMandalaCanvasProps {
  chart: CalculatedChart;
  transitGates?: Set<number>;
}

export const RaveMandalaCanvas: React.FC<RaveMandalaCanvasProps> = ({ chart, transitGates }) => {
  const { openInspector } = useAppState();
  const [ringMode, setRingMode] = useState<"STANDARD" | "CODON_GODHEAD">("STANDARD");
  const [showStarsOnWheel, setShowStarsOnWheel] = useState(true);
  const [showAsteroidsOnWheel, setShowAsteroidsOnWheel] = useState(true);
  const [hoveredGate, setHoveredGate] = useState<number | null>(null);

  const tmpl = useMemo(() => HdAssetLoader.bodyGraphTemplate(), []);
  const order = tmpl.mandalaGateOrder;
  const cx = 260;
  const cy = 260;

  const keyAsteroids = useMemo(
    () =>
      chart.asteroidPersonality.filter((a) =>
        ["CHIRON", "CERES", "PALLAS", "JUNO", "VESTA", "ERIS", "PSYCHE", "SEDNA", "BML_MEAN"].includes(a.id)
      ),
    [chart.asteroidPersonality]
  );

  const highlightedStars = useMemo(
    () =>
      chart.fixedStarsPersonality.filter(
        (s) => s.conjunctions.length > 0 || s.groupKey === "ROYAL_PERSIA" || s.groupKey === "GALACTIC_ANCHOR"
      ),
    [chart.fixedStarsPersonality]
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--muted)]">
          64-Gate Rave Mandala · Anchor 302° ♒ (Gate 41)
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setShowAsteroidsOnWheel((v) => !v)}
            className={`rounded-lg border px-2.5 py-1 text-xs cursor-pointer ${
              showAsteroidsOnWheel
                ? "border-[var(--secondary)] bg-[var(--surface)] text-[var(--secondary)] font-semibold"
                : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]"
            }`}
          >
            ⚷ Asteroids ({keyAsteroids.length})
          </button>
          <button
            type="button"
            onClick={() => setShowStarsOnWheel((v) => !v)}
            className={`rounded-lg border px-2.5 py-1 text-xs cursor-pointer ${
              showStarsOnWheel
                ? "border-amber-400/60 bg-[var(--surface)] text-amber-300 font-semibold"
                : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]"
            }`}
          >
            ★ Big Stars ({highlightedStars.length})
          </button>
          {(
            [
              ["STANDARD", "Zodiac & Signs"],
              ["CODON_GODHEAD", "Codon & Godhead"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setRingMode(id)}
              className={`rounded-lg border px-2.5 py-1 text-xs cursor-pointer ${
                ringMode === id
                  ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                  : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 520 520" className="w-full max-w-[460px] h-auto select-none">
          {/* Outer 12 Zodiac Sign Sectors */}
          {ZODIAC_GLYPHS.map((glyph, idx) => {
            const startLon = idx * 30;
            const endLon = startLon + 30;
            const a1 = eclipticToCanvasAngle(startLon, 0);
            const a2 = eclipticToCanvasAngle(endLon, 0);
            const [x1, y1] = polarToXy(cx, cy, 246, a1);
            const [x2, y2] = polarToXy(cx, cy, 212, a1);
            const midA = eclipticToCanvasAngle(startLon + 15, 0);
            const [gx, gy] = polarToXy(cx, cy, 229, midA);

            return (
              <g key={idx}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--outline)" strokeWidth={1} />
                <text
                  x={gx}
                  y={gy + 4}
                  textAnchor="middle"
                  fontSize="13"
                  fill="var(--primary)"
                  opacity={0.9}
                >
                  {glyph}
                </text>
                <title>{ZODIAC_NAMES[idx]}</title>
              </g>
            );
          })}

          <circle cx={cx} cy={cy} r={246} fill="none" stroke="var(--outline)" strokeWidth={1.2} />
          <circle cx={cx} cy={cy} r={212} fill="none" stroke="var(--outline)" strokeWidth={1.2} />
          <circle cx={cx} cy={cy} r={144} fill="none" stroke="var(--divider)" strokeWidth={1} />

          {/* 64 Gates around the Mandala */}
          {order.map((gateNum, idx) => {
            const startLon = (MANDALA_START_DEG + idx * 5.625) % 360;
            const midLon = (startLon + 2.8125) % 360;
            const aStart = eclipticToCanvasAngle(startLon, 0);
            const aMid = eclipticToCanvasAngle(midLon, 0);

            const [sx1, sy1] = polarToXy(cx, cy, 212, aStart);
            const [sx2, sy2] = polarToXy(cx, cy, 144, aStart);
            const [tx, ty] = polarToXy(cx, cy, 182, aMid);
            const [cxDot, cyDot] = polarToXy(cx, cy, 157, aMid);

            const isP = chart.personalityGates.has(gateNum);
            const isD = chart.designGates.has(gateNum);
            const isTransit = transitGates?.has(gateNum) ?? false;
            const isHover = hoveredGate === gateNum;

            return (
              <g
                key={gateNum}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredGate(gateNum)}
                onMouseLeave={() => setHoveredGate(null)}
                onClick={() => openInspector({ kind: "RawGate", gateNumber: gateNum })}
              >
                <line x1={sx1} y1={sy1} x2={sx2} y2={sy2} stroke="var(--divider)" strokeWidth={0.7} />
                {(isP || isD) && (
                  <circle
                    cx={tx}
                    cy={ty}
                    r={isHover ? 12 : 9.5}
                    fill={isP && isD ? "var(--primary)" : isP ? "var(--personality-accent)" : "var(--design-accent)"}
                    fillOpacity={0.28}
                    stroke={isP ? "var(--personality-accent)" : "var(--design-accent)"}
                    strokeWidth={1.2}
                  />
                )}
                <text
                  x={tx}
                  y={ty + 3}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight={isP || isD ? 700 : 500}
                  fill={isP || isD ? "var(--ink)" : "var(--muted)"}
                >
                  {gateNum}
                </text>
                {isTransit && (
                  <circle cx={cxDot} cy={cyDot} r={3.2} fill="var(--secondary)" />
                )}
              </g>
            );
          })}

          {/* Planetary dots along inner ring */}
          {chart.personalityActivations.map((act) => {
            const ang = eclipticToCanvasAngle(act.longitudeDeg, 0);
            const [px, py] = polarToXy(cx, cy, 126, ang);
            return (
              <g
                key={`P_${act.body}`}
                className="cursor-pointer"
                onClick={() => openInspector({ kind: "Activation", sideLabel: "Personality", activation: act })}
              >
                <circle cx={px} cy={py} r={8} fill="var(--surface)" stroke="var(--personality-accent)" strokeWidth={1.2} />
                <text x={px} y={py + 3} textAnchor="middle" fontSize="9" fill="var(--personality-accent)">
                  {PLANET_META[act.body].symbol}
                </text>
                <title>{`Personality ${PLANET_META[act.body].displayName}: Gate ${act.sub.gate}.${act.sub.line}`}</title>
              </g>
            );
          })}

          {chart.designActivations.map((act) => {
            const ang = eclipticToCanvasAngle(act.longitudeDeg, 0);
            const [px, py] = polarToXy(cx, cy, 102, ang);
            return (
              <g
                key={`D_${act.body}`}
                className="cursor-pointer"
                onClick={() => openInspector({ kind: "Activation", sideLabel: "Design", activation: act })}
              >
                <circle cx={px} cy={py} r={8} fill="var(--surface)" stroke="var(--design-accent)" strokeWidth={1.2} />
                <text x={px} y={py + 3} textAnchor="middle" fontSize="9" fill="var(--design-accent)">
                  {PLANET_META[act.body].symbol}
                </text>
                <title>{`Design ${PLANET_META[act.body].displayName}: Gate ${act.sub.gate}.${act.sub.line}`}</title>
              </g>
            );
          })}

          {/* Asteroid Markers around Ring (r=166) */}
          {showAsteroidsOnWheel &&
            keyAsteroids.map((ast) => {
              const ang = eclipticToCanvasAngle(ast.longitudeDeg, 0);
              const [ax, ay] = polarToXy(cx, cy, 166, ang);
              return (
                <g
                  key={`ast_${ast.id}`}
                  className="cursor-pointer"
                  onClick={() => openInspector({ kind: "Celestial", item: ast, sideLabel: "Personality" })}
                >
                  <circle cx={ax} cy={ay} r={6.5} fill="var(--card)" stroke="var(--secondary)" strokeWidth={1} />
                  <text x={ax} y={ay + 2.8} textAnchor="middle" fontSize="7.5" fill="var(--secondary)">
                    {ast.symbol}
                  </text>
                  <title>{`${ast.name} (${ast.zodiacFormatted}) · Gate ${ast.sub.gate}.${ast.sub.line}`}</title>
                </g>
              );
            })}

          {/* Fixed Star Markers on Outer Boundary (r=252) */}
          {showStarsOnWheel &&
            highlightedStars.map((star) => {
              const ang = eclipticToCanvasAngle(star.longitudeDeg, 0);
              const [sx, sy] = polarToXy(cx, cy, 204, ang);
              return (
                <g
                  key={`star_${star.id}`}
                  className="cursor-pointer"
                  onClick={() => openInspector({ kind: "Celestial", item: star, sideLabel: "Fixed Star" })}
                >
                  <circle cx={sx} cy={sy} r={6.5} fill="var(--canvas)" stroke="#fbbf24" strokeWidth={1.1} />
                  <text x={sx} y={sy + 2.8} textAnchor="middle" fontSize="7.5" fill="#fbbf24">
                    ★
                  </text>
                  <title>{`★ ${star.name} (${star.zodiacFormatted}) · Gate ${star.sub.gate}.${star.sub.line}`}</title>
                </g>
              );
            })}

          {/* Center readout */}
          <circle cx={cx} cy={cy} r={80} fill="var(--canvas)" stroke="var(--outline)" strokeWidth={1} />
          <text x={cx} y={cy - 10} textAnchor="middle" fontSize="11" fill="var(--primary)" fontWeight={600}>
            {hoveredGate ? `Gate ${hoveredGate}` : chart.hdType.name}
          </text>
          <text x={cx} y={cy + 8} textAnchor="middle" fontSize="10" fill="var(--muted)" fontFamily="JetBrains Mono, monospace">
            {hoveredGate
              ? ringMode === "CODON_GODHEAD"
                ? GeneticCodonCatalog.forGate(hoveredGate).codonRingName
                : GeneticCodonCatalog.forGate(hoveredGate).aminoAcid
              : `${chart.profile.code} · ${chart.authority.name.split(" ")[0]}`}
          </text>
          <text x={cx} y={cy + 25} textAnchor="middle" fontSize="9" fill="var(--secondary)">
            {hoveredGate ? GeneticCodonCatalog.godheadForGate(hoveredGate).name : "Tap any gate"}
          </text>
        </svg>
      </div>
    </div>
  );
};

interface InteractiveAstrologyWheelCanvasProps {
  astroChart: AstrologyChartResult;
  transitChart?: AstrologyChartResult | null;
  onSelectPlanet?: (body: PlanetBodyId) => void;
  onSelectCelestial?: (item: CelestialPlacement) => void;
}

const ASPECT_COLORS: Record<MajorAspectKind, string> = {
  CONJUNCTION: "#facc15",
  SEXTILE: "#38bdf8",
  SQUARE: "#f87171",
  TRINE: "#34d399",
  OPPOSITION: "#fb7185",
};

export const InteractiveAstrologyWheelCanvas: React.FC<InteractiveAstrologyWheelCanvasProps> = ({
  astroChart,
  transitChart,
  onSelectPlanet,
  onSelectCelestial,
}) => {
  const [showStars, setShowStars] = useState(true);
  const [showAsteroids, setShowAsteroids] = useState(true);
  const cx = 250;
  const cy = 250;
  const asc = astroChart.ascendantDeg;

  const lonMap = useMemo(() => {
    const m = new Map<PlanetBodyId, number>();
    for (const p of astroChart.placements) m.set(p.body, p.longitudeDeg);
    return m;
  }, [astroChart]);

  const keyAsteroids = useMemo(
    () =>
      astroChart.asteroidPlacements.filter((a) =>
        ["CHIRON", "CERES", "PALLAS", "JUNO", "VESTA", "ERIS", "PSYCHE", "BML_MEAN"].includes(a.id)
      ),
    [astroChart.asteroidPlacements]
  );

  const keyStars = useMemo(
    () =>
      astroChart.fixedStarPlacements.filter(
        (s) => s.conjunctions.length > 0 || s.groupKey === "ROYAL_PERSIA" || s.groupKey === "GALACTIC_ANCHOR"
      ),
    [astroChart.fixedStarPlacements]
  );

  return (
    <div className="flex flex-col items-center space-y-2">
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() => setShowAsteroids((v) => !v)}
          className={`rounded-lg border px-2.5 py-1 text-[11px] cursor-pointer ${
            showAsteroids
              ? "border-[var(--secondary)] bg-[var(--surface)] text-[var(--secondary)] font-semibold"
              : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]"
          }`}
        >
          ⚷ Asteroids ({keyAsteroids.length})
        </button>
        <button
          type="button"
          onClick={() => setShowStars((v) => !v)}
          className={`rounded-lg border px-2.5 py-1 text-[11px] cursor-pointer ${
            showStars
              ? "border-amber-400/60 bg-[var(--surface)] text-amber-300 font-semibold"
              : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]"
          }`}
        >
          ★ Big Stars ({keyStars.length})
        </button>
      </div>
      <svg viewBox="0 0 500 500" className="w-full max-w-[440px] h-auto select-none">
        {/* Outer zodiac signs rotated relative to Ascendant */}
        {ZODIAC_GLYPHS.map((glyph, idx) => {
          const aLine = eclipticToCanvasAngle(idx * 30, asc);
          const aMid = eclipticToCanvasAngle(idx * 30 + 15, asc);
          const [x1, y1] = polarToXy(cx, cy, 238, aLine);
          const [x2, y2] = polarToXy(cx, cy, 206, aLine);
          const [gx, gy] = polarToXy(cx, cy, 222, aMid);
          return (
            <g key={idx}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--outline)" strokeWidth={1} />
              <text x={gx} y={gy + 4} textAnchor="middle" fontSize="13" fill="var(--primary)">
                {glyph}
              </text>
            </g>
          );
        })}

        <circle cx={cx} cy={cy} r={238} fill="none" stroke="var(--outline)" strokeWidth={1.2} />
        <circle cx={cx} cy={cy} r={206} fill="none" stroke="var(--outline)" strokeWidth={1.2} />
        <circle cx={cx} cy={cy} r={145} fill="none" stroke="var(--divider)" strokeWidth={1} />

        {/* 12 House Cusps */}
        {astroChart.houseCusps.map((cusp, i) => {
          const ang = eclipticToCanvasAngle(cusp, asc);
          const [x1, y1] = polarToXy(cx, cy, 206, ang);
          const [x2, y2] = polarToXy(cx, cy, 118, ang);
          const next = astroChart.houseCusps[(i + 1) % 12];
          const midLon = (cusp + ((((next - cusp) % 360) + 360) % 360) / 2) % 360;
          const [hx, hy] = polarToXy(cx, cy, 132, eclipticToCanvasAngle(midLon, asc));
          const isAxis = i === 0 || i === 3 || i === 6 || i === 9;
          return (
            <g key={i}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isAxis ? "var(--primary)" : "var(--divider)"}
                strokeWidth={isAxis ? 1.5 : 0.8}
              />
              <text x={hx} y={hy + 3} textAnchor="middle" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="var(--muted)">
                {i + 1}
              </text>
            </g>
          );
        })}

        {/* Aspect Chords */}
        {astroChart.aspects.slice(0, 28).map((asp, i) => {
          const la = lonMap.get(asp.bodyA);
          const lb = lonMap.get(asp.bodyB);
          if (la === undefined || lb === undefined) return null;
          const [x1, y1] = polarToXy(cx, cy, 118, eclipticToCanvasAngle(la, asc));
          const [x2, y2] = polarToXy(cx, cy, 118, eclipticToCanvasAngle(lb, asc));
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={ASPECT_COLORS[asp.aspect]}
              strokeOpacity={0.55}
              strokeWidth={asp.orbDeg < 2 ? 1.6 : 0.9}
              strokeDasharray={asp.aspect === "SEXTILE" ? "3 3" : undefined}
            >
              <title>{`${PLANET_META[asp.bodyA].displayName} ${ASPECT_META[asp.aspect].symbol} ${PLANET_META[asp.bodyB].displayName} (${asp.orbDeg.toFixed(1)}°)`}</title>
            </line>
          );
        })}

        {/* Natal Placements */}
        {astroChart.placements.map((pl) => {
          const ang = eclipticToCanvasAngle(pl.longitudeDeg, asc);
          const [px, py] = polarToXy(cx, cy, 178, ang);
          return (
            <g
              key={pl.body}
              className="cursor-pointer"
              onClick={() => onSelectPlanet?.(pl.body)}
            >
              <circle cx={px} cy={py} r={10} fill="var(--card)" stroke="var(--primary)" strokeWidth={1.3} />
              <text x={px} y={py + 3.5} textAnchor="middle" fontSize="10" fill="var(--ink)">
                {PLANET_META[pl.body].symbol}
              </text>
              <title>{`${PLANET_META[pl.body].displayName} ${pl.zodiacFormatted} (House ${pl.houseNumber})${pl.isRetrograde ? " Rx" : ""}`}</title>
            </g>
          );
        })}

        {/* Asteroid Ring */}
        {showAsteroids &&
          keyAsteroids.map((ast) => {
            const ang = eclipticToCanvasAngle(ast.longitudeDeg, asc);
            const [ax, ay] = polarToXy(cx, cy, 158, ang);
            return (
              <g
                key={`n_ast_${ast.id}`}
                className="cursor-pointer"
                onClick={() => onSelectCelestial?.(ast)}
              >
                <circle cx={ax} cy={ay} r={7} fill="var(--surface)" stroke="var(--secondary)" strokeWidth={1} />
                <text x={ax} y={ay + 2.8} textAnchor="middle" fontSize="8" fill="var(--secondary)">
                  {ast.symbol}
                </text>
                <title>{`${ast.name} (${ast.zodiacFormatted}, H${ast.houseNumber ?? "?"}) · Gate ${ast.sub.gate}.${ast.sub.line}`}</title>
              </g>
            );
          })}

        {/* Fixed Stars Ring */}
        {showStars &&
          keyStars.map((star) => {
            const ang = eclipticToCanvasAngle(star.longitudeDeg, asc);
            const [sx, sy] = polarToXy(cx, cy, 200, ang);
            return (
              <g
                key={`n_star_${star.id}`}
                className="cursor-pointer"
                onClick={() => onSelectCelestial?.(star)}
              >
                <circle cx={sx} cy={sy} r={6.5} fill="var(--canvas)" stroke="#fbbf24" strokeWidth={1} />
                <text x={sx} y={sy + 2.8} textAnchor="middle" fontSize="8" fill="#fbbf24">
                  ★
                </text>
                <title>{`★ ${star.name} (${star.zodiacFormatted}) · Gate ${star.sub.gate}.${star.sub.line}`}</title>
              </g>
            );
          })}

        {/* Optional Outer Transit Ring Placements */}
        {transitChart?.placements.map((pl) => {
          if (pl.body === "EARTH" || pl.body === "SOUTH_NODE") return null;
          const ang = eclipticToCanvasAngle(pl.longitudeDeg, asc);
          const [px, py] = polarToXy(cx, cy, 196, ang);
          return (
            <g key={`tr_${pl.body}`}>
              <circle cx={px} cy={py} r={7} fill="var(--surface)" stroke="var(--secondary)" strokeWidth={1} />
              <text x={px} y={py + 3} textAnchor="middle" fontSize="8" fill="var(--secondary)">
                {PLANET_META[pl.body].symbol}
              </text>
              <title>{`Transit ${PLANET_META[pl.body].displayName}: ${pl.zodiacFormatted}`}</title>
            </g>
          );
        })}

        <circle cx={cx} cy={cy} r={24} fill="var(--canvas)" stroke="var(--divider)" />
        <text x={cx} y={cy + 3} textAnchor="middle" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="var(--primary)">
          ASC
        </text>
      </svg>
    </div>
  );
};
