import { asteroidBody, Body } from "@kuntay/swisseph";
import { CENTER_META, PLANET_META } from "../types/models";
import {
  ASTEROID_CATALOG,
  FIXED_STAR_CATALOG,
  type AsteroidCatalogEntry,
  type FixedStarCatalogEntry,
} from "./celestialCatalog";
import { EphemerisEngine } from "./ephemerisEngine";
import { longitudeToGateSubstructure } from "./gateMapping";
import { GeneKeysEngine } from "./geneKeysEngine";
import { GeneticCodonCatalog } from "./geneticCodonCatalog";
import { HdAssetLoader } from "./hdAssetLoader";
import {
  HD_ZODIAC_SIGNS,
  formatZodiacDegree,
  type CalculatedChart,
  type CelestialConjunctionHit,
  type CelestialPlacement,
  type CompositeSynastryCelestialHit,
} from "./hdModels";
import { LineMechanicsEngine } from "./lineMechanicsEngine";

export interface CelestialBodyRef {
  label: string;
  longitudeDeg: number;
}

export interface CelestialComputeParams {
  jdUt: number;
  frameShiftDeg: number;
  natalGates?: Set<number>;
  houseLookup?: (shiftedLonDeg: number) => number;
  referenceBodies?: CelestialBodyRef[];
}

function buildGateMetadata(gateNum: number, lineNum: number, natalGates?: Set<number>) {
  const tmpl = HdAssetLoader.bodyGraphTemplate();
  const gateMeta = tmpl.gateCatalog.find((g) => g.gate === gateNum);
  const centerId = gateMeta?.center ?? "G";
  const centerName = CENTER_META[centerId].displayName;
  const gateName = gateMeta?.name ?? `Gate ${gateNum}`;
  const ichingName = gateMeta?.ichingName ?? `Hexagram ${gateNum}`;
  const circuit = gateMeta?.circuit ?? "Collective";

  const ch = tmpl.channels.find((c) => c.gateA === gateNum || c.gateB === gateNum) ?? null;
  const harmonicGate = ch ? (ch.gateA === gateNum ? ch.gateB : ch.gateA) : null;
  const completesNatalChannel = Boolean(
    ch && harmonicGate !== null && natalGates && !natalGates.has(gateNum) && natalGates.has(harmonicGate)
  );

  const lineSpec = LineMechanicsEngine.lineForGate(gateNum, lineNum);
  const gk = GeneKeysEngine.forKey(gateNum);
  const codon = GeneticCodonCatalog.forGate(gateNum);

  return {
    gateName,
    ichingName,
    centerId,
    centerName,
    circuit,
    harmonicGate,
    harmonicChannelId: ch?.id ?? null,
    harmonicChannelName: ch?.name ?? null,
    completesNatalChannel,
    lineTitle: lineSpec.title,
    exaltedPlanetSymbol: PLANET_META[lineSpec.exaltedPlanet].symbol,
    exaltedNote: lineSpec.exaltedNote,
    detrimentPlanetSymbol: PLANET_META[lineSpec.detrimentPlanet].symbol,
    detrimentNote: lineSpec.detrimentNote,
    geneKeyShadow: gk.shadow,
    geneKeyGift: gk.gift,
    geneKeySiddhi: gk.siddhi,
    codonRing: codon.codonRingName,
  };
}

function findConjunctionHits(
  lonDeg: number,
  refs: CelestialBodyRef[] | undefined,
  conjOrbDeg: number,
  oppOrbDeg: number
): CelestialConjunctionHit[] {
  if (!refs || refs.length === 0) return [];
  const hits: CelestialConjunctionHit[] = [];
  for (const ref of refs) {
    const diff = Math.abs(EphemerisEngine.shortestSignedAngleDiffDeg(lonDeg, ref.longitudeDeg));
    if (diff <= conjOrbDeg) {
      hits.push({
        bodyName: ref.label,
        orbDeg: diff,
        aspectSymbol: "☌",
        aspectLabel: "Conjunction",
      });
    } else if (oppOrbDeg > 0 && Math.abs(180 - diff) <= oppOrbDeg) {
      hits.push({
        bodyName: ref.label,
        orbDeg: Math.abs(180 - diff),
        aspectSymbol: "☍",
        aspectLabel: "Opposition",
      });
    }
  }
  return hits.sort((a, b) => a.orbDeg - b.orbDeg);
}

