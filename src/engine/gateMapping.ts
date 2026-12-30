import { EphemerisEngine } from "./ephemerisEngine";
import { HdAssetLoader } from "./hdAssetLoader";
import type { GateSubstructure } from "./hdModels";

const BASE_UNITS_PER_DEG = 192.0; // 69,120 base units / 360°
const MANDALA_OFFSET_DEG = 302.0; // Gate 41 starts at 302.0° Tropical (2°00' Aquarius)
const TOTAL_BASE_UNITS = 69120;

export function longitudeToGateSubstructure(longitudeDeg: number): GateSubstructure {
  const tmpl = HdAssetLoader.bodyGraphTemplate();
  const norm = EphemerisEngine.normDeg(longitudeDeg);
  const shifted = EphemerisEngine.normDeg(norm - MANDALA_OFFSET_DEG);
  const totalUnit = Math.floor(shifted * BASE_UNITS_PER_DEG) % TOTAL_BASE_UNITS;

  const gateIdx = Math.min(63, Math.floor(totalUnit / 1080));
  const remGate = totalUnit % 1080;
  const line = Math.floor(remGate / 180) + 1;
  const remLine = remGate % 180;
  const color = Math.floor(remLine / 30) + 1;
  const remColor = remLine % 30;
  const tone = Math.floor(remColor / 5) + 1;
  const base = (remColor % 5) + 1;

  const gate = tmpl.mandalaGateOrder[gateIdx] ?? 41;
  const degInGate = shifted % tmpl.mandalaGateDegreeWidth;
  return {
    gate,
    line,
    color,
    tone,
    base,
    degreeInGate: degInGate,
    percentageInGate: (degInGate / tmpl.mandalaGateDegreeWidth) * 100.0,
  };
}
