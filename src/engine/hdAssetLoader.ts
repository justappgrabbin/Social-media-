import { createSwissEph, type SwissEph } from "@kuntay/swisseph";
import type { CenterId } from "../types/models";
import type {
  CenterGeometry,
  ChannelSpec,
  GateCatalogMeta,
  GateCoordinate,
} from "./hdModels";

export interface BodyGraphTemplateData {
  viewBoxWidth: number;
  viewBoxHeight: number;
  gateSpan: string;
  gatePaths: Record<string, string>;
  centerPaths: Record<string, string>;
  gateBadges: Record<number, { cx: number; cy: number }>;
  mandalaGateOrder: number[];
  mandalaGateDegreeWidth: number;
  centers: CenterGeometry[];
  channels: ChannelSpec[];
  gateCoordinates: GateCoordinate[];
  gateCatalog: GateCatalogMeta[];
}

export interface EphemerisTerm {
  a: number;
  b: number;
  c: number;
}

export type VsopPlanetTables = {
  L: EphemerisTerm[][];
  B: EphemerisTerm[][];
  R: EphemerisTerm[][];
};

export interface ChironTableData {
  jdStart: number;
  jdEnd: number;
  stepDays: number;
  longitudesDeg: number[];
}

export interface AutoMindPaperRaw {
  id?: string;
  title?: string;
  url?: string;
  authors?: string;
  category?: string;
  summary?: string;
  keywords?: string[];
}

export interface AutoMindTechniqueRaw {
  id?: string;
  title?: string;
  domain?: string;
  steps?: string[];
  summary?: string;
  whenToUse?: string;
  keywords?: string[];
}

const EPHE_FILES = [
  "sefstars.txt",
  "seas_18.se1",
  "seas_12.se1",
  "se00005s.se1",
  "se00010s.se1",
  "se00016s.se1",
  "se00433s.se1",
  "se01181s.se1",
  "se07066s.se1",
  "se10199s.se1",
  "se20000s.se1",
  "se28978s.se1",
  "se50000s.se1",
  "se90377s.se1",
  "se90482s.se1",
  "s136108s.se1",
  "s136199s.se1",
  "s136472s.se1",
  "s225088s.se1",
] as const;

let cachedConstants: Record<string, any> | null = null;
let cachedTemplate: BodyGraphTemplateData | null = null;
let cachedVsop: Record<string, VsopPlanetTables> | null = null;
let cachedChiron: ChironTableData | null = null;
let cachedPapersJson: unknown[] | null = null;
let cachedTechniquesJson: unknown[] | null = null;
let cachedMatter24Json: unknown | null = null;
let cachedMatter48Json: unknown | null = null;
let cachedSwissEph: SwissEph | null = null;

let preloadPromise: Promise<void> | null = null;

function toCenterId(raw: string): CenterId {
  const norm = raw.trim().toLowerCase().replace(/[\s_-]+/g, "");
  switch (norm) {
    case "head":
      return "HEAD";
    case "ajna":
      return "AJNA";
    case "throat":
      return "THROAT";
    case "g":
      return "G";
    case "ego":
    case "heart":
      return "EGO";
    case "spleen":
      return "SPLEEN";
    case "solarplexus":
      return "SOLAR_PLEXUS";
    case "sacral":
      return "SACRAL";
    case "root":
      return "ROOT";
    default:
      return "G";
  }
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load static asset ${url}: HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

async function fetchBinary(url: string): Promise<ArrayBuffer | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return await res.arrayBuffer();
  } catch {
    return null;
  }
}

function capitalizeCircuit(raw: string): string {
  if (!raw) return "Individual";
  return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
}

