import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchFilter } from "../stickman/SketchFilter";
import { DISPLAY_FONT } from "../../lib/fonts";
import type { SceneIllustrationConfig } from "../../types/storyboard";

type MiniStickmanProps = {
  x: number;
  y: number;
  shirtColor: string;
  phase: number;
  frame: number;
  facing?: 1 | -1;
};

const MiniStickman: React.FC<MiniStickmanProps> = ({
  x,
  y,
  shirtColor,
  phase,
  frame,
  facing = 1,
}) => {
  const bob = Math.abs(Math.sin(frame * 0.22 + phase)) * -5;
  const wave = Math.sin(frame * 0.28 + phase * 1.7) * 6;

  return (
    <g transform={`translate(${x}, ${y + bob}) scale(${facing}, 1)`}>
      {/* Ground shadow */}
      <ellipse cx="0" cy="48" rx="14" ry="4" fill="rgba(24,24,27,0.18)" stroke="none" />
      {/* Legs */}
      <path d="M -4 26 L -10 46 M 4 26 L 10 46" fill="none" stroke="#18181b" strokeWidth="4.5" strokeLinecap="round" />
      {/* Colored T-shirt torso */}
      <path
        d="M -11 6 L 11 6 L 9 28 L -9 28 Z"
        fill={shirtColor}
        stroke="#18181b"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* Arms */}
      <path
        d={`M -11 10 L -19 ${20 - wave * 0.4} M 11 10 L 20 ${12 + wave}`}
        fill="none"
        stroke="#18181b"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Head */}
      <circle cx="0" cy="-6" r="11.5" fill="#ffffff" stroke="#18181b" strokeWidth="4" />
      {/* Expressive dots for eyes */}
      <circle cx="3" cy="-8" r="1.8" fill="#18181b" stroke="none" />
      <circle cx="8" cy="-8" r="1.8" fill="#18181b" stroke="none" />
    </g>
  );
};

type IslandHookIllustrationProps = {
  config?: SceneIllustrationConfig;
  isVertical?: boolean;
};

const BK_CROWD: Array<[number, number, number]> = [
  [84, 520, 0.2],
  [136, 512, 1.1],
  [188, 524, 2.0],
  [240, 516, 0.7],
  [290, 526, 1.6],
  [104, 598, 2.5],
  [158, 590, 0.4],
  [212, 602, 1.8],
  [264, 594, 2.9],
  [310, 608, 1.2],
];

const FTU_CROWD: Array<[number, number, number]> = [
  [670, 526, 0.5],
  [720, 516, 1.4],
  [772, 524, 2.2],
  [824, 512, 0.9],
  [876, 520, 1.9],
  [650, 608, 2.7],
  [696, 594, 0.3],
  [748, 602, 1.5],
  [802, 590, 2.4],
  [856, 598, 1.0],
];

