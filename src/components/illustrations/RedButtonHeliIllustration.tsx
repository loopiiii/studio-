import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchFilter } from "../stickman/SketchFilter";
import { DISPLAY_FONT } from "../../lib/fonts";

type RedButtonHeliIllustrationProps = {
  isVertical?: boolean;
};

export const RedButtonHeliIllustration: React.FC<RedButtonHeliIllustrationProps> = ({
  isVertical = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const boilSeed = Math.floor(frame / 3) % 3;
  const filterId = "sketch-ep02-red-btn-heli";

  // Synced to voiceover (Scene starts 50.30s):
  // 50.64s (+0.34s) "Một bạn đứng hình nhìn mái nhà bay"
  // 52.42s (+2.12s) "tay lỡ đập trúng nút đỏ" -> slam at +2.30s!
  // 53.68s (+3.38s) "Trực thăng tới." -> heli descends from +2.90s!
  const hitFrame = Math.round(2.3 * fps);
  const heliStartFrame = Math.round(2.9 * fps);

  const isHit = frame >= hitFrame;
  const hitLocal = Math.max(0, frame - hitFrame);
  const alarmFlash = isHit ? (Math.floor(hitLocal / 3) % 2 === 0 ? 1 : 0.3) : 0;

  // Hand accidentally slapping down on the red button
  const slapProgress = interpolate(frame, [hitFrame - 6, hitFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Helicopter swooping down from upper-right
  const heliSpring = spring({
    frame: Math.max(0, frame - heliStartFrame),
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.9 },
  });
  const heliX = interpolate(heliSpring, [0, 1], [1180, 620]);
  const heliY = interpolate(heliSpring, [0, 1], [-180, isVertical ? 145 : 195]);
  const showHeli = frame >= heliStartFrame;

  // Spinning rotor width oscillation
  const rotorWidth = 40 + Math.abs(Math.sin(frame * 1.4)) * 185;
  const rainOffset = (frame * 24) % 180;
  const flyRoofX = 110 + frame * 3.5;

  return (
    <svg
      viewBox={isVertical ? "0 -110 960 1060" : "0 0 960 840"}
      style={{
        width: "100%",
        height: "100%",
        display: "block",
        fontFamily: DISPLAY_FONT,
      }}
    >
      <defs>
        <linearGradient id="ep02-s7-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#020617" />
          <stop offset="68%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <linearGradient id="ep02-spotlight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(254, 240, 138, 0.72)" />
          <stop offset="100%" stopColor="rgba(254, 240, 138, 0.08)" />
        </linearGradient>
      </defs>

      <SketchFilter id={filterId} boilSeed={boilSeed} roughness={1.8} />

      {/* Stormy Night Sky */}
      <rect x="0" y="-150" width="960" height="1150" fill="url(#ep02-s7-sky)" />

      {/* Red Emergency Alarm Wash when Button Hit */}
      {isHit ? (
        <rect
          x="0"
          y="-150"
          width="960"
          height="1150"
          fill="rgba(239, 68, 68, 0.22)"
          opacity={alarmFlash}
        />
      ) : null}

      {/* Distant flying FTU palm roof silhouette */}
      <g
        filter={`url(#${filterId})`}
        transform={`translate(${flyRoofX}, ${isVertical ? 80 : 120}) rotate(${-22 + frame * 0.9}) scale(0.55)`}
        opacity="0.72"
      >
        <path d="M -95 0 L 0 -58 L 95 0 Z" fill="#4d7c0f" stroke="#020617" strokeWidth="6" />
      </g>

      {/* Wet Night Beach Ground */}
      <g filter={`url(#${filterId})`}>
        <rect x="-10" y="640" width="980" height="360" fill="#334155" stroke="#020617" strokeWidth="6" />
      </g>

      {/* Helicopter Searchlight Cone Beam shining straight down */}
      {showHeli ? (
        <polygon
          points={`${heliX - 38},${heliY + 46} ${heliX - 280},860 ${heliX + 90},860 ${heliX + 18},${heliY + 46}`}
          fill="url(#ep02-spotlight)"
        />
      ) : null}

      {/* Frozen Shocked FTU Stickman staring up at the sky */}
      <g filter={`url(#${filterId})`} transform="translate(310, 520)">
        <ellipse cx="0" cy="215" rx="96" ry="16" fill="rgba(2,6,23,0.4)" stroke="none" />
        {/* Legs */}
        <path d="M -26 142 L -36 212 M 26 142 L 38 212" fill="none" stroke="#18181b" strokeWidth="12" strokeLinecap="round" />
        {/* Red FTU Shirt */}
        <path
          d="M -76 22 C -84 72, -80 116, -68 152 L 68 152 C 80 116, 84 72, 76 22 C 44 2, -44 2, -76 22 Z"
          fill="#dc2626"
          stroke="#18181b"
          strokeWidth="10"
          strokeLinejoin="round"
        />
        <text x="0" y="96" textAnchor="middle" fill="#ffffff" fontSize="34" fontWeight="900">
          FTU
        </text>

        {/* Left hand dangling frozen */}
        <path d="M -76 54 C -106 94, -104 134, -84 156" fill="none" stroke="#18181b" strokeWidth="11" strokeLinecap="round" />

        {/* Right arm accidentally slapping down onto the Red Button! */}
        <path
          d={`M 74 52 C 138 ${interpolate(slapProgress, [0, 1], [12, 54])}, 182 ${interpolate(slapProgress, [0, 1], [-18, 42])}, 235 ${interpolate(slapProgress, [0, 1], [-22, 52])}`}
          fill="none"
          stroke="#18181b"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <circle
          cx="238"
          cy={interpolate(slapProgress, [0, 1], [-22, 52])}
          r="15"
          fill="#ffffff"
          stroke="#18181b"
          strokeWidth="6"
        />

        {/* Head frozen staring upward */}
        <path
          d="M 0 -148 C 68 -152, 92 -100, 86 -46 C 80 6, 46 30, -4 28 C -54 26, -88 0, -86 -52 C -84 -106, -50 -146, 0 -148 Z"
          fill="#ffffff"
          stroke="#18181b"
          strokeWidth="10"
        />
        {/* Giant wide frozen O_O eyes looking up */}
        <circle cx="-30" cy="-76" r="22" fill="#ffffff" stroke="#18181b" strokeWidth="6" />
        <circle cx="32" cy="-76" r="22" fill="#ffffff" stroke="#18181b" strokeWidth="6" />
        <circle cx="-32" cy="-84" r="6" fill="#18181b" />
        <circle cx="30" cy="-84" r="6" fill="#18181b" />
        {/* Frozen tiny shock mouth */}
        <ellipse cx="2" cy="-18" rx="14" ry="18" fill="#18181b" />
        {/* Comic freeze lines */}
        <path d="M -98 -108 L -126 -116 M -102 -80 L -132 -82" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
      </g>

      {/* Giant Red Eject Button Pedestal on Right */}
      <g filter={`url(#${filterId})`} transform="translate(565, 622)">
        {/* Pedestal stand */}
        <rect x="-56" y="0" width="112" height="125" rx="12" fill="#52525b" stroke="#18181b" strokeWidth="7" />
        <rect x="-40" y="26" width="80" height="44" rx="8" fill="#facc15" stroke="#18181b" strokeWidth="4" />
        <text x="0" y="56" textAnchor="middle" fill="#18181b" fontSize="22" fontWeight="900">
          LOẠI!
        </text>
        {/* Metallic button collar */}
        <ellipse cx="0" cy="0" rx="74" ry="26" fill="#27272a" stroke="#18181b" strokeWidth="6" />
        {/* Red Dome (depressed when hit!) */}
        <path
          d={isHit ? "M -58 -2 C -58 -28, 58 -28, 58 -2 Z" : "M -58 -4 C -58 -68, 58 -68, 58 -4 Z"}
          fill={isHit && alarmFlash > 0.6 ? "#ff2222" : "#dc2626"}
          stroke="#18181b"
          strokeWidth="6.5"
        />

        {/* Comic impact burst when hit */}
        {isHit ? (
          <g transform="translate(88, -86) rotate(8)">
            <rect x="-92" y="-34" width="184" height="66" rx="16" fill="#facc15" stroke="#18181b" strokeWidth="6" />
            <text x="0" y="10" textAnchor="middle" fill="#dc2626" fontSize="34" fontWeight="900">
              🚨 BỤP!!
            </text>
          </g>
        ) : null}
      </g>

      {/* Rescue Helicopter Descending from Upper Right */}
      {showHeli ? (
        <g filter={`url(#${filterId})`} transform={`translate(${heliX}, ${heliY}) rotate(-6)`}>
          {/* Main Spinning Rotor */}
          <line x1="0" y1="-56" x2="0" y2="-82" stroke="#18181b" strokeWidth="10" />
          <line x1={-rotorWidth} y1="-84" x2={rotorWidth} y2="-84" stroke="#e2e8f0" strokeWidth="10" strokeLinecap="round" />
          <circle cx="0" cy="-84" r="10" fill="#facc15" stroke="#18181b" strokeWidth="4" />

          {/* Tail Boom & Tail Rotor */}
          <path d="M 88 -12 L 245 -32 L 248 -14 L 88 18 Z" fill="#ef4444" stroke="#18181b" strokeWidth="6" strokeLinejoin="round" />
          <circle cx="246" cy="-24" r="24" fill="none" stroke="#e2e8f0" strokeWidth="6" strokeDasharray="16 10" />

          {/* Helicopter Cabin */}
          <path
            d="M -112 10 C -118 -46, -48 -62, 42 -56 C 98 -52, 122 -24, 114 22 C 108 54, 48 64, -46 60 C -92 58, -110 42, -112 10 Z"
            fill="#ef4444"
            stroke="#18181b"
            strokeWidth="7.5"
          />
          {/* Cockpit Glass */}
          <path
            d="M -104 4 C -104 -34, -52 -46, -12 -44 L -12 14 L -102 14 Z"
            fill="#38bdf8"
            stroke="#18181b"
            strokeWidth="5.5"
          />
          {/* White Rescue Stripe & Cross */}
          <rect x="2" y="-26" width="96" height="44" rx="8" fill="#ffffff" stroke="#18181b" strokeWidth="4" />
          <text x="50" y="4" textAnchor="middle" fill="#dc2626" fontSize="20" fontWeight="900">
            CỨU HỘ
          </text>

          {/* Landing Skids */}
          <line x1="-58" y1="58" x2="-68" y2="86" stroke="#18181b" strokeWidth="8" />
          <line x1="48" y1="58" x2="58" y2="86" stroke="#18181b" strokeWidth="8" />
          <line x1="-102" y1="86" x2="94" y2="86" stroke="#18181b" strokeWidth="9" strokeLinecap="round" />

          {/* Glowing Spotlight Lamp under nose */}
          <circle cx="-64" cy="48" r="14" fill="#fef08a" stroke="#18181b" strokeWidth="4.5" />
        </g>
      ) : null}

      {/* Driving Storm Rain */}
      <g stroke="rgba(186, 230, 253, 0.42)" strokeWidth="3" strokeLinecap="round">
        {Array.from({ length: 24 }).map((_, i) => {
          const rx = ((i * 76 + rainOffset * 1.4) % 1120) - 80;
          const ry = ((i * 93 + rainOffset * 2.1) % 1080) - 140;
          return <line key={i} x1={rx} y1={ry} x2={rx - 22} y2={ry + 54} />;
        })}
      </g>

      {/* Top Status Banner */}
      <g transform={`translate(480, ${isVertical ? -22 : 52}) rotate(-1)`}>
        <rect x="-218" y="-34" width="444" height="70" rx="18" fill="#18181b" />
        <rect x="-226" y="-42" width="444" height="70" rx="18" fill="#dc2626" stroke="#18181b" strokeWidth="7" />
        <text x="-4" y="8" textAnchor="middle" fill="#ffffff" fontSize="36" fontWeight="900">
          {showHeli ? "🚁 TRỰC THĂNG TỚI!" : "😱 LỠ TAY ĐẬP NÚT ĐỎ!"}
        </text>
      </g>
    </svg>
  );
};
