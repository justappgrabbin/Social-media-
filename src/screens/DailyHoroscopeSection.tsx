import React, { useMemo, useState } from "react";
import { Calendar, Compass, Moon, Orbit, Sparkles, Star, Sun } from "lucide-react";
import { AstroMansionTimingEngine } from "../engine/astroMansionTimingEngine";
import { DailyHoroscopeEngine } from "../engine/dailyHoroscopeEngine";
import { useAppState } from "../hooks/useAppState";

export const DailyHoroscopeSection: React.FC = () => {
  const { activeFrameChart, openInspector } = useAppState();
  const [dayOffset, setDayOffset] = useState(0);

  const targetEpochMs = useMemo(
    () => Date.now() + dayOffset * 86_400_000,
    [dayOffset]
  );

  const report = useMemo(() => {
    if (!activeFrameChart) return null;
    return DailyHoroscopeEngine.generateDailyReport(activeFrameChart, targetEpochMs);
  }, [activeFrameChart, targetEpochMs]);

  const timing = useMemo(() => {
    if (!activeFrameChart) return null;
    return AstroMansionTimingEngine.computeTiming(activeFrameChart, targetEpochMs);
  }, [activeFrameChart, targetEpochMs]);

  if (!activeFrameChart || !report || !timing) {
    return (
      <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]">
        Calculate or select a chart to view your daily ephemeris weather.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5">
        <div className="min-w-0">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--primary)]">
            Daily Ephemeris Synthesis · {report.dateLabel}
          </span>
          <h3 className="mt-1 font-display text-lg sm:text-xl font-semibold text-[var(--ink)] break-words">
            {report.headline}
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            [-1, "Yesterday"],
            [0, "Today"],
            [1, "Tomorrow"],
          ].map(([off, label]) => (
            <button
              key={String(off)}
              type="button"
              onClick={() => setDayOffset(Number(off))}
              className={`rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer ${
                dayOffset === Number(off)
                  ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                  : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-2.5 min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
            <Sun className="h-4 w-4 shrink-0" />
            Human Design Transit Weather
          </div>
          <p className="text-sm leading-relaxed text-[var(--ink)] break-words">{report.hdWeatherSummary}</p>
          <p className="text-xs text-[var(--muted)] break-words">{report.authorityActionPrompt}</p>
        </div>

        <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-2.5 min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
            <Moon className="h-4 w-4 shrink-0" />
            Lunar Cadence & 28 Mansions
          </div>
          <p className="text-sm text-[var(--ink)] break-words">
            <strong>{timing.moonPhaseName}</strong> ({timing.moonIlluminationPct}% lit)
          </p>
          <p className="text-xs text-[var(--muted)] break-words">{report.jyotishMoonMood}</p>
          <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-2.5 text-xs break-words">
            <span className="font-semibold text-[var(--primary)]">
              {timing.chineseLunarMansion.chineseName} {timing.chineseLunarMansion.pinyin}
            </span>{" "}
            · {timing.chineseLunarMansion.auspiciousness}: {timing.chineseLunarMansion.guidance}
          </div>
        </div>
      </div>

      {/* Daily Asteroids & Big Fixed Stars Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-2.5 min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
            <Orbit className="h-4 w-4 shrink-0" />
            Daily Asteroid Gate Pulse
          </div>
          <p className="text-xs leading-relaxed text-[var(--ink)] break-words">{report.asteroidHighlight}</p>
          <div className="flex flex-wrap gap-1.5">
            {report.transitAsteroids
              .filter((a) => ["CHIRON", "CERES", "JUNO", "VESTA", "PALLAS", "ERIS"].includes(a.id))
              .map((ast) => (
                <button
                  key={`dh_ast_${ast.id}`}
                  type="button"
                  onClick={() => openInspector({ kind: "Celestial", item: ast, sideLabel: "Today Transit" })}
                  className="rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-2 py-1 font-mono text-[11px] text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
                >
                  {ast.symbol} {ast.name} G{ast.sub.gate}.{ast.sub.line}
                </button>
              ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-2.5 min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
            <Star className="h-4 w-4 shrink-0" />
            Fixed Star & Paran Focus
          </div>
          <p className="text-xs leading-relaxed text-[var(--ink)] break-words">{report.starHighlight}</p>
          <div className="flex flex-wrap gap-1.5">
            {activeFrameChart.fixedStarsPersonality
              .filter((s) => s.conjunctions.length > 0 || s.groupKey === "ROYAL_PERSIA")
              .slice(0, 6)
              .map((star) => (
                <button
                  key={`dh_star_${star.id}`}
                  type="button"
                  onClick={() => openInspector({ kind: "Celestial", item: star, sideLabel: "Natal Star" })}
                  className="rounded-lg border border-amber-400/30 bg-[var(--surface-low)] px-2 py-1 font-mono text-[11px] text-amber-200 hover:border-amber-400 cursor-pointer"
                >
                  ★ {star.name} G{star.sub.gate}.{star.sub.line}
                </button>
              ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-2 min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--tertiary)]">
            <Sparkles className="h-4 w-4 shrink-0" />
            Aligned Focus Areas
          </div>
          <ul className="space-y-1.5 text-xs text-[var(--ink)]">
            {report.bestFocusAreas.map((f, i) => (
              <li key={i} className="flex items-start gap-2 min-w-0">
                <span className="text-[var(--primary)] shrink-0">•</span>
                <span className="break-words">{f}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 rounded-lg border border-amber-500/25 bg-amber-500/10 p-2.5 text-xs text-amber-200 break-words">
            <strong>Watch Out:</strong> {report.avoidTrap}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-2 min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            <Calendar className="h-4 w-4 text-[var(--primary)] shrink-0" />
            Planetary Ruler & Western Context
          </div>
          <p className="text-xs text-[var(--ink)] break-words">
            Day Ruler: <strong>{timing.dayRulerSymbol} {timing.dayRuler}</strong> · Active Hour:{" "}
            <strong>
              {timing.currentPlanetaryHour.symbol} {timing.currentPlanetaryHour.ruler}
            </strong>{" "}
            ({timing.currentPlanetaryHour.startHourLabel}–{timing.currentPlanetaryHour.endHourLabel})
          </p>
          <p className="text-xs text-[var(--muted)] break-words">{timing.currentPlanetaryHour.activityHint}</p>
          <p className="text-xs text-[var(--muted)] break-words">{report.westernTransitNote}</p>
          <p className="text-[11px] font-mono text-[var(--secondary)] flex items-start gap-1 break-words">
            <Compass className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span>{timing.voidOfCourseNote}</span>
          </p>
        </div>
      </div>
    </div>
  );
};
