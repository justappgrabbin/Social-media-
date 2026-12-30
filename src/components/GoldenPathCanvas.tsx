import React from "react";
import type { HologeneticProfile, HologeneticSphere } from "../engine/geneKeysEngine";

interface GoldenPathCanvasProps {
  profile: HologeneticProfile;
  selectedSphereName: string | null;
  onSelectSphere: (sphere: HologeneticSphere) => void;
}

const NODE_COORDS: Record<string, [number, number]> = {
  "Life's Work": [210, 48],
  Evolution: [350, 128],
  Radiance: [70, 128],
  Purpose: [210, 206],
  "Attraction (Relationship Mirror)": [128, 280],
  "IQ (Mental Defense Pattern 14–21)": [292, 280],
  "EQ (Emotional Pattern 7–14)": [128, 355],
  "SQ (Spiritual Core 0–7)": [292, 355],
  "Core Wound / Vocation": [210, 415],
  "Culture (Optimal Ecosystem)": [95, 470],
  "Pearl (Prosperity & Harvest)": [325, 470],
};

const LINKS: Array<[string, string, string]> = [
  ["Life's Work", "Evolution", "Challenge -> Breakthrough"],
  ["Evolution", "Radiance", "Grounding"],
  ["Radiance", "Purpose", "Stability"],
  ["Purpose", "Life's Work", "Activation Axis"],
  ["Purpose", "Attraction (Relationship Mirror)", "Dharma Mirror"],
  ["Attraction (Relationship Mirror)", "IQ (Mental Defense Pattern 14–21)", "Venus Bridge"],
  ["Attraction (Relationship Mirror)", "EQ (Emotional Pattern 7–14)", "Heart Opening"],
  ["IQ (Mental Defense Pattern 14–21)", "SQ (Spiritual Core 0–7)", "Mental Surrender"],
  ["EQ (Emotional Pattern 7–14)", "Core Wound / Vocation", "Wound alchemy"],
  ["SQ (Spiritual Core 0–7)", "Core Wound / Vocation", "Essential Core"],
  ["Core Wound / Vocation", "Culture (Optimal Ecosystem)", "Service Circle"],
  ["Core Wound / Vocation", "Pearl (Prosperity & Harvest)", "Contribution"],
  ["Culture (Optimal Ecosystem)", "Pearl (Prosperity & Harvest)", "Pearl Harvest"],
];

export const GoldenPathCanvas: React.FC<GoldenPathCanvasProps> = ({
  profile,
  selectedSphereName,
  onSelectSphere,
}) => {
  const byName = new Map<string, HologeneticSphere>();
  for (const s of profile.spheres) byName.set(s.sphereName, s);

  const uniqueSpheres = Array.from(byName.values());

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 420 520" className="w-full max-w-[380px] h-auto select-none">
        {LINKS.map(([a, b], i) => {
          const ca = NODE_COORDS[a];
          const cb = NODE_COORDS[b];
          if (!ca || !cb) return null;
          return (
            <line
              key={i}
              x1={ca[0]}
              y1={ca[1]}
              x2={cb[0]}
              y2={cb[1]}
              stroke="var(--outline)"
              strokeWidth={1.5}
              strokeOpacity={0.65}
            />
          );
        })}

        {uniqueSpheres.map((s) => {
          const coords = NODE_COORDS[s.sphereName];
          if (!coords) return null;
          const active = selectedSphereName === s.sphereName;
          const color =
            s.sequence === "ACTIVATION"
              ? "#4ade80"
              : s.sequence === "VENUS"
              ? "#fb7185"
              : "#38bdf8";

          return (
            <g
              key={s.sphereName}
              className="cursor-pointer"
              onClick={() => onSelectSphere(s)}
            >
              <circle
                cx={coords[0]}
                cy={coords[1]}
                r={active ? 27 : 23}
                fill={active ? color : "var(--surface)"}
                fillOpacity={active ? 0.25 : 0.95}
                stroke={color}
                strokeWidth={active ? 2.6 : 1.6}
              />
              <text
                x={coords[0]}
                y={coords[1] + 2}
                textAnchor="middle"
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
                fontWeight={700}
                fill="var(--ink)"
              >
                {s.gate}.{s.line}
              </text>
              <text
                x={coords[0]}
                y={coords[1] + 35}
                textAnchor="middle"
                fontSize="9"
                fill="var(--muted)"
              >
                {s.sphereName.split(" (")[0]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
