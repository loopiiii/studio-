import React from "react";
import { SketchFilter } from "./SketchFilter";
import type { StickmanSvgProps } from "./StickmanIdle";

/**
 * SHOCKED ("Sốc tận óc"): Bug-eyed popping pupils, jaw dropped wide open,
 * hands grabbing head, comic lightning & sweat drops flying out!
 */
export const StickmanShocked: React.FC<StickmanSvgProps> = ({
  frame,
  inkColor = "#18181b",
  filterId = "sketch-shocked",
}) => {
  const boilSeed = Math.floor(frame / 2) % 4;
  const jitterX = Math.sin(frame * 1.9) * 3.5;
  const jitterY = Math.cos(frame * 2.3) * 2.5;
  const boltPulse = 0.85 + Math.sin(frame * 0.5) * 0.2;

  return (
    <svg
      viewBox="0 0 360 460"
      style={{ width: "100%", height: "100%", overflow: "visible" }}
    >
      <SketchFilter id={filterId} boilSeed={boilSeed} roughness={2.8} />
      <g
        filter={`url(#${filterId})`}
        stroke={inkColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        transform={`translate(${jitterX}, ${jitterY})`}
      >
        {/* Ground shadow (slightly airborne jump!) */}
        <ellipse cx="180" cy="436" rx="58" ry="10" fill="rgba(0,0,0,0.12)" stroke="none" />

        {/* Bent startled legs (jumped slightly off floor) */}
        <path d="M 174 282 C 146 322, 134 358, 146 408" fill="none" strokeWidth="11" />
        <path d="M 146 408 L 118 416" fill="none" strokeWidth="11" />
        <path d="M 186 282 C 216 322, 226 358, 214 408" fill="none" strokeWidth="11" />
        <path d="M 214 408 L 242 416" fill="none" strokeWidth="11" />

        {/* Tense curved torso */}
        <path d="M 180 170 C 176 210, 178 248, 180 284" fill="none" strokeWidth="12" />

        {/* Both arms grabbing sides of head (Home Alone pose!) */}
        <path d="M 178 192 C 110 198, 92 152, 114 114" fill="none" strokeWidth="10" />
        <path d="M 182 192 C 250 198, 268 152, 246 114" fill="none" strokeWidth="10" />

        {/* Head stretched vertically in shock */}
        <path
          d="M 180 42 C 232 42, 248 80, 244 122 C 240 164, 216 184, 180 182 C 142 184, 116 162, 116 120 C 114 78, 132 42, 180 42 Z"
          fill="#ffffff"
          strokeWidth="10"
        />

        {/* Hair standing straight up! */}
        <path d="M 152 46 L 138 14 M 178 42 L 180 8 M 204 46 L 220 14" fill="none" strokeWidth="7.5" />

        {/* Giant popping eyes with tiny pinpoint pupils */}
        <circle cx="154" cy="98" r="20" fill="#ffffff" strokeWidth="6.5" />
        <circle cx="155" cy="99" r="4.5" fill={inkColor} stroke="none" />
        <circle cx="206" cy="98" r="20" fill="#ffffff" strokeWidth="6.5" />
        <circle cx="205" cy="99" r="4.5" fill={inkColor} stroke="none" />

        {/* Giant screaming O-mouth */}
        <ellipse cx="180" cy="148" rx="22" ry="26" fill="#18181b" strokeWidth="6" />
        <path d="M 166 164 Q 180 154, 194 164" fill="#ef4444" stroke="none" />

        {/* Comic shock bolts & sweat drops */}
        <g transform={`scale(${boltPulse})`} style={{ transformOrigin: "180px 100px" }}>
          <path d="M 80 56 L 52 30 M 68 88 L 34 80" fill="none" stroke="#eab308" strokeWidth="7" />
          <path d="M 280 56 L 308 30 M 292 88 L 326 80" fill="none" stroke="#eab308" strokeWidth="7" />
          {/* Blue sweat drop */}
          <path
            d="M 258 48 C 268 62, 274 74, 264 82 C 254 88, 244 76, 258 48 Z"
            fill="#38bdf8"
            stroke={inkColor}
            strokeWidth="4.5"
          />
        </g>
      </g>
    </svg>
  );
};
