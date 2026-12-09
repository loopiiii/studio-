import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchFilter } from "../stickman/SketchFilter";
import { DISPLAY_FONT } from "../../lib/fonts";

type CtaVoteIllustrationProps = {
  isVertical?: boolean;
};

export const CtaVoteIllustration: React.FC<CtaVoteIllustrationProps> = ({
  isVertical = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const boilSeed = Math.floor(frame / 4) % 3;
  const filterId = "sketch-ep02-cta-vote";

  // Synced to voiceover (Scene starts 62.80s):
  // 63.22s (+0.42s) "Tới ngày 365, phe nào sống sót nhiều hơn?"
  // 66.16s (+3.36s) "Gõ 1 cho Bách Khoa," -> BK emblem pops!
  // 67.30s (+4.50s) "gõ 2 cho Ngoại Thương." -> FTU emblem pops!
  // 68.50s (+5.70s) "Follow để xem tập 2." -> FOLLOW CTA button bounces!
  const bkHighlightFrame = Math.round(3.2 * fps);
  const ftuHighlightFrame = Math.round(4.4 * fps);
  const followFrame = Math.round(5.45 * fps);

  const day365Spring = spring({
    frame,
    fps,
    config: { damping: 10, stiffness: 260, mass: 0.7 },
  });
  const bkPop = spring({
    frame: Math.max(0, frame - bkHighlightFrame),
    fps,
    config: { damping: 9, stiffness: 280, mass: 0.65 },
  });
  const ftuPop = spring({
    frame: Math.max(0, frame - ftuHighlightFrame),
    fps,
    config: { damping: 9, stiffness: 280, mass: 0.65 },
  });
  const followPop = spring({
    frame: Math.max(0, frame - followFrame),
    fps,
    config: { damping: 9, stiffness: 280, mass: 0.6 },
  });

  const bkScale = frame >= bkHighlightFrame ? 1 + (1 - bkPop) * 0.22 : 0.94;
  const ftuScale = frame >= ftuHighlightFrame ? 1 + (1 - ftuPop) * 0.22 : 0.94;

  // Rotating BK gear & bouncing Follow button
  const gearRot = (frame * 1.8) % 360;
  const followBounce =
    frame >= followFrame ? 1 + Math.abs(Math.sin((frame - followFrame) * 0.36)) * 0.08 : 0.94;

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
      <SketchFilter id={filterId} boilSeed={boilSeed} roughness={1.6} />

      {/* Energetic Comic Paper Background */}
      <rect x="0" y="-150" width="960" height="1150" fill="#fffbeb" />

      {/* Radial Comic Burst Rays */}
      <g opacity="0.22">
        {[0, 20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240, 260, 280, 300, 320, 340].map(
          (deg, i) => (
            <polygon
              key={deg}
              points={`480,420 ${480 + Math.cos(((deg - 4) * Math.PI) / 180) * 800},${420 + Math.sin(((deg - 4) * Math.PI) / 180) * 800} ${480 + Math.cos(((deg + 4) * Math.PI) / 180) * 800},${420 + Math.sin(((deg + 4) * Math.PI) / 180) * 800}`}
              fill={i % 2 === 0 ? "#fde047" : "#fb923c"}
            />
          )
        )}
      </g>

      {/* Top Slam Badge: NGÀY 365? */}
      <g
        filter={`url(#${filterId})`}
        transform={`translate(480, ${isVertical ? 14 : 84}) rotate(-2) scale(${interpolate(day365Spring, [0, 1], [1.7, 1])})`}
      >
        <rect x="-222" y="-50" width="452" height="104" rx="24" fill="#18181b" />
        <rect x="-230" y="-58" width="452" height="104" rx="24" fill="#facc15" stroke="#18181b" strokeWidth="8" />
        <text x="-4" y="14" textAnchor="middle" fill="#18181b" fontSize="62" fontWeight="900" letterSpacing="2">
          NGÀY 365?
        </text>
      </g>

      {/* Question Sub-ribbon */}
      <g transform={`translate(480, ${isVertical ? 118 : 178})`}>
        <rect x="-320" y="-26" width="640" height="52" rx="14" fill="#18181b" />
        <text x="0" y="9" textAnchor="middle" fill="#ffffff" fontSize="29" fontWeight="900" letterSpacing="1">
          PHE NÀO SỐNG SÓT NHIỀU HƠN?
        </text>
      </g>

      {/* ==================== LEFT EMBLEM: 1 = BÁCH KHOA (BLUE GEAR) ==================== */}
      <g
        filter={`url(#${filterId})`}
        transform={`translate(245, ${isVertical ? 415 : 435}) scale(${bkScale})`}
      >
        {/* Comic Card */}
        <rect x="-188" y="-200" width="376" height="400" rx="30" fill="#18181b" transform="translate(10, 10)" />
        <rect
          x="-188"
          y="-200"
          width="376"
          height="400"
          rx="30"
          fill={frame >= bkHighlightFrame ? "#dbeafe" : "#ffffff"}
          stroke="#18181b"
          strokeWidth="8"
        />

        {/* Rotating Hand-Drawn Mechanical Gear Emblem */}
        <g transform={`translate(0, -48) rotate(${gearRot})`}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <rect
              key={deg}
              x="-18"
              y="-108"
              width="36"
              height="36"
              rx="6"
              fill="#2563eb"
              stroke="#18181b"
              strokeWidth="6"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="82" fill="#2563eb" stroke="#18181b" strokeWidth="8" />
          <circle cx="0" cy="0" r="46" fill="#eff6ff" stroke="#18181b" strokeWidth="6" />
        </g>

        {/* Big "1" inside Gear */}
        <text x="0" y="-24" textAnchor="middle" fill="#1d4ed8" fontSize="66" fontWeight="900">
          1
        </text>

        {/* Vote Pill */}
        <rect x="-148" y="94" width="296" height="72" rx="18" fill="#2563eb" stroke="#18181b" strokeWidth="6" />
        <text x="0" y="141" textAnchor="middle" fill="#ffffff" fontSize="34" fontWeight="900">
          GÕ 1 · BK
        </text>
      </g>

      {/* Center VS Burst */}
      <g filter={`url(#${filterId})`} transform={`translate(480, ${isVertical ? 415 : 435})`}>
        <circle cx="0" cy="0" r="42" fill="#facc15" stroke="#18181b" strokeWidth="7" />
        <text x="0" y="13" textAnchor="middle" fill="#18181b" fontSize="36" fontWeight="900">
          VS
        </text>
      </g>

      {/* ==================== RIGHT EMBLEM: 2 = NGOẠI THƯƠNG (RED CROWN & CHART) ==================== */}
      <g
        filter={`url(#${filterId})`}
        transform={`translate(715, ${isVertical ? 415 : 435}) scale(${ftuScale})`}
      >
        <rect x="-188" y="-200" width="376" height="400" rx="30" fill="#18181b" transform="translate(10, 10)" />
        <rect
          x="-188"
          y="-200"
          width="376"
          height="400"
          rx="30"
          fill={frame >= ftuHighlightFrame ? "#fee2e2" : "#ffffff"}
          stroke="#18181b"
          strokeWidth="8"
        />

        {/* Shield Emblem with Golden Crown & Rising Chart */}
        <g transform="translate(0, -48)">
          <circle cx="0" cy="0" r="88" fill="#dc2626" stroke="#18181b" strokeWidth="8" />
          {/* Golden Crown on top */}
          <path
            d="M -52 -66 L -62 -118 L -24 -94 L 0 -130 L 24 -94 L 62 -118 L 52 -66 Z"
            fill="#facc15"
            stroke="#18181b"
            strokeWidth="6.5"
            strokeLinejoin="round"
          />
          {/* Rising mini bar chart */}
          <rect x="-46" y="14" width="22" height="30" rx="4" fill="#fef08a" stroke="#18181b" strokeWidth="4" />
          <rect x="-12" y="-6" width="22" height="50" rx="4" fill="#fef08a" stroke="#18181b" strokeWidth="4" />
          <rect x="22" y="-30" width="22" height="74" rx="4" fill="#facc15" stroke="#18181b" strokeWidth="4" />
          {/* Big "2" Badge */}
          <circle cx="-54" cy="-38" r="28" fill="#ffffff" stroke="#18181b" strokeWidth="5.5" />
          <text x="-54" y="-25" textAnchor="middle" fill="#dc2626" fontSize="38" fontWeight="900">
            2
          </text>
        </g>

        {/* Vote Pill */}
        <rect x="-148" y="94" width="296" height="72" rx="18" fill="#dc2626" stroke="#18181b" strokeWidth="6" />
        <text x="0" y="141" textAnchor="middle" fill="#ffffff" fontSize="34" fontWeight="900">
          GÕ 2 · FTU
        </text>
      </g>

      {/* Bottom Bouncing FOLLOW TẬP 2 Button */}
      <g
        filter={`url(#${filterId})`}
        transform={`translate(480, ${isVertical ? 760 : 728}) scale(${
          frame >= followFrame ? interpolate(followPop, [0, 1], [0.65, 1]) * followBounce : 0.92
        })`}
      >
        <rect x="-350" y="-52" width="700" height="104" rx="52" ry="52" fill="#18181b" transform="translate(8, 10)" />
        <rect
          x="-350"
          y="-52"
          width="700"
          height="104"
          rx="52"
          ry="52"
          fill={frame >= followFrame ? "#ef4444" : "#facc15"}
          stroke="#18181b"
          strokeWidth="8"
        />
        <text
          x="0"
          y="15"
          textAnchor="middle"
          fill={frame >= followFrame ? "#ffffff" : "#18181b"}
          fontSize="42"
          fontWeight="900"
          letterSpacing="1"
        >
          👉 FOLLOW ĐỂ XEM TẬP 2!
        </text>
      </g>
    </svg>
  );
};
