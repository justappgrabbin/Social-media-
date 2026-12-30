import React, { useMemo, useState } from "react";
import { Globe, Layers, Orbit, Search, Sparkles, Star } from "lucide-react";
import { PLANET_META } from "../types/models";
import { AspectGridCanvas } from "../components/AspectGridCanvas";
import { AstroHousesPanel } from "../components/AstroHousesPanel";
import { AstrocartographyWorldMapCanvas } from "../components/AstrocartographyWorldMapCanvas";
import {
  InteractiveAstrologyWheelCanvas,
  RaveMandalaCanvas,
} from "../components/RaveMandalaCanvas";
import { AstroMansionTimingEngine } from "../engine/astroMansionTimingEngine";
import {
  AstrologyEngine,
  type HouseSystem,
  type ZodiacSystem,
} from "../engine/astrologyEngine";
import { browserLocalDateYmd, browserLocalHhMm } from "../engine/dateTimeUtils";
import { HellenisticAndAcgReferenceEngine } from "../engine/hellenisticAndAcgReferenceEngine";
import { VedAstroExtensionsEngine } from "../engine/vedAstroExtensionsEngine";
import { useAppState } from "../hooks/useAppState";

export type AstrologySubTab =
  | "MANDALA"
  | "NATAL_WHEEL"
  | "ASTEROIDS"
  | "FIXED_STARS"
  | "HELLENISTIC_ACG"
  | "JYOTISH"
  | "TIMING";

interface MandalaAstrologyScreenProps {
  activeTab?: AstrologySubTab;
  onSelectTab?: (tab: AstrologySubTab) => void;
}

