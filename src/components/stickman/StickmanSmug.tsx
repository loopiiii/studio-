import React from "react";
import { SketchFilter } from "./SketchFilter";
import type { StickmanSvgProps } from "./StickmanIdle";

/**
 * SMUG ("Mặt láo / Khịa"): Cocky lean back, one raised brow, wide cheeky grin,
 * finger guns & floating glint sparkle.
 */
export const StickmanSmug: React.FC<StickmanSvgProps> = ({
  frame,
  inkColor = "#18181b",
  filterId = "sketch-smug",
}) => {
  const boilSeed = Math.floor(frame / 4) % 3;
  const fingerBob = Math.sin(frame * 0.25) * 6;
  const glintScale = 0.7 + Math.abs(Math.sin(frame * 0.2)) * 0.55;

  return (
    <svg
      viewBox="0 0 360 460"
      style={{ width: "100%", height: "100%", overflow: "visible" }}
    >
      <SketchFilter id={filterId} boilSeed={boilSeed} />
      <g filter={`url(#${filterId})`} stroke={inkColor} strokeLinecap="round" strokeLinejoin="round">
        {/* Ground shadow */}
        <ellipse cx="176" cy="432" rx="74" ry="12" fill="rgba(0,0,0,0.14)" stroke="none" />

        {/* Cool wide-stance legs */}
        <path d="M 170 286 C 154 338, 138 386, 128 426" fill="none" strokeWidth="11" />
        <path d="M 128 426 L 102 424" fill="none" strokeWidth="11" />
        <path d="M 182 286 C 204 334, 218 382, 224 426" fill="none" strokeWidth="11" />
        <path d="M 224 426 L 252 426" fill="none" strokeWidth="11" />

        {/* Cocky leaned-back torso */}
        <path d="M 164 166 C 166 212, 174 248, 176 288" fill="none" strokeWidth="12" />

        {/* Left arm sassily on hip */}
        <path d="M 166 190 C 118 206, 110 242, 168 258" fill="none" strokeWidth="10" />

        {/* Right arm doing cheeky finger-gun */}
        <g transform={`translate(0, ${fingerBob})`}>
          <path d="M 168 190 C 212 204, 246 196, 280 176" fill="none" strokeWidth="10" />
          {/* Finger gun thumb & index */}
          <path d="M 280 176 L 314 166" fill="none" strokeWidth="9" />
          <path d="M 278 176 L 274 148" fill="none" strokeWidth="8.5" />
          {/* Pew lines */}
          <path d="M 326 156 L 340 150" fill="none" stroke="#f59e0b" strokeWidth="5" />
          <path d="M 328 172 L 344 174" fill="none" stroke="#f59e0b" strokeWidth="5" />
        </g>

        {/* Head tilted back smugly */}
        <g transform="rotate(-7, 166, 158)">
          <path
            d="M 168 50 C 222 48, 238 84, 234 118 C 230 152, 206 168, 166 166 C 126 164, 106 144, 108 110 C 110 74, 132 52, 168 50 Z"
            fill="#ffffff"
            strokeWidth="10"
          />
          {/* Slick hair */}
          <path d="M 152 52 C 168 26, 204 28, 214 54" fill="none" strokeWidth="8" />

          {/* Half-lidded smug eyes */}
          <path d="M 134 102 Q 152 94, 168 102" fill="none" strokeWidth="6.5" />
          <circle cx="156" cy="108" r="5.5" fill={inkColor} stroke="none" />
          <path d="M 184 100 Q 202 92, 218 100" fill="none" strokeWidth="6.5" />
          <circle cx="206" cy="106" r="5.5" fill={inkColor} stroke="none" />

          {/* One cocked eyebrow */}
          <path d="M 134 86 L 166 90" fill="none" strokeWidth="6.5" />
          <path d="M 186 84 C 198 68, 214 72, 222 82" fill="none" strokeWidth="7" />

          {/* Cheeky shit-eating grin */}
          <path
            d="M 148 130 C 168 150, 204 148, 218 126 C 198 132, 170 134, 148 130 Z"
            fill="#ffffff"
            strokeWidth="6"
          />
          {/* Cheek blush */}
          <path d="M 132 124 L 140 130 M 140 123 L 146 129" fill="none" stroke="#fb7185" strokeWidth="4" />
        </g>

        {/* Golden comic sparkle glint */}
        <g transform={`translate(254, 62) scale(${glintScale})`}>
          <path
            d="M 0 -22 L 6 -6 L 22 0 L 6 6 L 0 22 L -6 6 L -22 0 L -6 -6 Z"
            fill="#facc15"
            stroke={inkColor}
            strokeWidth="4"
          />
        </g>
      </g>
    </svg>
  );
};
