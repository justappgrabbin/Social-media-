import React, { useMemo, useState } from "react";
import { CalendarClock, GitCompare, Orbit, Sparkles } from "lucide-react";
import { ALL_ZODIAC_FRAMES, PLANET_META, ZODIAC_FRAME_META } from "../types/models";
import { BodyGraphCanvas } from "../components/BodyGraphCanvas";
import type { BirthInput } from "../engine/hdModels";
import { useAppState } from "../hooks/useAppState";

type CyclesTab = "TRANSITS" | "PROGRESSIONS" | "RETURNS" | "SYNASTRY";

export const CyclesAndSynastryScreen: React.FC = () => {
  const {
    activeFrameChart,
    charts,
    transitEpochMs,
    transitFrame,
    transitOverlay,
    updateTransitEpochMs,
    selectTransitFrame,
    progressionEpochMs,
    progressionFrame,
    secondaryProgression,
    updateProgressionEpochMs,
    selectProgressionFrame,
    returnsReferenceYear,
    lifeReturns,
    updateReturnsYear,
    partnerChartId,
    selectPartnerSavedChart,
    customPartnerInput,
    useCustomPartner,
    applyCustomPartnerInput,
    compositeResult,
    openInspector,
  } = useAppState();

  const [tab, setTab] = useState<CyclesTab>("TRANSITS");
  const [partnerDraftName, setPartnerDraftName] = useState(customPartnerInput.name);
  const [partnerDraftDate, setPartnerDraftDate] = useState(customPartnerInput.birthDate);
  const [partnerDraftTime, setPartnerDraftTime] = useState(customPartnerInput.birthTime);

  const booleanProgBits = useMemo(() => {
    if (!secondaryProgression) return [];
    const base = secondaryProgression.natalMinusProgressedSunDiffDeg;
    return [
      { label: "Age Decade", on: Math.floor(secondaryProgression.ageYears / 10) % 2 === 1 },
      { label: "Orb >= 45°", on: base >= 45 },
      { label: "Orb >= 90°", on: base >= 90 },
      { label: "Orb >= 180°", on: base >= 180 },
      { label: "New Channel", on: secondaryProgression.progressedCompletedChannels.length > 0 },
      { label: "Center Shift", on: secondaryProgression.progressedActivatedCenters.size > 0 },
    ];
  }, [secondaryProgression]);

  if (!activeFrameChart) return null;

  const formatDateTimeInput = (ms: number) => new Date(ms).toISOString().slice(0, 16);

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-2">
        {(
          [
            ["TRANSITS", "Real-Time Transits"],
            ["PROGRESSIONS", "Secondary Progressions"],
            ["RETURNS", "Life Returns"],
            ["SYNASTRY", "Composite Synastry"],
          ] as [CyclesTab, string][]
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

      {tab === "TRANSITS" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3">
            <div className="min-w-0">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                <Orbit className="h-4 w-4 shrink-0" />
                Planetary Transit Weather Overlay
              </span>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Evaluates sky neutrinos against your natal graph in real time or any chosen moment.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <input
                type="datetime-local"
                value={formatDateTimeInput(transitEpochMs)}
                onChange={(e) => {
                  const parsed = Date.parse(e.target.value + ":00Z");
                  if (!Number.isNaN(parsed)) updateTransitEpochMs(parsed);
                }}
                className="min-w-0 flex-1 sm:flex-none rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)]"
              />
              <button
                type="button"
                onClick={() => updateTransitEpochMs(Date.now())}
                className="shrink-0 rounded-xl bg-[var(--primary)] px-3 py-2 text-xs font-semibold text-[var(--on-primary)] cursor-pointer"
              >
                Now
              </button>
              <select
                value={transitFrame}
                onChange={(e) => selectTransitFrame(e.target.value as any)}
                className="w-full sm:w-auto rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-2 text-xs text-[var(--ink)]"
              >
                {ALL_ZODIAC_FRAMES.map((f) => (
                  <option key={f} value={f}>
                    {ZODIAC_FRAME_META[f].shortLabel}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {transitOverlay && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
                  Temporary Composite Channels & Theme
                </h4>
                <p className="text-sm text-[var(--ink)]">
                  Transit snapshot at {transitOverlay.transitTimeFormatted} · {transitOverlay.transitConditionedGates.length} conditioned gate(s)
                </p>
                {transitOverlay.transitPersonalChannels.length === 0 ? (
                  <p className="text-xs text-[var(--muted)]">
                    No new personal electromagnetics completed at this timestamp.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {transitOverlay.transitPersonalChannels.map((ch) => (
                      <span
                        key={ch.id}
                        className="rounded-xl border border-[var(--primary)]/40 bg-[var(--primary-container)]/35 px-3 py-1 text-xs font-medium text-[var(--ink)]"
                      >
                        {ch.id} {ch.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Transit Planetary Gate Placements
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                  {transitOverlay.transitActivations.slice(0, 10).map((act) => (
                    <div
                      key={act.body}
                      className="flex min-w-0 items-center justify-between gap-2 rounded-lg bg-[var(--surface-low)] px-2.5 py-1.5"
                    >
                      <span className="truncate text-[var(--muted)]">
                        {PLANET_META[act.body].symbol} {PLANET_META[act.body].displayName}
                      </span>
                      <span className="shrink-0 font-mono font-semibold text-[var(--primary)]">
                        G{act.sub.gate}.{act.sub.line}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {transitOverlay && (transitOverlay.transitAsteroids.length > 0 || transitOverlay.transitFixedStars.length > 0) && (
            <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
                  Transit Asteroids & Active Fixed Star Triggers (+ HD Gates)
                </h4>
                <span className="text-[11px] text-[var(--muted)]">Tap any body to inspect its HD Gate</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {[
                  ...transitOverlay.transitAsteroids.slice(0, 12),
                  ...transitOverlay.transitFixedStars.filter((s) => s.conjunctions.length > 0).slice(0, 6),
                ].map((item) => (
                  <button
                    key={`tr_cel_${item.kind}_${item.id}`}
                    type="button"
                    onClick={() => openInspector({ kind: "Celestial", item, sideLabel: "Transit" })}
                    className={`flex min-w-0 items-center justify-between gap-2 rounded-xl border p-2.5 text-left text-xs hover:border-[var(--primary)] cursor-pointer ${
                      item.completesNatalChannel
                        ? "border-emerald-400/50 bg-[var(--surface-low)]"
                        : "border-[var(--divider)] bg-[var(--surface-low)]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-[var(--ink)] truncate">
                        {item.symbol} {item.name}
                        {item.isRetrograde ? " ℞" : ""}
                      </div>
                      <div className="text-[10px] text-[var(--muted)] truncate">
                        {item.completesNatalChannel
                          ? `Bridges Ch ${item.harmonicChannelId}`
                          : item.conjunctions[0]
                          ? `${item.conjunctions[0].aspectSymbol} ${item.conjunctions[0].bodyName} (${item.conjunctions[0].orbDeg.toFixed(1)}°)`
                          : `${item.zodiacFormatted} · ${item.centerName}`}
                      </div>
                    </div>
                    <span className="shrink-0 font-mono font-semibold text-[var(--primary)]">
                      G{item.sub.gate}.{item.sub.line}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "PROGRESSIONS" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3">
            <div className="min-w-0">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                <CalendarClock className="h-4 w-4 shrink-0" />
                Day-for-a-Year Secondary Progressions
              </span>
              {secondaryProgression && (
                <p className="mt-1 text-xs text-[var(--muted)] break-words">
                  Age {secondaryProgression.ageYears.toFixed(1)} yrs · Progressed Ephemeris Moment:{" "}
                  <strong className="font-mono text-[var(--ink)]">
                    {secondaryProgression.progressedMomentFormatted}
                  </strong>
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <input
                type="datetime-local"
                value={formatDateTimeInput(progressionEpochMs)}
                onChange={(e) => {
                  const parsed = Date.parse(e.target.value + ":00Z");
                  if (!Number.isNaN(parsed)) updateProgressionEpochMs(parsed);
                }}
                className="min-w-0 flex-1 sm:flex-none rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)]"
              />
              <select
                value={progressionFrame}
                onChange={(e) => selectProgressionFrame(e.target.value as any)}
                className="w-full sm:w-auto rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-2 text-xs text-[var(--ink)]"
              >
                {ALL_ZODIAC_FRAMES.map((f) => (
                  <option key={f} value={f}>
                    {ZODIAC_FRAME_META[f].shortLabel}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {secondaryProgression && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
                  Solar Arc Sub-Theme ({secondaryProgression.natalMinusProgressedSunDiffDeg.toFixed(1)}° arc)
                </span>
                <p className="text-sm text-[var(--ink)]">
                  {secondaryProgression.activeSolarArcSubTheme}
                </p>
                <div className="pt-2">
                  <span className="text-[11px] uppercase tracking-wider text-[var(--muted)] block mb-1.5">
                    6-Bit Boolean Evolution Signature
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {booleanProgBits.map((b) => (
                      <span
                        key={b.label}
                        className={`rounded-lg border px-2 py-1 font-mono text-[11px] ${
                          b.on
                            ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                            : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]"
                        }`}
                      >
                        {b.on ? "1" : "0"} · {b.label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Progressed Planetary Gates
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                  {secondaryProgression.progressedActivations.slice(0, 10).map((act) => (
                    <div
                      key={act.body}
                      className="flex min-w-0 items-center justify-between gap-2 rounded-lg bg-[var(--surface-low)] px-2.5 py-1.5"
                    >
                      <span className="truncate text-[var(--muted)]">
                        {PLANET_META[act.body].symbol} {PLANET_META[act.body].displayName}
                      </span>
                      <span className="shrink-0 font-mono font-semibold text-[var(--ink)]">
                        G{act.sub.gate}.{act.sub.line}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {secondaryProgression && secondaryProgression.progressedAsteroids.length > 0 && (
            <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
                Progressed Key Asteroids & HD Gates
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                {secondaryProgression.progressedAsteroids.map((ast) => (
                  <button
                    key={`pr_ast_${ast.id}`}
                    type="button"
                    onClick={() => openInspector({ kind: "Celestial", item: ast, sideLabel: "Progressed" })}
                    className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] px-3 py-2 text-left hover:border-[var(--primary)] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-[var(--ink)] truncate">
                        {ast.symbol} {ast.name}
                      </div>
                      <div className="text-[10px] text-[var(--muted)] truncate">{ast.zodiacFormatted}</div>
                    </div>
                    <span className="shrink-0 font-mono font-semibold text-[var(--primary)]">
                      G{ast.sub.gate}.{ast.sub.line}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "RETURNS" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                <Sparkles className="h-4 w-4" />
                Major Life Cycles (Solar, Saturn, Uranus, Chiron)
              </span>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Exact astronomical return instants solved numerically to sub-minute accuracy.
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs text-[var(--ink)]">
              Target Solar Return Year:
              <input
                type="number"
                value={returnsReferenceYear}
                onChange={(e) => updateReturnsYear(Number(e.target.value) || new Date().getFullYear())}
                className="w-24 rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--ink)]"
              />
            </label>
          </div>

          {lifeReturns && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {lifeReturns.events.map((ev) => (
                <div
                  key={ev.title}
                  className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-lg font-semibold text-[var(--ink)]">{ev.title}</h4>
                    <span className="rounded-md bg-[var(--surface-low)] px-2 py-0.5 font-mono text-[11px] text-[var(--primary)]">
                      {ev.cyclePeriod}
                    </span>
                  </div>
                  <div className="font-mono text-xs text-[var(--secondary)]">
                    {ev.exactUtcFormatted} · {ev.ageApprox}
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--muted)]">{ev.keynote}</p>
                  <div className="text-[11px] font-mono text-[var(--ink)] break-words">
                    Return Cross: {ev.chart.incarnationCross.name} · Profile {ev.chart.profile.code}
                  </div>
                  {(ev.asteroidHighlights.length > 0 || ev.starHighlights.length > 0) && (
                    <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-2.5 text-[11px] space-y-1.5">
                      <div className="font-semibold uppercase tracking-wider text-[10px] text-[var(--muted)]">
                        Return Asteroids & Active Fixed Stars (+ HD Gates)
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {ev.asteroidHighlights.map((item) => (
                          <button
                            key={`ra_${ev.title}_${item.id}`}
                            type="button"
                            onClick={() =>
                              openInspector({ kind: "Celestial", item, sideLabel: ev.title })
                            }
                            className="rounded-lg border border-[var(--divider)] bg-[var(--card)] px-2 py-1 font-mono text-[10px] text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
                          >
                            {item.symbol} {item.name} · G{item.sub.gate}.{item.sub.line}
                          </button>
                        ))}
                        {ev.starHighlights.map((item) => (
                          <button
                            key={`rs_${ev.title}_${item.id}`}
                            type="button"
                            onClick={() =>
                              openInspector({ kind: "Celestial", item, sideLabel: ev.title })
                            }
                            className="rounded-lg border border-amber-400/40 bg-[var(--card)] px-2 py-1 font-mono text-[10px] text-amber-200 hover:border-amber-400 cursor-pointer"
                          >
                            ★ {item.name} · G{item.sub.gate}.{item.sub.line}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "SYNASTRY" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3">
              <div className="min-w-0">
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                  <GitCompare className="h-4 w-4 shrink-0" />
                  Composite Synastry & Electromagnetic Bridges
                </span>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Select another saved chart or enter a custom partner birthdate to inspect electromagnetic, companionship, dominance, and compromise dynamics.
                </p>
              </div>
              {charts.length > 1 && (
                <select
                  value={useCustomPartner ? "__custom__" : partnerChartId ?? ""}
                  onChange={(e) => {
                    if (e.target.value !== "__custom__") selectPartnerSavedChart(e.target.value);
                  }}
                  className="w-full sm:w-auto rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)]"
                >
                  {charts.map((c) => (
                    <option key={c.id} value={c.id}>
                      Partner: {c.name} ({c.birthDate})
                    </option>
                  ))}
                  {useCustomPartner && <option value="__custom__">Custom Partner Input</option>}
                </select>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const customInput: BirthInput = {
                  ...customPartnerInput,
                  name: partnerDraftName.trim() || "Partner",
                  birthDate: partnerDraftDate,
                  birthTime: partnerDraftTime,
                };
                applyCustomPartnerInput(customInput);
              }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 items-end gap-2.5 border-t border-[var(--divider)] pt-3"
            >
              <label className="flex flex-col gap-1 text-[11px] text-[var(--muted)]">
                Custom Partner Name
                <input
                  type="text"
                  value={partnerDraftName}
                  onChange={(e) => setPartnerDraftName(e.target.value)}
                  className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-2.5 py-2 text-xs text-[var(--ink)]"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-[var(--muted)]">
                Birth Date
                <input
                  type="date"
                  value={partnerDraftDate}
                  onChange={(e) => setPartnerDraftDate(e.target.value)}
                  className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-2.5 py-2 font-mono text-xs text-[var(--ink)]"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-[var(--muted)]">
                Birth Time
                <input
                  type="time"
                  value={partnerDraftTime}
                  onChange={(e) => setPartnerDraftTime(e.target.value)}
                  className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-2.5 py-2 font-mono text-xs text-[var(--ink)]"
                />
              </label>
              <button
                type="submit"
                className="w-full rounded-xl bg-[var(--secondary)] px-3.5 py-2 text-xs font-semibold text-[var(--on-secondary)] cursor-pointer"
              >
                Compute Composite
              </button>
            </form>
          </div>

          {compositeResult && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-6 rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 space-y-3">
                <h3 className="font-display text-xl font-semibold text-[var(--ink)]">
                  {compositeResult.primaryName} + {compositeResult.partnerName}
                </h3>
                <p className="text-sm text-[var(--primary)] font-medium">
                  {compositeResult.relationshipTheme}
                </p>

                <div className="space-y-2 text-xs">
                  <div>
                    <strong className="text-[var(--secondary)]">⚡ Electromagnetic Channels:</strong>{" "}
                    {compositeResult.electromagneticChannels.map((c) => `${c.id} ${c.name}`).join(", ") || "None"}
                  </div>
                  <div>
                    <strong className="text-[var(--ink)]">🤝 Companionship Channels:</strong>{" "}
                    {compositeResult.companionshipChannels.map((c) => `${c.id} ${c.name}`).join(", ") || "None"}
                  </div>
                  <div>
                    <strong className="text-[var(--muted)]">Dominance ({compositeResult.primaryName}):</strong>{" "}
                    {compositeResult.dominanceChannelsA.map((c) => c.id).join(", ") || "None"}
                  </div>
                  <div>
                    <strong className="text-[var(--muted)]">Dominance ({compositeResult.partnerName}):</strong>{" "}
                    {compositeResult.dominanceChannelsB.map((c) => c.id).join(", ") || "None"}
                  </div>
                </div>

                {compositeResult.compromiseNotes.length > 0 && (
                  <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 text-xs space-y-1">
                    <div className="font-semibold text-[var(--ink)]">Compromise Channels</div>
                    {compositeResult.compromiseNotes.map((n, i) => (
                      <p key={i} className="text-[var(--muted)]">
                        • {n}
                      </p>
                    ))}
                  </div>
                )}

                {compositeResult.celestialSynastryHits.length > 0 && (
                  <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 text-xs space-y-1.5">
                    <div className="font-semibold text-[var(--primary)]">
                      Synastry Fixed Stars & Bonding Asteroids (+ HD Gates)
                    </div>
                    {compositeResult.celestialSynastryHits.map((hit, i) => (
                      <div key={i} className="rounded-lg bg-[var(--card)] p-2 space-y-0.5">
                        <div className="flex flex-wrap items-center justify-between gap-1 font-medium text-[var(--ink)]">
                          <span>{hit.title}</span>
                          <span className="font-mono text-[10px] text-[var(--primary)]">
                            {hit.gateLabel} · {hit.orbDeg.toFixed(1)}°
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--muted)]">{hit.detail}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-6 rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4">
                <BodyGraphCanvas chart={activeFrameChart} compact />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