function resolveAsteroidPosition(entry: AsteroidCatalogEntry, jdUt: number): {
  tropicalLon: number;
  speedDegPerDay: number;
} | null {
  const swe = HdAssetLoader.swissEph();
  if (swe) {
    try {
      const bodyId =
        entry.swissBodyKind === "lilith_mean"
          ? Body.MeanApog
          : entry.swissBodyKind === "lilith_true"
          ? Body.OscuApog
          : entry.swissBodyKind === "builtin"
          ? entry.swissBodyKey
          : asteroidBody(entry.swissBodyKey);
      const pos = swe.calcWithSign(jdUt, bodyId);
      if (Number.isFinite(pos.longitude)) {
        return {
          tropicalLon: EphemerisEngine.normDeg(pos.longitude),
          speedDegPerDay: Number.isFinite(pos.longitudeSpeed) ? pos.longitudeSpeed : 0,
        };
      }
    } catch {
      // Fall through to analytical fallback
    }
  }

  const jdTt = EphemerisEngine.jdUtToJdTt(jdUt);
  if (entry.id === "CHIRON") {
    const lon0 = EphemerisEngine.apparentChironLongitude(jdTt);
    if (lon0 !== null) {
      const lon1 = EphemerisEngine.apparentChironLongitude(jdTt + 0.25) ?? lon0;
      const spd = EphemerisEngine.shortestSignedAngleDiffDeg(lon1, lon0) * 4;
      return { tropicalLon: EphemerisEngine.normDeg(lon0), speedDegPerDay: spd };
    }
  }

  if (entry.id === "BML_MEAN") {
    const t = (jdTt - 2451545.0) / 36525.0;
    const meanApog = EphemerisEngine.normDeg(
      83.353243 + 4069.013711 * t - 0.010324 * t * t - (t * t * t) / 80053.0
    );
    return { tropicalLon: meanApog, speedDegPerDay: 0.1114 };
  }

  return null;
}

function resolveFixedStarPosition(entry: FixedStarCatalogEntry, jdUt: number): {
  tropicalLon: number;
  speedDegPerDay: number;
} {
  const swe = HdAssetLoader.swissEph();
  if (swe) {
    try {
      const starPos = swe.fixedStar(entry.swissLookupName, jdUt);
      if (Number.isFinite(starPos.longitude)) {
        return {
          tropicalLon: EphemerisEngine.normDeg(starPos.longitude),
          speedDegPerDay: Number.isFinite(starPos.longitudeSpeed) ? starPos.longitudeSpeed : 0.0000382,
        };
      }
    } catch {
      // Fall back to precession from J2000 anchor
    }
  }
  const jdTt = EphemerisEngine.jdUtToJdTt(jdUt);
  const yearsFromJ2000 = (jdTt - 2451545.0) / 365.25;
  const lon = EphemerisEngine.normDeg(entry.j2000TropicalLonDeg + 0.0139697 * yearsFromJ2000);
  return { tropicalLon: lon, speedDegPerDay: 0.0000382 };
}