export const IslandHookIllustration: React.FC<IslandHookIllustrationProps> = ({
  config,
  isVertical = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  const boilSeed = Math.floor(frame / 4) % 3;
  const filterId = "sketch-ep02-island-hook";

  // Day 1 badge slam
  const daySlam = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: { damping: 9, stiffness: 280, mass: 0.7 },
  });
  const dayScale = interpolate(daySlam, [0, 1], [2.1, 1]);
  const dayOpacity = interpolate(frame, [0, 4], [0, 1], { extrapolateRight: "clamp" });

  // Palm sway & gentle side-lane cloud drift (never colliding with NGÀY 1 badge)
  const palmSway = Math.sin(frame * 0.08) * 4;
  const leftCloudX = 76 + Math.sin(frame * 0.03) * 28;
  const rightCloudX = 685 + Math.cos(frame * 0.028) * 24;

  // River rushing flow
  const waterOffset = (frame * 5.2) % 90;

  // 3 Shark fins patrolling back & forth across the central river
  const shark1X = 480 + Math.sin(frame * 0.09) * 52;
  const shark1Dir = Math.cos(frame * 0.09) >= 0 ? 1 : -1;

  const shark2X = 480 + Math.sin(frame * 0.12 + 2.2) * 58;
  const shark2Dir = Math.cos(frame * 0.12 + 2.2) >= 0 ? 1 : -1;

  const shark3X = 480 + Math.sin(frame * 0.08 + 4.4) * 46;
  const shark3Dir = Math.cos(frame * 0.08 + 4.4) >= 0 ? 1 : -1;

  // Red Eject Button trigger (synced to "bấm nút đỏ")
  const redButtonAtSec = config?.redButtonAtSec ?? 7.4;
  const redBtnFrame = Math.round(redButtonAtSec * fps);
  const showRedBtn = frame >= redBtnFrame;
  const btnLocal = Math.max(0, frame - redBtnFrame);
  const btnSpring = spring({
    frame: btnLocal,
    fps,
    config: { damping: 10, stiffness: 300, mass: 0.65 },
  });
  const btnScale = showRedBtn ? interpolate(btnSpring, [0, 1], [0.25, 1]) : 0;
  // Rapid urgent flash after popping in
  const btnFlash = showRedBtn ? (Math.floor(btnLocal / 4) % 2 === 0 ? 1 : 0.45) : 0;
  const btnPressed = showRedBtn && btnLocal > 10 ? Math.sin(btnLocal * 0.55) > 0.2 : false;

  // Subtle bridge lock pop around "Một năm sau cầu mới mở" (5.2s)
  const bridgePop = spring({
    frame: Math.max(0, frame - Math.round(5.1 * fps)),
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.7 },
  });
  const bridgeHighlight = currentSec >= 5.1 ? 1 + bridgePop * 0.12 : 1;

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
        <linearGradient id="ep02-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="65%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#fef9c3" />
        </linearGradient>
        <linearGradient id="ep02-river" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
        <clipPath id="ep02-river-clip">
          <path d="M 412 248 C 430 370, 392 490, 376 990 L 584 990 C 568 490, 530 370, 548 248 Z" />
        </clipPath>
      </defs>

      <SketchFilter id={filterId} boilSeed={boilSeed} roughness={1.8} />

      {/* Sky background */}
      <rect x="0" y="-150" width="960" height="1150" fill="url(#ep02-sky)" />

      {/* Warm sun in sky */}
      <g filter={`url(#${filterId})`} transform={isVertical ? "translate(0, -68)" : undefined}>
        <circle cx="835" cy="108" r="52" fill="#fde047" stroke="#18181b" strokeWidth="6" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1="835"
            y1="108"
            x2={835 + Math.cos(((deg + frame * 0.6) * Math.PI) / 180) * 76}
            y2={108 + Math.sin(((deg + frame * 0.6) * Math.PI) / 180) * 76}
            stroke="#f59e0b"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="0 58 18 0"
          />
        ))}
      </g>

      {/* Drifting hand-drawn clouds positioned cleanly in open sky lanes */}
      <g filter={`url(#${filterId})`} opacity="0.92">
        <g transform={`translate(${leftCloudX}, ${isVertical ? 14 : 96})`}>
          <path
            d="M 0 32 C -12 32, -16 14, 0 12 C 4 -6, 36 -10, 46 6 C 64 2, 78 18, 66 32 Z"
            fill="#ffffff"
            stroke="#18181b"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
        </g>
        <g transform={`translate(${rightCloudX}, ${isVertical ? 128 : 176}) scale(0.88)`}>
          <path
            d="M 0 32 C -12 32, -16 14, 0 12 C 4 -6, 36 -10, 46 6 C 64 2, 78 18, 66 32 Z"
            fill="#ffffff"
            stroke="#18181b"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
        </g>
      </g>

      {/* Distant ocean horizon */}
      <rect x="0" y="246" width="960" height="754" fill="#38bdf8" />
      <line x1="0" y1="248" x2="960" y2="248" stroke="#18181b" strokeWidth="6" />

      {/* Main hand-drawn island & river group */}
      <g filter={`url(#${filterId})`}>
        {/* Left Island Shore (BK) */}
        <path
          d="M -20 345 C 110 300, 290 302, 412 340 C 425 460, 396 595, 376 995 L -20 995 Z"
          fill="#fde68a"
          stroke="#18181b"
          strokeWidth="7"
        />
        {/* Left grassy inland patch */}
        <path
          d="M -10 385 C 110 350, 250 365, 355 415 C 345 480, 290 500, 140 495 L -10 490 Z"
          fill="#86efac"
          stroke="#18181b"
          strokeWidth="5"
        />

        {/* Right Island Shore (FTU) */}
        <path
          d="M 980 345 C 850 300, 670 302, 548 340 C 535 460, 564 595, 584 995 L 980 995 Z"
          fill="#fde68a"
          stroke="#18181b"
          strokeWidth="7"
        />
        {/* Right grassy inland patch */}
        <path
          d="M 970 385 C 850 350, 710 365, 605 415 C 615 480, 670 500, 820 495 L 970 490 Z"
          fill="#86efac"
          stroke="#18181b"
          strokeWidth="5"
        />

        {/* Central Rushing Shark River */}
        <path
          d="M 412 248 C 430 370, 392 490, 376 995 L 584 995 C 568 490, 530 370, 548 248 Z"
          fill="url(#ep02-river)"
          stroke="#18181b"
          strokeWidth="7"
        />

        {/* Animated rushing water rapids inside river */}
        <g clipPath="url(#ep02-river-clip)">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
            const yPos = 230 + ((i * 85 + waterOffset) % 790);
            return (
              <g key={i} opacity="0.65">
                <path
                  d={`M ${425 + (i % 2) * 18} ${yPos} Q ${455 + (i % 2) * 12} ${yPos + 14} ${480} ${yPos + 4} T ${536 - (i % 2) * 14} ${yPos + 8}`}
                  fill="none"
                  stroke="#e0f2fe"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </g>
            );
          })}
        </g>

        {/* Locked Broken Bridge Banner across top of river */}
        <g transform={`translate(480, 312) scale(${bridgeHighlight})`}>
          <line x1="-88" y1="0" x2="88" y2="0" stroke="#78350f" strokeWidth="6" strokeDasharray="12 10" />
          <rect
            x="-76"
            y="-22"
            width="152"
            height="42"
            rx="12"
            fill="#18181b"
            stroke="#facc15"
            strokeWidth="4"
          />
          <text
            x="0"
            y="6"
            textAnchor="middle"
            fill="#facc15"
            fontSize="18"
            fontWeight="900"
          >
            🔒 CẦU: 1 NĂM
          </text>
        </g>

        {/* 3 Patrolling Shark Fins with water wake */}
        {[
          { x: shark1X, y: 425, dir: shark1Dir, scale: 1.05 },
          { x: shark2X, y: 550, dir: shark2Dir, scale: 1.18 },
          { x: shark3X, y: 675, dir: shark3Dir, scale: 0.96 },
        ].map((shark, idx) => (
          <g
            key={idx}
            transform={`translate(${shark.x}, ${shark.y}) scale(${shark.dir * shark.scale}, ${shark.scale})`}
          >
            {/* Water wake splash */}
            <path
              d="M -28 10 Q -12 4, 4 10 Q 18 14, 30 8"
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            {/* Shark dorsal fin */}
            <path
              d="M -22 8 C -10 -24, 10 -34, 22 -28 C 12 -14, 12 0, 18 8 Z"
              fill="#334155"
              stroke="#18181b"
              strokeWidth="5"
              strokeLinejoin="round"
            />
          </g>
        ))}

        {/* Left Palm Tree (swaying) */}
        <g transform={`translate(56, 395)`}>
          <path
            d={`M 0 0 C ${-14 + palmSway * 0.4} -65, ${-6 + palmSway} -125, ${10 + palmSway} -168`}
            fill="none"
            stroke="#92400e"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <g transform={`translate(${10 + palmSway}, -168)`}>
            <path d="M 0 0 C -45 -22, -75 -4, -92 22 C -60 12, -28 10, 0 0 Z" fill="#22c55e" stroke="#18181b" strokeWidth="5" />
            <path d="M 0 0 C -22 -48, 12 -64, 44 -54 C 22 -34, 10 -16, 0 0 Z" fill="#16a34a" stroke="#18181b" strokeWidth="5" />
            <path d="M 0 0 C 42 -30, 82 -14, 96 14 C 62 6, 32 6, 0 0 Z" fill="#22c55e" stroke="#18181b" strokeWidth="5" />
            <circle cx="-6" cy="10" r="9" fill="#78350f" stroke="#18181b" strokeWidth="3.5" />
            <circle cx="8" cy="12" r="9" fill="#78350f" stroke="#18181b" strokeWidth="3.5" />
          </g>
        </g>

        {/* Right Palm Tree (swaying) */}
        <g transform={`translate(904, 395)`}>
          <path
            d={`M 0 0 C ${14 - palmSway * 0.4} -65, ${6 - palmSway} -125, ${-10 - palmSway} -168`}
            fill="none"
            stroke="#92400e"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <g transform={`translate(${-10 - palmSway}, -168)`}>
            <path d="M 0 0 C -42 -30, -82 -14, -96 14 C -62 6, -32 6, 0 0 Z" fill="#22c55e" stroke="#18181b" strokeWidth="5" />
            <path d="M 0 0 C 22 -48, -12 -64, -44 -54 C -22 -34, -10 -16, 0 0 Z" fill="#16a34a" stroke="#18181b" strokeWidth="5" />
            <path d="M 0 0 C 45 -22, 75 -4, 92 22 C 60 12, 28 10, 0 0 Z" fill="#22c55e" stroke="#18181b" strokeWidth="5" />
            <circle cx="-8" cy="12" r="9" fill="#78350f" stroke="#18181b" strokeWidth="3.5" />
            <circle cx="6" cy="10" r="9" fill="#78350f" stroke="#18181b" strokeWidth="3.5" />
          </g>
        </g>

        {/* 10 BK Stickmen (Blue shirts) on Left Shore */}
        {BK_CROWD.map(([x, y, phase], idx) => (
          <MiniStickman
            key={`bk-${idx}`}
            x={x}
            y={y}
            shirtColor="#2563eb"
            phase={phase}
            frame={frame}
            facing={1}
          />
        ))}

        {/* 10 FTU Stickmen (Red shirts) on Right Shore */}
        {FTU_CROWD.map(([x, y, phase], idx) => (
          <MiniStickman
            key={`ftu-${idx}`}
            x={x}
            y={y}
            shirtColor="#dc2626"
            phase={phase}
            frame={frame}
            facing={-1}
          />
        ))}

        {/* Team Flags / Signboards */}
        {/* Left BK Banner */}
        <g transform="translate(192, 412) rotate(-2.5)">
          <rect x="-112" y="-34" width="224" height="66" rx="16" fill="#2563eb" stroke="#18181b" strokeWidth="6" />
          <rect x="-106" y="-28" width="212" height="54" rx="11" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="3" />
          <text x="0" y="10" textAnchor="middle" fill="#ffffff" fontSize="30" fontWeight="900">
            10 SV · BK
          </text>
        </g>

        {/* Right FTU Banner */}
        <g transform="translate(768, 412) rotate(2.5)">
          <rect x="-116" y="-34" width="232" height="66" rx="16" fill="#dc2626" stroke="#18181b" strokeWidth="6" />
          <rect x="-110" y="-28" width="220" height="54" rx="11" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="3" />
          <text x="0" y="10" textAnchor="middle" fill="#ffffff" fontSize="30" fontWeight="900">
            10 SV · FTU
          </text>
        </g>
      </g>

      {/* Big NGÀY 1 Comic Slam Badge (Top Center) */}
      <g
        transform={`translate(480, ${isVertical ? 28 : 108}) rotate(-3) scale(${dayScale})`}
        opacity={dayOpacity}
      >
        {/* Hard comic shadow */}
        <rect x="-152" y="-50" width="314" height="106" rx="22" fill="#18181b" />
        {/* Main yellow plate */}
        <rect
          x="-160"
          y="-58"
          width="314"
          height="106"
          rx="22"
          fill="#facc15"
          stroke="#18181b"
          strokeWidth="8"
        />
        <text
          x="-3"
          y="14"
          textAnchor="middle"
          fill="#18181b"
          fontSize="60"
          fontWeight="900"
          letterSpacing="2"
        >
          {config?.dayBadgeText ?? "NGÀY 1"}
        </text>
      </g>

      {/* Flashing Red Eject Button Overlay when "bấm nút đỏ" */}
      {showRedBtn ? (
        <g transform={`translate(480, ${isVertical ? 790 : 712}) scale(${btnScale})`}>
          {/* Pulsing alarm glow rings */}
          <circle
            cx="0"
            cy="0"
            r={118 + Math.sin(btnLocal * 0.5) * 14}
            fill="rgba(239, 68, 68, 0.28)"
            stroke="#ef4444"
            strokeWidth="6"
            strokeDasharray="16 12"
            opacity={btnFlash}
          />
          {/* Alarm card backing */}
          <rect
            x="-196"
            y="-88"
            width="392"
            height="176"
            rx="28"
            fill="#18181b"
            transform="translate(8, 8)"
          />
          <rect
            x="-196"
            y="-88"
            width="392"
            height="176"
            rx="28"
            fill="#ffffff"
            stroke="#18181b"
            strokeWidth="7"
          />

          {/* Metallic button base */}
          <ellipse cx="-82" cy="18" rx="68" ry="26" fill="#52525b" stroke="#18181b" strokeWidth="6" />
          {/* Red dome button */}
          <path
            d={
              btnPressed
                ? "M -134 14 C -134 -18, -30 -18, -30 14 Z"
                : "M -134 12 C -134 -44, -30 -44, -30 12 Z"
            }
            fill={btnFlash > 0.7 ? "#ef4444" : "#b91c1c"}
            stroke="#18181b"
            strokeWidth="6"
          />
          {/* Glossy shine on dome */}
          <ellipse
            cx="-100"
            cy={btnPressed ? -2 : -18}
            rx="16"
            ry="7"
            fill="rgba(255,255,255,0.65)"
            transform={`rotate(-22, -100, ${btnPressed ? -2 : -18})`}
          />

          {/* Comic alert text on right side of button card */}
          <text x="6" y="-20" fill="#dc2626" fontSize="34" fontWeight="900">
            NÚT ĐỎ!
          </text>
          <text x="6" y="18" fill="#18181b" fontSize="24" fontWeight="900">
            BẤM = BỊ LOẠI
          </text>
          <text x="6" y="48" fill="#52525b" fontSize="20" fontWeight="800">
            NGAY LẬP TỨC
          </text>

          {/* Flashing exclamation rays */}
          <g stroke="#facc15" strokeWidth="6" strokeLinecap="round" opacity={btnFlash}>
            <line x1="-158" y1="-54" x2="-182" y2="-74" />
            <line x1="-82" y1="-56" x2="-82" y2="-78" />
            <line x1="-12" y1="-54" x2="8" y2="-74" />
          </g>
        </g>
      ) : null}
    </svg>
  );
};
