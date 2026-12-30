import React, { useState } from "react";
import { Bot, Lock, Plus, Send, Share2, Trash2 } from "lucide-react";
import { CULTIVATION_LAYERS } from "../types/models";
import { useAppState } from "../hooks/useAppState";

interface MyLifeAndTwinSectionProps {
  mode?: "ALL" | "VAULT_ONLY";
}

export const MyLifeAndTwinSection: React.FC<MyLifeAndTwinSectionProps> = ({ mode = "ALL" }) => {
  const {
    myLifeVaultEntries,
    digitalTwinAgent,
    swarmProposalHistory,
    selectedZodiacFrame,
    saveMyLifeVaultEntry,
    deleteMyLifeVaultEntry,
    shareMyLifeEntryToCircle,
    toggleDigitalTwin,
    dispatchSwarmProposal,
    showMessage,
  } = useAppState();

  // Private Vault composer
  const [layerKey, setLayerKey] = useState<string>(CULTIVATION_LAYERS[0].id);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("Clear");
  const [tagsCsv, setTagsCsv] = useState("somatic, experiment");

  // Twin & Swarm bridge
  const [twinName, setTwinName] = useState(digitalTwinAgent.name);
  const [targetUri, setTargetUri] = useState("onto://humandesign.circle/harmonic-systems/researcher");
  const [intent, setIntent] = useState("Explore Penta overlap & empirical study exchange");
  const [requireApproval, setRequireApproval] = useState(true);

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    await saveMyLifeVaultEntry({
      id: null,
      layerKey,
      title,
      content,
      moodOrEnergy: mood,
      tagsCsv,
    });
    setTitle("");
    setContent("");
  };

  return (
    <div className="space-y-5">
      {/* My Life Vault */}
      <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
              <Lock className="h-4 w-4" />
              My Life Vault (Strictly Private · 6-Layer OS)
            </span>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Encrypted owner-only journal entries. Nothing leaves the Vault unless you deliberately click &quot;Share to Circle&quot;.
            </p>
          </div>
          <span className="font-mono text-xs text-[var(--muted)]">
            {myLifeVaultEntries.length} entry(s)
          </span>
        </div>

        <form onSubmit={handleSaveEntry} className="space-y-3 rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <select
              value={layerKey}
              onChange={(e) => setLayerKey(e.target.value)}
              className="rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-3 py-1.5 text-[var(--ink)]"
            >
              {CULTIVATION_LAYERS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Entry Title"
              className="rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-3 py-1.5 text-[var(--ink)]"
            />
            <input
              type="text"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              placeholder="Energy / Mood state"
              className="rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-3 py-1.5 text-[var(--ink)]"
            />
          </div>
          <textarea
            rows={3}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write an unfiltered somatic note or life architecture reflection..."
            className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] outline-none"
          />
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2">
            <input
              type="text"
              value={tagsCsv}
              onChange={(e) => setTagsCsv(e.target.value)}
              placeholder="Tags (comma separated)"
              className="w-full sm:w-auto sm:flex-1 min-w-0 rounded-lg border border-[var(--divider)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--ink)]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2 sm:py-1.5 text-xs font-semibold text-[var(--on-primary)] cursor-pointer shrink-0"
            >
              <Plus className="h-3.5 w-3.5" /> Save to Vault
            </button>
          </div>
        </form>

        {myLifeVaultEntries.length > 0 && (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {myLifeVaultEntries.map((entry) => (
              <div
                key={entry.id}
                className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3.5 text-xs space-y-2 min-w-0"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[var(--ink)] break-words">{entry.title}</div>
                    <div className="font-mono text-[10px] text-[var(--primary)] break-words">
                      {entry.layerKey} · Energy: {entry.moodOrEnergy}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => void shareMyLifeEntryToCircle(entry)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--outline)] px-2.5 py-1 text-[11px] text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
                    >
                      <Share2 className="h-3 w-3" /> Share to Circle
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteMyLifeVaultEntry(entry.id)}
                      className="rounded-lg p-1 text-[var(--muted)] hover:text-red-300 cursor-pointer"
                      aria-label="Delete vault entry"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-[var(--ink)] whitespace-pre-wrap break-words">{entry.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Digital Twin Mirror Companion & Swarm Bridge */}
      {mode !== "VAULT_ONLY" && (
        <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
              <Bot className="h-4 w-4 shrink-0" />
              Mirror Companion & Ontological Swarm Bridge
            </span>
            <p className="mt-1 font-mono text-[11px] text-[var(--muted)] break-all">
              Address: {digitalTwinAgent.address.uri}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <input
              type="text"
              value={twinName}
              onChange={(e) => setTwinName(e.target.value)}
              className="flex-1 sm:flex-none min-w-0 rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-2.5 py-1.5 sm:py-1 text-xs text-[var(--ink)]"
            />
            <button
              type="button"
              onClick={() => {
                void toggleDigitalTwin(!digitalTwinAgent.enabled, twinName, selectedZodiacFrame);
                showMessage(
                  !digitalTwinAgent.enabled ? "Mirror Companion activated" : "Mirror Companion paused"
                );
              }}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer shrink-0 ${
                digitalTwinAgent.enabled
                  ? "bg-emerald-600 text-white"
                  : "border border-[var(--outline)] bg-[var(--surface)] text-[var(--ink)]"
              }`}
            >
              {digitalTwinAgent.enabled ? "Twin Active" : "Enable Twin"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <input
            type="text"
            value={targetUri}
            onChange={(e) => setTargetUri(e.target.value)}
            placeholder="Target synthia:// URI"
            className="min-w-0 rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 font-mono text-[var(--ink)]"
          />
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={intent}
              onChange={(e) => setIntent(e.target.value)}
              placeholder="Handoff intent / proposal"
              className="w-full sm:flex-1 min-w-0 rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)]"
            />
            <button
              type="button"
              onClick={() => dispatchSwarmProposal(targetUri, intent, requireApproval)}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-[var(--secondary)] px-3.5 py-2 font-semibold text-[var(--on-secondary)] cursor-pointer shrink-0"
            >
              <Send className="h-3.5 w-3.5" /> Dispatch
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-[var(--muted)] cursor-pointer">
          <input
            type="checkbox"
            checked={requireApproval}
            onChange={(e) => setRequireApproval(e.target.checked)}
            className="accent-[var(--primary)]"
          />
          Require Human Authority Approval before any external exchange
        </label>

        {swarmProposalHistory.length > 0 && (
          <div className="space-y-1.5 text-xs">
            {swarmProposalHistory.slice(0, 5).map((p) => (
              <div
                key={p.id}
                className="rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-3 py-2 flex flex-wrap items-center justify-between gap-2 min-w-0"
              >
                <div className="min-w-0 flex-1">
                  <span className="font-mono text-[11px] text-[var(--primary)] break-all">{p.targetAddress}</span>
                  <div className="text-[var(--ink)] break-words">{p.intent}</div>
                </div>
                <span className="font-mono text-[10px] text-[var(--secondary)] shrink-0">{p.approvedState}</span>
              </div>
            ))}
          </div>
        )}
        </div>
      )}
    </div>
  );
};
