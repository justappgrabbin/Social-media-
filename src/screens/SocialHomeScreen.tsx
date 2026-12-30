import React, { useMemo, useState } from "react";
import {
  Activity,
  BookOpen,
  Bot,
  CalendarClock,
  CheckCircle2,
  Compass,
  Edit3,
  Flame,
  FlaskConical,
  Globe,
  Layers,
  MessageCircle,
  MoonStar,
  Orbit,
  Plus,
  Sparkles,
  Star,
  Sun,
  Users,
} from "lucide-react";
import { BodyGraphCanvas } from "../components/BodyGraphCanvas";
import {
  InteractiveAstrologyWheelCanvas,
  RaveMandalaCanvas,
} from "../components/RaveMandalaCanvas";
import { AstrologyEngine, type ZodiacSystem } from "../engine/astrologyEngine";
import { DailyHoroscopeEngine } from "../engine/dailyHoroscopeEngine";
import { browserLocalDateYmd } from "../engine/dateTimeUtils";
import { formatZodiacDegree } from "../engine/hdModels";
import { LineMechanicsEngine } from "../engine/lineMechanicsEngine";
import { ReadingContentEngine } from "../engine/readingContentEngine";
import { decodeMediaSrc } from "../firebase/mediaHelper";
import { Resonance16Store } from "../firebase/resonance16Store";
import { useAppState } from "../hooks/useAppState";
import {
  ALL_ZODIAC_FRAMES,
  PLANET_META,
  ZODIAC_FRAME_META,
  type ZodiacFrame,
} from "../types/models";
import type { TwinHubTab } from "./AiConsultantScreen";
import type { BodyGraphSubTab } from "./BodyGraphScreen";
import { CircleSocialSection } from "./CircleSocialSection";
import { DailyHoroscopeSection } from "./DailyHoroscopeSection";
import type { AstrologySubTab } from "./MandalaAstrologyScreen";

export interface HomeNavigationRequest {
  tab: "BODYGRAPH" | "RESONANCE" | "SCIENCE" | "COACH";
  bodyGraphTab?: BodyGraphSubTab;
  astrologyTab?: AstrologySubTab;
  twinTab?: TwinHubTab;
}

interface SocialHomeScreenProps {
  onNavigateTab: (req: HomeNavigationRequest) => void;
  onOpenNewChart?: () => void;
  onEditCurrentChart?: () => void;
}

type HomeDashboardTab =
  | "OVERVIEW"
  | "CHARTS"
  | "FEED"
  | "CHANNELS"
  | "DMS"
  | "HOROSCOPE"
  | "PULSE";

const FRAME_TO_ASTRO_ZODIAC: Record<ZodiacFrame, ZodiacSystem> = {
  tropical: "TROPICAL",
  draconicMean: "DRACONIC_MEAN",
  draconicTrue: "DRACONIC_TRUE",
  siderealFagan: "SIDEREAL_FAGAN_BRADLEY",
};

