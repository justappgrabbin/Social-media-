import React, { useMemo, useState } from "react";
import { CENTER_META, PLANET_META, type CenterId } from "../types/models";
import type { CalculatedChart } from "../engine/hdModels";
import { HdAssetLoader } from "../engine/hdAssetLoader";
import { useAppState } from "../hooks/useAppState";

type LayerFilter = "ALL" | "PERSONALITY" | "DESIGN" | "INDIVIDUAL" | "TRIBAL" | "COLLECTIVE";

const CENTER_TO_SVG_KEY: Record<CenterId, string> = {
  HEAD: "Head",
  AJNA: "Ajna",
  THROAT: "Throat",
  G: "G",
  EGO: "Ego",
  SPLEEN: "Spleen",
  SOLAR_PLEXUS: "SolarPlexus",
  SACRAL: "Sacral",
  ROOT: "Root",
};

const DEFINED_CENTER_COLOR: Record<CenterId, string> = {
  HEAD: "#eab308",
  AJNA: "#10b981",
  THROAT: "#b47b44",
  G: "#facc15",
  EGO: "#ef4444",
  SPLEEN: "#b8860b",
  SOLAR_PLEXUS: "#c26d3a",
  SACRAL: "#dc2626",
  ROOT: "#8d6e63",
};

interface BodyGraphCanvasProps {
  chart: CalculatedChart;
  compact?: boolean;
}

