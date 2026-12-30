import { HdAssetLoader } from "./hdAssetLoader";

export type LatticeMode = "L24" | "L48";

export interface MatterParticle {
  id: number;
  row: number;
  col: number;
  magicValue: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  mass: number;
}

export interface MatterSimulationState {
  mode: LatticeMode;
  sideLen: number;
  stepCount: number;
  thermalEnergyJ: number;
  meanVelocity: number;
  magicRowSum: number;
  particles: MatterParticle[];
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

function nextGaussian(rng: () => number): number {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

export const ProgrammableMatterEngine = {
  createInitialState(mode: LatticeMode, seed = 42): MatterSimulationState {
    const topo = HdAssetLoader.matterTopology(mode === "L24" ? 24 : 48);
    const n: number = mode === "L24" ? 24 : 48;
    const rawGrid: number[][] = topo?.grid ?? topo?.square ?? [];
    const rng = mulberry32(seed);
    const particles: MatterParticle[] = [];
    const spacing = 1.0;
    let firstRowSum = 0;

    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const val = Number(rawGrid[r]?.[c] ?? r * n + c + 1);
        if (r === 0) firstRowSum += val;
        const idx = r * n + c;
        particles.push({
          id: idx,
          row: r,
          col: c,
          magicValue: val,
          x: (c - (n - 1) / 2) * spacing,
          y: (r - (n - 1) / 2) * spacing,
          z: 0,
          vx: nextGaussian(rng) * 0.04,
          vy: nextGaussian(rng) * 0.04,
          vz: nextGaussian(rng) * 0.02,
          mass: 1.0 + (val / (n * n)) * 0.25,
        });
      }
    }

    return ProgrammableMatterEngine.computeMetrics({
      mode,
      sideLen: n,
      stepCount: 0,
      thermalEnergyJ: 0,
      meanVelocity: 0,
      magicRowSum: firstRowSum || (n * (n * n + 1)) / 2,
      particles,
    });
  },

  stepSimulation(state: MatterSimulationState, stiffnessK = 0.24, damping = 0.96, dt = 0.12): MatterSimulationState {
    const n = state.sideLen;
    const spacing = 1.0;
    const particles = state.particles.map((p) => ({ ...p }));

    // Restoring spring toward magic lattice equilibrium + nearest-neighbor coupling
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const eqX = (p.col - (n - 1) / 2) * spacing;
      const eqY = (p.row - (n - 1) / 2) * spacing;
      let fx = -stiffnessK * (p.x - eqX);
      let fy = -stiffnessK * (p.y - eqY);
      let fz = -stiffnessK * 1.4 * p.z;

      const neighbors = [
        p.row > 0 ? (p.row - 1) * n + p.col : -1,
        p.row < n - 1 ? (p.row + 1) * n + p.col : -1,
        p.col > 0 ? p.row * n + (p.col - 1) : -1,
        p.col < n - 1 ? p.row * n + (p.col + 1) : -1,
      ];
      for (const nbIdx of neighbors) {
        if (nbIdx < 0) continue;
        const nb = state.particles[nbIdx];
        const dx = nb.x - p.x - (nb.col - p.col) * spacing;
        const dy = nb.y - p.y - (nb.row - p.row) * spacing;
        const dz = nb.z - p.z;
        fx += stiffnessK * 0.35 * dx;
        fy += stiffnessK * 0.35 * dy;
        fz += stiffnessK * 0.35 * dz;
      }

      p.vx = (p.vx + (fx / p.mass) * dt) * damping;
      p.vy = (p.vy + (fy / p.mass) * dt) * damping;
      p.vz = (p.vz + (fz / p.mass) * dt) * damping;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
    }

    return ProgrammableMatterEngine.computeMetrics({
      ...state,
      stepCount: state.stepCount + 1,
      particles,
    });
  },

  applyImpulse(state: MatterSimulationState, strength = 0.65, seed = Date.now()): MatterSimulationState {
    const rng = mulberry32(seed);
    const particles = state.particles.map((p) => {
      const radial = Math.hypot(p.x, p.y);
      const wave = Math.cos(radial * 0.6) * strength;
      return {
        ...p,
        vz: p.vz + wave + nextGaussian(rng) * 0.08,
        vx: p.vx + nextGaussian(rng) * 0.08,
        vy: p.vy + nextGaussian(rng) * 0.08,
      };
    });
    return ProgrammableMatterEngine.computeMetrics({ ...state, particles });
  },

  computeMetrics(state: MatterSimulationState): MatterSimulationState {
    let kinetic = 0;
    let speedSum = 0;
    for (const p of state.particles) {
      const v2 = p.vx * p.vx + p.vy * p.vy + p.vz * p.vz;
      kinetic += 0.5 * p.mass * v2;
      speedSum += Math.sqrt(v2);
    }
    return {
      ...state,
      thermalEnergyJ: Math.round(kinetic * 1000) / 1000,
      meanVelocity: Math.round((speedSum / Math.max(1, state.particles.length)) * 1000) / 1000,
    };
  },
};