export const SocialHomeScreen: React.FC<SocialHomeScreenProps> = ({
  onNavigateTab,
  onOpenNewChart,
  onEditCurrentChart,
}) => {
  const {
    charts,
    selectedChartId,
    selectChart,
    activeFrameChart,
    allFrameCharts,
    selectedZodiacFrame,
    selectZodiacFrame,
    transitOverlay,
    r16State,
    ownResidentProfile,
    resonanceMatches,
    discoverableResidents,
    myPods,
    publicPods,
    digitalTwinAgent,
    isSignedInUser,
    openInspector,
    showMessage,
  } = useAppState();

  const [section, setSection] = useState<HomeDashboardTab>("OVERVIEW");
  const [wheelPreviewMode, setWheelPreviewMode] = useState<"NATAL_WHEEL" | "MANDALA">("NATAL_WHEEL");
  const [expandFullBodyGraph, setExpandFullBodyGraph] = useState(false);

  // Daily Check-In draft
  const [energy, setEnergy] = useState(3);
  const [clarity, setClarity] = useState(3);
  const [moodWord, setMoodWord] = useState("Grounded");
  const [reflection, setReflection] = useState("");

  // New endeavor draft
  const [newEndTitle, setNewEndTitle] = useState("");
  const [newEndCue, setNewEndCue] = useState("");

  const chartId = selectedChartId ?? "default";
  const today = browserLocalDateYmd();

  const astroChart = useMemo(() => {
    if (!activeFrameChart) return null;
    return AstrologyEngine.calculateChart(
      activeFrameChart.input,
      FRAME_TO_ASTRO_ZODIAC[selectedZodiacFrame],
      "WHOLE_SIGN"
    );
  }, [activeFrameChart, selectedZodiacFrame]);

  const dailyReport = useMemo(
    () => (activeFrameChart ? DailyHoroscopeEngine.generateDailyReport(activeFrameChart) : null),
    [activeFrameChart]
  );

  const transitGates = useMemo(
    () => new Set<number>(transitOverlay?.transitActivations.map((a) => a.sub.gate) ?? []),
    [transitOverlay]
  );

  const todayLogged = r16State.dailyCheckIns.find(
    (d) => d.logDate === today && d.chartId === chartId
  );

  const avatarSrc = decodeMediaSrc(ownResidentProfile?.avatarBase64 ?? null);
  const displayName =
    ownResidentProfile?.displayName?.trim() || activeFrameChart?.input.name || "Resident";

  const keyAsteroids = useMemo(() => {
    if (!astroChart) return [];
    return astroChart.asteroidPlacements.filter((a) =>
      ["CHIRON", "CERES", "PALLAS", "JUNO", "VESTA", "ERIS", "PSYCHE", "BML_MEAN"].includes(a.id)
    );
  }, [astroChart]);

  const keyFixedStars = useMemo(() => {
    if (!astroChart) return [];
    const active = astroChart.fixedStarPlacements.filter(
      (s) => s.conjunctions.length > 0 || s.groupKey === "GALACTIC_ANCHOR"
    );
    return active.length > 0 ? active.slice(0, 8) : astroChart.fixedStarPlacements.slice(0, 8);
  }, [astroChart]);

  const deepBodyReading = useMemo(
    () => (activeFrameChart ? ReadingContentEngine.buildDeepMapReading(activeFrameChart, "BODY") : null),
    [activeFrameChart]
  );

  const lineFixings = useMemo(
    () => (activeFrameChart ? LineMechanicsEngine.computeChartLineFixings(activeFrameChart) : []),
    [activeFrameChart]
  );

  const handleSaveCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    Resonance16Store.saveDailyCheckIn({
      chartId,
      logDate: today,
      resonanceScore: energy,
      moodScore: clarity,
      note: reflection.trim() || `${activeFrameChart?.hdType.name ?? "Daily"} somatic check-in.`,
      tags: moodWord
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setReflection("");
    showMessage("Daily resonance check-in logged");
  };

  const handleAddEndeavor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEndTitle.trim()) return;
    Resonance16Store.addEndeavor({
      chartId,
      title: newEndTitle.trim(),
      domain: "authority-aligned",
      purpose: newEndCue.trim() || "Honor inner authority before committing.",
      nextAction: "Check somatic resonance",
      milestone: "Phase 1 Complete",
      reviewDate: today,
    });
    setNewEndTitle("");
    setNewEndCue("");
    showMessage("Endeavor added");
  };

  const moduleCards: Array<{
    id: string;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
    req: HomeNavigationRequest;
  }> = [
    {
      id: "bodygraph",
      title: "BodyGraph & 9 Centers",
      subtitle: activeFrameChart
        ? `${activeFrameChart.definedChannels.length} channels · ${activeFrameChart.allActivatedGates.size} gates`
        : "Centers & Channels",
      icon: Activity,
      accent: "text-[var(--primary)]",
      req: { tab: "BODYGRAPH", bodyGraphTab: "GRAPH" },
    },
    {
      id: "mandala",
      title: "Rave Mandala & Natal Wheel",
      subtitle: astroChart
        ? `${astroChart.placements.length} planets · ${astroChart.aspects.length} aspects`
        : "64 Gates & Zodiac",
      icon: Orbit,
      accent: "text-[var(--secondary)]",
      req: { tab: "BODYGRAPH", bodyGraphTab: "ASTROLOGY", astrologyTab: "NATAL_WHEEL" },
    },
    {
      id: "asteroids",
      title: "22 Asteroids + HD Gates",
      subtitle: "Chiron, Juno, Eris, Lilith & Centaurs",
      icon: Sparkles,
      accent: "text-[var(--tertiary)]",
      req: { tab: "BODYGRAPH", bodyGraphTab: "ASTROLOGY", astrologyTab: "ASTEROIDS" },
    },
    {
      id: "stars",
      title: "29 Big Fixed Stars + Gates",
      subtitle: "Sirius, Regulus, Aldebaran & Galactic",
      icon: Star,
      accent: "text-amber-300",
      req: { tab: "BODYGRAPH", bodyGraphTab: "ASTROLOGY", astrologyTab: "FIXED_STARS" },
    },
    {
      id: "acg",
      title: "Hellenistic, A*C*G & Jyotish",
      subtitle: "Astrocartography Map & Kundli",
      icon: Globe,
      accent: "text-emerald-300",
      req: { tab: "BODYGRAPH", bodyGraphTab: "ASTROLOGY", astrologyTab: "HELLENISTIC_ACG" },
    },
    {
      id: "cycles",
      title: "Transits, Returns & Synastry",
      subtitle: "Progressions, Saturn/Chiron & Composite",
      icon: CalendarClock,
      accent: "text-[var(--primary)]",
      req: { tab: "BODYGRAPH", bodyGraphTab: "CYCLES" },
    },
    {
      id: "readings",
      title: "Deep Readings & .md Export",
      subtitle: "Multi-lens synthesis & line fixings",
      icon: BookOpen,
      accent: "text-[var(--secondary)]",
      req: { tab: "BODYGRAPH", bodyGraphTab: "READINGS" },
    },
    {
      id: "genekeys",
      title: "Gene Keys & I Ching",
      subtitle: "11-Sphere Golden Path & Hexagrams",
      icon: Layers,
      accent: "text-amber-300",
      req: { tab: "BODYGRAPH", bodyGraphTab: "GENE_KEYS" },
    },
    {
      id: "variables",
      title: "Variables, DreamRave & Forms",
      subtitle: activeFrameChart ? `${activeFrameChart.variables.code} · PHS & Penta` : "PHS & Penta",
      icon: MoonStar,
      accent: "text-[var(--tertiary)]",
      req: { tab: "BODYGRAPH", bodyGraphTab: "VARIABLES" },
    },
    {
      id: "bazi",
      title: "Taibu BaZi (Four Pillars)",
      subtitle: "Solar terms, Wu Xing & Meihua",
      icon: Compass,
      accent: "text-rose-300",
      req: { tab: "BODYGRAPH", bodyGraphTab: "BAZI" },
    },
    {
      id: "science",
      title: "Science Lab & AutoMind",
      subtitle: "14-day trials, blind tests & Cultivation OS",
      icon: FlaskConical,
      accent: "text-[var(--primary)]",
      req: { tab: "SCIENCE" },
    },
    {
      id: "synthia-world",
      title: "Synthia & 3D Avatar World",
      subtitle: "Living Organism, 3D Avatar Station & World",
      icon: Sparkles,
      accent: "text-[var(--primary)]",
      req: { tab: "COACH", twinTab: "SYNTHIA_WORLD" },
    },
    {
      id: "indiverse-house",
      title: "Indiverse & Indian Houses",
      subtitle: "5-Dimension House + 12 Vedic Bhavas & Kundli",
      icon: Layers,
      accent: "text-[var(--secondary)]",
      req: { tab: "COACH", twinTab: "INDIVERSE_HOUSE" },
    },
    {
      id: "jyotish-houses",
      title: "Indian Vedic Kundli & Houses",
      subtitle: "North/South Diamond Chart, 12 Bhavas & Dasha",
      icon: Compass,
      accent: "text-amber-300",
      req: { tab: "BODYGRAPH", bodyGraphTab: "ASTROLOGY", astrologyTab: "JYOTISH" },
    },
    {
      id: "twin",
      title: "Twin Swarm & Situations",
      subtitle: "BANTU Swarm, 384 Traits & Vault",
      icon: Bot,
      accent: "text-emerald-300",
      req: { tab: "COACH", twinTab: "SWARM_SITUATIONS" },
    },
  ];

  return (
    <div className="space-y-4">
      {/* Unified Social + Human Design & Charts Header */}
      <div className="rounded-3xl border border-[var(--outline)] bg-[var(--card)] p-3.5 sm:p-5 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={displayName}
                className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl object-cover border border-[var(--primary)]/50 shrink-0"
              />
            ) : (
              <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--outline)] bg-[var(--surface-low)] font-display text-lg font-bold text-[var(--primary)]">
                {displayName.slice(0, 1).toUpperCase()}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--primary)]">
                  Social + Chart Studio · {today}
                </span>
                <span className="text-[11px] font-mono text-[var(--muted)]">
                  · {isSignedInUser ? "Cloud Sync" : "Local Studio"}
                </span>
              </div>
              <h1 className="font-display text-lg sm:text-2xl font-semibold text-[var(--ink)] truncate">
                {displayName}
                {activeFrameChart ? ` · ${activeFrameChart.hdType.name}` : ""}
              </h1>
              {activeFrameChart && (
                <p className="text-[11px] sm:text-xs text-[var(--muted)] truncate">
                  {activeFrameChart.profile.code} {activeFrameChart.profile.name} ·{" "}
                  {activeFrameChart.authority.name} · {activeFrameChart.incarnationCross.name}
                </p>
              )}
            </div>
          </div>

          {/* Quick Jump Buttons */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab({ tab: "BODYGRAPH", bodyGraphTab: "GRAPH" })}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-[var(--primary)] bg-[var(--primary-container)] px-3 py-1.5 text-xs font-semibold text-[var(--on-primary-container)] cursor-pointer"
            >
              <Activity className="h-3.5 w-3.5 shrink-0" />
              <span>BodyGraph</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onNavigateTab({
                  tab: "BODYGRAPH",
                  bodyGraphTab: "ASTROLOGY",
                  astrologyTab: "NATAL_WHEEL",
                })
              }
              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
            >
              <Orbit className="h-3.5 w-3.5 text-[var(--secondary)] shrink-0" />
              <span>Astrology</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab({ tab: "COACH" })}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                digitalTwinAgent.enabled
                  ? "border-emerald-400/50 bg-emerald-500/10 text-emerald-200"
                  : "border-[var(--outline)] bg-[var(--surface-low)] text-[var(--ink)] hover:border-[var(--primary)]"
              }`}
            >
              <Bot className="h-3.5 w-3.5 shrink-0" />
              <span>{digitalTwinAgent.name}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab({ tab: "RESONANCE" })}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
            >
              <Compass className="h-3.5 w-3.5 text-[var(--secondary)] shrink-0" />
              <span>Matches ({resonanceMatches.length})</span>
            </button>
          </div>
        </div>

        {/* Saved Charts Bar + Quick Chart Creator */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--divider)] bg-[var(--surface-low)] p-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar min-w-0 flex-1">
            <span className="shrink-0 text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] px-1">
              Saved Charts ({charts.length}):
            </span>
            {charts.map((ch) => {
              const active = ch.id === selectedChartId;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => selectChart(ch.id)}
                  className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs transition cursor-pointer ${
                    active
                      ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                      : "border-[var(--divider)] bg-[var(--card)] text-[var(--ink)] hover:border-[var(--outline)]"
                  }`}
                >
                  {ch.name} · <span className="font-mono text-[10px] opacity-80">{ch.birthDate}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onEditCurrentChart && activeFrameChart && (
              <button
                type="button"
                onClick={onEditCurrentChart}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--outline)] bg-[var(--card)] px-2.5 py-1 text-xs text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
              >
                <Edit3 className="h-3 w-3" />
                Edit
              </button>
            )}
            {onOpenNewChart && (
              <button
                type="button"
                onClick={onOpenNewChart}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--primary)] px-2.5 py-1 text-xs font-semibold text-[var(--on-primary)] hover:opacity-90 cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                New Chart
              </button>
            )}
          </div>
        </div>

        {/* 4-Frame Coordinate Comparison Strip */}
        {activeFrameChart && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {ALL_ZODIAC_FRAMES.map((frame) => {
              const fc = allFrameCharts.get(frame);
              const active = selectedZodiacFrame === frame;
              return (
                <button
                  key={frame}
                  type="button"
                  onClick={() => selectZodiacFrame(frame)}
                  className={`min-w-0 rounded-xl border p-2 text-left transition cursor-pointer ${
                    active
                      ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)]"
                      : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--ink)] hover:border-[var(--outline)]"
                  }`}
                >
                  <div className="text-[10px] font-semibold uppercase tracking-wider opacity-85 truncate">
                    {ZODIAC_FRAME_META[frame].label}
                  </div>
                  {fc && (
                    <div className="mt-0.5 font-mono text-[11px] truncate">
                      {fc.hdType.name} · {fc.profile.code} · {fc.definedCenters.size}/9
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Home Dashboard Tab Strip */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pt-0.5 pb-0.5 sm:pb-0">
          {(
            [
              ["OVERVIEW", "Dashboard & Charts", Layers],
              ["CHARTS", "All Charts Gallery", Orbit],
              ["FEED", "Social Feed", Sparkles],
              ["CHANNELS", "Channels", MessageCircle],
              ["DMS", "Messages", Users],
              ["HOROSCOPE", "Cosmic Weather", Sun],
              ["PULSE", "Check-In & Goals", Flame],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer transition ${
                section === id
                  ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--on-primary)] font-semibold"
                  : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* DEFAULT DASHBOARD: HUMAN DESIGN + ASTROLOGY CHARTS + MODULES + SOCIAL CIRCLE */}
      {section === "OVERVIEW" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left / Main Column: Live Human Design & Astrology Charts + Full Module Hub */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-4 min-w-0">
            {/* 1. Interactive Human Design BodyGraph & Chart Blueprint */}
            {activeFrameChart && (
              <div className="rounded-3xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                      <Activity className="h-4 w-4 shrink-0" />
                      Human Design BodyGraph ({ZODIAC_FRAME_META[selectedZodiacFrame].shortLabel})
                    </span>
                    <p className="text-[11px] text-[var(--muted)] mt-0.5">
                      Birth {activeFrameChart.birthUtcFormatted} · Design{" "}
                      {activeFrameChart.designUtcFormatted}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setExpandFullBodyGraph((v) => !v)}
                      className="rounded-xl border border-[var(--outline)] bg-[var(--surface-low)] px-2.5 py-1.5 text-xs text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
                    >
                      {expandFullBodyGraph ? "Compact View" : "Show Planet Columns"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateTab({ tab: "BODYGRAPH", bodyGraphTab: "GRAPH" })}
                      className="rounded-xl bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-[var(--on-primary)] cursor-pointer"
                    >
                      Full BodyGraph →
                    </button>
                  </div>
                </div>

                {/* Key Blueprint Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-2.5 min-w-0">
                    <div className="text-[10px] uppercase text-[var(--muted)]">Type & Strategy</div>
                    <div className="mt-0.5 font-semibold text-[var(--ink)] truncate">
                      {activeFrameChart.hdType.name}
                    </div>
                    <div className="text-[11px] text-[var(--primary)] truncate">
                      {activeFrameChart.hdType.strategy}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-2.5 min-w-0">
                    <div className="text-[10px] uppercase text-[var(--muted)]">Authority & Profile</div>
                    <div className="mt-0.5 font-semibold text-[var(--ink)] truncate">
                      {activeFrameChart.authority.name}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--secondary)] truncate">
                      {activeFrameChart.profile.code} {activeFrameChart.profile.name}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-2.5 min-w-0">
                    <div className="text-[10px] uppercase text-[var(--muted)]">Definition</div>
                    <div className="mt-0.5 font-semibold text-[var(--ink)] truncate">
                      {activeFrameChart.definition.label}
                    </div>
                    <div className="text-[11px] text-[var(--muted)]">
                      {activeFrameChart.definedCenters.size}/9 Centers ·{" "}
                      {activeFrameChart.definedChannels.length} Channels
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      openInspector({
                        kind: "Variable",
                        shortCode: activeFrameChart.variables.topLeftDigestive.shortCode,
                      })
                    }
                    className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-2.5 text-left hover:border-[var(--primary)] cursor-pointer min-w-0"
                  >
                    <div className="text-[10px] uppercase text-[var(--muted)]">Variable & Cross</div>
                    <div className="mt-0.5 font-mono font-semibold text-[var(--secondary)] truncate">
                      {activeFrameChart.variables.code}
                    </div>
                    <div className="text-[11px] text-[var(--muted)] truncate">
                      {activeFrameChart.incarnationCross.name}
                    </div>
                  </button>
                </div>

                {/* Live Interactive BodyGraph SVG */}
                <BodyGraphCanvas chart={activeFrameChart} compact={!expandFullBodyGraph} />

                {/* Defined Channels Quick Chips */}
                {activeFrameChart.definedChannels.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {activeFrameChart.definedChannels.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => openInspector({ kind: "Channel", channel: ch })}
                        className="rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-1 text-[11px] text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
                      >
                        <span className="font-mono font-semibold text-[var(--primary)]">{ch.id}</span>{" "}
                        {ch.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 2. Interactive Astrology Wheel / Rave Mandala + Asteroids & Big Fixed Stars */}
            {activeFrameChart && astroChart && (
              <div className="rounded-3xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
                      <Orbit className="h-4 w-4 shrink-0" />
                      Astrology Chart, Asteroids & Big Fixed Stars (+ HD Gates)
                    </span>
                    <p className="text-[11px] text-[var(--muted)] mt-0.5">
                      ASC {formatZodiacDegree(astroChart.ascendantDeg)} · MC{" "}
                      {formatZodiacDegree(astroChart.midheavenDeg)} ·{" "}
                      {astroChart.aspects.length} Major Aspects ·{" "}
                      {astroChart.asteroidPlacements.length} Asteroids ·{" "}
                      {astroChart.fixedStarPlacements.length} Fixed Stars
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setWheelPreviewMode("NATAL_WHEEL")}
                      className={`rounded-lg border px-2.5 py-1 text-xs cursor-pointer ${
                        wheelPreviewMode === "NATAL_WHEEL"
                          ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                          : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]"
                      }`}
                    >
                      Natal Wheel
                    </button>
                    <button
                      type="button"
                      onClick={() => setWheelPreviewMode("MANDALA")}
                      className={`rounded-lg border px-2.5 py-1 text-xs cursor-pointer ${
                        wheelPreviewMode === "MANDALA"
                          ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                          : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]"
                      }`}
                    >
                      64-Gate Mandala
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
                  <div className="xl:col-span-6">
                    {wheelPreviewMode === "NATAL_WHEEL" ? (
                      <InteractiveAstrologyWheelCanvas
                        astroChart={astroChart}
                        onSelectPlanet={(body) => {
                          const act = activeFrameChart.personalityActivations.find(
                            (a) => a.body === body
                          );
                          if (act) {
                            openInspector({
                              kind: "Activation",
                              sideLabel: "Personality",
                              activation: act,
                            });
                          }
                        }}
                        onSelectCelestial={(item) =>
                          openInspector({
                            kind: "Celestial",
                            item,
                            sideLabel: ZODIAC_FRAME_META[selectedZodiacFrame].shortLabel,
                          })
                        }
                      />
                    ) : (
                      <RaveMandalaCanvas chart={activeFrameChart} transitGates={transitGates} />
                    )}
                  </div>

                  <div className="xl:col-span-6 space-y-3">
                    {/* Planetary Positions + Gate */}
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--primary)] mb-1.5">
                        Natal Planets & HD Gates
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                        {astroChart.placements.slice(0, 10).map((pl) => {
                          const act = activeFrameChart.personalityActivations.find(
                            (a) => a.body === pl.body
                          );
                          return (
                            <button
                              key={pl.body}
                              type="button"
                              onClick={() =>
                                act &&
                                openInspector({
                                  kind: "Activation",
                                  sideLabel: "Personality",
                                  activation: act,
                                })
                              }
                              className="flex min-w-0 items-center justify-between gap-2 rounded-lg bg-[var(--surface-low)] px-2.5 py-1.5 text-left hover:border hover:border-[var(--primary)] cursor-pointer"
                            >
                              <span className="truncate text-[var(--ink)]">
                                {PLANET_META[pl.body].symbol} {PLANET_META[pl.body].displayName}
                              </span>
                              <span className="shrink-0 font-mono text-[11px] text-[var(--primary)]">
                                {pl.zodiacFormatted} · G{act?.sub.gate}.{act?.sub.line}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Key Asteroids & Big Fixed Stars + Gates */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--secondary)]">
                          Key Asteroids & Big Stars (+ HD Gates)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onNavigateTab({
                              tab: "BODYGRAPH",
                              bodyGraphTab: "ASTROLOGY",
                              astrologyTab: "ASTEROIDS",
                            })
                          }
                          className="text-[11px] text-[var(--primary)] hover:underline cursor-pointer"
                        >
                          All 22 Asteroids & 29 Stars →
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                        {[...keyAsteroids.slice(0, 4), ...keyFixedStars.slice(0, 4)].map((item) => (
                          <button
                            key={`home_cel_${item.kind}_${item.id}`}
                            type="button"
                            onClick={() =>
                              openInspector({
                                kind: "Celestial",
                                item,
                                sideLabel: ZODIAC_FRAME_META[selectedZodiacFrame].shortLabel,
                              })
                            }
                            className="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-1.5 text-left hover:border-[var(--primary)] cursor-pointer"
                          >
                            <span className="truncate text-[var(--ink)]">
                              {item.symbol} {item.name}
                            </span>
                            <span className="shrink-0 font-mono text-[11px] text-[var(--secondary)]">
                              {item.zodiacFormatted} · G{item.sub.gate}.{item.sub.line}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigateTab({
                            tab: "BODYGRAPH",
                            bodyGraphTab: "ASTROLOGY",
                            astrologyTab: "NATAL_WHEEL",
                          })
                        }
                        className="rounded-xl bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-[var(--on-primary)] cursor-pointer"
                      >
                        Full Natal Wheel →
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigateTab({
                            tab: "BODYGRAPH",
                            bodyGraphTab: "ASTROLOGY",
                            astrologyTab: "FIXED_STARS",
                          })
                        }
                        className="rounded-xl border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-1.5 text-xs text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
                      >
                        29 Big Stars →
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigateTab({
                            tab: "BODYGRAPH",
                            bodyGraphTab: "ASTROLOGY",
                            astrologyTab: "HELLENISTIC_ACG",
                          })
                        }
                        className="rounded-xl border border-[var(--outline)] bg-[var(--surface-low)] px-3 py-1.5 text-xs text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
                      >
                        A*C*G World Map →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2b. In-Depth Mechanics, Cross, Substructure & Line Fixings Synthesis */}
            {activeFrameChart && deepBodyReading && (
              <div className="rounded-3xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                      <BookOpen className="h-4 w-4 shrink-0" />
                      In-Depth Blueprint Synthesis ({activeFrameChart.incarnationCross.quarter})
                    </span>
                    <p className="text-[11px] text-[var(--muted)] mt-0.5">
                      {activeFrameChart.incarnationCross.name} ({activeFrameChart.incarnationCross.angle}) · Gates{" "}
                      {activeFrameChart.incarnationCross.gates.join(" / ")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateTab({ tab: "BODYGRAPH", bodyGraphTab: "READINGS" })}
                    className="rounded-xl border border-[var(--primary)] bg-[var(--primary-container)] px-3 py-1.5 text-xs font-semibold text-[var(--on-primary-container)] cursor-pointer"
                  >
                    Full Deep Readings & .md →
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {deepBodyReading.sections.slice(0, 4).map((sec) => (
                    <div
                      key={sec.title}
                      className="rounded-2xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 space-y-1 min-w-0"
                    >
                      <div className="text-xs font-semibold text-[var(--secondary)] break-words">
                        {sec.title}
                      </div>
                      <p className="text-[11px] leading-relaxed text-[var(--ink)] whitespace-pre-line break-words line-clamp-4">
                        {sec.body}
                      </p>
                    </div>
                  ))}
                </div>

                {lineFixings.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                        Planetary Line Fixings (Exaltation ▲ / Detriment ▼ / Substructure)
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigateTab({ tab: "BODYGRAPH", bodyGraphTab: "READINGS" })}
                        className="text-[11px] text-[var(--primary)] hover:underline cursor-pointer"
                      >
                        Inspect All Fixings →
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {lineFixings.slice(0, 6).map((fx, idx) => (
                        <button
                          key={`home_fx_${fx.sideLabel}_${fx.activation.body}_${idx}`}
                          type="button"
                          onClick={() =>
                            openInspector({
                              kind: "Activation",
                              sideLabel: fx.sideLabel,
                              activation: fx.activation,
                            })
                          }
                          className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-2 text-left text-xs hover:border-[var(--primary)] cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="font-medium text-[var(--ink)] truncate">
                              {fx.sideLabel === "Personality" ? "●" : "◐"}{" "}
                              {PLANET_META[fx.activation.body].symbol}{" "}
                              {PLANET_META[fx.activation.body].displayName} · G{fx.activation.sub.gate}.
                              {fx.activation.sub.line}.C{fx.activation.sub.color}.T
                              {fx.activation.sub.tone}
                            </div>
                            <div className="text-[10px] text-[var(--muted)] truncate">
                              {fx.lineSpec.title}
                            </div>
                          </div>
                          <span className="shrink-0 font-mono text-[10px] font-semibold text-[var(--primary)]">
                            {LineMechanicsEngine.fixingStateLabel(fx.fixingState)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 3. All Human Design, Astrology & Research Modules Grid */}
            <div className="rounded-3xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                  <Layers className="h-4 w-4 shrink-0" />
                  All Human Design, Astrology & Research Modules
                </span>
                <span className="text-[11px] text-[var(--muted)]">
                  Tap any module to launch directly
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
                {moduleCards.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => onNavigateTab(mod.req)}
                      className="flex items-start gap-2.5 rounded-2xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 text-left transition hover:border-[var(--primary)] cursor-pointer min-w-0"
                    >
                      <div className="rounded-xl bg-[var(--card)] p-2 border border-[var(--divider)] shrink-0">
                        <Icon className={`h-4 w-4 ${mod.accent}`} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[var(--ink)] truncate">
                          {mod.title}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[var(--muted)] line-clamp-2">
                          {mod.subtitle}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Live Social Circle Feed, Indiverse Digital Twin, Sky Weather & Pulse */}
          <div className="lg:col-span-5 xl:col-span-4 space-y-4 min-w-0">
            {/* Digital Twin / Indiverse Quick Card */}
            <div className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
                  <Bot className="h-4 w-4 shrink-0" />
                  Indiverse Digital Twin
                </span>
                <span
                  className={`font-mono text-[10px] font-semibold ${
                    digitalTwinAgent.enabled ? "text-emerald-300" : "text-[var(--muted)]"
                  }`}
                >
                  {digitalTwinAgent.enabled ? "Active" : "Standby"}
                </span>
              </div>
              <p className="text-xs text-[var(--ink)] break-words">
                <strong>{digitalTwinAgent.name}</strong> bridges your public resonance beacon while
                keeping My Life Vault sealed.
              </p>
              <div className="font-mono text-[10px] text-[var(--muted)] break-all">
                {digitalTwinAgent.address.uri}
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab({ tab: "COACH", twinTab: "SYNTHIA_WORLD" })}
                className="w-full rounded-xl bg-[var(--primary)] px-3 py-2 text-xs font-semibold text-[var(--on-primary)] cursor-pointer hover:opacity-90"
              >
                Open Synthia, 3D Avatar &amp; World →
              </button>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onNavigateTab({ tab: "COACH", twinTab: "INDIVERSE_HOUSE" })}
                  className="rounded-xl border border-[var(--primary)] bg-[var(--primary-container)] px-2.5 py-2 text-[11px] font-semibold text-[var(--on-primary-container)] cursor-pointer hover:opacity-90"
                >
                  Indiverse House →
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab({ tab: "COACH", twinTab: "SWARM_SITUATIONS" })}
                  className="rounded-xl border border-[var(--secondary)] bg-[var(--surface-low)] px-2.5 py-2 text-[11px] font-semibold text-[var(--ink)] cursor-pointer hover:border-[var(--primary)]"
                >
                  Swarm &amp; Situations →
                </button>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab({ tab: "COACH", twinTab: "TRAITS_WHEEL" })}
                className="w-full rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] px-3 py-1.5 text-[11px] font-medium text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                Explore 384 Traits &amp; Sky Wheel →
              </button>
            </div>

            {/* Live Social Feed & Stories */}
            <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-3 sm:p-4 space-y-2">
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                  <Sparkles className="h-4 w-4 shrink-0" />
                  Circle Social Stream
                </span>
                <div className="flex gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setSection("CHANNELS")}
                    className="text-[var(--primary)] hover:underline cursor-pointer"
                  >
                    Channels
                  </button>
                  <button
                    type="button"
                    onClick={() => setSection("DMS")}
                    className="text-[var(--secondary)] hover:underline cursor-pointer"
                  >
                    DMs
                  </button>
                </div>
              </div>
              <CircleSocialSection forcedSubTab="FEED" hideSubNav />
            </div>

            {/* Today's Transit + Star/Asteroid Gate Weather */}
            {dailyReport && (
              <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                    <Sun className="h-4 w-4 shrink-0" />
                    Sky & Gate Weather
                  </span>
                  <button
                    type="button"
                    onClick={() => setSection("HOROSCOPE")}
                    className="text-[11px] text-[var(--primary)] hover:underline cursor-pointer"
                  >
                    Almanac →
                  </button>
                </div>
                <p className="text-xs font-semibold text-[var(--ink)] break-words">
                  {dailyReport.headline}
                </p>
                <p className="text-[11px] leading-relaxed text-[var(--muted)] break-words">
                  {dailyReport.asteroidHighlight}
                </p>
                <p className="text-[11px] leading-relaxed text-amber-200/90 break-words">
                  {dailyReport.starHighlight}
                </p>
              </div>
            )}

            {/* Resonance Matches & Active Pods */}
            <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
                  <Users className="h-4 w-4 shrink-0" />
                  Synergy & Pods
                </span>
                <button
                  type="button"
                  onClick={() => onNavigateTab({ tab: "RESONANCE" })}
                  className="text-[11px] text-[var(--primary)] hover:underline cursor-pointer"
                >
                  Open Network →
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center font-mono text-[11px]">
                <div className="rounded-xl bg-[var(--surface-low)] p-2">
                  <div className="text-sm font-bold text-[var(--primary)]">
                    {discoverableResidents.length}
                  </div>
                  <div className="text-[10px] text-[var(--muted)]">Residents</div>
                </div>
                <div className="rounded-xl bg-[var(--surface-low)] p-2">
                  <div className="text-sm font-bold text-[var(--secondary)]">{myPods.length}</div>
                  <div className="text-[10px] text-[var(--muted)]">My Pods</div>
                </div>
                <div className="rounded-xl bg-[var(--surface-low)] p-2">
                  <div className="text-sm font-bold text-[var(--ink)]">{publicPods.length}</div>
                  <div className="text-[10px] text-[var(--muted)]">Open Pods</div>
                </div>
              </div>

              {resonanceMatches.length > 0 && (
                <div className="space-y-1.5">
                  {resonanceMatches.slice(0, 3).map((m) => (
                    <button
                      key={`${m.candidate.userId}_${m.candidate.displayName}`}
                      type="button"
                      onClick={() => onNavigateTab({ tab: "RESONANCE" })}
                      className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] px-3 py-2 text-left text-xs hover:border-[var(--primary)] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-[var(--ink)] truncate">
                          {m.candidate.displayName}
                        </div>
                        <div className="text-[10px] text-[var(--muted)] truncate">
                          {m.candidate.hdType} · {m.candidate.profileCode}
                        </div>
                      </div>
                      <span className="shrink-0 font-mono font-bold text-[var(--primary)]">
                        {m.totalScore}%
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Daily Somatic Pulse Widget */}
            <form
              onSubmit={handleSaveCheckIn}
              className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--tertiary)]">
                  <Flame className="h-4 w-4 shrink-0" />
                  Quick Daily Pulse
                </span>
                {todayLogged && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" /> Logged
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                <span>Alignment Energy</span>
                <span className="font-mono font-semibold text-[var(--primary)]">{energy}/4</span>
              </div>
              <input
                type="range"
                min={0}
                max={4}
                value={energy}
                onChange={(e) => setEnergy(Number(e.target.value))}
                className="w-full accent-[var(--primary)]"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={reflection}
                  onChange={(e) => setReflection(e.target.value)}
                  placeholder="Quick somatic note..."
                  className="min-w-0 flex-1 rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-2.5 py-1.5 text-xs text-[var(--ink)] outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-[var(--on-primary)] cursor-pointer shrink-0"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DEDICATED FULL-WIDTH CHARTS GALLERY TAB */}
      {section === "CHARTS" && activeFrameChart && astroChart && (
        <div className="space-y-4">
          <div className="rounded-3xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[var(--ink)]">
                BodyGraph & Planetary Activation Chart
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab({ tab: "BODYGRAPH", bodyGraphTab: "GRAPH" })}
                className="rounded-xl bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-[var(--on-primary)] cursor-pointer"
              >
                Open Full Screen BodyGraph →
              </button>
            </div>
            <BodyGraphCanvas chart={activeFrameChart} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-3xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-[var(--ink)]">
                  64-Gate Rave Mandala Wheel
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    onNavigateTab({
                      tab: "BODYGRAPH",
                      bodyGraphTab: "ASTROLOGY",
                      astrologyTab: "MANDALA",
                    })
                  }
                  className="text-xs text-[var(--primary)] hover:underline cursor-pointer"
                >
                  Open Mandala →
                </button>
              </div>
              <RaveMandalaCanvas chart={activeFrameChart} transitGates={transitGates} />
            </div>

            <div className="rounded-3xl border border-[var(--outline)] bg-[var(--card)] p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-[var(--ink)]">
                  Interactive Natal Astrology Wheel
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    onNavigateTab({
                      tab: "BODYGRAPH",
                      bodyGraphTab: "ASTROLOGY",
                      astrologyTab: "NATAL_WHEEL",
                    })
                  }
                  className="text-xs text-[var(--primary)] hover:underline cursor-pointer"
                >
                  Open Aspects & Houses →
                </button>
              </div>
              <InteractiveAstrologyWheelCanvas
                astroChart={astroChart}
                onSelectPlanet={(body) => {
                  const act = activeFrameChart.personalityActivations.find((a) => a.body === body);
                  if (act) openInspector({ kind: "Activation", sideLabel: "Personality", activation: act });
                }}
                onSelectCelestial={(item) =>
                  openInspector({
                    kind: "Celestial",
                    item,
                    sideLabel: ZODIAC_FRAME_META[selectedZodiacFrame].shortLabel,
                  })
                }
              />
            </div>
          </div>
        </div>
      )}

      {section === "FEED" && <CircleSocialSection forcedSubTab="FEED" hideSubNav />}
      {section === "CHANNELS" && <CircleSocialSection forcedSubTab="CHANNELS" hideSubNav />}
      {section === "DMS" && <CircleSocialSection forcedSubTab="DMS" hideSubNav />}
      {section === "HOROSCOPE" && <DailyHoroscopeSection />}

      {section === "PULSE" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-5">
            <form
              onSubmit={handleSaveCheckIn}
              className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
                  <Flame className="h-4 w-4" />
                  Daily Somatic & Authority Check-In
                </span>
                {todayLogged && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Logged Today
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 text-xs">
                  <div className="flex justify-between text-[var(--muted)]">
                    <span>Resonance Alignment</span>
                    <span className="font-mono text-[var(--primary)]">{energy}/4</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={4}
                    value={energy}
                    onChange={(e) => setEnergy(Number(e.target.value))}
                    className="mt-2 w-full accent-[var(--primary)]"
                  />
                </label>

                <label className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 text-xs">
                  <div className="flex justify-between text-[var(--muted)]">
                    <span>Mood & Clarity</span>
                    <span className="font-mono text-[var(--secondary)]">{clarity}/4</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={4}
                    value={clarity}
                    onChange={(e) => setClarity(Number(e.target.value))}
                    className="mt-2 w-full accent-[var(--secondary)]"
                  />
                </label>

                <label className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 text-xs">
                  <span className="block text-[var(--muted)] mb-1">Tag / Keyword</span>
                  <input
                    type="text"
                    value={moodWord}
                    onChange={(e) => setMoodWord(e.target.value)}
                    className="w-full rounded-lg border border-[var(--divider)] bg-[var(--surface)] px-2 py-1 text-xs text-[var(--ink)] outline-none"
                  />
                </label>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={reflection}
                  onChange={(e) => setReflection(e.target.value)}
                  placeholder="Where did you follow Strategy or notice Not-Self resistance today?"
                  className="w-full sm:flex-1 min-w-0 rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--on-primary)] hover:opacity-90 cursor-pointer shrink-0"
                >
                  Save Pulse
                </button>
              </div>
            </form>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 sm:p-5 space-y-3">
              <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--tertiary)]">
                <Compass className="h-4 w-4" />
                Personal Endeavors ({r16State.endeavors.length})
              </span>

              <form onSubmit={handleAddEndeavor} className="space-y-2">
                <input
                  type="text"
                  value={newEndTitle}
                  onChange={(e) => setNewEndTitle(e.target.value)}
                  placeholder="New endeavor or creative arc..."
                  className="w-full rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--ink)] outline-none"
                />
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={newEndCue}
                    onChange={(e) => setNewEndCue(e.target.value)}
                    placeholder="Authority gate / alignment cue"
                    className="w-full sm:flex-1 min-w-0 rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--ink)] outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-[var(--secondary)] px-3 py-2 sm:py-1.5 text-xs font-semibold text-[var(--on-secondary)] cursor-pointer shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>
              </form>

              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {r16State.endeavors.length === 0 ? (
                  <p className="text-xs text-[var(--muted)]">
                    Track projects aligned with your Inner Authority here.
                  </p>
                ) : (
                  r16State.endeavors.map((end) => (
                    <div
                      key={end.id}
                      className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 text-xs space-y-1.5 min-w-0"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`font-semibold break-words min-w-0 ${
                            end.completed ? "line-through text-[var(--muted)]" : "text-[var(--ink)]"
                          }`}
                        >
                          {end.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => Resonance16Store.toggleEndeavorCompleted(end.id)}
                          className={`rounded-md border px-2 py-0.5 font-mono text-[10px] cursor-pointer shrink-0 ${
                            end.completed
                              ? "border-emerald-400/50 text-emerald-300"
                              : "border-[var(--primary)]/40 text-[var(--primary)]"
                          }`}
                        >
                          {end.completed ? "Completed" : "Mark Done"}
                        </button>
                      </div>
                      <p className="text-[var(--muted)] break-words">{end.purpose}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