function parseTemplate(rawTmpl: any, constants: Record<string, any>): BodyGraphTemplateData {
  const mandalaGateOrder: number[] = Array.isArray(rawTmpl.mandalaGateOrder)
    ? rawTmpl.mandalaGateOrder.map(Number)
    : Array.isArray(constants.raveMandalaOrder)
    ? constants.raveMandalaOrder.map(Number)
    : [];
  const mandalaGateDegreeWidth = Number(rawTmpl.mandalaGateDegreeWidth ?? 5.625);

  const viewBoxWidth = Number(rawTmpl.viewBoxWidth ?? 851.41);
  const viewBoxHeight = Number(rawTmpl.viewBoxHeight ?? 1309.4);
  const gateSpan = String(rawTmpl.gateSpan ?? "");
  const gatePaths: Record<string, string> = rawTmpl.gatePaths ?? {};
  const centerPaths: Record<string, string> = rawTmpl.centerPaths ?? {};

  const gateBadges: Record<number, { cx: number; cy: number }> = {};
  if (rawTmpl.gateBadges && typeof rawTmpl.gateBadges === "object") {
    for (const [k, v] of Object.entries<any>(rawTmpl.gateBadges)) {
      const gateNum = Number(k);
      if (Number.isFinite(gateNum) && v) {
        gateBadges[gateNum] = { cx: Number(v.cx), cy: Number(v.cy) };
      }
    }
  }

  const centersMeta = constants.centersMeta ?? {};
  const centers: CenterGeometry[] = Array.isArray(rawTmpl.centers)
    ? rawTmpl.centers.map((c: any) => ({
        id: toCenterId(String(c.id)),
        label: String(c.label),
        shape: String(c.shape),
        x: Number(c.x),
        y: Number(c.y),
        w: Number(c.w),
        h: Number(c.h),
      }))
    : Object.entries<any>(centersMeta).map(([k, v]) => ({
        id: toCenterId(k),
        label: String(v.name ?? k),
        shape: k,
        x: 0,
        y: 0,
        w: 100,
        h: 100,
      }));

  const rawChannels: any[] = Array.isArray(rawTmpl.channels)
    ? rawTmpl.channels
    : Array.isArray(constants.channels)
    ? constants.channels
    : [];

  const channels: ChannelSpec[] = rawChannels.map((ch: any) => {
    const gateA = Number(ch.gateA ?? ch.gates?.[0] ?? 0);
    const gateB = Number(ch.gateB ?? ch.gates?.[1] ?? 0);
    const centerA = toCenterId(String(ch.centerA ?? ch.centers?.[0] ?? "G"));
    const centerB = toCenterId(String(ch.centerB ?? ch.centers?.[1] ?? "G"));
    const circuit = capitalizeCircuit(String(ch.circuit ?? ch.circuitGroup ?? "Collective"));
    return {
      id: String(ch.id ?? `${gateA}-${gateB}`),
      gateA,
      gateB,
      centerA,
      centerB,
      name: String(ch.name ?? `Channel ${gateA}-${gateB}`),
      circuit,
      keynote: String(ch.keynote ?? ch.userLine ?? ""),
    };
  });

  const gatesMetaObj = constants.gatesMeta ?? {};
  const gateCoordinates: GateCoordinate[] = Array.isArray(rawTmpl.gateCoordinates)
    ? rawTmpl.gateCoordinates.map((gc: any) => ({
        gate: Number(gc.gate),
        center: toCenterId(String(gc.center)),
        x: Number(gc.x),
        y: Number(gc.y),
      }))
    : Object.entries<any>(gateBadges).map(([gateStr, pos]) => {
        const gNum = Number(gateStr);
        const meta = gatesMetaObj[gateStr];
        return {
          gate: gNum,
          center: toCenterId(String(meta?.center ?? "G")),
          x: pos.cx,
          y: pos.cy,
        };
      });

  const gateCatalog: GateCatalogMeta[] = Array.isArray(rawTmpl.gateCatalog)
    ? rawTmpl.gateCatalog.map((gm: any) => ({
        gate: Number(gm.gate),
        name: String(gm.name),
        ichingName: String(gm.ichingName),
        center: toCenterId(String(gm.center)),
        circuit: String(gm.circuit),
        summary: String(gm.summary),
        fearNote: gm.fearNote ? String(gm.fearNote) : null,
      }))
    : Object.values<any>(gatesMetaObj).map((gm: any) => {
        const gNum = Number(gm.gate);
        const parentChannel = channels.find((c) => c.gateA === gNum || c.gateB === gNum);
        return {
          gate: gNum,
          name: String(gm.name ?? `Gate ${gNum}`),
          ichingName: String(gm.hexagram ?? `Hexagram ${gNum}`),
          center: toCenterId(String(gm.center ?? "G")),
          circuit: parentChannel?.circuit ?? String(gm.quarter ?? "Collective"),
          summary: String(gm.keyword ?? gm.summary ?? ""),
          fearNote: gm.fearNote ? String(gm.fearNote) : null,
        };
      });

  return {
    viewBoxWidth,
    viewBoxHeight,
    gateSpan,
    gatePaths,
    centerPaths,
    gateBadges,
    mandalaGateOrder,
    mandalaGateDegreeWidth,
    centers,
    channels,
    gateCoordinates,
    gateCatalog,
  };
}