export const MandalaAstrologyScreen: React.FC<MandalaAstrologyScreenProps> = ({
  activeTab,
  onSelectTab,
}) => {
  const { activeFrameChart, transitOverlay, openInspector } = useAppState();
  const [localTab, setLocalTab] = useState<AstrologySubTab>("MANDALA");
  const tab = activeTab ?? localTab;
  const setTab = (next: AstrologySubTab) => {
    setLocalTab(next);
    onSelectTab?.(next);
  };
  const [zodiacSys, setZodiacSys] = useState<ZodiacSystem>("TROPICAL");
  const [houseSys, setHouseSys] = useState<HouseSystem>("WHOLE_SIGN");
  const [showTransitRing, setShowTransitRing] = useState(true);
  const [asteroidFilter, setAsteroidFilter] = useState<string>("ALL");
  const [starFilter, setStarFilter] = useState<string>("ALL");
  const [celestialSearch, setCelestialSearch] = useState("");

  const astroChart = useMemo(() => {
    if (!activeFrameChart) return null;
    return AstrologyEngine.calculateChart(activeFrameChart.input, zodiacSys, houseSys);
  }, [activeFrameChart, zodiacSys, houseSys]);

  const transitAstroChart = useMemo(() => {
    if (!activeFrameChart || !showTransitRing) return null;
    return AstrologyEngine.calculateChart(
      {
        ...activeFrameChart.input,
        name: "Live Transits",
        birthDate: browserLocalDateYmd(),
        birthTime: browserLocalHhMm(),
        timezoneId: "UTC",
        utcOffsetMinutes: 0,
      },
      zodiacSys,
      houseSys
    );
  }, [activeFrameChart, showTransitRing, zodiacSys, houseSys]);

  const ageYears = useMemo(() => {
    if (!activeFrameChart) return 30;
    return Math.max(
      0,
      (Date.now() - activeFrameChart.birthEpochMs) / (365.2422 * 86_400_000)
    );
  }, [activeFrameChart]);

  const hellenistic = useMemo(() => {
    if (!astroChart) return null;
    return HellenisticAndAcgReferenceEngine.computeHellenistic(astroChart, ageYears);
  }, [astroChart, ageYears]);

  const acgCities = useMemo(() => {
    if (!astroChart) return [];
    return HellenisticAndAcgReferenceEngine.computeAstrocartographyCities(astroChart);
  }, [astroChart]);

  const jyotish = useMemo(() => {
    if (!activeFrameChart) return null;
    return VedAstroExtensionsEngine.analyzeJyotish(activeFrameChart.input, ageYears);
  }, [activeFrameChart, ageYears]);

  const timing = useMemo(() => {
    if (!activeFrameChart) return null;
    return AstroMansionTimingEngine.computeTiming(activeFrameChart);
  }, [activeFrameChart]);

  if (!activeFrameChart || !astroChart) return null;

  const transitGates = new Set<number>(
    transitOverlay?.transitActivations.map((a) => a.sub.gate) ?? []
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-2">
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5 sm:pb-0">
          {(
            [
              ["MANDALA", "Rave Mandala Wheel"],
              ["NATAL_WHEEL", "Natal Wheel & Aspects"],
              ["ASTEROIDS", `Asteroids + Gates (${astroChart.asteroidPlacements.length})`],
              ["FIXED_STARS", `Big Fixed Stars + Gates (${astroChart.fixedStarPlacements.length})`],
              ["HELLENISTIC_ACG", "Hellenistic & A*C*G Map"],
              ["JYOTISH", "Jyotish & Ashtakavarga"],
              ["TIMING", "Planetary Hours & Mansions"],
            ] as [AstrologySubTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium cursor-pointer ${
                tab === id
                  ? "bg-[var(--primary)] text-[var(--on-primary)] font-semibold"
                  : "text-[var(--muted)] hover:bg-[var(--surface-low)] hover:text-[var(--ink)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === "MANDALA" && (
        <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-3 sm:p-5">
          <RaveMandalaCanvas chart={activeFrameChart} transitGates={transitGates} />
        </div>
      )}

      {tab === "NATAL_WHEEL" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3">
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 shrink-0 text-[var(--primary)]" />
                <select
                  value={zodiacSys}
                  onChange={(e) => setZodiacSys(e.target.value as ZodiacSystem)}
                  className="w-full sm:w-auto min-w-0 rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-2.5 py-2 text-xs text-[var(--ink)]"
                >
                  <option value="TROPICAL">Tropical Zodiac</option>
                  <option value="SIDEREAL_LAHIRI">Sidereal (Lahiri)</option>
                  <option value="SIDEREAL_FAGAN_BRADLEY">Sidereal (Fagan-Bradley)</option>
                  <option value="DRACONIC_MEAN">Draconic (Mean Node)</option>
                  <option value="DRACONIC_TRUE">Draconic (True Node)</option>
                </select>
              </div>
              <select
                value={houseSys}
                onChange={(e) => setHouseSys(e.target.value as HouseSystem)}
                className="w-full sm:w-auto min-w-0 rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-2.5 py-2 text-xs text-[var(--ink)]"
              >
                <option value="WHOLE_SIGN">Whole Sign Houses</option>
                <option value="EQUAL_ASC">Equal Ascendant</option>
                <option value="PORPHYRY">Porphyry Houses</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs text-[var(--muted)] cursor-pointer">
              <input
                type="checkbox"
                checked={showTransitRing}
                onChange={(e) => setShowTransitRing(e.target.checked)}
                className="accent-[var(--primary)]"
              />
              Overlay Live Transit Ring
            </label>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-6 rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4">
              <InteractiveAstrologyWheelCanvas
                astroChart={astroChart}
                transitChart={transitAstroChart}
                onSelectPlanet={(body) => {
                  const act = activeFrameChart.personalityActivations.find((a) => a.body === body);
                  if (act) openInspector({ kind: "Activation", sideLabel: "Personality", activation: act });
                }}
                onSelectCelestial={(item) =>
                  openInspector({ kind: "Celestial", item, sideLabel: zodiacSys })
                }
              />
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)] mb-2">
                  Aspect Grid
                </h4>
                <AspectGridCanvas chart={astroChart} />
              </div>

              <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
                  Planetary Placements & Retrogrades
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                  {astroChart.placements.map((pl) => (
                    <div
                      key={pl.body}
                      className="flex min-w-0 items-center justify-between gap-2 rounded-lg bg-[var(--surface-low)] px-2.5 py-1.5"
                    >
                      <span className="truncate text-[var(--muted)]">
                        {PLANET_META[pl.body].symbol} {PLANET_META[pl.body].displayName}
                      </span>
                      <span className="shrink-0 font-mono text-[var(--ink)]">
                        {pl.zodiacFormatted} H{pl.houseNumber}
                        {pl.isRetrograde ? " ℞" : ""}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
                    Key Asteroids & Big Stars (+ HD Gates)
                  </h4>
                  <button
                    type="button"
                    onClick={() => setTab("ASTEROIDS")}
                    className="text-[11px] text-[var(--primary)] hover:underline cursor-pointer"
                  >
                    Explore All →
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                  {[
                    ...astroChart.asteroidPlacements.filter((a) =>
                      ["CHIRON", "CERES", "PALLAS", "JUNO", "VESTA", "ERIS", "BML_MEAN"].includes(a.id)
                    ),
                    ...astroChart.fixedStarPlacements
                      .filter((s) => s.conjunctions.length > 0 || s.groupKey === "GALACTIC_ANCHOR")
                      .slice(0, 4),
                  ].map((item) => (
                    <button
                      key={`nw_${item.kind}_${item.id}`}
                      type="button"
                      onClick={() => openInspector({ kind: "Celestial", item, sideLabel: zodiacSys })}
                      className="flex min-w-0 items-center justify-between gap-2 rounded-lg bg-[var(--surface-low)] px-2.5 py-1.5 text-left hover:border hover:border-[var(--primary)] cursor-pointer"
                    >
                      <span className="truncate text-[var(--ink)]">
                        {item.symbol} {item.name}
                        {item.isRetrograde ? " ℞" : ""}
                      </span>
                      <span className="shrink-0 font-mono text-[var(--primary)]">
                        H{item.houseNumber ?? "?"} · G{item.sub.gate}.{item.sub.line}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "ASTEROIDS" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="min-w-0">
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
                  <Orbit className="h-4 w-4 shrink-0" />
                  Swiss Ephemeris Asteroids, Centaurs, TNOs & Black Moon Lilith
                </span>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Computed in {zodiacSys.replace(/_/g, " ")} ({houseSys.replace(/_/g, " ")}) with exact Human Design Gate.Line.Color, Center, and Harmonic Channel analysis.
                </p>
              </div>
              <div className="relative w-full sm:w-56 shrink-0">
                <Search className="h-3.5 w-3.5 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={celestialSearch}
                  onChange={(e) => setCelestialSearch(e.target.value)}
                  placeholder="Filter asteroid or Gate..."
                  className="w-full rounded-xl border border-[var(--outline)] bg-[var(--surface)] pl-8 pr-3 py-1.5 text-xs text-[var(--ink)] outline-none"
                />
              </div>
            </div>

            <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5 sm:pb-0">
              {(
                [
                  ["ALL", `All (${astroChart.asteroidPlacements.length})`],
                  ["CENTAUR", "Centaurs (Chiron, Pholus, Nessus...)"],
                  ["MAIN_BELT", "Major Goddess & Psyche/Eros"],
                  ["TNO", "Dwarf & Kuiper (Eris, Sedna, Haumea...)"],
                  ["LUNAR_POINT", "Black Moon Lilith"],
                ] as const
              ).map(([fk, label]) => (
                <button
                  key={fk}
                  type="button"
                  onClick={() => setAsteroidFilter(fk)}
                  className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer ${
                    asteroidFilter === fk
                      ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                      : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {astroChart.asteroidPlacements
              .filter((a) => asteroidFilter === "ALL" || a.groupKey === asteroidFilter)
              .filter((a) => {
                const q = celestialSearch.trim().toLowerCase();
                if (!q) return true;
                return (
                  a.name.toLowerCase().includes(q) ||
                  a.gateName.toLowerCase().includes(q) ||
                  `gate ${a.sub.gate}`.includes(q) ||
                  a.signName.toLowerCase().includes(q)
                );
              })
              .map((ast) => (
                <button
                  key={ast.id}
                  type="button"
                  onClick={() => openInspector({ kind: "Celestial", item: ast, sideLabel: zodiacSys })}
                  className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 text-left hover:border-[var(--primary)] cursor-pointer transition space-y-2 min-w-0"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-display text-base font-semibold text-[var(--ink)] break-words">
                        {ast.symbol} {ast.name}
                        {ast.isRetrograde ? " ℞" : ""}
                      </div>
                      <div className="text-[11px] text-[var(--muted)]">
                        {ast.archetype} · {ast.subtitle}
                      </div>
                    </div>
                    <div className="text-right font-mono text-xs shrink-0">
                      <div className="text-[var(--primary)] font-semibold">
                        Gate {ast.sub.gate}.{ast.sub.line}
                      </div>
                      <div className="text-[11px] text-[var(--muted)]">
                        {ast.zodiacFormatted} · H{ast.houseNumber ?? "?"}
                      </div>
                    </div>
                  </div>

                  <div className="font-mono text-[11px] text-[var(--secondary)] break-words">
                    {ast.gateName} · {ast.centerName} · GK: {ast.geneKeyGift}
                    {ast.completesNatalChannel && ast.harmonicChannelId
                      ? ` · Bridges Channel ${ast.harmonicChannelId}`
                      : ""}
                  </div>

                  <p className="text-xs leading-relaxed text-[var(--ink)] break-words">
                    {ast.gatePositionExplanation}
                  </p>
                </button>
              ))}
          </div>
        </div>
      )}

      {tab === "FIXED_STARS" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="min-w-0">
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
                  <Star className="h-4 w-4 shrink-0" />
                  Big Fixed Stars & Galactic Anchors (Swiss Ephemeris sefstars.txt)
                </span>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Royal Stars of Persia, 1st-Magnitude Giants, Behenian Stars, and Galactic Core anchors with exact Human Design Gate.Line positions and natal planet conjunctions.
                </p>
              </div>
              <div className="relative w-full sm:w-56 shrink-0">
                <Search className="h-3.5 w-3.5 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={celestialSearch}
                  onChange={(e) => setCelestialSearch(e.target.value)}
                  placeholder="Filter star or Gate..."
                  className="w-full rounded-xl border border-[var(--outline)] bg-[var(--surface)] pl-8 pr-3 py-1.5 text-xs text-[var(--ink)] outline-none"
                />
              </div>
            </div>

            <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5 sm:pb-0">
              {(
                [
                  ["ALL", `All Stars (${astroChart.fixedStarPlacements.length})`],
                  [
                    "CONJUNCTIONS",
                    `Active Parans (${
                      astroChart.fixedStarPlacements.filter((s) => s.conjunctions.length > 0).length
                    })`,
                  ],
                  ["ROYAL_PERSIA", "Royal Stars"],
                  ["FIRST_MAGNITUDE", "1st-Mag Navigators"],
                  ["BEHENIAN", "Behenian Magic Stars"],
                  ["GALACTIC_ANCHOR", "Galactic Core"],
                ] as const
              ).map(([fk, label]) => (
                <button
                  key={fk}
                  type="button"
                  onClick={() => setStarFilter(fk)}
                  className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer ${
                    starFilter === fk
                      ? "border-amber-400/60 bg-[var(--surface)] text-amber-300 font-semibold"
                      : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {astroChart.fixedStarPlacements
              .filter((s) => {
                if (starFilter === "ALL") return true;
                if (starFilter === "CONJUNCTIONS") return s.conjunctions.length > 0;
                return s.groupKey === starFilter;
              })
              .filter((s) => {
                const q = celestialSearch.trim().toLowerCase();
                if (!q) return true;
                return (
                  s.name.toLowerCase().includes(q) ||
                  s.gateName.toLowerCase().includes(q) ||
                  (s.constellation ?? "").toLowerCase().includes(q) ||
                  `gate ${s.sub.gate}`.includes(q)
                );
              })
              .map((star) => {
                const magStr =
                  star.magnitude !== null && star.magnitude !== undefined && star.magnitude < 90
                    ? `Mag ${star.magnitude.toFixed(2)}`
                    : "Galactic Anchor";
                return (
                  <button
                    key={star.id}
                    type="button"
                    onClick={() => openInspector({ kind: "Celestial", item: star, sideLabel: "Fixed Star" })}
                    className={`rounded-2xl border bg-[var(--card)] p-4 text-left hover:border-[var(--primary)] cursor-pointer transition space-y-2 min-w-0 ${
                      star.conjunctions.length > 0 ? "border-amber-400/50" : "border-[var(--divider)]"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-display text-base font-semibold text-[var(--ink)] break-words">
                          ★ {star.name}
                        </div>
                        <div className="text-[11px] text-[var(--muted)]">
                          {star.subtitle} · {magStr} · {star.planetaryNature}
                        </div>
                      </div>
                      <div className="text-right font-mono text-xs shrink-0">
                        <div className="text-amber-300 font-semibold">
                          Gate {star.sub.gate}.{star.sub.line}
                        </div>
                        <div className="text-[11px] text-[var(--muted)]">
                          {star.zodiacFormatted} · H{star.houseNumber ?? "?"}
                        </div>
                      </div>
                    </div>

                    <div className="font-mono text-[11px] text-[var(--primary)] break-words">
                      {star.gateName} ({star.centerName}) · GK: {star.geneKeyShadow} → {star.geneKeyGift}
                    </div>

                    {star.conjunctions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {star.conjunctions.map((c, idx) => (
                          <span
                            key={idx}
                            className="rounded-md border border-amber-400/40 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-200"
                          >
                            {c.aspectSymbol} {c.bodyName} ({c.orbDeg.toFixed(1)}°)
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="text-xs leading-relaxed text-[var(--ink)] break-words">
                      {star.gatePositionExplanation}
                    </p>
                  </button>
                );
              })}
          </div>
        </div>
      )}

      {tab === "HELLENISTIC_ACG" && hellenistic && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-5 space-y-3">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
              <Globe className="h-4 w-4" />
              Astrocartography Relocation Lines (MC / IC)
            </span>
            <AstrocartographyWorldMapCanvas chart={astroChart} cities={acgCities} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 space-y-2.5 text-xs">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
                Hellenistic Sect, Profections & Lots
              </h4>
              <p className="text-sm font-medium text-[var(--ink)]">{hellenistic.sect}</p>
              <p className="text-[var(--muted)]">
                Sect Light: <strong className="text-[var(--ink)]">{hellenistic.sectLight}</strong> ·
                Out-of-Sect Malefic:{" "}
                <strong className="text-[var(--ink)]">{hellenistic.outOfSectMalefic}</strong>
              </p>
              <p className="text-[var(--muted)]">
                Annual Profection (Age {hellenistic.annualProfectionAge}):{" "}
                <strong className="text-[var(--primary)]">
                  House {hellenistic.profectedHouse} ({hellenistic.profectedSign})
                </strong>{" "}
                — Lord of Year: <strong>{hellenistic.lordOfYear}</strong>
              </p>
              <p className="font-mono text-[var(--ink)]">
                Lot of Fortune: {hellenistic.lotOfFortuneFormatted} · Lot of Spirit:{" "}
                {hellenistic.lotOfSpiritFormatted}
              </p>
              {hellenistic.fixedStarConjunctions.length > 0 && (
                <div className="pt-2 space-y-1">
                  <div className="font-semibold text-[var(--ink)]">
                    Swiss Ephemeris Fixed Star Parans & HD Gates
                  </div>
                  {hellenistic.fixedStarConjunctions.map((fs) => (
                    <div key={`${fs.starName}_${fs.planetName}`} className="text-[11px] text-[var(--muted)]">
                      ★ <strong>{fs.starName}</strong> ({fs.magnitude}) ☌ {fs.planetName} ({fs.orbDeg.toFixed(1)}°) ·{" "}
                      <span className="font-mono text-[var(--primary)]">{fs.gateLabel}</span> — {fs.nature}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                Zodiacal Releasing from Lot of Spirit
              </h4>
              <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1 text-xs">
                {hellenistic.zodiacalReleasingChapters.map((ch) => (
                  <div
                    key={ch.periodNumber}
                    className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-2.5 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-[var(--ink)]">
                        {ch.sign} ({ch.ruler})
                      </span>
                      <p className="text-[11px] text-[var(--muted)] break-words">{ch.theme}</p>
                    </div>
                    <span className="font-mono text-[11px] text-[var(--primary)] shrink-0">
                      Age {ch.startAge}–{ch.endAge}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "JYOTISH" && jyotish && (
        <div className="space-y-4">
          <AstroHousesPanel />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                Vimshottari Mahadasha Timeline (120-Yr)
              </h4>
              <div className="space-y-1.5 text-xs">
                {jyotish.mahadashaTimeline.map((d, i) => (
                  <div
                    key={i}
                    className={`rounded-xl border p-2.5 flex flex-wrap items-center justify-between gap-2 ${
                      d.isCurrent
                        ? "border-[var(--primary)] bg-[var(--primary-container)]/35"
                        : "border-[var(--divider)] bg-[var(--surface-low)]"
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-[var(--ink)]">{d.lord} Mahadasha</span>
                      <div className="text-[11px] text-[var(--muted)] break-words">{d.subPeriodsPreview}</div>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-[var(--primary)]">
                      Age {d.startAge.toFixed(1)}–{d.endAge.toFixed(1)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 space-y-3 text-xs">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
                <Sparkles className="h-4 w-4" />
                Panchanga & Muhurtha Today
              </h4>
              <p className="text-sm font-medium text-[var(--ink)]">
                {jyotish.muhurthaToday.tithiName} · {jyotish.muhurthaToday.varaName} ·{" "}
                {jyotish.muhurthaToday.nakshatra}
              </p>
              <p className="text-[var(--muted)]">{jyotish.muhurthaToday.guidance}</p>
              <div className="font-mono text-[var(--primary)]">
                Auspiciousness Index: {jyotish.muhurthaToday.auspiciousScore}/100 ({jyotish.muhurthaToday.yogaQuality})
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "TIMING" && timing && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-5 space-y-2">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
              <Orbit className="h-4 w-4" />
              24 Planetary Hours Today · Day Ruler {timing.dayRulerSymbol} {timing.dayRuler}
            </span>
            <p className="text-xs text-[var(--muted)]">{timing.voidOfCourseNote}</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {timing.hoursToday.map((hr) => (
              <div
                key={hr.hourIndex}
                className={`rounded-xl border p-3 text-xs ${
                  hr.isCurrent
                    ? "border-[var(--primary)] bg-[var(--primary-container)]/35"
                    : "border-[var(--divider)] bg-[var(--card)]"
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-[var(--muted)]">
                    {hr.startHourLabel}–{hr.endHourLabel}
                  </span>
                  <span className="font-semibold text-[var(--primary)]">
                    {hr.symbol} {hr.ruler}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[var(--ink)]">{hr.activityHint}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