export const StarsAndAsteroidsEngine = {
  computeAsteroidsAtJdUt(params: CelestialComputeParams): CelestialPlacement[] {
    const results: CelestialPlacement[] = [];
    for (const entry of ASTEROID_CATALOG) {
      const pos = resolveAsteroidPosition(entry, params.jdUt);
      if (!pos) continue;

      const shiftedLon = EphemerisEngine.normDeg(pos.tropicalLon + params.frameShiftDeg);
      const signIndex = Math.floor(shiftedLon / 30) % 12;
      const signName = HD_ZODIAC_SIGNS[signIndex];
      const sub = longitudeToGateSubstructure(shiftedLon);
      const gm = buildGateMetadata(sub.gate, sub.line, params.natalGates);
      const houseNumber = params.houseLookup ? params.houseLookup(shiftedLon) : undefined;
      const isRetrograde = pos.speedDegPerDay < -1e-6 && entry.group !== "LUNAR_POINT";
      const conjunctions = findConjunctionHits(shiftedLon, params.referenceBodies, 3.5, 2.0);

      const bridgeText = gm.completesNatalChannel
        ? ` harmonically completes Channel ${gm.harmonicChannelId} (${gm.harmonicChannelName}) against your natal Gate ${gm.harmonicGate}.`
        : params.natalGates?.has(sub.gate)
        ? ` directly amplifies your natal Gate ${sub.gate} activation.`
        : gm.harmonicChannelId
        ? ` sits inside Channel ${gm.harmonicChannelId} (${gm.harmonicChannelName}, harmonic Gate ${gm.harmonicGate}).`
        : "";

      const conjSummary =
        conjunctions.length > 0
          ? ` Tight aspect contact: ${conjunctions
              .slice(0, 2)
              .map((c) => `${c.aspectSymbol} ${c.bodyName} (${c.orbDeg.toFixed(1)}°)`)
              .join(", ")}.`
          : "";

      const housePhrase = houseNumber ? ` in House ${houseNumber}` : "";
      const rxPhrase = isRetrograde ? " Currently Retrograde (℞) — internalized, reflective expression." : "";

      const gatePositionExplanation =
        `${entry.name} occupies Gate ${sub.gate}.${sub.line} (${gm.gateName} · ${gm.ichingName}) in the ${gm.centerName} Center ` +
        `(${signName}${housePhrase}, Gene Key ${gm.geneKeyShadow} → ${gm.geneKeyGift} → ${gm.geneKeySiddhi}). ` +
        `Line .${sub.line} ("${gm.lineTitle}") colors how ${entry.archetype.toLowerCase()} expresses here.${bridgeText}${conjSummary}${rxPhrase} ` +
        `${entry.hdLensNote}`;

      results.push({
        kind: "asteroid",
        id: entry.id,
        name: entry.name,
        symbol: entry.symbol,
        subtitle: entry.mpcNumber ? `MPC #${entry.mpcNumber}` : "Mean Lunar Apogee",
        groupKey: entry.group,
        groupLabel: entry.groupLabel,
        longitudeDeg: shiftedLon,
        tropicalLongitudeDeg: pos.tropicalLon,
        zodiacFormatted: formatZodiacDegree(shiftedLon),
        signName,
        signIndex,
        houseNumber,
        isRetrograde,
        speedDegPerDay: pos.speedDegPerDay,
        magnitude: null,
        sub,
        ...gm,
        conjunctions,
        archetype: entry.archetype,
        overviewExplanation: entry.overviewExplanation,
        gatePositionExplanation,
        natalGuidance: isRetrograde ? `${entry.natalGuidance} ${entry.retrogradeNote}` : entry.natalGuidance,
        shadowWarning: entry.retrogradeNote,
      });
    }
    return results;
  },

  computeFixedStarsAtJdUt(params: CelestialComputeParams): CelestialPlacement[] {
    const results: CelestialPlacement[] = [];
    for (const entry of FIXED_STAR_CATALOG) {
      const pos = resolveFixedStarPosition(entry, params.jdUt);
      const shiftedLon = EphemerisEngine.normDeg(pos.tropicalLon + params.frameShiftDeg);
      const signIndex = Math.floor(shiftedLon / 30) % 12;
      const signName = HD_ZODIAC_SIGNS[signIndex];
      const sub = longitudeToGateSubstructure(shiftedLon);
      const gm = buildGateMetadata(sub.gate, sub.line, params.natalGates);
      const houseNumber = params.houseLookup ? params.houseLookup(shiftedLon) : undefined;
      const conjunctions = findConjunctionHits(shiftedLon, params.referenceBodies, 2.2, 1.4);

      const magText =
        entry.magnitude !== null && entry.magnitude < 90
          ? `mag ${entry.magnitude.toFixed(2)}`
          : "Galactic Anchor";

      const bridgeText = gm.completesNatalChannel
        ? ` Bridges your natal Gate ${gm.harmonicGate} to illuminate Channel ${gm.harmonicChannelId} (${gm.harmonicChannelName}).`
        : params.natalGates?.has(sub.gate)
        ? ` Conjoins your natal Gate ${sub.gate} frequency inside this sector.`
        : gm.harmonicChannelId
        ? ` Activates the ${gm.harmonicChannelId} (${gm.harmonicChannelName}) harmonic corridor.`
        : "";

      const conjSummary =
        conjunctions.length > 0
          ? ` Active chart parans/conjunctions: ${conjunctions
              .slice(0, 3)
              .map((c) => `${c.aspectSymbol} ${c.bodyName} (${c.orbDeg.toFixed(1)}°)`)
              .join(", ")}.`
          : " No direct natal planet within 2.2° orb (acts as background Gate & house resonance).";

      const housePhrase = houseNumber ? ` · House ${houseNumber}` : "";

      const gatePositionExplanation =
        `${entry.name} (${entry.designation} · ${magText}) sits in Gate ${sub.gate}.${sub.line} (${gm.gateName} · ${gm.ichingName}) ` +
        `within the ${gm.centerName} Center (${signName}${housePhrase}). Under Gene Key ${sub.gate} (${gm.geneKeyShadow} → ${gm.geneKeyGift} → ${gm.geneKeySiddhi}) ` +
        `and Line .${sub.line} ("${gm.lineTitle}"), this star radiates ${entry.planetaryNature} potency.${bridgeText}${conjSummary} ${entry.hdLensNote}`;

      results.push({
        kind: "star",
        id: entry.id,
        name: entry.name,
        symbol: "★",
        subtitle: `${entry.designation} · ${entry.constellation}`,
        groupKey: entry.group,
        groupLabel: entry.groupLabel,
        longitudeDeg: shiftedLon,
        tropicalLongitudeDeg: pos.tropicalLon,
        zodiacFormatted: formatZodiacDegree(shiftedLon),
        signName,
        signIndex,
        houseNumber,
        isRetrograde: false,
        speedDegPerDay: pos.speedDegPerDay,
        magnitude: entry.magnitude,
        spectralType: entry.spectralType,
        constellation: entry.constellation,
        planetaryNature: entry.planetaryNature,
        sub,
        ...gm,
        conjunctions,
        archetype: `${entry.groupLabel} (${entry.planetaryNature})`,
        overviewExplanation: entry.overviewExplanation,
        gatePositionExplanation,
        natalGuidance: entry.giftExpression,
        shadowWarning: entry.shadowWarning,
      });
    }
    return results;
  },

  findCompositeSynastryHits(
    primary: CalculatedChart,
    partner: CalculatedChart
  ): CompositeSynastryCelestialHit[] {
    const hits: CompositeSynastryCelestialHit[] = [];

    // 1. Partner natal planets hitting Primary's Big Stars or Key Asteroids (<= 2.2°)
    for (const star of primary.fixedStarsPersonality) {
      for (const pAct of partner.personalityActivations) {
        if (pAct.body === "EARTH" || pAct.body === "SOUTH_NODE") continue;
        const orb = Math.abs(
          EphemerisEngine.shortestSignedAngleDiffDeg(star.longitudeDeg, pAct.longitudeDeg)
        );
        if (orb <= 2.2) {
          hits.push({
            category: "star",
            title: `★ ${star.name} ☌ ${partner.input.name}'s ${PLANET_META[pAct.body].symbol} ${PLANET_META[pAct.body].displayName}`,
            detail: `${partner.input.name}'s ${PLANET_META[pAct.body].displayName} activates ${star.name} (${star.archetype}) — sparking ${star.natalGuidance}`,
            gateLabel: `Gate ${star.sub.gate}.${star.sub.line} (${star.gateName})`,
            orbDeg: orb,
          });
        }
      }
    }

    // 2. Chiron, Juno, Eros, Vesta, Ceres inter-chart synastry (<= 3.0°)
    const keyIds = new Set(["CHIRON", "JUNO", "EROS", "VESTA", "CERES", "PSYCHE"]);
    for (const astA of primary.asteroidPersonality) {
      if (!keyIds.has(astA.id)) continue;
      for (const pAct of partner.personalityActivations) {
        if (pAct.body === "EARTH" || pAct.body === "SOUTH_NODE") continue;
        const orb = Math.abs(
          EphemerisEngine.shortestSignedAngleDiffDeg(astA.longitudeDeg, pAct.longitudeDeg)
        );
        if (orb <= 3.0) {
          hits.push({
            category: "asteroid",
            title: `${astA.symbol} ${primary.input.name}'s ${astA.name} ☌ ${partner.input.name}'s ${PLANET_META[pAct.body].symbol} ${PLANET_META[pAct.body].displayName}`,
            detail: `${astA.archetype} meets ${partner.input.name}'s ${PLANET_META[pAct.body].displayName} in mutual resonance.`,
            gateLabel: `Gate ${astA.sub.gate}.${astA.sub.line} (${astA.gateName})`,
            orbDeg: orb,
          });
        }
      }
      // Harmonic channel bridges across partners' asteroids
      if (astA.harmonicGate && partner.allActivatedGates.has(astA.harmonicGate)) {
        hits.push({
          category: "asteroid",
          title: `${astA.symbol} ${astA.name} bridges Channel ${astA.harmonicChannelId}`,
          detail: `${primary.input.name}'s ${astA.name} (Gate ${astA.sub.gate}) harmonically links to ${partner.input.name}'s natal Gate ${astA.harmonicGate}.`,
          gateLabel: `Gate ${astA.sub.gate}.${astA.sub.line} ↔ G${astA.harmonicGate}`,
          orbDeg: 0.5,
        });
      }
    }

    return hits.sort((a, b) => a.orbDeg - b.orbDeg).slice(0, 14);
  },
};
