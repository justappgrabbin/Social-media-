import React, { useMemo, useState } from "react";
import { Bell, CheckCircle2, Clock, Link2, Palette, Plus, Puzzle } from "lucide-react";
import { R16WorkflowsEngine } from "../engine/r16WorkflowsEngine";
import { Resonance16Store } from "../firebase/resonance16Store";
import { useAppState } from "../hooks/useAppState";
import { THEME_PRESETS } from "../types/models";

export const R16ExtensionsAndSettingsSection: React.FC = () => {
  const { r16State, themePreset, setThemePreset, showMessage } = useAppState();

  const [extName, setExtName] = useState("");
  const [extKind, setExtKind] = useState("functionality");
  const [extDesc, setExtDesc] = useState("");
  const [extUrl, setExtUrl] = useState("");
  const [extPrompt, setExtPrompt] = useState("");

  const [reminderEnabled, setReminderEnabled] = useState(r16State.assessmentSettings.enabled);
  const [reminderTime, setReminderTime] = useState(
    r16State.assessmentSettings.assessmentTimeHhMm || "18:00"
  );
  const [reminderExtId, setReminderExtId] = useState(
    r16State.assessmentSettings.extensionId || "stellar-lab"
  );
  const [assessmentResponse, setAssessmentResponse] = useState("");

  const recordedDates = useMemo(
    () =>
      r16State.assessmentRecords
        .filter((r) => r.extensionId === reminderExtId)
        .map((r) => r.scheduledDate),
    [r16State.assessmentRecords, reminderExtId]
  );

  const dueCheck = useMemo(
    () =>
      R16WorkflowsEngine.isDailyAssessmentDue({
        enabled: r16State.assessmentSettings.enabled,
        scheduledTimeHhMm: r16State.assessmentSettings.assessmentTimeHhMm,
        extensionId: r16State.assessmentSettings.extensionId,
        recordedDatesForExtension: recordedDates,
      }),
    [r16State.assessmentSettings, recordedDates]
  );

  const activeExtension = useMemo(
    () =>
      r16State.extensions.find((e) => e.id === reminderExtId) ??
      r16State.extensions[0],
    [r16State.extensions, reminderExtId]
  );

  const handleAddExtension = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = Resonance16Store.addResidentExtension({
        name: extName,
        kind: extKind,
        description: extDesc,
        launchUrl: extUrl,
        assessmentPrompt: extPrompt,
      });
      setExtName("");
      setExtDesc("");
      setExtUrl("");
      setExtPrompt("");
      showMessage(`Registered extension '${created.name}'.`);
    } catch (err) {
      showMessage(err instanceof Error ? err.message : "Could not add extension.");
    }
  };

  const handleSaveReminder = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      Resonance16Store.saveAssessmentSettings(reminderEnabled, reminderTime, reminderExtId);
      showMessage("Daily reflection schedule updated.");
    } catch (err) {
      showMessage(err instanceof Error ? err.message : "Invalid reminder time.");
    }
  };

  const handleRecordResponse = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      Resonance16Store.recordAssessmentResponse(
        reminderExtId,
        dueCheck.scheduledDate,
        assessmentResponse
      );
      setAssessmentResponse("");
      showMessage(`Recorded daily assessment for ${dueCheck.scheduledDate}.`);
    } catch (err) {
      showMessage(err instanceof Error ? err.message : "Unable to store reflection.");
    }
  };

  return (
    <div className="space-y-5">
      {/* Theme Presets */}
      <div className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Palette className="h-4 w-4 text-[var(--primary)]" />
          <h3 className="font-display text-base font-semibold text-[var(--ink)]">
            Atmosphere & Theme Presets
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-5">
          {THEME_PRESETS.map((preset) => {
            const active = themePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setThemePreset(preset.id)}
                className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition ${
                  active
                    ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)]"
                    : "border-[var(--outline)] bg-[var(--surface-low)] text-[var(--ink)] hover:border-[var(--primary)]"
                }`}
              >
                <span
                  className="h-4 w-4 shrink-0 rounded-full border border-white/30"
                  style={{ backgroundColor: preset.swatchHex }}
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{preset.label}</div>
                  <div className="text-[10px] text-[var(--muted)] truncate">{preset.tagline}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Daily Assessment Reminder + Response Logger */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <form
          onSubmit={handleSaveReminder}
          className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Bell className="h-4 w-4 text-[var(--secondary)] shrink-0" />
              <h3 className="font-display text-base font-semibold text-[var(--ink)]">
                Daily Assessment Reminder
              </h3>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-[var(--muted)] cursor-pointer">
              <input
                type="checkbox"
                checked={reminderEnabled}
                onChange={(e) => setReminderEnabled(e.target.checked)}
                className="accent-[var(--primary)]"
              />
              Enabled
            </label>
          </div>

          <div
            className={`rounded-lg border px-3 py-2 text-xs flex items-center gap-2 ${
              dueCheck.dueNow
                ? "border-[var(--primary)] bg-[var(--primary-container)]/50 text-[var(--on-primary-container)]"
                : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]"
            }`}
          >
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span>{dueCheck.reason}</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[var(--muted)] mb-1">
                Scheduled Time (HH:MM)
              </label>
              <input
                type="text"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                placeholder="18:00"
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs font-mono text-[var(--ink)]"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[var(--muted)] mb-1">
                Target Extension
              </label>
              <select
                value={reminderExtId}
                onChange={(e) => setReminderExtId(e.target.value)}
                className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
              >
                {r16State.extensions.map((ext) => (
                  <option key={ext.id} value={ext.id}>
                    {ext.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--on-primary)]"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Save Schedule
          </button>
        </form>

        {/* Log Reflection */}
        <form
          onSubmit={handleRecordResponse}
          className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-3"
        >
          <h3 className="font-display text-base font-semibold text-[var(--ink)]">
            Record Daily Observation ({dueCheck.scheduledDate})
          </h3>
          <p className="text-xs text-[var(--secondary)]">
            Prompt: {activeExtension?.assessmentPrompt}
          </p>
          <textarea
            rows={3}
            value={assessmentResponse}
            onChange={(e) => setAssessmentResponse(e.target.value)}
            placeholder="Write today's empirical check-in observation..."
            className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
          />
          <button
            type="submit"
            className="rounded-lg bg-[var(--secondary)] px-4 py-2 text-xs font-semibold text-[var(--on-secondary)]"
          >
            Store Daily Reflection
          </button>

          {r16State.assessmentRecords.length > 0 && (
            <div className="space-y-1.5 pt-2 max-h-36 overflow-y-auto pr-1">
              {r16State.assessmentRecords.slice(0, 5).map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] p-2 text-xs"
                >
                  <div className="font-mono text-[10px] text-[var(--primary)]">
                    {rec.scheduledDate} · {rec.extensionName}
                  </div>
                  <p className="text-[var(--ink)]">{rec.response}</p>
                </div>
              ))}
            </div>
          )}
        </form>
      </div>

      {/* Resident Extensions Registry */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <form
          onSubmit={handleAddExtension}
          className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-2.5 lg:col-span-5"
        >
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-[var(--primary)]" />
            <h3 className="font-display text-base font-semibold text-[var(--ink)]">
              Add Resident Extension
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={extName}
              onChange={(e) => setExtName(e.target.value)}
              placeholder="Extension name"
              className="rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
            />
            <select
              value={extKind}
              onChange={(e) => setExtKind(e.target.value)}
              className="rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
            >
              <option value="functionality">Functionality</option>
              <option value="app">App</option>
              <option value="game">Game</option>
              <option value="activity">Activity</option>
            </select>
          </div>
          <input
            type="text"
            value={extUrl}
            onChange={(e) => setExtUrl(e.target.value)}
            placeholder="Optional https://... reference URL"
            className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
          />
          <input
            type="text"
            value={extDesc}
            onChange={(e) => setExtDesc(e.target.value)}
            placeholder="Short description of workflow or protocol"
            className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
          />
          <input
            type="text"
            value={extPrompt}
            onChange={(e) => setExtPrompt(e.target.value)}
            placeholder="Daily assessment prompt question"
            className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-2 text-xs text-[var(--ink)]"
          />
          <button
            type="submit"
            className="w-full rounded-lg bg-[var(--primary)] py-2 text-xs font-semibold text-[var(--on-primary)]"
          >
            Register Extension
          </button>
        </form>

        <div className="space-y-2.5 lg:col-span-7">
          <div className="flex items-center gap-2">
            <Puzzle className="h-4 w-4 text-[var(--secondary)]" />
            <h3 className="font-display text-base font-semibold text-[var(--ink)]">
              Registered Extensions ({r16State.extensions.length})
            </h3>
          </div>
          {r16State.extensions.map((ext) => (
            <div
              key={ext.id}
              className="rounded-xl border border-[var(--outline)] bg-[var(--card)] p-3.5 flex flex-wrap items-start justify-between gap-3 min-w-0"
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-sm text-[var(--ink)] break-words">{ext.name}</span>
                  <span className="rounded bg-[var(--surface-low)] px-1.5 py-0.5 text-[10px] font-mono uppercase text-[var(--primary)]">
                    {ext.kind}
                  </span>
                  {ext.builtin && (
                    <span className="rounded bg-[var(--primary-container)] px-1.5 py-0.5 text-[10px] font-mono text-[var(--on-primary-container)]">
                      BUILTIN
                    </span>
                  )}
                </div>
                {ext.description && (
                  <p className="text-xs text-[var(--muted)] break-words">{ext.description}</p>
                )}
                {ext.launchUrl && (
                  <a
                    href={ext.launchUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-start gap-1 text-[11px] font-mono text-[var(--tertiary)] hover:underline break-all"
                  >
                    <Link2 className="h-3 w-3 shrink-0 mt-0.5" />
                    <span>{ext.launchUrl}</span>
                  </a>
                )}
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] shrink-0 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ext.enabled}
                  disabled={ext.builtin}
                  onChange={(e) => Resonance16Store.setExtensionEnabled(ext.id, e.target.checked)}
                  className="accent-[var(--primary)]"
                />
                {ext.enabled ? "Enabled" : "Paused"}
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
