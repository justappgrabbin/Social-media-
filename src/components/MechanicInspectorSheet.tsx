import React, { useEffect, useMemo, useState } from "react";
import { BookmarkCheck, Sparkles, X } from "lucide-react";
import { CENTER_META, PLANET_META } from "../types/models";
import { GeneKeysEngine } from "../engine/geneKeysEngine";
import { HdAssetLoader } from "../engine/hdAssetLoader";
import { LineMechanicsEngine } from "../engine/lineMechanicsEngine";
import { YiJingEngine } from "../engine/yiJingEngine";
import { useAppState } from "../hooks/useAppState";

export const MechanicInspectorSheet: React.FC = () => {
  const {
    inspectorTarget,
    openInspector,
    activeFrameChart,
    r16State,
    saveMechanicNote,
  } = useAppState();

  const noteKey = useMemo(() => {
    if (!inspectorTarget) return "";
    switch (inspectorTarget.kind) {
      case "Center":
        return `center_${inspectorTarget.centerId}`;
      case "Channel":
        return `channel_${inspectorTarget.channel.id}`;
      case "Gate":
        return `gate_${inspectorTarget.gate.gate}`;
      case "RawGate":
        return `gate_${inspectorTarget.gateNumber}`;
      case "Activation":
        return `act_${inspectorTarget.sideLabel}_${inspectorTarget.activation.body}`;
      case "Celestial":
        return `celestial_${inspectorTarget.item.id}`;
      case "Variable":
        return `var_${inspectorTarget.shortCode}`;
    }
  }, [inspectorTarget]);

  const [draftNote, setDraftNote] = useState("");

  useEffect(() => {
    if (noteKey) {
      setDraftNote(r16State.mechanicNotes[noteKey] ?? "");
    }
  }, [noteKey, r16State.mechanicNotes]);

  if (!inspectorTarget) return null;

  const tmpl = HdAssetLoader.isAssetsLoaded() ? HdAssetLoader.bodyGraphTemplate() : null;

  const renderGateDetails = (gateNum: number, lineNum?: number) => {
    const gk = GeneKeysEngine.forKey(gateNum);
    const hex = YiJingEngine.hexagram(gateNum);
    const codon = LineMechanicsEngine.codonForGate(gateNum);
    const godhead = LineMechanicsEngine.godheadForGate(gateNum);
    const meta = tmpl?.gateCatalog.find((g) => g.gate === gateNum);
    const lines = LineMechanicsEngine.linesForGate(gateNum);
    const activeLineSpec = lineNum ? LineMechanicsEngine.lineForGate(gateNum, lineNum) : null;

    const pBodies = activeFrameChart?.personalityActivations
      .filter((a) => a.sub.gate === gateNum)
      .map((a) => `${PLANET_META[a.body].symbol} ${PLANET_META[a.body].displayName} .${a.sub.line}`) ?? [];
    const dBodies = activeFrameChart?.designActivations
      .filter((a) => a.sub.gate === gateNum)
      .map((a) => `${PLANET_META[a.body].symbol} ${PLANET_META[a.body].displayName} .${a.sub.line}`) ?? [];

    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--primary)]">
                Gate {gateNum} · {meta ? CENTER_META[meta.center].displayName : ""}
              </span>
              <h3 className="font-display text-xl font-semibold text-[var(--ink)]">
                {meta?.name ?? hex.englishName}
              </h3>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {hex.chineseChar} {hex.chinesePinyin} · Codon Ring: {codon.codonRingName} ({codon.aminoAcid}) · {godhead.name}
              </p>
            </div>
            {(pBodies.length > 0 || dBodies.length > 0) && (
              <div className="flex flex-col items-end gap-1 text-xs">
                {pBodies.map((b) => (
                  <span key={b} className="font-mono text-[var(--personality-accent)]">
                    P: {b}
                  </span>
                ))}
                {dBodies.map((b) => (
                  <span key={b} className="font-mono text-[var(--design-accent)]">
                    D: {b}
                  </span>
                ))}
              </div>
            )}
          </div>
          {meta?.summary && <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink)]">{meta.summary}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-[var(--muted)]">Shadow</span>
            <p className="mt-1 text-sm font-semibold text-[var(--ink)] break-words">{gk.shadow}</p>
          </div>
          <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-[var(--primary)]">Gift</span>
            <p className="mt-1 text-sm font-semibold text-[var(--ink)] break-words">{gk.gift}</p>
          </div>
          <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-[var(--secondary)]">Siddhi</span>
            <p className="mt-1 text-sm font-semibold text-[var(--ink)] break-words">{gk.siddhi}</p>
          </div>
        </div>

        {activeLineSpec && (
          <div className="rounded-xl border border-[var(--primary)]/40 bg-[var(--primary-container)]/40 p-4">
            <div className="font-mono text-xs font-semibold text-[var(--primary)]">
              Line {activeLineSpec.line}: {activeLineSpec.title}
            </div>
            <p className="mt-1.5 text-xs text-[var(--ink)]">
              <strong className="text-emerald-300">▲ {PLANET_META[activeLineSpec.exaltedPlanet].symbol} Exalted:</strong>{" "}
              {activeLineSpec.exaltedNote}
            </p>
            <p className="mt-1 text-xs text-[var(--ink)]">
              <strong className="text-rose-300">▼ {PLANET_META[activeLineSpec.detrimentPlanet].symbol} Detriment:</strong>{" "}
              {activeLineSpec.detrimentNote}
            </p>
          </div>
        )}

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
            Six Lines & Planetary Fixings
          </h4>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {lines.map((ln) => (
              <div
                key={ln.line}
                className={`rounded-lg border p-2.5 text-xs ${
                  ln.line === lineNum
                    ? "border-[var(--primary)] bg-[var(--surface)]"
                    : "border-[var(--divider)] bg-[var(--surface-low)]"
                }`}
              >
                <div className="font-semibold text-[var(--ink)]">
                  .{ln.line} {ln.title}
                </div>
                <div className="mt-1 text-[var(--muted)]">
                  ▲ {PLANET_META[ln.exaltedPlanet].symbol} {ln.exaltedNote}
                </div>
                <div className="mt-0.5 text-[var(--muted)]">
                  ▼ {PLANET_META[ln.detrimentPlanet].symbol} {ln.detrimentNote}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (inspectorTarget.kind) {
      case "Center": {
        const cId = inspectorTarget.centerId;
        const meta = CENTER_META[cId];
        const isDefined = activeFrameChart?.definedCenters.has(cId) ?? false;
        const centerGates = (tmpl?.gateCatalog.filter((g) => g.center === cId) ?? []).map((g) => g.gate);
        const constantsMeta = HdAssetLoader.isAssetsLoaded()
          ? HdAssetLoader.constants().centersMeta?.[cId.toLowerCase().replace("solar_plexus", "solarPlexus").replace("ego", "heart")]
          : null;
        return (
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--primary)]">
                  {(constantsMeta as { biologicalTheme?: string } | null)?.biologicalTheme || `${meta.displayName} Center Mechanics`}
                </span>
                <span
                  className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                    isDefined
                      ? "bg-[var(--primary-container)] text-[var(--on-primary-container)]"
                      : "bg-[var(--surface)] text-[var(--muted)]"
                  }`}
                >
                  {isDefined ? "Defined (Consistent)" : "Undefined / Open (Receptive)"}
                </span>
              </div>
              <h3 className="mt-1 font-display text-2xl font-semibold text-[var(--ink)]">{meta.displayName} Center</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink)]">
                {isDefined
                  ? constantsMeta?.definedTheme ?? "Emits a consistent, reliable energetic frequency that shapes your decisions."
                  : constantsMeta?.undefinedTheme ?? "Samples and amplifies incoming transit and aura waves here."}
              </p>
            </div>

            {centerGates.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
                  Gates Anchored in {meta.displayName}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {centerGates.map((g) => {
                    const active = activeFrameChart?.allActivatedGates.has(g);
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => openInspector({ kind: "RawGate", gateNumber: g })}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-mono transition cursor-pointer ${
                          active
                            ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                            : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)] hover:text-[var(--ink)]"
                        }`}
                      >
                        Gate {g}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      }
      case "Channel": {
        const ch = inspectorTarget.channel;
        return (
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-4">
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--primary)]">
                Channel {ch.id} · {ch.circuit} Circuit
              </span>
              <h3 className="mt-1 font-display text-2xl font-semibold text-[var(--ink)]">{ch.name}</h3>
              <p className="mt-1 text-xs text-[var(--muted)]">
                {CENTER_META[ch.spec.centerA].displayName} ↔ {CENTER_META[ch.spec.centerB].displayName} ·{" "}
                Personality hits: {ch.personalityCount} · Design hits: {ch.designCount}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink)]">{ch.spec.keynote}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => openInspector({ kind: "RawGate", gateNumber: ch.spec.gateA })}
                className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] p-3 text-left hover:border-[var(--primary)] cursor-pointer"
              >
                <div className="font-mono text-xs text-[var(--primary)]">Gate {ch.spec.gateA}</div>
                <div className="text-xs text-[var(--muted)] mt-0.5">Inspect harmonic gate</div>
              </button>
              <button
                type="button"
                onClick={() => openInspector({ kind: "RawGate", gateNumber: ch.spec.gateB })}
                className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] p-3 text-left hover:border-[var(--primary)] cursor-pointer"
              >
                <div className="font-mono text-xs text-[var(--primary)]">Gate {ch.spec.gateB}</div>
                <div className="text-xs text-[var(--muted)] mt-0.5">Inspect harmonic gate</div>
              </button>
            </div>
          </div>
        );
      }
      case "Gate":
        return renderGateDetails(inspectorTarget.gate.gate);
      case "RawGate":
        return renderGateDetails(inspectorTarget.gateNumber);
      case "Activation": {
        const { sideLabel, activation } = inspectorTarget;
        const pMeta = PLANET_META[activation.body];
        return (
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--primary)]">
                  {sideLabel} Activation · {pMeta.symbol} {pMeta.displayName}
                </span>
                <span className="font-mono text-xs text-[var(--muted)]">
                  {activation.zodiacFormatted} ({activation.longitudeDeg.toFixed(2)}°)
                </span>
              </div>
              <p className="mt-2 font-mono text-sm text-[var(--ink)]">
                Gate {activation.sub.gate}.{activation.sub.line} · Color {activation.sub.color} · Tone{" "}
                {activation.sub.tone} · Base {activation.sub.base}
              </p>
            </div>
            {renderGateDetails(activation.sub.gate, activation.sub.line)}
          </div>
        );
      }
      case "Celestial": {
        const { item, sideLabel } = inspectorTarget;
        const magStr =
          item.magnitude !== null && item.magnitude !== undefined && item.magnitude < 90
            ? `Mag ${item.magnitude.toFixed(2)}`
            : item.kind === "star"
            ? "Galactic Core Anchor"
            : null;
        return (
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--outline)] bg-[var(--surface-low)] p-4 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--primary)]">
                    {sideLabel ? `${sideLabel} · ` : ""}
                    {item.kind === "star" ? "Big Fixed Star / Galactic Anchor" : item.groupLabel}
                  </span>
                  <h3 className="mt-0.5 font-display text-xl sm:text-2xl font-semibold text-[var(--ink)] break-words">
                    {item.symbol} {item.name}
                    {item.isRetrograde ? " ℞" : ""}
                  </h3>
                  <p className="text-xs text-[var(--muted)]">
                    {item.subtitle}
                    {magStr ? ` · ${magStr}` : ""}
                    {item.spectralType ? ` · Spectral ${item.spectralType}` : ""}
                    {item.planetaryNature ? ` · Nature: ${item.planetaryNature}` : ""}
                  </p>
                </div>
                <div className="text-right font-mono text-xs shrink-0">
                  <div className="font-semibold text-[var(--primary)]">{item.zodiacFormatted}</div>
                  {item.houseNumber && (
                    <div className="text-[var(--muted)]">House {item.houseNumber}</div>
                  )}
                  <div className="text-[var(--secondary)]">
                    Gate {item.sub.gate}.{item.sub.line}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-[var(--divider)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)]">
                Gate {item.sub.gate}.{item.sub.line}.{item.sub.color}.{item.sub.tone}.{item.sub.base} ·{" "}
                {item.gateName} ({item.centerName} · {item.circuit})
              </div>

              {item.completesNatalChannel && item.harmonicChannelId && (
                <div className="rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                  Harmonic Bridge: Connects to natal Gate {item.harmonicGate} to illuminate Channel{" "}
                  <strong>
                    {item.harmonicChannelId} ({item.harmonicChannelName})
                  </strong>
                  .
                </div>
              )}

              <div className="space-y-2 text-xs leading-relaxed text-[var(--ink)]">
                <div>
                  <span className="font-semibold uppercase tracking-wider text-[10px] text-[var(--primary)] block">
                    Archetype & Astronomical Context
                  </span>
                  <p className="mt-0.5">{item.overviewExplanation}</p>
                </div>
                <div>
                  <span className="font-semibold uppercase tracking-wider text-[10px] text-[var(--secondary)] block">
                    HD Gate {item.sub.gate}.{item.sub.line} Placement Meaning
                  </span>
                  <p className="mt-0.5">{item.gatePositionExplanation}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <div className="rounded-lg border border-[var(--divider)] bg-[var(--surface)] p-2.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300 block">
                      Aligned Gift Expression
                    </span>
                    <p className="mt-1 text-[11px] text-[var(--ink)]">{item.natalGuidance}</p>
                  </div>
                  <div className="rounded-lg border border-[var(--divider)] bg-[var(--surface)] p-2.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-300 block">
                      Shadow / Retrograde Watchout
                    </span>
                    <p className="mt-1 text-[11px] text-[var(--ink)]">{item.shadowWarning}</p>
                  </div>
                </div>
              </div>

              {item.conjunctions.length > 0 && (
                <div className="pt-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)] block mb-1">
                    Tight Conjunctions & Oppositions
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {item.conjunctions.map((c, idx) => (
                      <span
                        key={idx}
                        className="rounded-md border border-[var(--primary)]/40 bg-[var(--primary-container)]/35 px-2 py-0.5 font-mono text-[11px] text-[var(--ink)]"
                      >
                        {c.aspectSymbol} {c.bodyName} ({c.orbDeg.toFixed(2)}°)
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {renderGateDetails(item.sub.gate, item.sub.line)}
          </div>
        );
      }
      case "Variable": {
        const vars = activeFrameChart?.variables;
        const arrow = vars
          ? [
              vars.topLeftDigestive,
              vars.bottomLeftEnvironment,
              vars.topRightAwareness,
              vars.bottomRightPerspective,
            ].find((a) => a.shortCode === inspectorTarget.shortCode)
          : null;
        return (
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-4">
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--primary)]">
                Variable Substructure · {arrow?.side ?? inspectorTarget.shortCode}
              </span>
              <h3 className="mt-1 font-display text-2xl font-semibold text-[var(--ink)]">
                {arrow?.title ?? "PHS / Variable Arrow"}
              </h3>
              {arrow && (
                <>
                  <p className="mt-2 font-mono text-xs text-[var(--secondary)]">
                    Orientation: {arrow.orientation} · Color {arrow.colorNumber} ({arrow.colorName}) · Tone{" "}
                    {arrow.toneNumber}
                  </p>
                  <p className="mt-2.5 text-sm text-[var(--ink)]">{arrow.sensoryNote}</p>
                  <p className="mt-1.5 text-sm text-[var(--muted)]">{arrow.mindCognitiveFocus}</p>
                </>
              )}
            </div>
          </div>
        );
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-6 shadow-2xl">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--outline)] sm:hidden" />
        <div className="flex items-center justify-between border-b border-[var(--divider)] pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--primary)]" />
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--primary)]">
              Mechanic Inspector
            </span>
          </div>
          <button
            type="button"
            onClick={() => openInspector(null)}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)] cursor-pointer"
            aria-label="Close inspector"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {renderContent()}

        <div className="mt-5 border-t border-[var(--divider)] pt-4">
          <label className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              Personal Field Note ({noteKey})
            </span>
            <textarea
              rows={2}
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              placeholder="Record somatic observations or deconditioning notes for this mechanic..."
              className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--primary)]"
            />
          </label>
          <div className="mt-2.5 flex justify-end">
            <button
              type="button"
              onClick={() => saveMechanicNote(noteKey, draftNote)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--on-primary)] hover:opacity-90 cursor-pointer"
            >
              <BookmarkCheck className="h-3.5 w-3.5" />
              Save Field Note
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
