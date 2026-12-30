import React, { useCallback, useEffect, useRef, useState } from "react";
import { Bot, CalendarCheck2, Maximize2, Minimize2, Sparkles } from "lucide-react";
import { useAppState } from "../hooks/useAppState";

import { LINE_CATALOG } from "../engine/lineCatalog";
import { GENE_KEYS_CATALOG } from "../engine/geneKeysCatalog";
import { GeneticCodonCatalog } from "../engine/geneticCodonCatalog";
import words from "../engine/words.json";

interface TwinAgentCardProps {
  defaultOpen?: boolean;
}

export const TwinAgentCard: React.FC<TwinAgentCardProps> = ({ defaultOpen = false }) => {
  const { activeFrameChart, showMessage, swarmView } = useAppState();
  const [open, setOpen] = useState(defaultOpen);
  const [fullscreen, setFullscreen] = useState(false);
  const [syncedChartLabel, setSyncedChartLabel] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const latest = swarmView?.words[0];
  const wordRef = useRef(latest);
  useEffect(() => {
    wordRef.current = latest;
    if (latest) iframeRef.current?.contentDocument?.dispatchEvent(
      new CustomEvent("synthia-word", { detail: latest })
    );
  }, [latest]);

  const syncBirthIntoSynthia = useCallback(
    (notify = false) => {
      if (!activeFrameChart || !iframeRef.current) return;
      try {
        const doc = iframeRef.current.contentDocument;
        if (!doc) return;
        const { birthDate, birthTime, timezoneId, name } = activeFrameChart.input;
        const dtLocal = `${birthDate}T${birthTime.slice(0, 5)}`;

        const setBirthPair = (inputId: string, zoneId: string, btnId: string) => {
          const inp = doc.getElementById(inputId) as HTMLInputElement | null;
          const sel = doc.getElementById(zoneId) as HTMLSelectElement | null;
          const btn = doc.getElementById(btnId) as HTMLButtonElement | null;
          if (sel && Array.from(sel.options).some((o) => o.value === timezoneId)) {
            sel.value = timezoneId;
          }
          if (inp) {
            inp.value = dtLocal;
            inp.dispatchEvent(new Event("change", { bubbles: true }));
          }
          if (btn) btn.click();
        };

        setBirthPair("yourBirth", "yourZone", "setYou");
        setSyncedChartLabel(`${name} (${birthDate} ${birthTime})`);
        if (notify) {
          showMessage(`Synced ${name}'s birth chart into Synthia's 3D world.`);
        }
      } catch {
        // ignore if iframe is still initializing
      }
    },
    [activeFrameChart, showMessage]
  );

  useEffect(() => {
    if (!open || !activeFrameChart) return;
    const t = setTimeout(() => syncBirthIntoSynthia(false), 900);
    return () => clearTimeout(t);
  }, [activeFrameChart, open, syncBirthIntoSynthia]);

  return (
    <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
            <Sparkles className="h-4 w-4 shrink-0" />
            Synthia • Living Organism &amp; 3D World
          </span>
          <p className="mt-0.5 text-xs text-[var(--muted)]">
            Interactive 3D Synthia organism, world environment, feeding, needs, moves, and live voice.{" "}
            {syncedChartLabel
              ? `Auto-loaded chart: ${syncedChartLabel}.`
              : "Syncs your chart and keeps her birthday separate."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {open && activeFrameChart && (
            <button
              type="button"
              onClick={() => syncBirthIntoSynthia(true)}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--secondary)] bg-[var(--surface-low)] px-2.5 py-2 text-xs font-medium text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
              title="Re-sync active birth chart into Synthia's 4-frame world"
            >
              <CalendarCheck2 className="h-3.5 w-3.5 text-[var(--secondary)]" />
              <span className="hidden sm:inline">Sync Birth Chart</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--on-primary)] cursor-pointer hover:opacity-90"
          >
            <Bot className="h-3.5 w-3.5" />
            {open ? "Hide Synthia" : "Open Synthia & World"}
          </button>
          {open && (
            <button
              type="button"
              onClick={() => setFullscreen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--outline)] bg-[var(--surface-low)] px-2.5 py-2 text-xs font-medium text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
              title={fullscreen ? "Exit fullscreen" : "Expand fullscreen"}
            >
              {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{fullscreen ? "Minimize" : "Fullscreen"}</span>
            </button>
          )}
        </div>
      </div>

      {open && (
        <div
          className={
            fullscreen
              ? "fixed inset-0 z-50 flex flex-col bg-[#070913] p-2 sm:p-4"
              : "rounded-2xl overflow-hidden border border-[var(--outline)] bg-[#070913]"
          }
        >
          {fullscreen && (
            <div className="flex items-center justify-between gap-2 pb-2 px-1">
              <span className="text-xs font-semibold text-[#95eadf] font-mono">
                Synthia • Living Organism &amp; 3D World
              </span>
              <button
                type="button"
                onClick={() => setFullscreen(false)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#354661] bg-[#151e31] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                <Minimize2 className="h-3.5 w-3.5" />
                Close Fullscreen
              </button>
            </div>
          )}
          <iframe
            ref={iframeRef}
            onLoad={(event) => {
              const doc = event.currentTarget.contentDocument;
              if (doc && !doc.getElementById("pure-v4-module")) {
                const script = doc.createElement("script");
                script.id = "pure-v4-module";
                script.type = "module";
                script.src = "/agent/learning.mjs";
                script.onerror = () => showMessage("Pure Synthia could not start. Reopen the agent to retry.");
                script.onload = () => {
                  doc.dispatchEvent(new CustomEvent("synthia-library", { detail: {
                    words, lines: LINE_CATALOG, keys: GENE_KEYS_CATALOG,
                    codons: Array.from({length: 64}, (_, i) => GeneticCodonCatalog.forGate(i + 1)),
                  }}));
                  if (wordRef.current) doc.dispatchEvent(new CustomEvent("synthia-word", { detail: wordRef.current }));
                };
                doc.head.appendChild(script);
              }
              setTimeout(() => syncBirthIntoSynthia(false), 600);
            }}
            src="/agent/index.html"
            title="Synthia Living Organism and 3D World"
            allow="microphone; autoplay"
            className={
              fullscreen
                ? "w-full flex-1 rounded-xl border border-[#26344c] bg-[#070913]"
                : "w-full h-[640px] sm:h-[720px] border-0 bg-[#070913]"
            }
          />
        </div>
      )}
    </div>
  );
};
