import React, { useMemo, useState } from "react";
import { Building, Compass } from "lucide-react";
import {
  AstrologyEngine,
  type HouseSystem,
  type ZodiacSystem,
} from "../engine/astrologyEngine";
import { longitudeToGateSubstructure } from "../engine/gateMapping";
import { formatZodiacDegree } from "../engine/hdModels";
import { VedAstroExtensionsEngine } from "../engine/vedAstroExtensionsEngine";
import { useAppState } from "../hooks/useAppState";
import { PLANET_META } from "../types/models";
import { JyotishKundliCanvas } from "./JyotishKundliCanvas";

const BHAVA_META: Array<{
  house: number;
  vedicName: string;
  domain: string;
}> = [
  { house: 1, vedicName: "Tanu Bhava (Lagna)", domain: "Self, Body & Vital Bearing" },
  { house: 2, vedicName: "Dhana Bhava", domain: "Resources, Voice & Value" },
  { house: 3, vedicName: "Sahaja Bhava", domain: "Mind, Skill & Immediate World" },
  { house: 4, vedicName: "Sukha Bhava", domain: "Home, Sanctuary & Inner Roots" },
  { house: 5, vedicName: "Putra Bhava", domain: "Creativity, Joy & Expression" },
  { house: 6, vedicName: "Ari Bhava", domain: "Craft, Routine & Adaptation" },
  { house: 7, vedicName: "Yuvati Bhava", domain: "Partnership & Mirror" },
  { house: 8, vedicName: "Randhra Bhava", domain: "Shared Depth & Transformation" },
  { house: 9, vedicName: "Dharma Bhava", domain: "Truth, Purpose & Horizon" },
  { house: 10, vedicName: "Karma Bhava", domain: "Calling, Role & Visibility" },
  { house: 11, vedicName: "Labha Bhava", domain: "Circle, Pods & Collective Gains" },
  { house: 12, vedicName: "Vyaya Bhava", domain: "Dream, Solitude & Completion" },
];

const SIGNS_FULL = [
  "Aries · Mesha",
  "Taurus · Vrishabha",
  "Gemini · Mithuna",
  "Cancer · Karka",
  "Leo · Simha",
  "Virgo · Kanya",
  "Libra · Tula",
  "Scorpio · Vrishchika",
  "Sagittarius · Dhanu",
  "Capricorn · Makara",
  "Aquarius · Kumbha",
  "Pisces · Meena",
];

