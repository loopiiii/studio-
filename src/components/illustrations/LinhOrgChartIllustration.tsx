import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchFilter } from "../stickman/SketchFilter";
import { DISPLAY_FONT } from "../../lib/fonts";

type LinhOrgChartIllustrationProps = {
  isVertical?: boolean;
};

export const LinhOrgChartIllustration: React.FC<LinhOrgChartIllustrationProps> = ({
  isVertical = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const boilSeed = Math.floor(frame / 4) % 3;
  const filterId = "sketch-ep02-linh-orgchart";

  // Smooth zoom-in entrance
  const enterSpring = spring({
    frame,
    fps,
    config: { damping: 13, stiffness: 190, mass: 0.8 },
  });
  const charScale = interpolate(enterSpring, [0, 1], [0.8, 1]);
  const charX = interpolate(enterSpring, [0, 1], [-55, 0]);

  // Lively talking bounce & ponytail sway
  const bounceY = Math.abs(Math.sin(frame * 0.3)) * -6;
  const ponytailWave = Math.sin(frame * 0.24) * 9;
  const mouthOpen = Math.abs(Math.sin(frame * 0.44)) * 9 + 4;

  // Progressive sand-drawing animation synced to scene (0.6s -> 3.6s)
  const drawProgress = interpolate(frame, [16, 106], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 4 progressive stages of the org chart drawn in sand
  const boxTopProgress = interpolate(drawProgress, [0.0, 0.25], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const linesProgress = interpolate(drawProgress, [0.22, 0.55], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subBoxesProgress = interpolate(drawProgress, [0.5, 0.92], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Animate stick tip strictly BELOW the bottom edge of OPS/MKT/HR (y=684) so it NEVER crosses any label
  const stickTipX = interpolate(
    drawProgress,
    [0, 0.25, 0.5, 0.75, 1],
    [515, 650, 560, 700, 835]
  );
  const stickTipY = interpolate(
    drawProgress,
    [0, 0.25, 0.5, 0.75, 1],
    [712, 720, 718, 724, 722]
  );
  const isDrawing = drawProgress > 0.02 && drawProgress < 0.98;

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
        <linearGradient id="ep02-linh-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff7ed" />
          <stop offset="56%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
      </defs>

      <SketchFilter id={filterId} boilSeed={boilSeed} roughness={1.8} />

      {/* Warm beach sky + sunlit sand ground */}
      <rect x="0" y="-150" width="960" height="1150" fill="url(#ep02-linh-sky)" />

      {/* Sandy beach surface where org chart is drawn */}
      <g filter={`url(#${filterId})`}>
        <path
          d="M -20 424 C 220 396, 680 394, 980 424 L 980 1000 L -20 1000 Z"
          fill="#fcd34d"
          stroke="#18181b"
          strokeWidth="6"
        />
        {/* Subtle sand grain pebbles */}
        <circle cx="445" cy="775" r="5" fill="#d97706" opacity="0.45" />
        <circle cx="870" cy="520" r="6" fill="#d97706" opacity="0.45" />
        <circle cx="845" cy="765" r="5" fill="#d97706" opacity="0.45" />
        <circle cx="525" cy="500" r="4" fill="#d97706" opacity="0.45" />
      </g>

      {/* Top Comic Nameplate: LINH · NGOẠI THƯƠNG */}
      <g transform={`translate(480, ${isVertical ? 14 : 82}) rotate(1.5)`}>
        <rect x="-252" y="-36" width="512" height="76" rx="18" fill="#18181b" />
        <rect
          x="-260"
          y="-44"
          width="512"
          height="76"
          rx="18"
          fill="#dc2626"
          stroke="#18181b"
          strokeWidth="7"
        />
        <text x="-4" y="10" textAnchor="middle" fill="#ffffff" fontSize="38" fontWeight="900">
          LINH · NGOẠI THƯƠNG
        </text>
      </g>

      {/* ORG CHART DRAWN IN THE SAND (Right half of panel, lifted clear above the stick path) */}
      <g filter={`url(#${filterId})`} transform="translate(0, -38)">
        {/* Sand-etched header label */}
        <text
          x="650"
          y="482"
          textAnchor="middle"
          fill="#78350f"
          fontSize="24"
          fontWeight="900"
          letterSpacing="1"
          opacity={boxTopProgress}
        >
          SƠ ĐỒ TỔ CHỨC
        </text>

        {/* Top CEO Box */}
        <rect
          x="568"
          y="500"
          width="164"
          height="64"
          rx="12"
          fill="rgba(255, 251, 235, 0.72)"
          stroke="#92400e"
          strokeWidth="6.5"
          strokeDasharray="460"
          strokeDashoffset={460 * (1 - boxTopProgress)}
        />
        <text
          x="650"
          y="542"
          textAnchor="middle"
          fill="#78350f"
          fontSize="28"
          fontWeight="900"
          opacity={boxTopProgress > 0.7 ? 1 : 0}
        >
          👑 CEO
        </text>

        {/* Connecting Org Chart Branches */}
        <path
          d="M 650 564 L 650 608 M 516 608 L 784 608 M 516 608 L 516 644 M 650 608 L 650 644 M 784 608 L 784 644"
          fill="none"
          stroke="#92400e"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="440"
          strokeDashoffset={440 * (1 - linesProgress)}
        />

        {/* 3 Department Boxes: OPS / MKT / HR */}
        {[
          { cx: 516, label: "OPS", sub: "Hậu cần" },
          { cx: 650, label: "MKT", sub: "Ngoại giao" },
          { cx: 784, label: "HR", sub: "Nhân sự" },
        ].map((dept) => (
          <g key={dept.label}>
            <rect
              x={dept.cx - 56}
              y="644"
              width="112"
              height="74"
              rx="12"
              fill="rgba(255, 251, 235, 0.72)"
              stroke="#92400e"
              strokeWidth="6"
              strokeDasharray="380"
              strokeDashoffset={380 * (1 - subBoxesProgress)}
            />
            <text
              x={dept.cx}
              y="678"
              textAnchor="middle"
              fill="#991b1b"
              fontSize="24"
              fontWeight="900"
              opacity={subBoxesProgress > 0.6 ? 1 : 0}
            >
              {dept.label}
            </text>
            <text
              x={dept.cx}
              y="704"
              textAnchor="middle"
              fill="#78350f"
              fontSize="16"
              fontWeight="800"
              opacity={subBoxesProgress > 0.75 ? 1 : 0}
            >
              {dept.sub}
            </text>
          </g>
        ))}

        {/* Sand dust puff right at the tip of the drawing stick */}
        {isDrawing ? (
          <g transform={`translate(${stickTipX}, ${stickTipY + 38})`}>
            <circle
              cx={Math.sin(frame * 0.9) * 14}
              cy={-8 - Math.abs(Math.cos(frame * 0.8)) * 10}
              r="7"
              fill="#fef3c7"
              stroke="#b45309"
              strokeWidth="3"
            />
            <circle
              cx={-10 + Math.cos(frame * 1.1) * 10}
              cy={-14 - Math.abs(Math.sin(frame * 0.7)) * 8}
              r="5"
              fill="#fde68a"
              stroke="#b45309"
              strokeWidth="2.5"
            />
          </g>
        ) : null}
      </g>

      {/* Main Character: LINH (Left half, red blazer + high ponytail + wooden stick) */}
      <g
        filter={`url(#${filterId})`}
        transform={`translate(${242 + charX}, ${465 + bounceY}) scale(${charScale})`}
      >
        {/* Ground shadow */}
        <ellipse cx="0" cy="312" rx="135" ry="18" fill="rgba(120, 53, 15, 0.22)" stroke="none" />

        {/* High Ponytail Hair (swaying behind head) */}
        <g transform={`translate(-56, -158) rotate(${ponytailWave})`}>
          <path
            d="M 0 0 C -58 -34, -108 16, -94 92 C -72 64, -50 72, -32 96 C -20 48, -10 22, 0 0 Z"
            fill="#18181b"
            stroke="#18181b"
            strokeWidth="7"
            strokeLinejoin="round"
          />
          {/* Red hair scrunchie */}
          <ellipse cx="-6" cy="2" rx="14" ry="18" fill="#ef4444" stroke="#18181b" strokeWidth="5" />
        </g>

        {/* Legs */}
        <path
          d="M -32 216 L -48 308 M 32 216 L 52 308"
          fill="none"
          stroke="#18181b"
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Sharp Red Blazer Torso */}
        <path
          d="M -92 52 C -106 118, -100 182, -84 232 L 84 232 C 100 182, 106 118, 92 52 C 56 26, -56 26, -92 52 Z"
          fill="#dc2626"
          stroke="#18181b"
          strokeWidth="10"
          strokeLinejoin="round"
        />
        {/* White inner shirt V-neck */}
        <path
          d="M -32 36 L 0 118 L 32 36 Z"
          fill="#ffffff"
          stroke="#18181b"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        {/* Blazer lapels */}
        <path
          d="M -34 38 L -54 88 L -14 106 L 0 122 L 14 106 L 54 88 L 34 38"
          fill="none"
          stroke="#18181b"
          strokeWidth="6.5"
          strokeLinejoin="round"
        />
        {/* FTU golden lapel pin */}
        <circle cx="44" cy="112" r="14" fill="#facc15" stroke="#18181b" strokeWidth="4" />
        <text x="44" y="117" textAnchor="middle" fill="#18181b" fontSize="11" fontWeight="900">
          FTU
        </text>

        {/* Left hand confidently on hip */}
        <path
          d="M -92 86 C -138 118, -138 172, -92 192"
          fill="none"
          stroke="#18181b"
          strokeWidth="11"
          strokeLinecap="round"
        />

        {/* Head */}
        <path
          d="M 0 -174 C 76 -178, 106 -120, 98 -56 C 90 4, 52 34, -4 32 C -62 30, -100 0, -98 -62 C -96 -124, -60 -170, 0 -174 Z"
          fill="#ffffff"
          stroke="#18181b"
          strokeWidth="10"
        />
        {/* Sweeping bangs */}
        <path
          d="M -88 -108 C -64 -168, 22 -184, 84 -130 C 44 -144, -14 -140, -68 -96 Z"
          fill="#18181b"
          stroke="#18181b"
          strokeWidth="5"
          strokeLinejoin="round"
        />

        {/* Expressive confident eyes + lashes */}
        <circle cx="-26" cy="-76" r="7.5" fill="#18181b" />
        <circle cx="38" cy="-76" r="7.5" fill="#18181b" />
        <path d="M -38 -84 L -48 -90 M 50 -84 L 60 -90" stroke="#18181b" strokeWidth="5" strokeLinecap="round" />

        {/* Subtle rosy cheeks */}
        <ellipse cx="-44" cy="-54" rx="12" ry="6" fill="rgba(244, 63, 94, 0.25)" stroke="none" />
        <ellipse cx="56" cy="-54" rx="12" ry="6" fill="rgba(244, 63, 94, 0.25)" stroke="none" />

        {/* Confident talking smile */}
        <ellipse cx="8" cy="-22" rx="19" ry={mouthOpen} fill="#18181b" stroke="#18181b" strokeWidth="5" />

        {/* Right Arm reaching down cleanly below the org chart row */}
        <path
          d="M 88 96 C 138 148, 168 206, 200 242"
          fill="none"
          stroke="#18181b"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <circle cx="202" cy="242" r="13" fill="#ffffff" stroke="#18181b" strokeWidth="6" />
      </g>

      {/* Wooden Tree Branch connecting Linh's hand to the moving sand-drawing tip */}
      <g filter={`url(#${filterId})`}>
        <path
          d={`M ${242 + charX + 202 * charScale} ${465 + bounceY + 242 * charScale} L ${stickTipX} ${stickTipY}`}
          fill="none"
          stroke="#78350f"
          strokeWidth="11"
          strokeLinecap="round"
        />
        {/* Tiny green leaf sprouting off the bottom side of the branch */}
        <g
          transform={`translate(${(242 + charX + 202 * charScale + stickTipX) * 0.48}, ${
            (465 + bounceY + 242 * charScale + stickTipY) * 0.48 + 8
          }) rotate(22)`}
        >
          <path
            d="M 0 0 C 10 -22, 34 -24, 42 -4 C 26 8, 10 8, 0 0 Z"
            fill="#22c55e"
            stroke="#18181b"
            strokeWidth="4.5"
          />
        </g>
      </g>
    </svg>
  );
};
