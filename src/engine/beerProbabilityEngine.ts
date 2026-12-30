export interface BeerSimulationInput {
  priorProbabilityPct: number; // e.g., 50%
  sampleTrials: number; // e.g., 100
  observedSuccesses: number; // e.g., 68
  monteCarloRuns: number; // e.g., 4000
  seed?: number;
}

export interface BeerSimulationResult {
  posteriorMeanPct: number;
  credibleIntervalLowPct: number;
  credibleIntervalHighPct: number;
  probabilityAbove50Pct: number;
  brierCalibrationNote: string;
  histogramBins: number[]; // 10 bins (0-10% .. 90-100%)
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleGamma(shape: number, rng: () => number): number {
  if (shape < 1) {
    return sampleGamma(shape + 1, rng) * Math.pow(Math.max(1e-12, rng()), 1 / shape);
  }
  const d = shape - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (;;) {
    const u1 = Math.max(1e-12, rng());
    const u2 = rng();
    const x = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    const v = 1 + c * x;
    if (v <= 0) continue;
    const v3 = v * v * v;
    const u = rng();
    if (u < 1 - 0.0331 * Math.pow(x, 4)) return d * v3;
    if (Math.log(u) < 0.5 * x * x + d * (1 - v3 + Math.log(v3))) return d * v3;
  }
}

function sampleBeta(alpha: number, beta: number, rng: () => number): number {
  const x = sampleGamma(alpha, rng);
  const y = sampleGamma(beta, rng);
  return x + y > 0 ? x / (x + y) : 0.5;
}

export const BeerProbabilityEngine = {
  runMonteCarlo(input: BeerSimulationInput): BeerSimulationResult {
    const priorStrength = 4.0;
    const priorMean = Math.min(0.99, Math.max(0.01, input.priorProbabilityPct / 100));
    const alpha0 = priorMean * priorStrength;
    const beta0 = (1 - priorMean) * priorStrength;

    const k = Math.max(0, Math.min(input.sampleTrials, input.observedSuccesses));
    const n = Math.max(0, input.sampleTrials);
    const alphaPost = alpha0 + k;
    const betaPost = beta0 + (n - k);

    const runs = Math.min(20000, Math.max(200, input.monteCarloRuns));
    const rng = mulberry32(input.seed ?? 1337);
    const samples: number[] = [];
    const bins = new Array(10).fill(0);
    let aboveHalf = 0;

    for (let i = 0; i < runs; i++) {
      const s = sampleBeta(alphaPost, betaPost, rng);
      samples.push(s);
      if (s > 0.5) aboveHalf++;
      const binIdx = Math.min(9, Math.max(0, Math.floor(s * 10)));
      bins[binIdx]++;
    }

    samples.sort((a, b) => a - b);
    const mean = samples.reduce((acc, x) => acc + x, 0) / runs;
    const low = samples[Math.floor(runs * 0.025)] ?? mean;
    const high = samples[Math.floor(runs * 0.975)] ?? mean;
    const probAbove50 = Math.round((aboveHalf / runs) * 1000) / 10;

    const expectedRate = mean;
    const verdictNote =
      probAbove50 >= 95
        ? "Strong empirical signal exceeding chance baseline (p > 0.95 above 50%)."
        : probAbove50 >= 75
        ? "Moderate directional edge — gather additional trials before elevating confidence."
        : "Indistinguishable from chance; treat claim as exploratory hypothesis.";

    return {
      posteriorMeanPct: Math.round(expectedRate * 1000) / 10,
      credibleIntervalLowPct: Math.round(low * 1000) / 10,
      credibleIntervalHighPct: Math.round(high * 1000) / 10,
      probabilityAbove50Pct: probAbove50,
      brierCalibrationNote: verdictNote,
      histogramBins: bins,
    };
  },
};
