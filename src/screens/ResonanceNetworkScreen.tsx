import React, { useState } from "react";
import { Compass, Handshake, Radio, Sparkles, Users } from "lucide-react";
import { RESONANCE_LINK_STATUS_LABEL } from "../types/models";
import { RESONANCE_CATEGORY_LABELS } from "../engine/resonanceEngine";
import { useAppState } from "../hooks/useAppState";
import { OpportunityEngineSection } from "./OpportunityEngineSection";
import { PodsAndResidentSection } from "./PodsAndResidentSection";

type ResonanceSubTab = "MATCHING" | "PODS_IDENTITY" | "ENKRONOS";

export const ResonanceNetworkScreen: React.FC = () => {
  const {
    activeFrameChart,
    selfResonanceBeacon,
    resonanceMatches,
    cloudBeaconsCount,
    myResonanceLinks,
    isSignedInUser,
    saveResonanceBeaconProfile,
    proposeResonanceExchange,
    respondToResonanceLink,
  } = useAppState();

  const [tab, setTab] = useState<ResonanceSubTab>("MATCHING");
  const [city, setCity] = useState(selfResonanceBeacon?.locationCity || "San Francisco, CA");
  const [goals, setGoals] = useState(selfResonanceBeacon?.goalsAndDreams || "");
  const [offering, setOffering] = useState(selfResonanceBeacon?.energeticOffering || "");
  const [seeking, setSeeking] = useState(selfResonanceBeacon?.seekingSupport || "");
  const [openExchange, setOpenExchange] = useState(selfResonanceBeacon?.openForExchange ?? true);
  const [publishCloud, setPublishCloud] = useState(isSignedInUser);
  const [savingBeacon, setSavingBeacon] = useState(false);

  const [proposalDrafts, setProposalDrafts] = useState<Record<string, string>>({});

  if (!activeFrameChart) return null;

  const handleSaveBeacon = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBeacon(true);
    try {
      await saveResonanceBeaconProfile({
        displayName: activeFrameChart.input.name,
        locationCity: city,
        goalsAndDreams: goals,
        energeticOffering: offering,
        seekingSupport: seeking,
        openForExchange: openExchange,
        alsoPublishToCloud: publishCloud,
      });
    } finally {
      setSavingBeacon(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-2 sm:p-2.5">
        {(
          [
            ["MATCHING", "Multi-Frame Resonance"],
            ["PODS_IDENTITY", "Pods & Resident Identity"],
            ["ENKRONOS", "Enkronos Opportunities"],
          ] as [ResonanceSubTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 sm:py-1.5 text-xs font-medium cursor-pointer ${
              tab === id
                ? "bg-[var(--primary)] text-[var(--on-primary)] font-semibold"
                : "text-[var(--muted)] hover:bg-[var(--surface-low)] hover:text-[var(--ink)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "MATCHING" && (
        <div className="space-y-5">
          {/* Beacon Form */}
          <form
            onSubmit={handleSaveBeacon}
            className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                <Radio className="h-4 w-4" />
                Your Multi-Frame Resonance Beacon ({cloudBeaconsCount} live cloud beacons)
              </span>
              <span className="font-mono text-[11px] text-[var(--muted)]">
                {activeFrameChart.hdType.name} · {activeFrameChart.profile.code}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City / Timezone Hub"
                className="rounded-xl border border-[var(--divider)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] outline-none"
              />
              <input
                type="text"
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
                placeholder="Current dreams, research, or studio focus"
                className="rounded-xl border border-[var(--divider)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] outline-none"
              />
              <input
                type="text"
                value={offering}
                onChange={(e) => setOffering(e.target.value)}
                placeholder="What energetic / technical gift are you offering?"
                className="rounded-xl border border-[var(--divider)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] outline-none"
              />
              <input
                type="text"
                value={seeking}
                onChange={(e) => setSeeking(e.target.value)}
                placeholder="What electromagnetic or peer support are you seeking?"
                className="rounded-xl border border-[var(--divider)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap gap-4 text-xs text-[var(--muted)]">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={openExchange}
                    onChange={(e) => setOpenExchange(e.target.checked)}
                    className="accent-[var(--primary)]"
                  />
                  Open for electromagnetic / skill exchange
                </label>
                {isSignedInUser && (
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={publishCloud}
                      onChange={(e) => setPublishCloud(e.target.checked)}
                      className="accent-[var(--primary)]"
                    />
                    Publish beacon to Cloud Directory
                  </label>
                )}
              </div>
              <button
                type="submit"
                disabled={savingBeacon}
                className="rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--on-primary)] hover:opacity-90 cursor-pointer"
              >
                {savingBeacon ? "Syncing..." : "Update Beacon & Compute Matches"}
              </button>
            </div>
          </form>

          {/* Matches */}
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
              <Compass className="h-4 w-4" />
              Ranked Synergy Matches ({resonanceMatches.length})
            </h3>
            {resonanceMatches.length === 0 ? (
              <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-6 text-xs text-[var(--muted)]">
                Add another saved chart or connect with Cloud Residents to inspect Tropical, Draconic Soul, and Sidereal Mind resonance scores.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {resonanceMatches.map((m) => (
                  <div
                    key={m.candidate.id}
                    className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 space-y-3 min-w-0"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-display text-lg font-semibold text-[var(--ink)] break-words">
                            {m.candidate.displayName}
                          </span>
                          <span className="rounded-md bg-[var(--surface-low)] px-2 py-0.5 font-mono text-[10px] text-[var(--primary)]">
                            {m.candidate.hdType} · {m.candidate.profileCode}
                          </span>
                        </div>
                        <div className="text-[11px] text-[var(--muted)] break-words">
                          {m.isLocalCircle ? "Saved Local Chart" : "Cloud Resident"} ·{" "}
                          {m.locationMatchNote}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono text-xl font-bold text-[var(--primary)]">
                          {m.totalScore}%
                        </div>
                        <div className="text-[10px] text-[var(--muted)]">Synergy</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center font-mono text-[11px]">
                      <div className="rounded-lg bg-[var(--surface-low)] p-1.5">
                        <div className="text-[var(--muted)]">Tropical</div>
                        <div className="font-semibold text-[var(--ink)]">{m.tropicalScore}%</div>
                      </div>
                      <div className="rounded-lg bg-[var(--surface-low)] p-1.5">
                        <div className="text-[var(--muted)]">Draconic</div>
                        <div className="font-semibold text-[var(--secondary)]">
                          {m.draconicSoulScore}%
                        </div>
                      </div>
                      <div className="rounded-lg bg-[var(--surface-low)] p-1.5">
                        <div className="text-[var(--muted)]">Sidereal</div>
                        <div className="font-semibold text-[var(--tertiary)]">
                          {m.siderealMindScore}%
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-[var(--ink)] space-y-1">
                      <div>
                        <strong className="text-[var(--primary)]">Electromagnetic Bridges:</strong>{" "}
                        {m.electromagneticChannels.join(", ") || "Open aura resonance"}
                      </div>
                      {m.topCategories.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {m.topCategories.slice(0, 3).map(([cat, sc]) => (
                            <span
                              key={cat}
                              className="rounded-md border border-[var(--divider)] bg-[var(--surface-low)] px-2 py-0.5 text-[10px] text-[var(--muted)]"
                            >
                              {RESONANCE_CATEGORY_LABELS[cat]}: {sc}%
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <input
                        type="text"
                        value={proposalDrafts[m.candidate.id] ?? ""}
                        onChange={(e) =>
                          setProposalDrafts((prev) => ({
                            ...prev,
                            [m.candidate.id]: e.target.value,
                          }))
                        }
                        placeholder={m.suggestedExchange}
                        className="w-full sm:flex-1 min-w-0 rounded-xl border border-[var(--divider)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--ink)] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void proposeResonanceExchange(
                            m,
                            proposalDrafts[m.candidate.id] || m.suggestedExchange
                          )
                        }
                        className="inline-flex items-center justify-center gap-1 rounded-xl bg-[var(--primary)] px-3 py-2 sm:py-1.5 text-xs font-semibold text-[var(--on-primary)] cursor-pointer shrink-0"
                      >
                        <Handshake className="h-3.5 w-3.5" />
                        Propose
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Exchange Links */}
          {myResonanceLinks.length > 0 && (
            <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-2.5">
              <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                <Users className="h-4 w-4 text-[var(--primary)] shrink-0" />
                Resonance Exchange Links ({myResonanceLinks.length})
              </span>
              <div className="space-y-2">
                {myResonanceLinks.map((lnk) => (
                  <div
                    key={lnk.id}
                    className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 text-xs flex flex-wrap items-center justify-between gap-2 min-w-0"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-[var(--ink)] break-words">{lnk.fromName} ↔ {lnk.toName}</span>
                      <span className="ml-2 font-mono text-[11px] text-[var(--primary)]">
                        {RESONANCE_LINK_STATUS_LABEL[lnk.status]}
                      </span>
                      <p className="text-[var(--muted)] mt-0.5 break-words">{lnk.exchangeProposal}</p>
                    </div>
                    {lnk.status === "proposed" && (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => void respondToResonanceLink(lnk.id, "accepted")}
                          className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => void respondToResonanceLink(lnk.id, "declined")}
                          className="rounded-lg border border-[var(--divider)] px-2.5 py-1 text-[11px] text-[var(--muted)] cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "PODS_IDENTITY" && <PodsAndResidentSection />}
      {tab === "ENKRONOS" && <OpportunityEngineSection />}
    </div>
  );
};
