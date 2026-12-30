import React, { useEffect, useState } from "react";
import { MapPin, Plus, Save, Trash2, X } from "lucide-react";
import { ALL_ZODIAC_FRAMES, ZODIAC_FRAME_META, type NodeCalculationMode, type SavedChart } from "../types/models";
import type { BirthInput } from "../engine/hdModels";
import { useAppState, savedChartToBirthInput } from "../hooks/useAppState";

interface CityPreset {
  label: string;
  timezoneId: string;
  utcOffsetMinutes: number;
  lat: number;
  lon: number;
}

const CITY_PRESETS: CityPreset[] = [
  { label: "UTC (Greenwich)", timezoneId: "UTC", utcOffsetMinutes: 0, lat: 51.48, lon: 0.0 },
  { label: "New York, NY", timezoneId: "America/New_York", utcOffsetMinutes: -300, lat: 40.71, lon: -74.01 },
  { label: "Los Angeles, CA", timezoneId: "America/Los_Angeles", utcOffsetMinutes: -480, lat: 34.05, lon: -118.24 },
  { label: "San Francisco, CA", timezoneId: "America/Los_Angeles", utcOffsetMinutes: -480, lat: 37.77, lon: -122.42 },
  { label: "Chicago, IL", timezoneId: "America/Chicago", utcOffsetMinutes: -360, lat: 41.88, lon: -87.63 },
  { label: "London, UK", timezoneId: "Europe/London", utcOffsetMinutes: 0, lat: 51.51, lon: -0.13 },
  { label: "Paris, France", timezoneId: "Europe/Paris", utcOffsetMinutes: 60, lat: 48.86, lon: 2.35 },
  { label: "Berlin, Germany", timezoneId: "Europe/Berlin", utcOffsetMinutes: 60, lat: 52.52, lon: 13.4 },
  { label: "Tokyo, Japan", timezoneId: "Asia/Tokyo", utcOffsetMinutes: 540, lat: 35.68, lon: 139.77 },
  { label: "Taipei, Taiwan", timezoneId: "Asia/Taipei", utcOffsetMinutes: 480, lat: 25.03, lon: 121.57 },
  { label: "Singapore", timezoneId: "Asia/Singapore", utcOffsetMinutes: 480, lat: 1.35, lon: 103.82 },
  { label: "Sydney, Australia", timezoneId: "Australia/Sydney", utcOffsetMinutes: 600, lat: -33.87, lon: 151.21 },
  { label: "Dubai, UAE", timezoneId: "Asia/Dubai", utcOffsetMinutes: 240, lat: 25.2, lon: 55.27 },
  { label: "Mumbai, India", timezoneId: "Asia/Kolkata", utcOffsetMinutes: 330, lat: 19.08, lon: 72.88 },
  { label: "São Paulo, Brazil", timezoneId: "America/Sao_Paulo", utcOffsetMinutes: -180, lat: -23.55, lon: -46.63 },
];

interface ChartEditorSheetProps {
  open: boolean;
  editingChart: SavedChart | null;
  onClose: () => void;
}