export const BodyGraphCanvas: React.FC<BodyGraphCanvasProps> = ({ chart, compact = false }) => {
  const { openInspector } = useAppState();
  const [filter, setFilter] = useState<LayerFilter>("ALL");
  const [showCelestials, setShowCelestials] = useState(true);
  const [celestialSide, setCelestialSide] = useState<"Personality" | "Design">("Personality");

  const tmpl = useMemo(() => HdAssetLoader.bodyGraphTemplate(), []);

  const { visiblePersonalityGates, visibleDesignGates, activeChannelIds } = useMemo(() => {
    const circuitGateSet = new Set<number>();
    if (filter === "INDIVIDUAL" || filter === "TRIBAL" || filter === "COLLECTIVE") {
      for (const ch of chart.definedChannels) {
        if (ch.circuit.toUpperCase() === filter) {
          circuitGateSet.add(ch.spec.gateA);
          circuitGateSet.add(ch.spec.gateB);
        }
      }
    }

    const pGates = new Set<number>();
    const dGates = new Set<number>();

    for (const g of chart.personalityGates) {
      if (filter === "DESIGN") continue;
      if (circuitGateSet.size > 0 && !circuitGateSet.has(g)) continue;
      pGates.add(g);
    }
    for (const g of chart.designGates) {
      if (filter === "PERSONALITY") continue;
      if (circuitGateSet.size > 0 && !circuitGateSet.has(g)) continue;
      dGates.add(g);
    }

    const chanIds = new Set<string>();
    for (const ch of chart.definedChannels) {
      if (filter === "PERSONALITY" && !(pGates.has(ch.spec.gateA) && pGates.has(ch.spec.gateB))) continue;
      if (filter === "DESIGN" && !(dGates.has(ch.spec.gateA) && dGates.has(ch.spec.gateB))) continue;
      if (
        (filter === "INDIVIDUAL" || filter === "TRIBAL" || filter === "COLLECTIVE") &&
        ch.circuit.toUpperCase() !== filter
      ) {
        continue;
      }
      chanIds.add(ch.id);
    }

    return {
      visiblePersonalityGates: pGates,
      visibleDesignGates: dGates,
      activeChannelIds: chanIds,
    };
  }, [chart, filter]);

  const handleGateClick = (gateNum: number) => {
    const summary = chart.activatedGateSummaries.find((s) => s.gate === gateNum);
    if (summary) openInspector({ kind: "Gate", gate: summary });
    else openInspector({ kind: "RawGate", gateNumber: gateNum });
  };

  const handleCenterClick = (centerId: CenterId) => {
    openInspector({ kind: "Center", centerId });
  };

  const connect10Active = visiblePersonalityGates.has(10) || visibleDesignGates.has(10);
  const connect34Active = visiblePersonalityGates.has(34) || visibleDesignGates.has(34);
  const spanActive = connect10Active || connect34Active || visiblePersonalityGates.has(57) || visibleDesignGates.has(57) || visiblePersonalityGates.has(20) || visibleDesignGates.has(20);

  return (
    <div className="space-y-3">
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex w-full sm:w-auto gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5 sm:pb-0">
            {(
              [
                ["ALL", "All Layers"],
                ["PERSONALITY", "Personality"],
                ["DESIGN", "Design"],
                ["INDIVIDUAL", "Individual"],
                ["TRIBAL", "Tribal"],
                ["COLLECTIVE", "Collective"],
              ] as [LayerFilter, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                  filter === id
                    ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)]"
                    : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-[11px] text-[var(--muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--personality-accent)]" />
              Personality
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--design-accent)]" />
              Design
            </span>
          </div>
        </div>
      )}

      {/* Main Responsive BodyGraph Canvas with flanking Design & Personality Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-[175px_1fr_175px] gap-3 items-start">
        {/* Left column: Design (Unconscious) */}
        {!compact && (
          <div className="order-2 lg:order-1 rounded-2xl border border-[var(--divider)] bg-[var(--surface-low)] p-2.5">
            <div className="mb-2 flex items-center justify-between border-b border-[var(--divider)] pb-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--design-accent)]">
                Design (-88°)
              </span>
              <span className="font-mono text-[10px] text-[var(--muted)]">Body</span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-1">
              {chart.designActivations.map((act) => (
                <button
                  key={act.body}
                  type="button"
                  onClick={() => openInspector({ kind: "Activation", sideLabel: "Design", activation: act })}
                  className="flex min-w-0 items-center justify-between gap-1 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-[var(--surface)] transition cursor-pointer"
                >
                  <span className="flex min-w-0 flex-1 items-center gap-1.5 text-[var(--muted)]">
                    <span className="shrink-0 text-[var(--design-accent)]">{PLANET_META[act.body].symbol}</span>
                    <span className="truncate">{PLANET_META[act.body].displayName}</span>
                  </span>
                  <span className="shrink-0 font-mono font-semibold text-[var(--design-accent)]">
                    {act.sub.gate}.{act.sub.line}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Center SVG BodyGraph */}
        <div className="order-1 lg:order-2 flex min-w-0 flex-col items-center rounded-2xl border border-[var(--divider)] bg-[var(--surface-low)] p-2.5 sm:p-3">
          {/* 4 Variable Arrows Bar */}
          <div className="mb-2 grid w-full max-w-md grid-cols-2 sm:grid-cols-4 gap-1.5">
            {[chart.variables.topLeftDigestive, chart.variables.bottomLeftEnvironment, chart.variables.topRightAwareness, chart.variables.bottomRightPerspective].map((v) => (
              <button
                key={v.shortCode}
                type="button"
                onClick={() => openInspector({ kind: "Variable", shortCode: v.shortCode })}
                className="flex min-w-0 items-center justify-between gap-1 rounded-lg border border-[var(--divider)] bg-[var(--surface)] px-2 py-1.5 text-[11px] hover:border-[var(--primary)] cursor-pointer"
                title={v.title}
              >
                <span className="truncate text-[var(--muted)]">{v.shortCode}</span>
                <span className="shrink-0 font-mono font-semibold text-[var(--primary)]">
                  {v.orientation === "Left" ? "◀" : "▶"} C{v.colorNumber}
                </span>
              </button>
            ))}
          </div>

          <svg
            viewBox={`0 0 ${tmpl.viewBoxWidth} ${tmpl.viewBoxHeight}`}
            className="w-full max-w-[460px] h-auto select-none"
            role="img"
            aria-label="Interactive Human Design BodyGraph"
          >
            <defs>
              <pattern
                id="hd-pd-stripe"
                width="16"
                height="16"
                patternTransform="rotate(45 0 0)"
                patternUnits="userSpaceOnUse"
              >
                <rect width="8" height="16" fill="var(--personality-accent)" />
                <rect x="8" width="8" height="16" fill="var(--design-accent)" />
              </pattern>
            </defs>

            {/* Gate half-channels */}
            {Object.entries(tmpl.gatePaths).map(([key, d]) => {
              if (!key.startsWith("Gate")) return null;
              const match = key.match(/^Gate(\d+)$/);
              if (!match) return null;
              const gateNum = Number(match[1]);
              const isP = visiblePersonalityGates.has(gateNum);
              const isD = visibleDesignGates.has(gateNum);

              let fill = "rgba(148, 163, 184, 0.16)";
              if (isP && isD) fill = "url(#hd-pd-stripe)";
              else if (isP) fill = "var(--personality-accent)";
              else if (isD) fill = "var(--design-accent)";

              return (
                <path
                  key={key}
                  d={d}
                  fill={fill}
                  stroke={isP || isD ? "rgba(0,0,0,0.35)" : "rgba(148,163,184,0.22)"}
                  strokeWidth={isP || isD ? 1.5 : 0.75}
                  className="cursor-pointer transition-opacity hover:opacity-80"
                  onClick={() => handleGateClick(gateNum)}
                />
              );
            })}

            {/* Integration junction connectors */}
            {tmpl.gatePaths.GateConnect10 && (
              <path
                d={tmpl.gatePaths.GateConnect10}
                fill={connect10Active ? "var(--primary)" : "rgba(148,163,184,0.16)"}
                className="cursor-pointer"
                onClick={() => handleGateClick(10)}
              />
            )}
            {tmpl.gatePaths.GateConnect34 && (
              <path
                d={tmpl.gatePaths.GateConnect34}
                fill={connect34Active ? "var(--primary)" : "rgba(148,163,184,0.16)"}
                className="cursor-pointer"
                onClick={() => handleGateClick(34)}
              />
            )}
            {tmpl.gateSpan && (
              <path
                d={tmpl.gateSpan}
                fill={spanActive ? "rgba(218, 179, 98, 0.25)" : "rgba(148,163,184,0.12)"}
              />
            )}

            {/* 9 Centers */}
            {(Object.keys(CENTER_TO_SVG_KEY) as CenterId[]).map((cid) => {
              const svgKey = CENTER_TO_SVG_KEY[cid];
              const pathD = tmpl.centerPaths[svgKey];
              if (!pathD) return null;
              const isDefined = chart.definedCenters.has(cid);
              return (
                <path
                  key={cid}
                  d={pathD}
                  fill={isDefined ? DEFINED_CENTER_COLOR[cid] : "var(--surface)"}
                  fillOpacity={isDefined ? 0.92 : 0.95}
                  stroke={isDefined ? "var(--ink)" : "var(--outline)"}
                  strokeWidth={isDefined ? 3 : 2.5}
                  className="cursor-pointer transition-transform hover:brightness-110"
                  onClick={() => handleCenterClick(cid)}
                >
                  <title>{`${CENTER_META[cid].displayName} (${isDefined ? "Defined" : "Open"})`}</title>
                </path>
              );
            })}

            {/* Clickable Gate Badges (1..64) */}
            {Object.entries(tmpl.gateBadges).map(([gStr, pos]) => {
              const gateNum = Number(gStr);
              const isP = visiblePersonalityGates.has(gateNum);
              const isD = visibleDesignGates.has(gateNum);
              const isActive = isP || isD;

              return (
                <g
                  key={gStr}
                  className="cursor-pointer"
                  onClick={() => handleGateClick(gateNum)}
                >
                  <circle
                    cx={pos.cx}
                    cy={pos.cy}
                    r={isActive ? 16 : 13}
                    fill={isActive ? "var(--primary)" : "var(--canvas)"}
                    fillOpacity={isActive ? 0.95 : 0.85}
                    stroke={
                      isP && isD
                        ? "var(--ink)"
                        : isD
                        ? "var(--design-accent)"
                        : isP
                        ? "var(--personality-accent)"
                        : "var(--outline)"
                    }
                    strokeWidth={isActive ? 2.5 : 1}
                  />
                  <text
                    x={pos.cx}
                    y={pos.cy + 5}
                    textAnchor="middle"
                    fontSize={isActive ? 15 : 13}
                    fontWeight={isActive ? 700 : 500}
                    fontFamily="JetBrains Mono, monospace"
                    fill={isActive ? "var(--on-primary)" : "var(--muted)"}
                  >
                    {gateNum}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Defined Channels Quick Chips */}
          {chart.definedChannels.length > 0 && (
            <div className="mt-3 flex w-full flex-wrap justify-center gap-1.5">
              {chart.definedChannels
                .filter((ch) => activeChannelIds.has(ch.id) || filter === "ALL")
                .map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => openInspector({ kind: "Channel", channel: ch })}
                    className="max-w-full rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-2.5 py-1.5 text-left text-xs text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer break-words"
                  >
                    <span className="font-mono font-semibold text-[var(--primary)]">{ch.id}</span>{" "}
                    <span className="text-[var(--muted)]">{ch.name}</span>
                  </button>
                ))}
            </div>
          )}
        </div>

        {/* Right column: Personality (Conscious) */}
        {!compact && (
          <div className="order-3 rounded-2xl border border-[var(--divider)] bg-[var(--surface-low)] p-2.5 min-w-0">
            <div className="mb-2 flex items-center justify-between border-b border-[var(--divider)] pb-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--personality-accent)]">
                Personality
              </span>
              <span className="font-mono text-[10px] text-[var(--muted)]">Mind</span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-1">
              {chart.personalityActivations.map((act) => (
                <button
                  key={act.body}
                  type="button"
                  onClick={() => openInspector({ kind: "Activation", sideLabel: "Personality", activation: act })}
                  className="flex min-w-0 items-center justify-between gap-1 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-[var(--surface)] transition cursor-pointer"
                >
                  <span className="flex min-w-0 flex-1 items-center gap-1.5 text-[var(--muted)]">
                    <span className="shrink-0 text-[var(--personality-accent)]">{PLANET_META[act.body].symbol}</span>
                    <span className="truncate">{PLANET_META[act.body].displayName}</span>
                  </span>
                  <span className="shrink-0 font-mono font-semibold text-[var(--ink)]">
                    {act.sub.gate}.{act.sub.line}
                  </span>
                </button>
              ))}
              </div>
            </div>
          )}
        </div>
  
        {!compact && (chart.asteroidPersonality.length > 0 || chart.fixedStarsPersonality.length > 0) && (
          <div className="rounded-2xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                  Asteroids & Big Fixed Stars in BodyGraph Gates
                </span>
                <p className="text-[11px] text-[var(--muted)]">
                  Tap any star or asteroid to inspect its exact HD Gate.Line, Gene Key, and astrological explanation.
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setCelestialSide("Personality")}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] cursor-pointer ${
                    celestialSide === "Personality"
                      ? "border-[var(--personality-accent)] bg-[var(--surface)] text-[var(--ink)] font-semibold"
                      : "border-[var(--divider)] text-[var(--muted)]"
                  }`}
                >
                  Personality
                </button>
                <button
                  type="button"
                  onClick={() => setCelestialSide("Design")}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] cursor-pointer ${
                    celestialSide === "Design"
                      ? "border-[var(--design-accent)] bg-[var(--surface)] text-[var(--design-accent)] font-semibold"
                      : "border-[var(--divider)] text-[var(--muted)]"
                  }`}
                >
                  Design (-88°)
                </button>
                <button
                  type="button"
                  onClick={() => setShowCelestials((v) => !v)}
                  className="rounded-lg border border-[var(--outline)] px-2.5 py-1 text-[11px] text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  {showCelestials ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {showCelestials && (
              <div className="space-y-3">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--secondary)] mb-1.5">
                    Asteroids, Centaurs & TNOs ({celestialSide})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                    {(celestialSide === "Personality" ? chart.asteroidPersonality : chart.asteroidDesign).map((ast) => (
                      <button
                        key={`${celestialSide}_${ast.id}`}
                        type="button"
                        onClick={() => openInspector({ kind: "Celestial", item: ast, sideLabel: celestialSide })}
                        className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-[var(--divider)] bg-[var(--card)] px-2.5 py-2 text-left text-xs hover:border-[var(--primary)] cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="font-medium text-[var(--ink)] truncate">
                            {ast.symbol} {ast.name}
                            {ast.isRetrograde ? " ℞" : ""}
                          </div>
                          <div className="text-[10px] text-[var(--muted)] truncate">
                            {ast.zodiacFormatted} · {ast.centerName}
                          </div>
                        </div>
                        <span className="shrink-0 font-mono font-semibold text-[var(--primary)]">
                          G{ast.sub.gate}.{ast.sub.line}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-300 mb-1.5">
                    Active Fixed Star Parans & Royal Stars ({celestialSide})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                    {(celestialSide === "Personality" ? chart.fixedStarsPersonality : chart.fixedStarsDesign)
                      .filter((s) => s.conjunctions.length > 0 || s.groupKey === "ROYAL_PERSIA" || s.groupKey === "GALACTIC_ANCHOR")
                      .map((star) => (
                        <button
                          key={`${celestialSide}_star_${star.id}`}
                          type="button"
                          onClick={() => openInspector({ kind: "Celestial", item: star, sideLabel: celestialSide })}
                          className={`flex min-w-0 items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left text-xs hover:border-[var(--primary)] cursor-pointer ${
                            star.conjunctions.length > 0
                              ? "border-amber-400/50 bg-[var(--card)]"
                              : "border-[var(--divider)] bg-[var(--card)]"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-medium text-[var(--ink)] truncate">
                              ★ {star.name}
                            </div>
                            <div className="text-[10px] text-[var(--muted)] truncate">
                              {star.conjunctions[0]
                                ? `${star.conjunctions[0].aspectSymbol} ${star.conjunctions[0].bodyName} (${star.conjunctions[0].orbDeg.toFixed(1)}°)`
                                : `${star.zodiacFormatted} · ${star.groupLabel}`}
                            </div>
                          </div>
                          <span className="shrink-0 font-mono font-semibold text-amber-300">
                            G{star.sub.gate}.{star.sub.line}
                          </span>
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };
