import React, { useMemo, useState } from "react";
import { Dices, Search, Sparkles } from "lucide-react";
import { GoldenPathCanvas } from "../components/GoldenPathCanvas";
import { GeneKeysEngine, type HologeneticSphere } from "../engine/geneKeysEngine";
import { YiJingEngine, type HexagramCastResult } from "../engine/yiJingEngine";
import { useAppState } from "../hooks/useAppState";

export const GeneKeysAndYiJingScreen: React.FC = () => {
  const { activeFrameChart } = useAppState();
  const [tab, setTab] = useState<"PATH" | "KEYS_64" | "YIJING">("PATH");
  const [selectedSphere, setSelectedSphere] = useState<HologeneticSphere | null>(null);
  const [searchKey, setSearchKey] = useState("");
  const [activeKeyNum, setActiveKeyNum] = useState<number>(1);
  const [castQuestion, setCastQuestion] = useState("");
  const [castResult, setCastResult] = useState<HexagramCastResult | null>(null);

  const profile = useMemo(() => {
    if (!activeFrameChart) return null;
    return GeneKeysEngine.computeHologeneticProfile(activeFrameChart);
  }, [activeFrameChart]);

  const allKeys = useMemo(() => GeneKeysEngine.allKeys(), []);
  const filteredKeys = useMemo(() => {
    const q = searchKey.trim().toLowerCase();
    if (!q) return allKeys;
    return allKeys.filter(
      (k) =>
        String(k.key).includes(q) ||
        k.shadow.toLowerCase().includes(q) ||
        k.gift.toLowerCase().includes(q) ||
        k.siddhi.toLowerCase().includes(q)
    );
  }, [allKeys, searchKey]);

  const selectedKeySpec = GeneKeysEngine.forKey(activeKeyNum);
  const selectedHexagram = YiJingEngine.hexagram(activeKeyNum);

  if (!activeFrameChart || !profile) return null;

  const activeSphere = selectedSphere ?? profile.activationSequence[0];

  const handleCastHexagram = () => {
    const seedInput = castQuestion.trim() || `${Date.now()}_${activeFrameChart.input.name}`;
    setCastResult(YiJingEngine.castThreeCoins(seedInput));
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-2 sm:p-2.5">
        {(
          [
            ["PATH", "Hologenetic Golden Path"],
            ["KEYS_64", "64 Gene Keys Explorer"],
            ["YIJING", "I Ching Hexagram Oracle"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-2 sm:py-1.5 text-xs font-medium cursor-pointer ${
              tab === id
                ? "bg-[var(--primary)] text-[var(--on-primary)] font-semibold"
                : "text-[var(--muted)] hover:bg-[var(--surface-low)] hover:text-[var(--ink)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "PATH" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4">
            <h3 className="font-display text-base font-semibold text-[var(--ink)] mb-2 text-center">
              11-Sphere Golden Path
            </h3>
            <GoldenPathCanvas
              profile={profile}
              selectedSphereName={activeSphere.sphereName}
              onSelectSphere={setSelectedSphere}
            />
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--primary)] break-words">
                  {activeSphere.sequence} Sequence · {activeSphere.sourcePlanetLabel}
                </span>
                <span className="rounded-lg bg-[var(--surface)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--ink)] shrink-0">
                  Gene Key {activeSphere.gate}.{activeSphere.line}
                </span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[var(--ink)] break-words">
                {activeSphere.sphereName}
              </h3>
              <p className="text-xs text-[var(--secondary)] break-words">{activeSphere.lineKeynote}</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 min-w-0">
                  <div className="text-[10px] uppercase text-[var(--muted)]">Shadow</div>
                  <div className="mt-1 text-sm font-semibold text-[var(--ink)] break-words">
                    {activeSphere.geneKey.shadow}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 min-w-0">
                  <div className="text-[10px] uppercase text-[var(--primary)]">Gift</div>
                  <div className="mt-1 text-sm font-semibold text-[var(--ink)] break-words">
                    {activeSphere.geneKey.gift}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 min-w-0">
                  <div className="text-[10px] uppercase text-[var(--secondary)]">Siddhi</div>
                  <div className="mt-1 text-sm font-semibold text-[var(--ink)] break-words">
                    {activeSphere.geneKey.siddhi}
                  </div>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[var(--muted)]">
                Codon Ring: <strong className="text-[var(--ink)]">{activeSphere.codonRing}</strong> (
                {activeSphere.aminoAcid}) · Programming Partner:{" "}
                <strong className="text-[var(--ink)]">
                  Key {activeSphere.geneKey.programmingPartner}
                </strong>
              </p>
              <p className="text-sm leading-relaxed text-[var(--ink)]">
                {activeSphere.geneKey.contemplationPrompt}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Dominant Codon Rings in Chart
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {profile.dominantCodonRings.map(([ring, count]) => (
                  <span
                    key={ring}
                    className="rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-1 text-xs text-[var(--ink)]"
                  >
                    {ring} <span className="font-mono text-[var(--primary)]">×{count}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "KEYS_64" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--muted)]" />
              <input
                type="text"
                value={searchKey}
                onChange={(e) => setSearchKey(e.target.value)}
                placeholder="Search key number, Shadow, Gift, or Siddhi..."
                className="w-full rounded-xl border border-[var(--outline)] bg-[var(--surface)] pl-9 pr-3 py-2 text-xs text-[var(--ink)] outline-none"
              />
            </div>
            <div className="max-h-96 overflow-y-auto space-y-1.5 pr-1">
              {filteredKeys.map((k) => {
                const inChart = activeFrameChart.allActivatedGates.has(k.key);
                return (
                  <button
                    key={k.key}
                    type="button"
                    onClick={() => setActiveKeyNum(k.key)}
                    className={`w-full rounded-xl border p-2.5 text-left text-xs cursor-pointer transition ${
                      activeKeyNum === k.key
                        ? "border-[var(--primary)] bg-[var(--primary-container)]/40"
                        : "border-[var(--divider)] bg-[var(--surface-low)] hover:border-[var(--outline)]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="font-mono font-semibold text-[var(--primary)]">
                        Key {k.key} {inChart ? "• In Chart" : ""}
                      </span>
                      <span className="text-[11px] text-[var(--muted)]">
                        Partner {k.programmingPartner}
                      </span>
                    </div>
                    <div className="mt-0.5 font-medium text-[var(--ink)] break-words">
                      {k.shadow} → {k.gift} → {k.siddhi}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-4 min-w-0">
            <div>
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--primary)] break-words">
                Gene Key {selectedKeySpec.key} · {selectedHexagram.chineseChar}{" "}
                {selectedHexagram.chinesePinyin} ({selectedHexagram.englishName})
              </span>
              <h3 className="mt-1 font-display text-xl sm:text-2xl font-semibold text-[var(--ink)] break-words">
                {selectedKeySpec.shadow} → {selectedKeySpec.gift} → {selectedKeySpec.siddhi}
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-[var(--ink)] break-words">
              {selectedKeySpec.contemplationPrompt}
            </p>
            <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-4 text-xs space-y-1.5 break-words">
              <div>
                <strong>Hexagram Structure:</strong> {selectedHexagram.lowerTrigram} below ·{" "}
                {selectedHexagram.upperTrigram} above
              </div>
              <div>
                <strong>Genetic Codon:</strong> {selectedHexagram.codon} ({selectedHexagram.aminoAcid})
              </div>
              <div>
                <strong>Nuclear Hexagram:</strong> #{selectedHexagram.nuclearKingWen} ·{" "}
                <strong>Opposite:</strong> #{selectedHexagram.oppositeKingWen}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "YIJING" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
              <Sparkles className="h-4 w-4 shrink-0" />
              I Ching Three-Coin Divination Oracle
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={castQuestion}
                onChange={(e) => setCastQuestion(e.target.value)}
                placeholder="Hold a concrete question aligned with your Inner Authority..."
                className="w-full sm:flex-1 min-w-0 rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3.5 py-2 text-xs text-[var(--ink)] outline-none"
              />
              <button
                type="button"
                onClick={handleCastHexagram}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--on-primary)] hover:opacity-90 cursor-pointer shrink-0"
              >
                <Dices className="h-4 w-4" />
                Cast Hexagram
              </button>
            </div>
          </div>

          {castResult && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 space-y-3">
                <span className="font-mono text-xs text-[var(--primary)]">
                  Primary Hexagram #{castResult.primary.kingWen}
                </span>
                <h3 className="font-display text-xl font-semibold text-[var(--ink)]">
                  {castResult.primary.chineseChar} {castResult.primary.chinesePinyin} —{" "}
                  {castResult.primary.englishName}
                </h3>
                <div className="flex flex-col-reverse gap-1.5 py-2 max-w-[160px]">
                  {castResult.primary.binaryBits.split("").map((bit, idx) => {
                    const moving = castResult.movingLines.includes(idx + 1);
                    return (
                      <div key={idx} className="flex items-center gap-2">
                        {bit === "1" ? (
                          <div
                            className={`h-2.5 flex-1 rounded ${
                              moving ? "bg-[var(--secondary)]" : "bg-[var(--primary)]"
                            }`}
                          />
                        ) : (
                          <div className="flex flex-1 gap-2">
                            <div
                              className={`h-2.5 flex-1 rounded ${
                                moving ? "bg-[var(--secondary)]" : "bg-[var(--primary)]"
                              }`}
                            />
                            <div
                              className={`h-2.5 flex-1 rounded ${
                                moving ? "bg-[var(--secondary)]" : "bg-[var(--primary)]"
                              }`}
                            />
                          </div>
                        )}
                        <span className="font-mono text-[10px] text-[var(--muted)]">
                          L{idx + 1}{moving ? "•" : ""}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs leading-relaxed text-[var(--ink)]">
                  {castResult.primary.judgement}
                </p>
                <p className="text-xs text-[var(--muted)]">{castResult.primary.image}</p>
              </div>

              {castResult.relating ? (
                <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 space-y-2.5">
                  <span className="font-mono text-xs text-[var(--secondary)]">
                    Transformed Hexagram #{castResult.relating.kingWen} (Moving Lines:{" "}
                    {castResult.movingLines.join(", ")})
                  </span>
                  <h3 className="font-display text-xl font-semibold text-[var(--ink)]">
                    {castResult.relating.chineseChar} {castResult.relating.chinesePinyin} —{" "}
                    {castResult.relating.englishName}
                  </h3>
                  <p className="text-xs text-[var(--ink)]">{castResult.relating.judgement}</p>
                  <p className="text-xs text-[var(--muted)]">{castResult.relating.geneKeySpectrum}</p>
                </div>
              ) : (
                <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 flex items-center justify-center text-xs text-[var(--muted)]">
                  Static Hexagram — no changing lines in this cast.
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
