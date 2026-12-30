import React, { useMemo, useState } from "react";
import { Compass, Sparkles } from "lucide-react";
import { TaibuBaZiEngine } from "../engine/taibuBaZiEngine";
import { useAppState } from "../hooks/useAppState";

export const TaibuBaZiSection: React.FC = () => {
  const { activeFrameChart } = useAppState();
  const [questionNum, setQuestionNum] = useState(8);

  const bazi = useMemo(() => {
    if (!activeFrameChart) return null;
    return TaibuBaZiEngine.analyze(activeFrameChart.input, questionNum);
  }, [activeFrameChart, questionNum]);

  if (!activeFrameChart || !bazi) return null;

  const maxCount = Math.max(1, ...Object.values(bazi.elementCounts));

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">
              Taibu BaZi (Four Pillars of Destiny · Solar Terms)
            </span>
            <h3 className="mt-1 font-display text-2xl font-semibold text-[var(--ink)] break-words">
              Day Master: {bazi.dayMasterZh}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)] max-w-2xl break-words">
              {bazi.dayMasterDescription}
            </p>
          </div>
          <span className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] px-3 py-1.5 font-mono text-xs text-[var(--secondary)] max-w-full break-words">
            {bazi.solarTermMonthNote}
          </span>
        </div>
      </div>

      {/* 4 Pillars */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {bazi.pillars.map((p) => (
          <div
            key={p.pillarLabel}
            className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-3.5 sm:p-4 space-y-2 min-w-0"
          >
            <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-mono text-[var(--muted)]">
              <span>{p.pillarLabel}</span>
              <span className="break-words">{p.tenGodToDayMaster}</span>
            </div>
            <div className="text-center py-2 rounded-xl bg-[var(--surface-low)] border border-[var(--divider)] px-1">
              <div className="text-2xl font-bold text-[var(--primary)]">{p.stemZh}</div>
              <div className="text-[11px] text-[var(--muted)] break-words">
                {p.stemPinyin} ({p.polarity} {p.stemElement})
              </div>
              <div className="mt-2 text-2xl font-bold text-[var(--ink)]">{p.branchZh}</div>
              <div className="text-[11px] text-[var(--muted)] break-words">
                {p.branchPinyin} · {p.zodiacAnimal}
              </div>
            </div>
            <div className="text-[11px] text-[var(--muted)] break-words">
              Hidden Stems: <span className="text-[var(--ink)]">{p.hiddenStems.join(", ")}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Wu Xing Element Balance & Divination */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
              Five Elements Balance (Wu Xing)
            </span>
            <span className="text-xs text-[var(--muted)] break-words">
              Dominant: <strong className="text-[var(--ink)]">{bazi.dominantElement}</strong> ·{" "}
              Supplement: <strong className="text-[var(--secondary)]">{bazi.missingOrWeakElement}</strong>
            </span>
          </div>
          <div className="space-y-2">
            {Object.entries(bazi.elementCounts).map(([el, count]) => (
              <div key={el} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--ink)]">{el}</span>
                  <span className="font-mono text-[var(--primary)]">{count.toFixed(1)}</span>
                </div>
                <div className="h-2 w-full rounded-full bg-[var(--surface-low)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--primary)]"
                    style={{ width: `${Math.round((count / maxCount) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
              <Sparkles className="h-4 w-4 shrink-0" />
              Meihua Yishu & Xiao Liuren
            </span>
            <label className="flex items-center gap-2 text-xs text-[var(--muted)]">
              Seed #:
              <input
                type="number"
                min={1}
                max={99}
                value={questionNum}
                onChange={(e) => setQuestionNum(Math.max(1, Number(e.target.value) || 1))}
                className="w-16 rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-2 py-1 font-mono text-xs text-[var(--ink)]"
              />
            </label>
          </div>
          <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 text-xs space-y-1 min-w-0">
            <div className="font-semibold text-[var(--ink)] break-words">
              Plum Blossom (Meihua): {bazi.meihuaCast.upperTrigram} / {bazi.meihuaCast.lowerTrigram} · Moving Line{" "}
              {bazi.meihuaCast.movingLine}
            </div>
            <p className="text-[var(--muted)] break-words">{bazi.meihuaCast.interpretation}</p>
          </div>
          <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 text-xs space-y-1 min-w-0">
            <div className="flex items-center gap-1.5 font-semibold text-[var(--primary)] break-words">
              <Compass className="h-3.5 w-3.5 shrink-0" />
              Xiao Liuren Palace: {bazi.xiaoLiurenPalace.palaceName} ({bazi.xiaoLiurenPalace.element})
            </div>
            <p className="text-[var(--muted)] break-words">{bazi.xiaoLiurenPalace.verdict}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