function parseVsop(raw: any): Record<string, VsopPlanetTables> {
  const result: Record<string, VsopPlanetTables> = {};

  const parseSeries = (seriesRaw: any): EphemerisTerm[][] => {
    if (!seriesRaw) return [];
    // seriesRaw can be Array of powers OR Object {"0": [...], "1": [...], ...}
    const powerEntries: any[] = Array.isArray(seriesRaw)
      ? seriesRaw
      : Object.keys(seriesRaw)
          .sort((a, b) => Number(a) - Number(b))
          .map((k) => seriesRaw[k]);

    return powerEntries.map((powerArr: any) =>
      (Array.isArray(powerArr) ? powerArr : []).map((triplet: any) => ({
        a: Number(Array.isArray(triplet) ? triplet[0] : triplet?.a ?? 0),
        b: Number(Array.isArray(triplet) ? triplet[1] : triplet?.b ?? 0),
        c: Number(Array.isArray(triplet) ? triplet[2] : triplet?.c ?? 0),
      }))
    );
  };

  for (const key of Object.keys(raw ?? {})) {
    const p = raw[key];
    const table: VsopPlanetTables = {
      L: parseSeries(p.L ?? p["0"] ?? p[0]),
      B: parseSeries(p.B ?? p["1"] ?? p[1]),
      R: parseSeries(p.R ?? p["2"] ?? p[2]),
    };
    result[key] = table;
    result[key.toLowerCase()] = table;
  }
  return result;
}

export function isAssetsLoaded(): boolean {
  return (
    cachedConstants !== null &&
    cachedTemplate !== null &&
    cachedVsop !== null &&
    cachedChiron !== null &&
    cachedPapersJson !== null &&
    cachedTechniquesJson !== null &&
    cachedMatter24Json !== null &&
    cachedMatter48Json !== null
  );
}

async function initSwissEphWithEphe(): Promise<SwissEph | null> {
  try {
    const [swe, epheBuffers] = await Promise.all([
      createSwissEph(),
      Promise.all(
        EPHE_FILES.map(async (fileName) => {
          const buf = await fetchBinary(`/assets/ephe/${fileName}`);
          return [fileName, buf] as const;
        })
      ),
    ]);

    const filesToMount: Record<string, ArrayBuffer> = {};
    for (const [name, buf] of epheBuffers) {
      if (buf && buf.byteLength > 0) {
        filesToMount[name] = buf;
      }
    }
    if (Object.keys(filesToMount).length > 0) {
      swe.mountEphemeris(filesToMount);
    }
    return swe;
  } catch (err) {
    console.warn("Swiss Ephemeris WASM initialization skipped; fallback mode active:", err);
    return null;
  }
}