export const ChartEditorSheet: React.FC<ChartEditorSheetProps> = ({
  open,
  editingChart,
  onClose,
}) => {
  const { saveChart, deleteChart, charts, selectedZodiacFrame, selectZodiacFrame } = useAppState();

  const [name, setName] = useState("New Chart");
  const [birthDate, setBirthDate] = useState("1990-06-15");
  const [birthTime, setBirthTime] = useState("14:30");
  const [timezoneId, setTimezoneId] = useState("America/New_York");
  const [utcOffsetMinutes, setUtcOffsetMinutes] = useState(-300);
  const [uncertaintyMinutes, setUncertaintyMinutes] = useState(5);
  const [nodeMode, setNodeMode] = useState<NodeCalculationMode>("TRUE");
  const [placeLabel, setPlaceLabel] = useState("New York, NY");
  const [latitudeDeg, setLatitudeDeg] = useState<number>(40.71);
  const [longitudeDeg, setLongitudeDeg] = useState<number>(-74.01);
  const [isPrimary, setIsPrimary] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!open) return;
    setConfirmDelete(false);
    if (editingChart) {
      const inp = savedChartToBirthInput(editingChart);
      setName(inp.name);
      setBirthDate(inp.birthDate);
      setBirthTime(inp.birthTime);
      setTimezoneId(inp.timezoneId);
      setUtcOffsetMinutes(inp.utcOffsetMinutes);
      setUncertaintyMinutes(inp.uncertaintyMinutes);
      setNodeMode(inp.nodeMode);
      setPlaceLabel(inp.placeLabel || "New York, NY");
      setLatitudeDeg(inp.latitudeDeg ?? 40.71);
      setLongitudeDeg(inp.longitudeDeg ?? -74.01);
      setIsPrimary(editingChart.primaryChart);
    } else {
      setName("");
      setBirthDate("1990-06-15");
      setBirthTime("12:00");
      setTimezoneId("America/New_York");
      setUtcOffsetMinutes(-300);
      setUncertaintyMinutes(5);
      setNodeMode("TRUE");
      setPlaceLabel("New York, NY");
      setLatitudeDeg(40.71);
      setLongitudeDeg(-74.01);
      setIsPrimary(charts.length === 0);
    }
  }, [open, editingChart, charts.length]);

  if (!open) return null;

  const applyPreset = (preset: CityPreset) => {
    setPlaceLabel(preset.label);
    setTimezoneId(preset.timezoneId);
    setUtcOffsetMinutes(preset.utcOffsetMinutes);
    setLatitudeDeg(preset.lat);
    setLongitudeDeg(preset.lon);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const input: BirthInput = {
        name: name.trim() || "Untitled Chart",
        birthDate,
        birthTime,
        timezoneId: timezoneId.trim() || "UTC",
        utcOffsetMinutes: Number(utcOffsetMinutes) || 0,
        uncertaintyMinutes: Number(uncertaintyMinutes) || 0,
        nodeMode,
        placeLabel: placeLabel.trim() || null,
        latitudeDeg: Number.isFinite(latitudeDeg) ? latitudeDeg : null,
        longitudeDeg: Number.isFinite(longitudeDeg) ? longitudeDeg : null,
      };
      await saveChart(editingChart?.id ?? null, input, isPrimary);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editingChart) return;
    setSaving(true);
    try {
      await deleteChart(editingChart.id);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-6 shadow-2xl">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--outline)] sm:hidden" />
        <div className="flex items-start justify-between gap-3 border-b border-[var(--divider)] pb-4">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-semibold text-[var(--ink)] break-words">
              {editingChart ? `Edit Chart — ${editingChart.name}` : "Create Natal Chart"}
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              VSOP87D planetary ephemeris · Design -88° solar arc computed automatically
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)] cursor-pointer"
            aria-label="Close chart editor"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
                Name / Label
              </span>
              <input
                type="text"
                required
                placeholder="e.g., Maya Chen"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
                Birth Date (Local)
              </span>
              <input
                type="date"
                required
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-sm font-mono text-[var(--ink)] outline-none focus:border-[var(--primary)]"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
                Birth Time (Local 24h)
              </span>
              <input
                type="time"
                required
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
                className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-sm font-mono text-[var(--ink)] outline-none focus:border-[var(--primary)]"
              />
            </label>
          </div>

          <div>
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)] mb-2">
              <MapPin className="h-3.5 w-3.5 text-[var(--primary)]" />
              Quick City / Timezone Presets
            </span>
            <div className="flex flex-wrap gap-1.5">
              {CITY_PRESETS.map((preset) => {
                const active = placeLabel === preset.label;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`rounded-lg border px-2.5 py-1 text-xs transition cursor-pointer ${
                      active
                        ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                        : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
                IANA Timezone
              </span>
              <input
                type="text"
                value={timezoneId}
                onChange={(e) => setTimezoneId(e.target.value)}
                className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-xs font-mono text-[var(--ink)] outline-none focus:border-[var(--primary)]"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
                Latitude (°N)
              </span>
              <input
                type="number"
                step="0.01"
                value={latitudeDeg}
                onChange={(e) => setLatitudeDeg(parseFloat(e.target.value) || 0)}
                className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-xs font-mono text-[var(--ink)] outline-none focus:border-[var(--primary)]"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
                Longitude (°E)
              </span>
              <input
                type="number"
                step="0.01"
                value={longitudeDeg}
                onChange={(e) => setLongitudeDeg(parseFloat(e.target.value) || 0)}
                className="rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-xs font-mono text-[var(--ink)] outline-none focus:border-[var(--primary)]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--ink)]">
                  Birth Time Uncertainty Window
                </span>
                <span className="font-mono text-xs text-[var(--primary)]">±{uncertaintyMinutes} min</span>
              </div>
              <input
                type="range"
                min={0}
                max={60}
                step={1}
                value={uncertaintyMinutes}
                onChange={(e) => setUncertaintyMinutes(parseInt(e.target.value, 10))}
                className="mt-2 w-full accent-[var(--primary)]"
              />
            </div>

            <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3">
              <span className="text-xs font-medium text-[var(--ink)] block mb-2">Lunar Node Mode</span>
              <div className="flex gap-2">
                {(["TRUE", "MEAN"] as NodeCalculationMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setNodeMode(m)}
                    className={`flex-1 rounded-lg border py-1.5 text-xs font-medium transition cursor-pointer ${
                      nodeMode === m
                        ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)]"
                        : "border-[var(--divider)] bg-[var(--surface)] text-[var(--muted)]"
                    }`}
                  >
                    {m === "TRUE" ? "True Node" : "Mean Node"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3">
            <span className="text-xs font-medium text-[var(--ink)] block mb-2">Active Zodiac Frame</span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ALL_ZODIAC_FRAMES.map((fr) => (
                <button
                  key={fr}
                  type="button"
                  onClick={() => selectZodiacFrame(fr)}
                  className={`rounded-lg border px-2 py-1.5 text-xs transition cursor-pointer ${
                    selectedZodiacFrame === fr
                      ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                      : "border-[var(--divider)] bg-[var(--surface)] text-[var(--muted)]"
                  }`}
                >
                  {ZODIAC_FRAME_META[fr].shortLabel}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isPrimary}
              onChange={(e) => setIsPrimary(e.target.checked)}
              className="h-4 w-4 rounded accent-[var(--primary)]"
            />
            <span className="text-xs text-[var(--ink)]">
              Set as Primary Birth Chart (used for Resonance matching & Daily Horoscope)
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--divider)] pt-4">
            {editingChart && charts.length > 1 ? (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleDelete()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-500 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-xl border border-[var(--outline)] px-3 py-2 text-xs text-[var(--muted)] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-400/40 px-3 py-2 text-xs text-red-300 hover:bg-red-500/10 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Chart
                </button>
              )
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[var(--outline)] px-4 py-2 text-xs font-medium text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--on-primary)] hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                {editingChart ? <Save className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {saving ? "Calculating..." : editingChart ? "Save Changes" : "Create Chart"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
