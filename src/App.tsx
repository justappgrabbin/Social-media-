import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Bell,
  BookOpen,
  Bot,
  CalendarClock,
  Compass,
  Edit3,
  FlaskConical,
  Home,
  Layers,
  LogIn,
  LogOut,
  Orbit,
  Palette,
  Plus,
  RefreshCw,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { AuthGateScreen } from "./components/AuthGateScreen";
import { ChartEditorSheet } from "./components/ChartEditorSheet";
import { MechanicInspectorSheet } from "./components/MechanicInspectorSheet";
import { isAssetsLoaded, preloadAllAssets } from "./engine/hdAssetLoader";
import { useAppState } from "./hooks/useAppState";
import { AiConsultantScreen, type TwinHubTab } from "./screens/AiConsultantScreen";
import { BodyGraphScreen, type BodyGraphSubTab } from "./screens/BodyGraphScreen";
import type { AstrologySubTab } from "./screens/MandalaAstrologyScreen";
import { ResonanceNetworkScreen } from "./screens/ResonanceNetworkScreen";
import { ScienceLabScreen } from "./screens/ScienceLabScreen";
import { SocialHomeScreen, type HomeNavigationRequest } from "./screens/SocialHomeScreen";
import {
  ALL_ZODIAC_FRAMES,
  THEME_PRESETS,
  ZODIAC_FRAME_META,
  type SavedChart,
  type ZodiacFrame,
} from "./types/models";

type AppNavTab = "home" | "bodygraph" | "resonance" | "lab" | "consultant";

const NAV_ITEMS: { id: AppNavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "bodygraph", label: "BodyGraph", icon: Activity },
  { id: "resonance", label: "Resonance", icon: Compass },
  { id: "lab", label: "Science Lab", icon: FlaskConical },
  { id: "consultant", label: "Digital Twin", icon: Bot },
];