export const AstroHousesPanel: React.FC = () => {
  const { activeFrameChart, openInspector } = useAppState();
  const [zodiacSys, setZodiacSys] = useState<ZodiacSystem>("SIDEREAL_LAHIRI");
  const [houseSys, setHouseSys] = useState<HouseSystem>("WHOLE_SIGN");
  const [showAsteroidsInHouses, setShowAsteroidsInHouses] = useState(true);

  const ageYears = useMemo(() => {
    if (!activeFrameChart) return 30;
    return Math.max(
      0,
      (Date.now() - activeFrameChart.birthEpochMs) / (365.2422 * 86_400_000)
    );
  }, [activeFrameChart]);

  const astroChart = useMemo(() => {
    if (!activeFrameChart) return null;
    return AstrologyEngine.calculateChart(activeFrameChart.input, zodiacSys, houseSys);
  }, [activeFrameChart, houseSys, zodiacSys]);

  const jyotish = useMemo(() => {
    if (!activeFrameChart) return null;
    return VedAstroExtensionsEngine.analyzeJyotish(activeFrameChart.input, ageYears);
  }, [activeFrameChart, ageYears]);

  if (!activeFrameChart || !astroChart) return null;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-[var(--ink)]">
              <Building className="h-4 w-4 text-[var(--secondary)] shrink-0" />
              Birth Astrology &amp; Indian 12-House (Bhava / Kundli) Map
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Loaded directly from <strong>{activeFrameChart.input.name}</strong> ({activeFrameChart.input.birthDate} {activeFrameChart.input.birthTime} · {activeFrameChart.input.placeLabel}). Every house maps cusp sign, Human Design Gate, planets, and asteroids.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              aria-label="House Zodiac System"
              value={zodiacSys}
              onChange={(e) => setZodiacSys(e.target.value as ZodiacSystem)}
              className="rounded-xl border border-[var(--outline)] bg-[var(--surface-low)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
            >
              <option value="SIDEREAL_LAHIRI">Indian Vedic (Lahiri Sidereal)</option>
              <option value="TROPICAL">Tropical Astrology</option>
              <option value="SIDEREAL_FAGAN_BRADLEY">Sidereal (Fagan-Bradley)</option>
              <option value="DRACONIC_MEAN">Draconic Mean</option>
              <option value="DRACONIC_TRUE">Draconic True</option>
            </select>
            <select
              aria-label="House Division System"
              value={houseSys}
              onChange={(e) => setHouseSys(e.target.value as HouseSystem)}
              className="rounded-xl border border-[var(--outline)] bg-[var(--surface-low)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
            >
              <option value="WHOLE_SIGN">Whole Sign (Indian Bhava)</option>
              <option value="EQUAL_ASC">Equal Ascendant</option>
              <option value="PORPHYRY">Porphyry Quadrants</option>
            </select>
          </div>
        </div>

        {/* Summary strip: Ascendant, MC, Nakshatra */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-2.5">
            <div className="text-[10px] font-mono uppercase text-[var(--muted)]">
              Ascendant / Lagna
            </div>
            <div className="mt-0.5 font-mono font-semibold text-[var(--primary)]">
              {formatZodiacDegree(astroChart.ascendantDeg)}
            </div>
          </div>
          <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-2.5">
            <div className="text-[10px] font-mono uppercase text-[var(--muted)]">
              Midheaven (10th)
            </div>
            <div className="mt-0.5 font-mono font-semibold text-[var(--ink)]">
              {formatZodiacDegree(astroChart.midheavenDeg)}
            </div>
          </div>
          {jyotish && (
            <>
              <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-2.5">
                <div className="text-[10px] font-mono uppercase text-[var(--muted)]">
                  Vedic Moon &amp; Rashi
                </div>
                <div className="mt-0.5 font-semibold text-[var(--secondary)] truncate">
                  {jyotish.moonRashi}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-2.5">
                <div className="text-[10px] font-mono uppercase text-[var(--muted)]">
                  Janma Nakshatra
                </div>
                <div className="mt-0.5 font-semibold text-[var(--ink)] truncate">
                  {jyotish.birthNakshatra} ({jyotish.birthNakshatraLord})
                </div>
              </div>
            </>
          )}
        </div>

        {/* Indian Kundli Diamond / Square visual when in Lahiri or when toggled */}
        {jyotish && (
          <div className="rounded-2xl border border-[var(--divider)] bg-[var(--surface-low)] p-3.5">
            <JyotishKundliCanvas jyotish={jyotish} />
          </div>
        )}

        {/* 12 Houses Grid */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
              <Compass className="h-3.5 w-3.5 shrink-0" />
              All 12 Birth Houses (Cusp Sign · Gate · Planets &amp; Asteroids)
            </span>
            <label className="inline-flex items-center gap-1.5 text-[11px] text-[var(--muted)] cursor-pointer">
              <input
                type="checkbox"
                checked={showAsteroidsInHouses}
                onChange={(e) => setShowAsteroidsInHouses(e.target.checked)}
                className="accent-[var(--primary)]"
              />
              Include Asteroids &amp; Stars
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {BHAVA_META.map((bhava) => {
              const cuspDeg = astroChart.houseCusps[bhava.house - 1] ?? 0;
              const signIdx = Math.floor(cuspDeg / 30) % 12;
              const cuspSub = longitudeToGateSubstructure(cuspDeg);
              const planetsHere = astroChart.placements.filter(
                (p) => p.houseNumber === bhava.house
              );
              const asteroidsHere = showAsteroidsInHouses
                ? astroChart.asteroidPlacements.filter(
                    (a) => a.houseNumber === bhava.house
                  )
                : [];
              const starsHere = showAsteroidsInHouses
                ? astroChart.fixedStarPlacements
                    .filter((s) => s.houseNumber === bhava.house && s.conjunctions.length > 0)
                    .slice(0, 3)
                : [];

              return (
                <div
                  key={bhava.house}
                  className={`rounded-xl border p-3 text-xs space-y-2 ${
                    bhava.house === 1 || bhava.house === 4 || bhava.house === 7 || bhava.house === 10
                      ? "border-[var(--primary)]/45 bg-[var(--surface-low)]"
                      : "border-[var(--divider)] bg-[var(--surface-low)]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-[var(--ink)]">
                        House {bhava.house} · {bhava.vedicName}
                      </div>
                      <div className="text-[10px] text-[var(--muted)]">{bhava.domain}</div>
                    </div>
                    <span className="shrink-0 rounded-lg border border-[var(--divider)] bg-[var(--card)] px-2 py-0.5 font-mono text-[10px] text-[var(--primary)]">
                      G{cuspSub.gate}.{cuspSub.line}
                    </span>
                  </div>

                  <div className="font-mono text-[11px] text-[var(--secondary)]">
                    {SIGNS_FULL[signIdx]} · {formatZodiacDegree(cuspDeg)}
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {planetsHere.map((pl) => {
                      const sub = longitudeToGateSubstructure(pl.longitudeDeg);
                      return (
                        <button
                          key={`hp_${pl.body}`}
                          type="button"
                          onClick={() => {
                            const act = activeFrameChart.personalityActivations.find(
                              (a) => a.body === pl.body
                            );
                            if (act) {
                              openInspector({
                                kind: "Activation",
                                sideLabel: "Personality",
                                activation: act,
                              });
                            }
                          }}
                          className="rounded-md border border-[var(--outline)] bg-[var(--card)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
                        >
                          {PLANET_META[pl.body].symbol} {PLANET_META[pl.body].displayName} · G
                          {sub.gate}.{sub.line}
                          {pl.isRetrograde ? " ℞" : ""}
                        </button>
                      );
                    })}

                    {asteroidsHere.map((ast) => (
                      <button
                        key={`ha_${ast.id}`}
                        type="button"
                        onClick={() =>
                          openInspector({
                            kind: "Celestial",
                            item: ast,
                            sideLabel: zodiacSys,
                          })
                        }
                        className="rounded-md border border-[var(--divider)] bg-[var(--card)] px-2 py-0.5 font-mono text-[10px] text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                      >
                        {ast.symbol} {ast.name} · G{ast.sub.gate}.{ast.sub.line}
                      </button>
                    ))}

                    {starsHere.map((st) => (
                      <button
                        key={`hs_${st.id}`}
                        type="button"
                        onClick={() =>
                          openInspector({
                            kind: "Celestial",
                            item: st,
                            sideLabel: zodiacSys,
                          })
                        }
                        className="rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-200 cursor-pointer"
                      >
                        ★ {st.name} · G{st.sub.gate}.{st.sub.line}
                      </button>
                    ))}

                    {planetsHere.length === 0 &&
                      asteroidsHere.length === 0 &&
                      starsHere.length === 0 && (
                        <span className="text-[10px] text-[var(--muted)]">
                          Open sign sanctuary ({SIGNS_FULL[signIdx].split(" · ")[0]})
                        </span>
                      )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
