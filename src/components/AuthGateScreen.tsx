import React from "react";
import { Compass, FlaskConical, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { useAppState } from "../hooks/useAppState";

export const AuthGateScreen: React.FC = () => {
  const { signInWithGoogle, continueAsGuest, authLoading, authError } = useAppState();

  return (
    <div className="min-h-screen w-full bg-[var(--canvas)] text-[var(--ink)] flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden">
      {/* Subtle radial glow behind mandala mark */}
      <div
        className="pointer-events-none fixed inset-0 opacity-35"
        style={{
          background:
            "radial-gradient(circle at 50% 18%, color-mix(in srgb, var(--primary) 26%, transparent), transparent 55%), radial-gradient(circle at 82% 80%, color-mix(in srgb, var(--secondary) 18%, transparent), transparent 50%)",
        }}
      />

      <div className="relative z-10 w-full max-w-2xl rounded-3xl border border-[var(--outline)] bg-[var(--card)]/95 p-6 sm:p-10 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-5 h-20 w-20 overflow-hidden rounded-2xl border border-[var(--primary)]/40 bg-[var(--surface)] shadow-lg">
            <img
              src="/icon.jpg"
              alt="Human Design Mandala"
              className="h-full w-full object-cover"
            />
          </div>

          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
            VSOP87D · Rave Mandala · Multi-Frame Lab
          </span>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink)]">
            Human Design Synthesis Lab
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-[var(--muted)]">
            Deterministic astronomical epigenetics, interactive 9-center BodyGraph inspection,
            multi-frame astrology, Gene Keys, Four Pillars, and empirical self-experimentation.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--divider)] bg-[var(--surface-low)] p-4">
            <Compass className="h-5 w-5 text-[var(--primary)]" />
            <h2 className="mt-2.5 text-sm font-semibold text-[var(--ink)]">4 Zodiac Frames</h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
              Compare Tropical, Draconic Mean, Draconic True, and Fagan-Bradley Sidereal side-by-side.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--divider)] bg-[var(--surface-low)] p-4">
            <FlaskConical className="h-5 w-5 text-[var(--secondary)]" />
            <h2 className="mt-2.5 text-sm font-semibold text-[var(--ink)]">Science & AutoMind</h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
              Run 14-day authority trials, Bayesian calibration, and BM25 corpus synthesis offline.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--divider)] bg-[var(--surface-low)] p-4">
            <ShieldCheck className="h-5 w-5 text-[var(--tertiary)]" />
            <h2 className="mt-2.5 text-sm font-semibold text-[var(--ink)]">Private or Cloud Sync</h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
              Sign in with Google for encrypted Firestore sync, circle pods, and resonance matching.
            </p>
          </div>
        </div>

        {authError && (
          <div className="mt-5 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs text-red-200">
            {authError}
          </div>
        )}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            disabled={authLoading}
            onClick={() => void signInWithGoogle()}
            className="flex-1 inline-flex items-center justify-center gap-2.5 rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-[var(--on-primary)] transition hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            {authLoading ? "Connecting..." : "Sign in with Google (Cloud Sync)"}
          </button>

          <button
            type="button"
            disabled={authLoading}
            onClick={continueAsGuest}
            className="flex-1 inline-flex items-center justify-center gap-2.5 rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-5 py-3 text-sm font-medium text-[var(--ink)] transition hover:border-[var(--primary)]/60 disabled:opacity-60 cursor-pointer"
          >
            <UserCheck className="h-4 w-4 text-[var(--muted)]" />
            Continue Locally (Guest Mode)
          </button>
        </div>

        <p className="mt-5 text-center text-[11px] text-[var(--muted)]">
          All ephemeris, BodyGraph, BaZi, Jyotish, and study synthesis run locally on your device.
        </p>
      </div>
    </div>
  );
};
