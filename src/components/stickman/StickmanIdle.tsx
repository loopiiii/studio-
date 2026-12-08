import React from "react";
import { SketchFilter } from "./SketchFilter";

export type StickmanSvgProps = {
  frame: number;
  inkColor?: string;
  filterId?: string;
};

/**
 * IDLE: Casual deadpan stickman, hands tucked casually, periodic blink & subtle bored smirk.
 */
export const StickmanIdle: React.FC<StickmanSvgProps> = ({
  frame,
  inkColor = "#18181b",
  filterId = "sketch-idle",
}) => {
  const boilSeed = Math.floor(frame / 4) % 3;
  const isBlinking = frame % 75 >= 71;
  const breathY = Math.sin(frame * 0.12) * 3;
  const headTilt = Math.sin(frame * 0.07) * 2;

  return (
    <svg
      viewBox="0 0 360 460"
      style={{ width: "100%", height: "100%", overflow: "visible" }}
    >
      <SketchFilter id={filterId} boilSeed={boilSeed} />
      <g filter={`url(#${filterId})`} stroke={inkColor} strokeLinecap="round" strokeLinejoin="round">
        {/* Ground shadow */}
        <ellipse cx="180" cy="432" rx="68" ry="12" fill="rgba(0,0,0,0.12)" stroke="none" />

        {/* Legs */}
        <path d="M 176 286 C 165 340, 152 385, 146 426" fill="none" strokeWidth="11" />
        <path d="M 146 426 L 122 428" fill="none" strokeWidth="11" />
        <path d="M 186 286 C 198 338, 208 386, 214 426" fill="none" strokeWidth="11" />
        <path d="M 214 426 L 238 424" fill="none" strokeWidth="11" />

        {/* Torso + arms with subtle breathing */}
        <g transform={`translate(0, ${breathY})`}>
          {/* Slightly slouched torso */}
          <path d="M 178 164 C 174 208, 178 250, 181 288" fill="none" strokeWidth="12" />

          {/* Left arm resting on hip/pocket */}
          <path d="M 177 188 C 134 210, 128 244, 158 266" fill="none" strokeWidth="10" />
          {/* Right arm relaxed */}
          <path d="M 179 188 C 218 214, 224 252, 204 274" fill="none" strokeWidth="10" />

          {/* Head */}
          <g transform={`rotate(${headTilt}, 178, 160)`}>
            {/* White filled hand-drawn head */}
            <path
              d="M 178 52 C 228 50, 244 88, 240 120 C 236 154, 214 170, 176 168 C 136 166, 114 146, 116 112 C 118 76, 140 54, 178 52 Z"
              fill="#ffffff"
              strokeWidth="10"
            />
            {/* Hair tuft */}
            <path d="M 168 52 C 162 34, 176 28, 184 44 C 192 32, 202 38, 194 52" fill="none" strokeWidth="7" />

            {/* Eyes */}
            {isBlinking ? (
              <>
                <path d="M 148 106 L 168 106" fill="none" strokeWidth="6" />
                <path d="M 192 106 L 212 106" fill="none" strokeWidth="6" />
              </>
            ) : (
              <>
                {/* Heavy deadpan eyelids */}
                <circle cx="158" cy="108" r="6" fill={inkColor} stroke="none" />
                <circle cx="202" cy="108" r="6" fill={inkColor} stroke="none" />
                <path d="M 144 96 L 172 99" fill="none" strokeWidth="6" />
                <path d="M 188 99 L 216 95" fill="none" strokeWidth="6" />
              </>
            )}

            {/* Flat slightly sarcastic mouth */}
            <path d="M 160 138 C 176 140, 190 137, 202 132" fill="none" strokeWidth="6.5" />
          </g>
        </g>
      </g>
    </svg>
  );
};
