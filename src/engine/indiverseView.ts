import { ALL_ZODIAC_FRAMES, type ZodiacFrame } from "../types/models";
import { GeneticCodonCatalog } from "./geneticCodonCatalog";
import type { BirthInput } from "./hdModels";
import { Mesh, type MeshQuality } from "./twinCore";
import { TwinTraitEngine, type TwinTraits } from "./twinTraitEngine";

export type IndiverseDimensionKey = "MOVEMENT" | "EVOLUTION" | "BEING" | "DESIGN" | "SPACE";

export interface IndiverseDimensionMeta {
  key: IndiverseDimensionKey;
  title: string;
  frame: ZodiacFrame | null;
}

export const INDIVERSE_DIMENSIONS: Record<IndiverseDimensionKey, IndiverseDimensionMeta> = {
  MOVEMENT: { key: "MOVEMENT", title: "Movement", frame: "draconicMean" },
  EVOLUTION: { key: "EVOLUTION", title: "Evolution", frame: "siderealFagan" },
  BEING: { key: "BEING", title: "Being", frame: "tropical" },
  DESIGN: { key: "DESIGN", title: "Design", frame: "draconicTrue" },
  SPACE: { key: "SPACE", title: "Space", frame: null },
};

export type PieceRelation = "SAME_PLACE" | "OPPOSITE_SIDE" | "NOT_FOUND";

export interface SeenPiece {
  line: number;
  builtAt: number;
  foundAt: number | null;
  relation: PieceRelation;
}

export interface SeenDimension {
  dimension: IndiverseDimensionMeta;
  hostGate: number;
  visitorGate: number;
  mesh: MeshQuality;
  pieces: SeenPiece[];
}

export interface IndiverseVisit {
  dimensions: SeenDimension[];
}

export const MOVEMENT_FIRST_ORDER: readonly IndiverseDimensionKey[] = [
  "MOVEMENT",
  "EVOLUTION",
  "BEING",
  "DESIGN",
  "SPACE",
];

export const BEING_FIRST_ORDER: readonly IndiverseDimensionKey[] = [
  "BEING",
  "MOVEMENT",
  "SPACE",
  "DESIGN",
  "EVOLUTION",
];

export const IndiverseView = {
  houseGates(traits: TwinTraits): Record<ZodiacFrame, number> {
    const out = {} as Record<ZodiacFrame, number>;
    for (const f of ALL_ZODIAC_FRAMES) {
      const ch = traits.frames.get(f)!.chart;
      const sun = ch.personalityActivations.find((a) => a.body === "SUN") ?? ch.personalityActivations[0];
      out[f] = sun.sub.gate;
    }
    return out;
  },

  linesOfGate(gate: number): string {
    return GeneticCodonCatalog.binaryBottomToTop(gate);
  },

  wholeLines(gates: Record<ZodiacFrame, number>): string {
    const four = ALL_ZODIAC_FRAMES.map((f) => IndiverseView.linesOfGate(gates[f]));
    const onBody = IndiverseView.linesOfGate(gates.tropical);
    let out = "";
    for (let i = 0; i < 6; i++) {
      let ones = 0;
      for (const s of four) {
        if (s[i] === "1") ones++;
      }
      if (ones >= 3) out += "1";
      else if (ones <= 1) out += "0";
      else out += onBody[i] ?? "0";
    }
    return out;
  },

  linesIn(dimKey: IndiverseDimensionKey, gates: Record<ZodiacFrame, number>): string {
    const dim = INDIVERSE_DIMENSIONS[dimKey];
    return dim.frame ? IndiverseView.linesOfGate(gates[dim.frame]) : IndiverseView.wholeLines(gates);
  },

  visitGates(
    host: Record<ZodiacFrame, number>,
    visitor: Record<ZodiacFrame, number>,
    order: readonly IndiverseDimensionKey[] = MOVEMENT_FIRST_ORDER
  ): IndiverseVisit {
    const dimensions: SeenDimension[] = order.map((dimKey) => {
      const dim = INDIVERSE_DIMENSIONS[dimKey];
      const h = IndiverseView.linesIn(dimKey, host);
      const v = IndiverseView.linesIn(dimKey, visitor);
      const mesh = Mesh.of(v, h);
      const differing = [...mesh.differs].sort((a, b) => a - b);
      const reversedMap = new Map<number, number>();
      differing.forEach((line, idx) => {
        reversedMap.set(line, differing[differing.length - 1 - idx]);
      });

      const pieces: SeenPiece[] = [];
      for (let line = 1; line <= 6; line++) {
        const relation: PieceRelation = !mesh.meshes
          ? "NOT_FOUND"
          : differing.includes(line)
          ? "OPPOSITE_SIDE"
          : "SAME_PLACE";
        pieces.push({
          line,
          builtAt: line,
          foundAt:
            relation === "SAME_PLACE"
              ? line
              : relation === "OPPOSITE_SIDE"
              ? reversedMap.get(line) ?? null
              : null,
          relation,
        });
      }

      return {
        dimension: dim,
        hostGate: GeneticCodonCatalog.gateFromBinary(h),
        visitorGate: GeneticCodonCatalog.gateFromBinary(v),
        mesh,
        pieces,
      };
    });

    return { dimensions };
  },

  visitTraits(
    host: TwinTraits,
    visitor: TwinTraits,
    order: readonly IndiverseDimensionKey[] = MOVEMENT_FIRST_ORDER
  ): IndiverseVisit {
    return IndiverseView.visitGates(
      IndiverseView.houseGates(host),
      IndiverseView.houseGates(visitor),
      order
    );
  },

  visitFromBirth(
    host: TwinTraits,
    visitorBirth: BirthInput,
    order: readonly IndiverseDimensionKey[] = MOVEMENT_FIRST_ORDER
  ): IndiverseVisit {
    return IndiverseView.visitTraits(host, TwinTraitEngine.fromBirth(visitorBirth), order);
  },
};
