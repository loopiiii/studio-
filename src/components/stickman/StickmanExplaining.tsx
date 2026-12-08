import React from "react";
import { SketchFilter } from "./SketchFilter";
import type { StickmanSvgProps } from "./StickmanIdle";

/**
 * EXPLAINING ("Giảng đạo / ☝️🤓"): Round nerd glasses, raised pointing finger,
 * lively explaining hand gesture, floating glowing lightbulb!
 */
export const StickmanExplaining: React.FC<StickmanSvgProps> = ({
  frame,
  inkColor = "#18181b",
  filterId = "sketch-explaining",
}) => {
  const boilSeed = Math.floor(frame / 4) % 3;
  const handWave = Math.sin(frame * 0.28) * 7;
  const mouthOpen = Math.abs(Math.sin(frame * 0.45)) * 10 + 4;
  const bulbFloat = Math.sin(frame * 0.16) * 5;

  return (
    <svg
      viewBox="0 0 360 460"
      style={{ width: "100%", height: "100%", overflow: "visible" }}
    >
      <SketchFilter id={filterId} boilSeed={boilSeed} />
      <g filter={`url(#${filterId})`} stroke={inkColor} strokeLinecap="round" strokeLinejoin="round">
        {/* Ground shadow */}
        <ellipse cx="176" cy="432" rx="70" ry="12" fill="rgba(0,0,0,0.12)" stroke="none" />

        {/* Steady presenter legs */}
        <path d="M 172 284 C 160 338, 150 384, 144 426" fill="none" strokeWidth="11" />
        <path d="M 144 426 L 120 426" fill="none" strokeWidth="11" />
        <path d="M 184 284 C 198 338, 210 384, 216 426" fill="none" strokeWidth="11" />
        <path d="M 216 426 L 242 426" fill="none" strokeWidth="11" />

        {/* Upright enthusiastic torso */}
        <path d="M 178 164 C 178 208, 178 248, 178 286" fill="none" strokeWidth="12" />

        {/* Left hand gesturing outward */}
        <g transform={`translate(0, ${-handWave * 0.6})`}>
          <path d="M 176 190 C 138 214, 114 218, 94 196" fill="none" strokeWidth="10" />
          <path d="M 94 196 L 80 186 M 94 196 L 78 202" fill="none" strokeWidth="7" />
        </g>

        {/* Right arm raised with "Actually ☝️" pointing finger */}
        <g transform={`translate(0, ${handWave})`}>
          <path d="M 180 190 C 228 200, 260 176, 266 134" fill="none" strokeWidth="10" />
          {/* Pointing index finger */}
          <path d="M 266 134 L 268 96" fill="none" strokeWidth="9" />
          <circle cx="266" cy="136" r="10" fill="#ffffff" strokeWidth="6" />
        </g>

        {/* Floating glowing idea lightbulb */}
        <g transform={`translate(284, ${48 + bulbFloat})`}>
          <circle cx="0" cy="0" r="22" fill="#fef08a" stroke={inkColor} strokeWidth="5.5" />
          <path d="M -8 20 L 8 20 M -6 27 L 6 27" fill="none" stroke={inkColor} strokeWidth="5" />
          <path d="M 0 -34 L 0 -42 M 26 -22 L 34 -28 M -26 -22 L -34 -28 M 32 4 L 40 4" fill="none" stroke="#eab308" strokeWidth="5" />
        </g>

        {/* Head */}
        <path
          d="M 178 50 C 228 48, 244 86, 240 120 C 236 154, 212 170, 176 168 C 138 166, 116 146, 118 112 C 120 76, 140 52, 178 50 Z"
          fill="#ffffff"
          strokeWidth="10"
        />

        {/* Nerd round glasses */}
        <circle cx="154" cy="106" r="18" fill="rgba(255,255,255,0.85)" strokeWidth="6" />
        <circle cx="204" cy="106" r="18" fill="rgba(255,255,255,0.85)" strokeWidth="6" />
        <path d="M 172 106 L 186 106" fill="none" strokeWidth="6" />
        {/* Bright pupils inside glasses */}
        <circle cx="156" cy="106" r="5" fill={inkColor} stroke="none" />
        <circle cx="206" cy="106" r="5" fill={inkColor} stroke="none" />
        {/* Glasses lens shine */}
        <path d="M 144 96 L 150 102 M 194 96 L 200 102" fill="none" stroke="#38bdf8" strokeWidth="4" />

        {/* Animated talking mouth */}
        <ellipse cx="180" cy="142" rx="15" ry={mouthOpen} fill="#18181b" strokeWidth="5" />
      </g>
    </svg>
  );
};