export async function preloadAllAssets(): Promise<void> {
  if (isAssetsLoaded()) return;
  if (preloadPromise) return preloadPromise;

  preloadPromise = (async () => {
    const [
      constantsRaw,
      templateRaw,
      vsopRaw,
      chironRaw,
      papersRaw,
      techniquesRaw,
      matter24Raw,
      matter48Raw,
      sweInstance,
    ] = await Promise.all([
      fetchJson<Record<string, any>>("/assets/hd_constants.json"),
      fetchJson<any>("/assets/bodygraph_template.json"),
      fetchJson<any>("/assets/ephemeris_vsop.json"),
      fetchJson<any>("/assets/ephemeris_chiron.json"),
      fetchJson<unknown[]>("/assets/automind_papers.json"),
      fetchJson<unknown[]>("/assets/automind_techniques.json"),
      fetchJson<unknown>("/assets/matter_square24.json"),
      fetchJson<unknown>("/assets/matter_square48.json"),
      initSwissEphWithEphe(),
    ]);

    cachedConstants = constantsRaw;
    cachedTemplate = parseTemplate(templateRaw, constantsRaw);
    cachedVsop = parseVsop(vsopRaw);
    cachedSwissEph = sweInstance;

    if (chironRaw && Array.isArray(chironRaw.longitudes)) {
      const msPerDay = 86400000;
      const unitsPerDeg = Number(chironRaw.unitsPerDeg ?? 1);
      cachedChiron = {
        jdStart: Number(chironRaw.startMs) / msPerDay + 2440587.5,
        jdEnd: Number(chironRaw.endMs) / msPerDay + 2440587.5,
        stepDays: Number(chironRaw.stepMs) / msPerDay,
        longitudesDeg: chironRaw.longitudes.map((v: unknown) => Number(v) / unitsPerDeg),
      };
    } else {
      cachedChiron = {
        jdStart: Number(chironRaw.jdStart ?? 0),
        jdEnd: Number(chironRaw.jdEnd ?? 0),
        stepDays: Number(chironRaw.stepDays ?? 15),
        longitudesDeg: Array.isArray(chironRaw.longitudesDeg) ? chironRaw.longitudesDeg.map(Number) : [],
      };
    }
    cachedPapersJson = Array.isArray(papersRaw) ? papersRaw : [];
    cachedTechniquesJson = Array.isArray(techniquesRaw) ? techniquesRaw : [];
    cachedMatter24Json = matter24Raw;
    cachedMatter48Json = matter48Raw;
  })();

  return preloadPromise;
}

export const HdAssetLoader = {
  preloadAllAssets,
  isAssetsLoaded,

  swissEph(): SwissEph | null {
    return cachedSwissEph;
  },

  constants(): Record<string, any> {
    if (!cachedConstants) throw new Error("Assets not preloaded: hd_constants.json");
    return cachedConstants;
  },

  bodyGraphTemplate(): BodyGraphTemplateData {
    if (!cachedTemplate) throw new Error("Assets not preloaded: bodygraph_template.json");
    return cachedTemplate;
  },

  vsopTables(): Record<string, VsopPlanetTables> {
    if (!cachedVsop) throw new Error("Assets not preloaded: ephemeris_vsop.json");
    return cachedVsop;
  },

  chironTable(): ChironTableData {
    if (!cachedChiron) throw new Error("Assets not preloaded: ephemeris_chiron.json");
    return cachedChiron;
  },

  automindPapers(): any[] {
    return cachedPapersJson ?? [];
  },

  automindTechniques(): any[] {
    return cachedTechniquesJson ?? [];
  },

  matterTopology(n: 24 | 48): any {
    if (n === 24) {
      if (!cachedMatter24Json) throw new Error("Assets not preloaded: matter_square24.json");
      return cachedMatter24Json;
    }
    if (!cachedMatter48Json) throw new Error("Assets not preloaded: matter_square48.json");
    return cachedMatter48Json;
  },
};
