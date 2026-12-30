import React, { useMemo, useState } from "react";
import { RotateCcw, Send, Sparkles } from "lucide-react";
import { HdAssetLoader } from "../engine/hdAssetLoader";
import { TwinTraitEngine } from "../engine/twinTraitEngine";
import {
  TwinTriggerEngine,
  type TriggeredHexagram,
} from "../engine/twinTriggerEngine";
import { useAppState } from "../hooks/useAppState";
import { ZODIAC_FRAME_META } from "../types/models";

function ChainHexagramSummary({ hex }: { hex: TriggeredHexagram }) {
  const aa = TwinTriggerEngine.aminoAcidFor(hex.gate);
  return (
    <span className="inline-flex items-center gap-1 rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink)]">
      <span>{TwinTriggerEngine.glyphOf(hex.gate)}</span>
      <span className="font-semibold text-[var(--primary)]">G{hex.gate}</span>
      <span className="text-[10px] text-[var(--muted)]">
        {aa === "*" ? "stop" : aa}
      </span>
    </span>
  );
}

export const TwinTriggersPanel: React.FC = () => {
  const {
    selectedZodiacFrame,
    twinTraits,
    twinTriggerState,
    twinCanGoBack,
    twinHears,
    twinGoesBack,
  } = useAppState();

  const [sayText, setSayText] = useState("");
  const tmpl = useMemo(() => HdAssetLoader.bodyGraphTemplate(), []);
  const gateNames = useMemo(() => {
    const m = new Map<number, string>();
    for (const g of tmpl.gateCatalog) m.set(g.gate, g.name);
    return m;
  }, [tmpl.gateCatalog]);

  const sortedCounts = useMemo(
    () =>
      Object.entries(twinTriggerState.counts)
        .map(([g, c]) => [Number(g), c] as const)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 12),
    [twinTriggerState.counts]
  );

  const sortedNudges = useMemo(
    () =>
      Object.entries(twinTriggerState.nudges)
        .map(([k, v]) => {
          const [frame, gateStr, lineStr] = k.split("/");
          return {
            key: k,
            frame,
            gate: Number(gateStr),
            line: Number(lineStr),
            v,
          };
        })
        .sort((a, b) => Math.abs(b.v) - Math.abs(a.v))
        .slice(0, 12),
    [twinTriggerState.nudges]
  );

  const heldEntries = useMemo(
    () => Object.entries(twinTriggerState.held),
    [twinTriggerState.held]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sayText.trim()) return;
    twinHears(sayText);
    setSayText("");
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-[var(--ink)]">
              <Sparkles className="h-4 w-4 text-[var(--primary)] shrink-0" />
              Situations & What Reaches It
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Words read into 3-word nucleotide codons land as hexagram chains joined by Resonance (=) or Harmony (–) and nudge traits along Center & Sun polarity.
            </p>
          </div>
          {twinCanGoBack && (
            <button
              type="button"
              onClick={twinGoesBack}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Take the last one back
            </button>
          )}
        </div>

        {/* Say something composer */}
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={sayText}
            onChange={(e) => setSayText(e.target.value)}
            placeholder="Say something to your twin (reads 3-word codons + BANTU letter shakes)..."
            className="flex-1 min-w-0 rounded-xl border border-[var(--outline)] bg-[var(--surface-low)] px-3.5 py-2.5 text-xs text-[var(--ink)] focus:border-[var(--primary)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!sayText.trim() || !twinTraits}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-semibold text-[var(--on-primary)] disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Send className="h-3.5 w-3.5" />
            Feed Words
          </button>
        </form>

        {/* Live telemetry bar: Waiting buffer, Open Chain, Held Emotional Wave, Day Sun */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
          <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3">
            <div className="text-[10px] font-mono uppercase text-[var(--muted)]">
              Word Buffer
            </div>
            <div className="mt-1 font-mono font-semibold text-[var(--ink)]">
              {twinTriggerState.waiting.length} of 3 words
            </div>
            <div className="text-[10px] text-[var(--muted)]">
              {twinTriggerState.waiting.map((n) => n.lines).join(" · ") || "Ready for next 3 words"}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3">
            <div className="text-[10px] font-mono uppercase text-[var(--muted)]">
              Open Chain
            </div>
            <div className="mt-1 font-mono font-semibold text-[var(--ink)]">
              {twinTriggerState.openChain.length} hexagram(s)
            </div>
            <div className="mt-1 flex flex-wrap gap-1">
              {twinTriggerState.openChain.slice(-4).map((h, i) => (
                <span key={`oc_${i}`} className="font-mono text-[11px] text-[var(--primary)]">
                  {h.joinedBy === "RESONANCE" ? "= " : h.joinedBy === "HARMONY" ? "– " : ""}
                  {TwinTriggerEngine.glyphOf(h.gate)}
                  {h.gate}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3">
            <div className="text-[10px] font-mono uppercase text-[var(--muted)]">
              Today&apos;s Sun Mesh
            </div>
            {twinTriggerState.day[selectedZodiacFrame] ? (
              <div className="mt-1 font-mono font-semibold text-[#38bdf8]">
                Gate {twinTriggerState.day[selectedZodiacFrame][0]}.
                {twinTriggerState.day[selectedZodiacFrame][1]}
              </div>
            ) : (
              <div className="mt-1 font-mono text-[var(--muted)]">Calculated on next input</div>
            )}
            <div className="text-[10px] text-[var(--muted)]">
              {ZODIAC_FRAME_META[selectedZodiacFrame].shortLabel} frame
            </div>
          </div>

          <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3">
            <div className="text-[10px] font-mono uppercase text-[var(--muted)]">
              Solar Plexus Wave Held
            </div>
            <div className="mt-1 font-mono font-semibold text-amber-300">
              {heldEntries.length} gate line(s)
            </div>
            <div className="text-[10px] text-[var(--muted)]">
              Negative emotional drops accumulate before releasing
            </div>
          </div>
        </div>

        {/* Hexagram counts */}
        {sortedCounts.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {sortedCounts.map(([gate, count]) => (
              <span
                key={`cnt_${gate}`}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink)]"
              >
                <span>{TwinTriggerEngine.glyphOf(gate)}</span>
                <span>G{gate}</span>
                <span className="text-[var(--primary)]">×{count}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Situations List */}
      <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
            Situations ({twinTriggerState.situations.length})
          </span>
          <span className="text-[11px] text-[var(--muted)]">
            Checked against Authority wait & type entry timing
          </span>
        </div>

        {twinTriggerState.situations.length === 0 ? (
          <p className="text-xs text-[var(--muted)]">
            No closed Situations yet. Feed two or more joined codon chains (or let the Swarm walk matching concepts) to land a Situation.
          </p>
        ) : (
          <div className="space-y-2.5">
            {twinTriggerState.situations.map((sit, idx) => {
              const standing = twinTraits
                ? TwinTriggerEngine.standing(
                    sit,
                    twinTraits,
                    Date.now(),
                    selectedZodiacFrame
                  )
                : null;
              return (
                <div
                  key={`sit_${sit.atMs}_${idx}`}
                  className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {sit.chain.map((hex, hIdx) => (
                        <React.Fragment key={`h_${hIdx}`}>
                          {hex.joinedBy && (
                            <span className="font-mono text-xs font-bold text-[var(--secondary)]">
                              {hex.joinedBy === "RESONANCE" ? "=" : "–"}
                            </span>
                          )}
                          <ChainHexagramSummary hex={hex} />
                        </React.Fragment>
                      ))}
                    </div>
                    {standing && (
                      <span
                        className={`font-mono text-[10px] font-semibold px-2 py-0.5 rounded border ${
                          standing.isCorrect
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                            : "border-amber-500/40 bg-amber-500/10 text-amber-300"
                        }`}
                      >
                        {standing.feelsLike}
                      </span>
                    )}
                  </div>

                  {sit.touched.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 text-[10px] font-mono text-[var(--muted)]">
                      {sit.touched.slice(0, 6).map((t, ti) => (
                        <span
                          key={`st_${ti}`}
                          className="rounded bg-[var(--card)] px-2 py-0.5 border border-[var(--divider)]"
                        >
                          {t.frame === "tropical" ? "Being" : t.frame} {t.gate}.{t.line}{" "}
                          {t.by >= 0 ? "+" : ""}
                          {(t.by * 100).toFixed(2)}%
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* What Moved (Trait Nudges) */}
      {sortedNudges.length > 0 && (
        <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-2.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
            What Reached & Moved ({sortedNudges.length})
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {sortedNudges.map((item) => {
              const title = twinTraits
                ? TwinTraitEngine.traitAt(
                    twinTraits,
                    item.frame as typeof selectedZodiacFrame,
                    item.gate,
                    item.line
                  ).title
                : gateNames.get(item.gate) ?? "";
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] text-[var(--ink)] truncate">
                      {item.gate}.{item.line} · {title}
                    </div>
                    <div className="text-[10px] text-[var(--muted)]">{item.frame}</div>
                  </div>
                  <span
                    className={`font-mono text-xs font-bold shrink-0 ${
                      item.v >= 0 ? "text-emerald-300" : "text-rose-300"
                    }`}
                  >
                    {item.v >= 0 ? "+" : ""}
                    {(item.v * 100).toFixed(2)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
