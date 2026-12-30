import React, { useEffect, useState } from "react";
import { Palette, RotateCcw, Sparkles, X } from "lucide-react";
import { useAppState } from "../hooks/useAppState";

export const TwinCharacterCard: React.FC = () => {
  const {
    digitalTwinAgent,
    twinCharacter,
    twinLookCanGoBack,
    twinWears,
    twinLookGoesBack,
  } = useAppState();

  const [stationOpen, setStationOpen] = useState(false);

  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      const data = ev.data as { type?: string; look?: string; picture?: string } | null;
      if (!data || data.type !== "TWIN_WEAR" || typeof data.look !== "string") return;
      const pictureUrl = data.picture
        ? data.picture.startsWith("data:")
          ? data.picture
          : `data:image/jpeg;base64,${data.picture}`
        : "";
      twinWears(digitalTwinAgent.name, data.look, pictureUrl);
      setStationOpen(false);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [digitalTwinAgent.name, twinWears]);

  return (
    <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
            <Palette className="h-4 w-4 shrink-0" />
            3D Avatar &amp; Character Station
          </span>
          <p className="mt-0.5 text-xs text-[var(--muted)]">
            Customize your twin&apos;s 3D MakeHuman body, outfit, hair, and posture, then tap &ldquo;Give it to my twin&rdquo;.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {twinLookCanGoBack && (
            <button
              type="button"
              onClick={twinLookGoesBack}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Take last look back
            </button>
          )}
          <button
            type="button"
            onClick={() => setStationOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--secondary)] px-3.5 py-2 text-xs font-semibold text-[var(--on-secondary)] cursor-pointer hover:opacity-90"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {twinCharacter ? "Change Twin Look (3D Station)" : "Open 3D Character Station"}
          </button>
        </div>
      </div>

      {twinCharacter && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3">
          {twinCharacter.pictureDataUrl && (
            <img
              src={twinCharacter.pictureDataUrl}
              alt={`${twinCharacter.name} avatar look`}
              className="h-24 w-24 rounded-xl border border-[var(--primary)]/40 object-cover bg-[#10141f] shrink-0"
            />
          )}
          <div className="min-w-0 space-y-1 text-xs">
            <div className="font-semibold text-[var(--ink)]">
              Current Twin Avatar · {twinCharacter.name}
            </div>
            <p className="text-[11px] font-mono text-[var(--muted)] line-clamp-3 break-words">
              {twinCharacter.lookJson}
            </p>
          </div>
        </div>
      )}

      {stationOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#070913] p-2 sm:p-4">
          <div className="flex items-center justify-between gap-2 pb-2 px-1">
            <span className="text-xs font-semibold text-[#e59afc] font-mono">
              3D Character Station — Customize &amp; click &ldquo;Give it to my twin&rdquo;
            </span>
            <button
              type="button"
              onClick={() => setStationOpen(false)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#354661] bg-[#151e31] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Close
            </button>
          </div>
          <iframe
            src="/station/index.html"
            title="3D Character Avatar Station"
            className="w-full flex-1 rounded-xl border border-[#26344c] bg-[#070913]"
          />
        </div>
      )}
    </div>
  );
};
