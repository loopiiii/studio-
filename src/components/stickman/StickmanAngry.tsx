import React from "react";
import { SketchFilter } from "./SketchFilter";
import type { StickmanSvgProps } from "./StickmanIdle";

/**
 * ANGRY ("Cáu bựa / Nổi điên"): Red-tinted head, deep V-brows, gritted teeth,
 * anime anger vein (💢), steam puffs from ears, clenched shaking fists!
 */
export const StickmanAngry: React.FC<StickmanSvgProps> = ({
  frame,
  inkColor = "#18181b",
  filterId = "sketch-angry",
}) => {
  const boilSeed = Math.floor(frame / 2) % 4;
  const rageShakeX = Math.sin(frame * 2.6) * 4;
  const fistPump = Math.sin(frame * 0.9) * 8;
  const steamOffset = (frame * 2.2) % 26;

  return (
    <svg
      viewBox="0 0 360 460"
      style={{ width: "100%", height: "100%", overflow: "visible" }}
    >
      <SketchFilter id={filterId} boilSeed={boilSeed} roughness={3.0} />
      <g
        filter={`url(#${filterId})`}
        stroke={inkColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        transform={`translate(${rageShakeX}, 0)`}
      >
        {/* Ground shadow */}
        <ellipse cx="180" cy="432" rx="78" ry="13" fill="rgba(239,68,68,0.2)" stroke="none" />

        {/* Aggressive power-stance legs */}
        <path d="M 174 282 C 150 330, 128 378, 118 426" fill="none" strokeWidth="12" />
        <path d="M 118 426 L 92 426" fill="none" strokeWidth="12" />
        <path d="M 186 282 C 210 330, 232 378, 242 426" fill="none" strokeWidth="12" />
        <path d="M 242 426 L 268 426" fill="none" strokeWidth="12" />

        {/* Hunched forward torso */}
        <path d="M 180 166 C 178 208, 180 248, 180 284" fill="none" strokeWidth="13" />

        {/* Clenched shaking fists raised in rage */}
        <g transform={`translate(0, ${fistPump})`}>
          <path d="M 178 194 C 132 214, 102 186, 94 148" fill="none" strokeWidth="11" />
          <circle cx="92" cy="142" r="14" fill="#ffffff" strokeWidth="8" />
        </g>
        <g transform={`translate(0, ${-fistPump})`}>
          <path d="M 182 194 C 228 214, 258 186, 266 148" fill="none" strokeWidth="11" />
          <circle cx="268" cy="142" r="14" fill="#ffffff" strokeWidth="8" />
        </g>

        {/* Steam puffs shooting out both sides */}
        <g opacity={Math.max(0.2, 1 - steamOffset / 28)}>
          <circle cx={96 - steamOffset} cy={92 - steamOffset * 0.4} r="14" fill="#f1f5f9" stroke="#64748b" strokeWidth="4" />
          <circle cx={78 - steamOffset * 1.2} cy={80 - steamOffset * 0.5} r="10" fill="#f1f5f9" stroke="#64748b" strokeWidth="3.5" />
          <circle cx={264 + steamOffset} cy={92 - steamOffset * 0.4} r="14" fill="#f1f5f9" stroke="#64748b" strokeWidth="4" />
          <circle cx={282 + steamOffset * 1.2} cy={80 - steamOffset * 0.5} r="10" fill="#f1f5f9" stroke="#64748b" strokeWidth="3.5" />
        </g>

        {/* Red-flushed angry head */}
        <path
          d="M 180 50 C 232 50, 246 86, 242 122 C 238 156, 214 172, 180 170 C 144 172, 120 154, 118 118 C 116 82, 134 50, 180 50 Z"
          fill="#fee2e2"
          strokeWidth="10"
        />

        {/* Fierce V-shaped eyebrows */}
        <path d="M 136 88 L 172 106" fill="none" strokeWidth="8.5" />
        <path d="M 224 88 L 188 106" fill="none" strokeWidth="8.5" />

        {/* Intense glaring eyes */}
        <circle cx="156" cy="110" r="6" fill={inkColor} stroke="none" />
        <circle cx="204" cy="110" r="6" fill={inkColor} stroke="none" />

        {/* Gritted angry teeth box */}
        <path
          d="M 148 134 Q 180 124, 212 134 L 208 154 Q 180 148, 152 154 Z"
          fill="#ffffff"
          strokeWidth="6"
        />
        <path d="M 168 131 L 168 151 M 192 131 L 192 151 M 152 142 L 208 142" fill="none" strokeWidth="4" />

        {/* Classic anime red anger vein mark 💢 */}
        <g stroke="#dc2626" strokeWidth="6" fill="none" transform="translate(226, 56)">
          <path d="M -12 -4 Q -4 -4, -4 -12" />
          <path d="M 12 -4 Q 4 -4, 4 -12" />
          <path d="M -12 4 Q -4 4, -4 12" />
          <path d="M 12 4 Q 4 4, 4 12" />
        </g>
      </g>
    </svg>
  );
};
