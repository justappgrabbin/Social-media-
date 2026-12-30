import type { NodeCalculationMode, PlanetBodyId, ZodiacFrame } from "../types/models";
import { HdAssetLoader, type EphemerisTerm } from "./hdAssetLoader";

const DEG_TO_RAD = Math.PI / 180.0;
const RAD_TO_DEG = 180.0 / Math.PI;
const SECONDS_PER_DAY = 86400.0;

export function normDeg(deg: number): number {
  const m = deg % 360.0;
  return m < 0 ? m + 360.0 : m;
}

export function normRad(rad: number): number {
  const twoPi = 2.0 * Math.PI;
  const m = rad % twoPi;
  return m < 0 ? m + twoPi : m;
}

function ieeeRem(x: number, y: number): number {
  return x - Math.round(x / y) * y;
}

export function shortestSignedAngleDiffDeg(targetDeg: number, originDeg: number): number {
  let diff = normDeg(targetDeg) - normDeg(originDeg);
  if (diff > 180.0) diff -= 360.0;
  if (diff < -180.0) diff += 360.0;
  return diff;
}

/**
 * Julian Day (UT) from UTC epoch milliseconds.
 */
export function epochMsToJdUt(epochMs: number): number {
  const d = new Date(epochMs);
  let y = d.getUTCFullYear();
  let m = d.getUTCMonth() + 1;
  const dayFraction =
    d.getUTCDate() +
    (d.getUTCHours() + (d.getUTCMinutes() + (d.getUTCSeconds() + d.getUTCMilliseconds() / 1000.0) / 60.0) / 60.0) /
      24.0;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.trunc(y / 100);
  const b = 2 - a + Math.trunc(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + dayFraction + b - 1524.5;
}

export function jdUtToEpochMs(jdUt: number): number {
  return Math.round((jdUt - 2440587.5) * SECONDS_PER_DAY * 1000.0);
}

/**
 * Delta-T approximation (TT - UT) in seconds (Espenak & Meeus polynomial).
 */
export function deltaTSeconds(jd: number): number {
  const t = (jd - 2451545.0) / 36525.0;
  const year = 2000.0 + t * 100.0;
  if (year >= 2005.0 && year <= 2050.0) {
    const dt = year - 2000.0;
    return 62.92 + 0.32217 * dt + 0.005589 * dt * dt;
  }
  if (year >= 1986.0 && year < 2005.0) {
    const dt = year - 2000.0;
    return (
      63.86 +
      0.3345 * dt -
      0.060374 * dt * dt +
      0.0017275 * Math.pow(dt, 3) +
      0.000651814 * Math.pow(dt, 4) +
      0.00002373599 * Math.pow(dt, 5)
    );
  }
  if (year >= 1961.0 && year < 1986.0) {
    const dt = year - 1975.0;
    return 45.45 + 1.067 * dt - Math.pow(dt, 2) / 260.0 - Math.pow(dt, 3) / 718.0;
  }
  return 69.0 + (year - 2020.0) * 0.45;
}

export function jdUtToJdTt(jdUt: number): number {
  return jdUt + deltaTSeconds(jdUt) / SECONDS_PER_DAY;
}

function vsopSeries(termsList: EphemerisTerm[][], t: number): number {
  let result = 0.0;
  let tPow = 1.0;
  for (let powerIdx = 0; powerIdx < termsList.length; powerIdx++) {
    const terms = termsList[powerIdx];
    let sum = 0.0;
    for (let i = 0; i < terms.length; i++) {
      const term = terms[i];
      sum += term.a * Math.cos(term.b + term.c * t);
    }
    result += sum * tPow;
    tPow *= t;
  }
  return result;
}

function vsopHeliocentric(planetKey: string, jme: number): { l: number; b: number; r: number } {
  const tables = HdAssetLoader.vsopTables()[planetKey];
  if (!tables) throw new Error(`Missing VSOP table for ${planetKey}`);
  return {
    l: normRad(vsopSeries(tables.L, jme)),
    b: vsopSeries(tables.B, jme),
    r: vsopSeries(tables.R, jme),
  };
}

function vsopFormula(
  l: number,
  b: number,
  r: number,
  l0: number,
  b0: number,
  r0: number,
  jme: number
): { lambdaRad: number; betaRad: number; deltaAu: number } {
  const lp = normRad(l);
  const x = r * Math.cos(b) * Math.cos(lp) - r0 * Math.cos(b0) * Math.cos(l0);
  const y = r * Math.cos(b) * Math.sin(lp) - r0 * Math.cos(b0) * Math.sin(l0);
  const z = r * Math.sin(b) - r0 * Math.sin(b0);

  let lambda = Math.atan2(y, x);
  const beta = Math.atan2(z, Math.hypot(x, y));
  const delta = Math.sqrt(x * x + y * y + z * z);

  // Light-time aberration correction
  const tau = 0.0057755183 * delta;
  lambda -= tau * 0.017202124 * Math.cos(lambda - l0);

  const lDeg = lambda * RAD_TO_DEG;
  const bDeg = beta * RAD_TO_DEG;
  const t = jme * 10.0;
  const lPrime = normDeg(
    lDeg - 1.397 * t - 0.00031 * t * t + 0.01745 * Math.cos(lDeg * DEG_TO_RAD)
  );
  const deltaLambdaSec = -0.09033 + 0.03916 * (Math.cos(lPrime * DEG_TO_RAD) + Math.sin(lPrime * DEG_TO_RAD)) * Math.tan(bDeg * DEG_TO_RAD);
  const deltaBetaSec = 0.03916 * (Math.cos(lPrime * DEG_TO_RAD) - Math.sin(lPrime * DEG_TO_RAD));

  const t2 = t * t;
  const t3 = t2 * t;
  const d = (297.85036 + 445267.11148 * t - 0.0019142 * t2 + t3 / 189474.0) * DEG_TO_RAD;
  const mSun = (357.52772 + 35999.05034 * t - 0.0001603 * t2 - t3 / 300000.0) * DEG_TO_RAD;
  const mMoon = (134.96298 + 477198.867398 * t + 0.0086972 * t2 + t3 / 56250.0) * DEG_TO_RAD;
  const f = (93.27191 + 483202.017538 * t - 0.0036825 * t2 + t3 / 327270.0) * DEG_TO_RAD;
  const omega = (125.04452 - 1934.136261 * t + 0.0020708 * t2 + t3 / 450000.0) * DEG_TO_RAD;

  const nutationPsiArcsec =
    -17.2 * Math.sin(omega) -
    1.32 * Math.sin(2.0 * (f - d + omega)) -
    0.23 * Math.sin(2.0 * (f + omega)) +
    0.21 * Math.sin(2.0 * omega) +
    0.14 * Math.sin(mSun) -
    0.05 * Math.sin(mMoon);

  lambda += ((deltaLambdaSec + nutationPsiArcsec) / 3600.0) * DEG_TO_RAD;
  const correctedBeta = beta + (deltaBetaSec / 3600.0) * DEG_TO_RAD;

  const lFinalDeg = ieeeRem(lambda * RAD_TO_DEG, 360.0);
  const finalRad = normRad(lFinalDeg * DEG_TO_RAD);
  return {
    lambdaRad: finalRad,
    betaRad: correctedBeta,
    deltaAu: delta,
  };
}

function helioPlutoEclipticJ2000(jdTt: number): { l: number; b: number; r: number } {
  const d = jdTt - 2451543.5;
  const t = (jdTt - 2451545.0) / 36525.0;
  const s = normDeg(50.03 + 0.033459652 * d) * DEG_TO_RAD;
  const p = normDeg(238.95 + 0.003968789 * d) * DEG_TO_RAD;
  const lonDeg =
    238.9508 +
    0.00400703 * d -
    19.799 * Math.sin(p) +
    19.848 * Math.cos(p) +
    0.897 * Math.sin(2 * p) -
    4.956 * Math.cos(2 * p) +
    0.61 * Math.sin(3 * p) +
    1.211 * Math.cos(3 * p) -
    0.341 * Math.sin(4 * p) -
    0.19 * Math.cos(4 * p) +
    0.128 * Math.sin(5 * p) -
    0.034 * Math.cos(5 * p) -
    0.038 * Math.sin(6 * p) +
    0.031 * Math.cos(6 * p) +
    0.02 * Math.sin(s - p) -
    0.01 * Math.cos(s - p);
  const latDeg =
    -3.9082 -
    5.453 * Math.sin(p) -
    14.975 * Math.cos(p) +
    3.527 * Math.sin(2 * p) +
    1.673 * Math.cos(2 * p) -
    1.051 * Math.sin(3 * p) +
    0.328 * Math.cos(3 * p) +
    0.179 * Math.sin(4 * p) -
    0.292 * Math.cos(4 * p) +
    0.019 * Math.sin(5 * p) +
    0.1 * Math.cos(5 * p) -
    0.031 * Math.sin(6 * p) -
    0.026 * Math.cos(6 * p);
  const r =
    40.72 +
    6.68 * Math.sin(p) +
    6.9 * Math.cos(p) -
    1.18 * Math.sin(2 * p) -
    0.03 * Math.cos(2 * p) +
    0.15 * Math.sin(3 * p) -
    0.14 * Math.cos(3 * p);
  // Precess roughly from J2000 to epoch of date
  return {
    l: normRad((lonDeg + 1.396971 * t) * DEG_TO_RAD),
    b: latDeg * DEG_TO_RAD,
    r,
  };
}

export function apparentPlanetLongitude(planetKey: string, jdTt: number): number {
  const jme = (jdTt - 2451545.0) / 365250.0;
  const earth = vsopHeliocentric("earth", jme);
  if (planetKey === "sun") {
    const geoLon = normRad(earth.l + Math.PI);
    const t = jme * 10.0;
    const omega = (125.04452 - 1934.136261 * t) * DEG_TO_RAD;
    const mSun = (357.52772 + 35999.05034 * t) * DEG_TO_RAD;
    const dSun = (280.46646 + 36000.76983 * t) * DEG_TO_RAD;
    const nutPsi = (-17.2 * Math.sin(omega) - 1.32 * Math.sin(2.0 * dSun) + 0.14 * Math.sin(mSun)) / 3600.0;
    const aberration = -20.4898 / (3600.0 * earth.r);
    return normDeg(geoLon * RAD_TO_DEG + nutPsi + aberration - 0.00039);
  }
  if (planetKey === "earth") {
    return normDeg(apparentPlanetLongitude("sun", jdTt) + 180.0);
  }

  const target =
    planetKey.toLowerCase() === "pluto"
      ? helioPlutoEclipticJ2000(jdTt)
      : vsopHeliocentric(planetKey, jme);
  const geo = vsopFormula(target.l, target.b, target.r, earth.l, earth.b, earth.r, jme);
  return normDeg(geo.lambdaRad * RAD_TO_DEG);
}

/**
 * Apparent Geocentric Moon Longitude (Meeus Ch. 47 ELP2000-82 truncated periodic series).
 */
export function apparentMoonLongitude(jdTt: number): number {
  const t = (jdTt - 2451545.0) / 36525.0;
  const t2 = t * t;
  const t3 = t2 * t;
  const t4 = t3 * t;

  const lp = normDeg(218.3164477 + 481267.88123421 * t - 0.0015786 * t2 + t3 / 538841.0 - t4 / 65194000.0);
  const d = normDeg(297.8501921 + 445267.1114034 * t - 0.0018819 * t2 + t3 / 545868.0 - t4 / 113065000.0);
  const m = normDeg(357.5291092 + 35999.0502909 * t - 0.0001536 * t2 + t3 / 24490000.0);
  const mp = normDeg(134.9633964 + 477198.8675055 * t + 0.0087414 * t2 + t3 / 69699.0 - t4 / 14712000.0);
  const f = normDeg(93.2720950 + 483202.0175233 * t - 0.0036539 * t2 - t3 / 3526000.0 + t4 / 863310000.0);

  const a1 = normDeg(119.75 + 131.849 * t);
  const a2 = normDeg(53.09 + 479264.290 * t);
  const e = 1.0 - 0.002516 * t - 0.0000074 * t2;
  const e2 = e * e;

  const terms: number[][] = [
    [0, 0, 1, 0, 6288774],
    [2, 0, -1, 0, 1274027],
    [2, 0, 0, 0, 658314],
    [0, 0, 2, 0, 213618],
    [0, 1, 0, 0, -185116],
    [0, 0, 0, 2, -114332],
    [2, 0, -2, 0, 58793],
    [2, -1, -1, 0, 57066],
    [2, 0, 1, 0, 53322],
    [2, -1, 0, 0, 45758],
    [0, 1, -1, 0, -40923],
    [1, 0, 0, 0, -34720],
    [0, 1, 1, 0, -30383],
    [2, 0, 0, -2, 15327],
    [0, 0, 1, 2, -12528],
    [0, 0, 1, -2, 10980],
    [4, 0, -1, 0, 10675],
    [0, 0, 3, 0, 10034],
    [4, 0, -2, 0, 8548],
    [2, 1, -1, 0, -7888],
    [2, 1, 0, 0, -6766],
    [1, 0, -1, 0, -5163],
    [1, 1, 0, 0, 4987],
    [2, -1, 1, 0, 4036],
    [2, 0, 2, 0, 3994],
    [4, 0, 0, 0, 3861],
    [2, 0, -3, 0, 3665],
    [0, 1, -2, 0, -2689],
    [2, 0, -1, 2, -2602],
    [2, -1, -2, 0, 2390],
    [1, 0, 1, 0, -2348],
    [2, -2, 0, 0, 2236],
    [0, 1, 2, 0, -2120],
    [0, 2, 0, 0, -2069],
    [2, -2, -1, 0, 2048],
    [2, 0, 1, -2, -1773],
    [2, 0, 0, 2, -1595],
    [4, -1, -1, 0, 1215],
    [0, 0, 2, 2, -1110],
    [3, 0, -1, 0, -892],
    [2, 1, 1, 0, -810],
    [4, -1, -2, 0, 759],
    [0, 2, -1, 0, -713],
    [2, 2, -1, 0, -700],
    [2, 1, -2, 0, 691],
    [2, -1, 0, -2, 596],
    [4, 0, 1, 0, 549],
    [0, 0, 4, 0, 537],
    [4, -1, 0, 0, 520],
    [1, 0, -2, 0, -487],
    [2, 1, 0, -2, -399],
    [0, 0, 2, -2, -381],
    [1, 1, 1, 0, 351],
    [3, 0, -2, 0, -340],
    [4, 0, -3, 0, 330],
    [2, -1, 2, 0, 327],
    [0, 2, 1, 0, -323],
    [1, 1, -1, 0, 299],
    [2, 0, 3, 0, 294],
    [2, 0, -1, -2, 0],
  ];

  let sumL = 0.0;
  for (const row of terms) {
    const kd = row[0];
    const km = row[1];
    const kmp = row[2];
    const kf = row[3];
    const amp = row[4];
    const argRad = (kd * d + km * m + kmp * mp + kf * f) * DEG_TO_RAD;
    const absKm = Math.abs(km);
    const eFactor = absKm === 1 ? e : absKm === 2 ? e2 : 1.0;
    sumL += amp * eFactor * Math.sin(argRad);
  }

  sumL +=
    3958.0 * Math.sin(a1 * DEG_TO_RAD) +
    1962.0 * Math.sin((lp - f) * DEG_TO_RAD) +
    318.0 * Math.sin(a2 * DEG_TO_RAD);

  const omega = normDeg(125.04452 - 1934.136261 * t) * DEG_TO_RAD;
  const nutPsi = -17.2 * Math.sin(omega) / 3600.0;

  return normDeg(lp + sumL / 1_000_000.0 + nutPsi);
}

export function meanNorthNodeLongitude(jdTt: number): number {
  const t = (jdTt - 2451545.0) / 36525.0;
  const t2 = t * t;
  const t3 = t2 * t;
  const t4 = t3 * t;
  return normDeg(125.0445479 - 1934.1362891 * t + 0.0020754 * t2 + t3 / 467441.0 - t4 / 60616000.0);
}

export function trueNorthNodeLongitude(jdTt: number): number {
  const t = (jdTt - 2451545.0) / 36525.0;
  const omega = meanNorthNodeLongitude(jdTt);
  const d = normDeg(297.8501921 + 445267.1114034 * t);
  const m = normDeg(357.5291092 + 35999.0502909 * t);
  const mp = normDeg(134.9633964 + 477198.8675055 * t);
  const f = normDeg(93.2720950 + 483202.0175233 * t);

  const correction =
    -1.4979 * Math.sin(2.0 * (d - f) * DEG_TO_RAD) -
    0.15 * Math.sin(m * DEG_TO_RAD) -
    0.1226 * Math.sin(2.0 * d * DEG_TO_RAD) +
    0.1176 * Math.sin(2.0 * f * DEG_TO_RAD) -
    0.0801 * Math.sin(2.0 * (mp - f) * DEG_TO_RAD);

  return normDeg(omega + correction);
}

export function faganBradleyAyanamsaDeg(jdTt: number): number {
  const t = (jdTt - 2451545.0) / 36525.0;
  return 24.736467 + 1.396971278 * t + 0.000308889 * t * t;
}

export function zodiacFrameOffsetDeg(
  jdTt: number,
  frame: ZodiacFrame,
  natalTrueNodeDeg?: number,
  natalMeanNodeDeg?: number
): number {
  switch (frame) {
    case "tropical":
      return 0.0;
    case "draconicMean": {
      const node = natalMeanNodeDeg ?? meanNorthNodeLongitude(jdTt);
      return -normDeg(node);
    }
    case "draconicTrue": {
      const node = natalTrueNodeDeg ?? trueNorthNodeLongitude(jdTt);
      return -normDeg(node);
    }
    case "siderealFagan":
      return -faganBradleyAyanamsaDeg(jdTt);
  }
}

export function apparentChironLongitude(jdTt: number): number | null {
  const table = HdAssetLoader.chironTable();
  if (jdTt < table.jdStart || jdTt > table.jdEnd) return null;
  const fIdx = (jdTt - table.jdStart) / table.stepDays;
  const i0 = Math.floor(fIdx);
  if (i0 < 0 || i0 >= table.longitudesDeg.length - 1) return null;
  const frac = fIdx - i0;
  const l0 = table.longitudesDeg[i0];
  const l1 = table.longitudesDeg[i0 + 1];
  const diff = shortestSignedAngleDiffDeg(l1, l0);
  return normDeg(l0 + diff * frac);
}

export function planetLongitudesAtJdUt(
  jdUt: number,
  nodeMode: NodeCalculationMode,
  frameOffsetDeg = 0.0
): Map<PlanetBodyId, number> {
  const jdTt = jdUtToJdTt(jdUt);
  const sunLon = apparentPlanetLongitude("sun", jdTt);
  const northNode = nodeMode === "TRUE" ? trueNorthNodeLongitude(jdTt) : meanNorthNodeLongitude(jdTt);
  const moonLon = apparentMoonLongitude(jdTt);

  const shift = (deg: number) => normDeg(deg + frameOffsetDeg);

  const map = new Map<PlanetBodyId, number>();
  map.set("SUN", shift(sunLon));
  map.set("EARTH", shift(sunLon + 180.0));
  map.set("NORTH_NODE", shift(northNode));
  map.set("SOUTH_NODE", shift(northNode + 180.0));
  map.set("MOON", shift(moonLon));
  map.set("MERCURY", shift(apparentPlanetLongitude("mercury", jdTt)));
  map.set("VENUS", shift(apparentPlanetLongitude("venus", jdTt)));
  map.set("MARS", shift(apparentPlanetLongitude("mars", jdTt)));
  map.set("JUPITER", shift(apparentPlanetLongitude("jupiter", jdTt)));
  map.set("SATURN", shift(apparentPlanetLongitude("saturn", jdTt)));
  map.set("URANUS", shift(apparentPlanetLongitude("uranus", jdTt)));
  map.set("NEPTUNE", shift(apparentPlanetLongitude("neptune", jdTt)));
  map.set("PLUTO", shift(apparentPlanetLongitude("pluto", jdTt)));
  return map;
}

/**
 * Finds exact Design Julian Day (UT) when the apparent solar longitude equals Birth Sun - 88°.
 * Solved iteratively by Secant + Newton steps to < 0.0001 arcsecond (~0.1s).
 */
export function findDesignJdUt(birthJdUt: number): number {
  const birthSunLon = apparentPlanetLongitude("sun", jdUtToJdTt(birthJdUt));
  const targetSunLon = normDeg(birthSunLon - 88.0);
  let jdGuess = birthJdUt - 88.0 * 1.01456;

  for (let i = 0; i < 12; i++) {
    const curSun = apparentPlanetLongitude("sun", jdUtToJdTt(jdGuess));
    const err = shortestSignedAngleDiffDeg(targetSunLon, curSun);
    if (Math.abs(err) < 1e-8) break;
    const sunNext = apparentPlanetLongitude("sun", jdUtToJdTt(jdGuess + 0.01));
    const sunPrev = apparentPlanetLongitude("sun", jdUtToJdTt(jdGuess - 0.01));
    const deriv = shortestSignedAngleDiffDeg(sunNext, sunPrev) / 0.02;
    const rate = Math.abs(deriv) > 0.5 ? deriv : 0.985647;
    jdGuess += err / rate;
  }
  return jdGuess;
}

export function findExactSolarReturnJdUt(
  natalSunLon: number,
  approxYear: number,
  frameOffsetForTargetDeg = 0.0
): number {
  const approxEpochMs = Date.UTC(approxYear, 6, 1, 0, 0, 0);
  let jdGuess = epochMsToJdUt(approxEpochMs);

  const curSun = apparentPlanetLongitude("sun", jdUtToJdTt(jdGuess));
  const roughDiff = shortestSignedAngleDiffDeg(natalSunLon, normDeg(curSun + frameOffsetForTargetDeg));
  jdGuess += roughDiff / 0.985647;

  for (let i = 0; i < 10; i++) {
    const s = normDeg(apparentPlanetLongitude("sun", jdUtToJdTt(jdGuess)) + frameOffsetForTargetDeg);
    const err = shortestSignedAngleDiffDeg(natalSunLon, s);
    if (Math.abs(err) < 1e-7) break;
    const sPlus = normDeg(apparentPlanetLongitude("sun", jdUtToJdTt(jdGuess + 0.01)) + frameOffsetForTargetDeg);
    const sMinus = normDeg(apparentPlanetLongitude("sun", jdUtToJdTt(jdGuess - 0.01)) + frameOffsetForTargetDeg);
    const rate = Math.max(0.85, shortestSignedAngleDiffDeg(sPlus, sMinus) / 0.02);
    jdGuess += err / rate;
  }
  return jdGuess;
}

export function findExactPlanetReturnJdUt(
  planetKey: string,
  natalPlanetLon: number,
  startJdUt: number,
  endJdUt: number,
  stepDays: number,
  frameOffsetDeg = 0.0
): number | null {
  const evalLon = (jd: number): number => {
    const raw = planetKey === "chiron" ? apparentChironLongitude(jdUtToJdTt(jd)) : apparentPlanetLongitude(planetKey, jdUtToJdTt(jd));
    if (raw === null) return 0.0;
    return normDeg(raw + frameOffsetDeg);
  };

  let prevJd = startJdUt;
  let prevDiff = shortestSignedAngleDiffDeg(evalLon(prevJd), natalPlanetLon);
  let jd = startJdUt + stepDays;

  while (jd <= endJdUt) {
    const curDiff = shortestSignedAngleDiffDeg(evalLon(jd), natalPlanetLon);
    if ((prevDiff <= 0.0 && curDiff >= 0.0) || (prevDiff >= 0.0 && curDiff <= 0.0)) {
      if (Math.abs(prevDiff - curDiff) < 90.0) {
        let a = prevJd;
        let b = jd;
        let fa = prevDiff;
        for (let iter = 0; iter < 30; iter++) {
          const mid = 0.5 * (a + b);
          const fm = shortestSignedAngleDiffDeg(evalLon(mid), natalPlanetLon);
          if (Math.abs(fm) < 1e-6) return mid;
          if ((fa <= 0 && fm >= 0) || (fa >= 0 && fm <= 0)) {
            b = mid;
          } else {
            a = mid;
            fa = fm;
          }
        }
        return 0.5 * (a + b);
      }
    }
    prevJd = jd;
    prevDiff = curDiff;
    jd += stepDays;
  }
  return null;
}

export const EphemerisEngine = {
  normDeg,
  normRad,
  shortestSignedAngleDiffDeg,
  epochMsToJdUt,
  jdUtToEpochMs,
  deltaTSeconds,
  jdUtToJdTt,
  apparentPlanetLongitude,
  apparentMoonLongitude,
  meanNorthNodeLongitude,
  trueNorthNodeLongitude,
  faganBradleyAyanamsaDeg,
  zodiacFrameOffsetDeg,
  apparentChironLongitude,
  planetLongitudesAtJdUt,
  findDesignJdUt,
  findExactSolarReturnJdUt,
  findExactPlanetReturnJdUt,
};