export default function App() {
  const {
    authReady,
    sessionMode,
    firebaseUser,
    isSignedInUser,
    cloudSyncActive,
    signInWithGoogle,
    signOutSession,
    themePreset,
    setThemePreset,
    charts,
    selectedChartId,
    selectChart,
    selectedZodiacFrame,
    selectZodiacFrame,
    notifications,
    markNotificationRead,
    snackbarMessage,
    clearSnackbar,
  } = useAppState();

  const [assetsReady, setAssetsReady] = useState(() => isAssetsLoaded());
  const [assetsError, setAssetsError] = useState<string | null>(null);
  const [activeNav, setActiveNav] = useState<AppNavTab>("home");
  const [bodyGraphSubTab, setBodyGraphSubTab] = useState<BodyGraphSubTab>("GRAPH");
  const [astrologySubTab, setAstrologySubTab] = useState<AstrologySubTab>("MANDALA");
  const [twinSubTab, setTwinSubTab] = useState<TwinHubTab>("SYNTHIA_WORLD");
  const [chartSheetOpen, setChartSheetOpen] = useState(false);
  const [editingChart, setEditingChart] = useState<SavedChart | null>(null);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  const handleHomeNavigate = (req: HomeNavigationRequest) => {
    if (req.bodyGraphTab) setBodyGraphSubTab(req.bodyGraphTab);
    if (req.astrologyTab) setAstrologySubTab(req.astrologyTab);
    if (req.twinTab) setTwinSubTab(req.twinTab);
    setActiveNav(
      req.tab === "BODYGRAPH"
        ? "bodygraph"
        : req.tab === "RESONANCE"
        ? "resonance"
        : req.tab === "SCIENCE"
        ? "lab"
        : "consultant"
    );
  };

  const loadAssets = async () => {
    setAssetsError(null);
    try {
      await preloadAllAssets();
      setAssetsReady(true);
    } catch (e) {
      setAssetsError(e instanceof Error ? e.message : "Failed to load ephemeris & BodyGraph assets.");
    }
  };

  useEffect(() => {
    if (!assetsReady) {
      void loadAssets();
    }
  }, [assetsReady]);

  useEffect(() => {
    if (!snackbarMessage) return;
    const t = setTimeout(() => clearSnackbar(), 4200);
    return () => clearTimeout(t);
  }, [clearSnackbar, snackbarMessage]);

  const currentChart = useMemo(
    () => charts.find((c) => c.id === selectedChartId) ?? charts[0] ?? null,
    [charts, selectedChartId]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  if (assetsError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--canvas)] p-6 text-[var(--ink)]">
        <div className="max-w-md rounded-2xl border border-rose-500/40 bg-[var(--card)] p-6 text-center space-y-4">
          <h1 className="font-display text-lg font-bold">Astronomical Assets Unavailable</h1>
          <p className="text-xs text-[var(--muted)]">{assetsError}</p>
          <button
            type="button"
            onClick={() => void loadAssets()}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--on-primary)]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry Loading Ephemeris
          </button>
        </div>
      </div>
    );
  }

  if (!assetsReady || !authReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[var(--canvas)] text-[var(--ink)]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--primary)] border-t-transparent" />
        <p className="font-mono text-xs text-[var(--muted)]">
          Loading VSOP87D ephemeris & BodyGraph mandala...
        </p>
      </div>
    );
  }

  if (sessionMode === "gate") {
    return <AuthGateScreen />;
  }

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[var(--canvas)] text-[var(--ink)] flex flex-col pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:pb-0">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--divider)] bg-[var(--surface-low)]/95 backdrop-blur px-2.5 py-1.5 sm:px-5 sm:py-2.5">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-1.5 sm:gap-2.5">
          {/* Brand + Active Chart Picker */}
          <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2.5">
            <div className="flex shrink-0 items-center gap-2">
              <img
                src="/icon.jpg"
                alt="Resonance"
                className="h-8 w-8 rounded-lg object-cover border border-[var(--outline)]"
              />
              <span className="hidden md:inline font-display text-sm font-bold tracking-tight text-[var(--ink)]">
                Resonance Studio
              </span>
            </div>

            <div className="flex min-w-0 flex-1 sm:flex-none items-center gap-1 sm:gap-1.5">
              <select
                aria-label="Select natal chart"
                value={currentChart?.id ?? ""}
                onChange={(e) => selectChart(e.target.value)}
                className="min-w-0 flex-1 sm:flex-none sm:w-[220px] min-h-[40px] sm:min-h-0 truncate rounded-lg border border-[var(--outline)] bg-[var(--card)] px-2 sm:px-2.5 py-1.5 text-xs font-medium text-[var(--ink)]"
              >
                {charts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.birthDate})
                  </option>
                ))}
              </select>

              {currentChart && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingChart(currentChart);
                    setChartSheetOpen(true);
                  }}
                  title="Edit selected chart"
                  aria-label="Edit selected chart"
                  className="inline-flex shrink-0 items-center justify-center min-h-[40px] min-w-[38px] sm:min-h-0 sm:min-w-0 rounded-lg border border-[var(--outline)] bg-[var(--card)] p-1.5 text-[var(--muted)] hover:border-[var(--primary)] hover:text-[var(--ink)]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setEditingChart(null);
                  setChartSheetOpen(true);
                }}
                title="Add new chart"
                aria-label="Add new chart"
                className="inline-flex shrink-0 items-center justify-center gap-1 min-h-[40px] min-w-[38px] sm:min-h-0 sm:min-w-0 rounded-lg bg-[var(--primary)] px-2.5 py-1.5 text-xs font-semibold text-[var(--on-primary)] hover:opacity-90"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New Chart</span>
              </button>
            </div>
          </div>

          {/* Right Utilities: Zodiac Frame, Theme, Notifications, Account */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <select
              aria-label="Active zodiac frame"
              value={selectedZodiacFrame}
              onChange={(e) => selectZodiacFrame(e.target.value as ZodiacFrame)}
              className="hidden lg:block rounded-lg border border-[var(--outline)] bg-[var(--card)] px-2.5 py-1.5 text-xs font-mono text-[var(--primary)]"
            >
              {ALL_ZODIAC_FRAMES.map((frame) => (
                <option key={frame} value={frame}>
                  {ZODIAC_FRAME_META[frame].shortLabel} Frame
                </option>
              ))}
            </select>

            {/* Theme Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowThemeMenu((v) => !v);
                  setShowNotifMenu(false);
                }}
                title="Switch theme preset"
                aria-label="Switch theme preset"
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] min-w-[38px] sm:min-h-0 sm:min-w-0 rounded-lg border border-[var(--outline)] bg-[var(--card)] px-2 sm:px-2.5 py-1.5 text-xs text-[var(--ink)] hover:border-[var(--primary)]"
              >
                <Palette className="h-3.5 w-3.5 text-[var(--primary)]" />
                <span className="hidden sm:inline capitalize">{themePreset}</span>
              </button>
              {showThemeMenu && (
                <div className="fixed inset-x-3 top-14 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-48 rounded-xl border border-[var(--outline)] bg-[var(--card)] p-1.5 shadow-xl z-40">
                  {THEME_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setThemePreset(p.id);
                        setShowThemeMenu(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 sm:px-2.5 sm:py-2 text-left text-xs ${
                        themePreset === p.id
                          ? "bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                          : "text-[var(--ink)] hover:bg-[var(--surface-low)]"
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full shrink-0"
                        style={{ backgroundColor: p.swatchHex }}
                      />
                      <span>{p.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowNotifMenu((v) => !v);
                  setShowThemeMenu(false);
                }}
                title="Notifications"
                aria-label="Notifications"
                className="relative inline-flex items-center justify-center min-h-[40px] min-w-[38px] sm:min-h-0 sm:min-w-0 rounded-lg border border-[var(--outline)] bg-[var(--card)] p-1.5 text-[var(--ink)] hover:border-[var(--primary)]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--design-accent)] text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
              {showNotifMenu && (
                <div className="fixed inset-x-3 top-14 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80 rounded-xl border border-[var(--outline)] bg-[var(--card)] p-3 shadow-xl z-40 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink)]">
                    <span>Notifications</span>
                    <button
                      type="button"
                      onClick={() => setShowNotifMenu(false)}
                      className="p-1 text-[var(--muted)]"
                      aria-label="Close notifications"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-[var(--muted)] py-2">
                      {cloudSyncActive
                        ? "All caught up."
                        : "Sign in with Google for live Circle & Pod notifications."}
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-60 overflow-y-auto">
                      {notifications.slice(0, 8).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => void markNotificationRead(n.id)}
                          className={`w-full rounded-lg border p-2 text-left text-xs ${
                            n.read
                              ? "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]"
                              : "border-[var(--primary)] bg-[var(--primary-container)]/30 text-[var(--ink)]"
                          }`}
                        >
                          <div className="font-semibold break-words">{n.title}</div>
                          <div className="text-[11px] opacity-85 break-words">{n.body}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Session Button */}
            {isSignedInUser ? (
              <button
                type="button"
                onClick={() => void signOutSession()}
                title={`Signed in as ${firebaseUser?.displayName || firebaseUser?.email || "Resident"} — Sign out`}
                aria-label="Sign out"
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] min-w-[38px] sm:min-h-0 sm:min-w-0 rounded-lg border border-[var(--outline)] bg-[var(--card)] px-2 sm:px-2.5 py-1.5 text-xs text-[var(--ink)] hover:border-rose-400/60"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
                <span className="hidden sm:inline max-w-[90px] truncate">
                  {firebaseUser?.displayName?.split(" ")[0] || "Cloud"}
                </span>
                <LogOut className="h-3.5 w-3.5 text-[var(--muted)]" />
              </button>
            ) : (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  aria-label="Sign in with Google"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] min-w-[38px] sm:min-h-0 sm:min-w-0 rounded-lg border border-[var(--primary)] bg-[var(--primary-container)] px-2 sm:px-2.5 py-1.5 text-xs font-medium text-[var(--on-primary-container)]"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => void signOutSession()}
                  title="Return to Auth Gate"
                  aria-label="Return to Auth Gate"
                  className="hidden sm:inline-flex items-center justify-center rounded-lg border border-[var(--outline)] bg-[var(--card)] p-1.5 text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Responsive Shell: Left Sidebar (>= md) + Workspace */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-5 px-2.5 py-3 sm:px-5 sm:py-4 min-w-0">
        <aside className="hidden md:flex w-56 shrink-0 flex-col gap-1.5 sticky top-20 self-start">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-medium transition cursor-pointer ${
                  active
                    ? "border border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold shadow-sm"
                    : "border border-transparent text-[var(--muted)] hover:bg-[var(--card)] hover:text-[var(--ink)]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="mt-3 pt-3 border-t border-[var(--divider)] space-y-1">
            <div className="px-3 pb-1 text-[10px] font-mono uppercase tracking-wider text-[var(--muted)]">
              Charts & Modules
            </div>
            {(
              [
                ["Natal Wheel & Mandala", Orbit, "ASTROLOGY", "NATAL_WHEEL"],
                ["22 Asteroids + Gates", Sparkles, "ASTROLOGY", "ASTEROIDS"],
                ["29 Big Stars + Gates", Star, "ASTROLOGY", "FIXED_STARS"],
                ["Cycles & Synastry", CalendarClock, "CYCLES", undefined],
                ["Deep Readings (.md)", BookOpen, "READINGS", undefined],
                ["Gene Keys & I Ching", Layers, "GENE_KEYS", undefined],
                ["Variables & DreamRave", Activity, "VARIABLES", undefined],
                ["Taibu BaZi Pillars", Compass, "BAZI", undefined],
              ] as Array<[string, React.ComponentType<{ className?: string }>, BodyGraphSubTab, AstrologySubTab | undefined]>
            ).map(([label, ModIcon, bgTab, astroTab]) => {
              const isSelected =
                activeNav === "bodygraph" &&
                bodyGraphSubTab === bgTab &&
                (!astroTab || astrologySubTab === astroTab);
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setBodyGraphSubTab(bgTab);
                    if (astroTab) setAstrologySubTab(astroTab);
                    setActiveNav("bodygraph");
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[11px] font-medium transition cursor-pointer ${
                    isSelected
                      ? "bg-[var(--surface)] text-[var(--primary)] font-semibold border border-[var(--outline)]"
                      : "text-[var(--muted)] hover:bg-[var(--card)] hover:text-[var(--ink)]"
                  }`}
                >
                  <ModIcon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <main className="min-w-0 w-full flex-1 overflow-x-clip">
          {activeNav === "home" && (
            <SocialHomeScreen
              onNavigateTab={handleHomeNavigate}
              onOpenNewChart={() => {
                setEditingChart(null);
                setChartSheetOpen(true);
              }}
              onEditCurrentChart={
                currentChart
                  ? () => {
                      setEditingChart(currentChart);
                      setChartSheetOpen(true);
                    }
                  : undefined
              }
            />
          )}
          {activeNav === "bodygraph" && (
            <BodyGraphScreen
              activeSubTab={bodyGraphSubTab}
              onSelectSubTab={setBodyGraphSubTab}
              astrologyTab={astrologySubTab}
              onSelectAstrologyTab={setAstrologySubTab}
            />
          )}
          {activeNav === "resonance" && <ResonanceNetworkScreen />}
          {activeNav === "lab" && <ScienceLabScreen />}
          {activeNav === "consultant" && (
            <AiConsultantScreen
              activeSubTab={twinSubTab}
              onSelectSubTab={setTwinSubTab}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Nav (< md) */}
      <nav className="fixed bottom-0 inset-x-0 z-30 grid grid-cols-5 md:hidden border-t border-[var(--divider)] bg-[var(--surface-low)]/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveNav(item.id)}
              className={`flex min-h-[50px] min-w-0 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[10px] font-medium ${
                active ? "text-[var(--primary)]" : "text-[var(--muted)]"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Global Inspector & Chart Editor Drawers */}
      <MechanicInspectorSheet />
      <ChartEditorSheet
        open={chartSheetOpen}
        editingChart={editingChart}
        onClose={() => setChartSheetOpen(false)}
      />

      {/* Toast Snackbar */}
      {snackbarMessage && (
        <div className="fixed bottom-[calc(4.25rem+env(safe-area-inset-bottom))] md:bottom-5 inset-x-3 sm:inset-x-auto sm:right-4 sm:max-w-md z-50 flex items-center justify-between gap-3 rounded-xl border border-[var(--primary)] bg-[var(--card)] px-4 py-2.5 text-xs text-[var(--ink)] shadow-xl">
          <span className="min-w-0 break-words">{snackbarMessage}</span>
          <button
            type="button"
            onClick={clearSnackbar}
            className="shrink-0 p-1 text-[var(--muted)] hover:text-[var(--ink)]"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
