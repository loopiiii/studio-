import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchFilter } from "../stickman/SketchFilter";
import { DISPLAY_FONT } from "../../lib/fonts";

type BkActionIllustrationProps = {
  isVertical?: boolean;
};

export const BkActionIllustration: React.FC<BkActionIllustrationProps> = ({
  isVertical = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const boilSeed = Math.floor(frame / 4) % 3;
  const filterId = "sketch-ep02-bk-action";

  // Khoa entrance & lively pointing gesture
  const khoaEnter = spring({
    frame,
    fps,
    config: { damping: 13, stiffness: 190, mass: 0.8 },
  });
  const khoaX = interpolate(khoaEnter, [0, 1], [-80, 0]);
  const bounceY = Math.abs(Math.sin(frame * 0.32)) * -5;
  const mouthOpen = Math.abs(Math.sin(frame * 0.45)) * 7 + 3;

  // Staggered panel pop-ins synced to voiceover:
  // 18.80s (+1.80s) Khoa Điện | 20.44s (+3.44s) Khoa Hóa | 22.06s (+5.06s) Xây dựng
  const p1Frame = Math.round(1.65 * fps);
  const p2Frame = Math.round(3.3 * fps);
  const p3Frame = Math.round(4.9 * fps);

  const p1Spring = spring({
    frame: Math.max(0, frame - p1Frame),
    fps,
    config: { damping: 11, stiffness: 240, mass: 0.7 },
  });
  const p2Spring = spring({
    frame: Math.max(0, frame - p2Frame),
    fps,
    config: { damping: 11, stiffness: 240, mass: 0.7 },
  });
  const p3Spring = spring({
    frame: Math.max(0, frame - p3Frame),
    fps,
    config: { damping: 11, stiffness: 240, mass: 0.7 },
  });

  // Animated mini props inside the 3 task cards
  const windWave = Math.sin(frame * 0.38) * 8;
  const waterDropY = (frame * 3.8) % 38;
  const sawMove = Math.sin(frame * 0.7) * 9;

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
        <pattern id="ep02-bk3-grid" width="44" height="44" patternUnits="userSpaceOnUse">
          <path
            d="M 44 0 L 0 0 0 44"
            fill="none"
            stroke="rgba(37, 99, 235, 0.14)"
            strokeWidth="2"
          />
        </pattern>
      </defs>

      <SketchFilter id={filterId} boilSeed={boilSeed} roughness={1.7} />

      {/* Blueprint graph paper background */}
      <rect x="0" y="-150" width="960" height="1150" fill="#eff6ff" />
      <rect x="0" y="-150" width="960" height="1150" fill="url(#ep02-bk3-grid)" />

      {/* Top Nameplate */}
      <g transform={`translate(480, ${isVertical ? -22 : 66}) rotate(-1.2)`}>
        <rect x="-348" y="-36" width="704" height="74" rx="18" fill="#18181b" />
        <rect
          x="-356"
          y="-44"
          width="704"
          height="74"
          rx="18"
          fill="#2563eb"
          stroke="#18181b"
          strokeWidth="7"
        />
        <text x="-4" y="8" textAnchor="middle" fill="#ffffff" fontSize="34" fontWeight="900">
          BÁCH KHOA · KHÔNG NÓI NHIỀU
        </text>
      </g>

      {/* Left: Khoa commanding & pointing toward the 3 engineering squads */}
      <g
        filter={`url(#${filterId})`}
        transform={`translate(${172 + khoaX}, ${500 + bounceY}) scale(0.88)`}
      >
        <ellipse cx="0" cy="272" rx="110" ry="16" fill="rgba(24,24,27,0.14)" stroke="none" />
        {/* Legs */}
        <path
          d="M -28 190 L -42 268 M 28 190 L 46 268"
          fill="none"
          stroke="#18181b"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* Blue BK polo */}
        <path
          d="M -84 52 C -94 110, -90 165, -76 206 L 76 206 C 90 165, 94 110, 84 52 C 52 28, -52 28, -84 52 Z"
          fill="#2563eb"
          stroke="#18181b"
          strokeWidth="10"
          strokeLinejoin="round"
        />
        <path d="M -28 36 L 0 68 L 28 36" fill="#ffffff" stroke="#18181b" strokeWidth="6" />
        <rect x="14" y="84" width="52" height="34" rx="8" fill="#ffffff" stroke="#18181b" strokeWidth="4.5" />
        <text x="40" y="109" textAnchor="middle" fill="#1d4ed8" fontSize="22" fontWeight="900">
          BK
        </text>

        {/* Left hand on hip */}
        <path
          d="M -84 82 C -126 112, -124 162, -82 178"
          fill="none"
          stroke="#18181b"
          strokeWidth="11"
          strokeLinecap="round"
        />

        {/* Right arm pointing decisively to the 3 squads */}
        <path
          d="M 80 78 C 130 62, 168 42, 208 26"
          fill="none"
          stroke="#18181b"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <circle cx="212" cy="24" r="13" fill="#ffffff" stroke="#18181b" strokeWidth="6" />

        {/* Head */}
        <path
          d="M 0 -150 C 74 -154, 100 -100, 94 -44 C 88 12, 50 36, -4 34 C -58 32, -96 4, -94 -52 C -92 -108, -56 -148, 0 -150 Z"
          fill="#ffffff"
          stroke="#18181b"
          strokeWidth="10"
        />
        <path
          d="M -38 -144 C -20 -170, 4 -166, 16 -148 C 30 -168, 52 -158, 54 -136"
          fill="none"
          stroke="#18181b"
          strokeWidth="8"
          strokeLinecap="round"
        />
        {/* Square Glasses */}
        <rect x="-66" y="-92" width="54" height="44" rx="7" fill="rgba(224,242,254,0.88)" stroke="#18181b" strokeWidth="7" />
        <rect x="12" y="-92" width="54" height="44" rx="7" fill="rgba(224,242,254,0.88)" stroke="#18181b" strokeWidth="7" />
        <line x1="-12" y1="-72" x2="12" y2="-72" stroke="#18181b" strokeWidth="7" />
        <circle cx="-36" cy="-70" r="6" fill="#18181b" />
        <circle cx="42" cy="-70" r="6" fill="#18181b" />
        {/* Focused eyebrows & talking mouth */}
        <path d="M -62 -108 L -18 -102 M 18 -102 L 62 -108" stroke="#18181b" strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="4" cy="-12" rx="18" ry={mouthOpen} fill="#18181b" />
      </g>

      {/* Right Column: 3 Sequential Engineering Squad Cards */}
      {/* CARD 1: KHOA ĐIỆN — ĐO GIÓ */}
      {frame >= p1Frame ? (
        <g
          filter={`url(#${filterId})`}
          transform={`translate(645, ${isVertical ? 168 : 228}) scale(${interpolate(p1Spring, [0, 1], [0.4, 1])})`}
          opacity={interpolate(frame, [p1Frame, p1Frame + 4], [0, 1], { extrapolateRight: "clamp" })}
        >
          <rect x="-258" y="-82" width="524" height="176" rx="22" fill="#18181b" transform="translate(8, 8)" />
          <rect x="-258" y="-82" width="524" height="176" rx="22" fill="#ffffff" stroke="#18181b" strokeWidth="7" />
          {/* Header pill */}
          <rect x="-238" y="-66" width="212" height="42" rx="11" fill="#0284c7" stroke="#18181b" strokeWidth="4.5" />
          <text x="-132" y="-38" textAnchor="middle" fill="#ffffff" fontSize="22" fontWeight="900">
            ⚡ KHOA ĐIỆN
          </text>
          <text x="-234" y="14" fill="#18181b" fontSize="34" fontWeight="900">
            ĐO HƯỚNG GIÓ
          </text>
          <text x="-234" y="52" fill="#0369a1" fontSize="22" fontWeight="800">
            v = 18 m/s · ĐÔNG BẮC
          </text>

          {/* Animated Windsock / Flag & Wind Arrows */}
          <g transform="translate(155, 8)">
            <line x1="-22" y1="-56" x2="-22" y2="66" stroke="#18181b" strokeWidth="7" strokeLinecap="round" />
            <path
              d={`M -22 -50 L ${48} ${-38 + windWave} L ${44} ${-6 + windWave * 0.7} L -22 -12 Z`}
              fill="#f97316"
              stroke="#18181b"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            {/* Wind flow lines */}
            <path
              d={`M -66 ${18} Q -24 ${10 + windWave * 0.5} 18 ${18} T 76 ${14}`}
              fill="none"
              stroke="#0ea5e9"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path d="M 64 4 L 78 14 L 64 24" fill="none" stroke="#0ea5e9" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      ) : null}

      {/* CARD 2: KHOA HÓA — LỌC NƯỚC */}
      {frame >= p2Frame ? (
        <g
          filter={`url(#${filterId})`}
          transform={`translate(645, ${isVertical ? 416 : 446}) scale(${interpolate(p2Spring, [0, 1], [0.4, 1])})`}
          opacity={interpolate(frame, [p2Frame, p2Frame + 4], [0, 1], { extrapolateRight: "clamp" })}
        >
          <rect x="-258" y="-82" width="524" height="176" rx="22" fill="#18181b" transform="translate(8, 8)" />
          <rect x="-258" y="-82" width="524" height="176" rx="22" fill="#ffffff" stroke="#18181b" strokeWidth="7" />
          <rect x="-238" y="-66" width="212" height="42" rx="11" fill="#16a34a" stroke="#18181b" strokeWidth="4.5" />
          <text x="-132" y="-38" textAnchor="middle" fill="#ffffff" fontSize="22" fontWeight="900">
            🧪 KHOA HÓA
          </text>
          <text x="-234" y="14" fill="#18181b" fontSize="34" fontWeight="900">
            LỌC NƯỚC SẠCH
          </text>
          <text x="-234" y="52" fill="#15803d" fontSize="22" fontWeight="800">
            THAN · CÁT · SỎI → H₂O
          </text>

          {/* Animated DIY Filter Funnel & Water Drops */}
          <g transform="translate(158, -4)">
            {/* Inverted filter bottle */}
            <path
              d="M -36 -56 L 36 -56 L 26 2 L 10 22 L -10 22 L -26 2 Z"
              fill="#e0f2fe"
              stroke="#18181b"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            {/* Filter layers */}
            <rect x="-28" y="-44" width="56" height="14" fill="#a8a29e" stroke="#18181b" strokeWidth="2.5" />
            <rect x="-24" y="-30" width="48" height="14" fill="#27272a" stroke="#18181b" strokeWidth="2.5" />
            <rect x="-18" y="-16" width="36" height="14" fill="#fde047" stroke="#18181b" strokeWidth="2.5" />
            {/* Animated dripping water drop */}
            <circle cx="0" cy={26 + waterDropY * 0.75} r="6.5" fill="#0ea5e9" stroke="#18181b" strokeWidth="2.5" />
            {/* Clean cup at bottom */}
            <path d="M -28 52 L -22 76 L 22 76 L 28 52 Z" fill="#38bdf8" stroke="#18181b" strokeWidth="5" strokeLinejoin="round" />
          </g>
        </g>
      ) : null}

      {/* CARD 3: XÂY DỰNG — NHÀ SÀN 90° */}
      {frame >= p3Frame ? (
        <g
          filter={`url(#${filterId})`}
          transform={`translate(645, ${isVertical ? 664 : 664}) scale(${interpolate(p3Spring, [0, 1], [0.4, 1])})`}
          opacity={interpolate(frame, [p3Frame, p3Frame + 4], [0, 1], { extrapolateRight: "clamp" })}
        >
          <rect x="-258" y="-82" width="524" height="176" rx="22" fill="#18181b" transform="translate(8, 8)" />
          <rect x="-258" y="-82" width="524" height="176" rx="22" fill="#ffffff" stroke="#18181b" strokeWidth="7" />
          <rect x="-238" y="-66" width="212" height="42" rx="11" fill="#d97706" stroke="#18181b" strokeWidth="4.5" />
          <text x="-132" y="-38" textAnchor="middle" fill="#ffffff" fontSize="22" fontWeight="900">
            📐 XÂY DỰNG
          </text>
          <text x="-234" y="14" fill="#18181b" fontSize="34" fontWeight="900">
            NHÀ SÀN CHUẨN
          </text>
          <text x="-234" y="52" fill="#b45309" fontSize="20" fontWeight="900">
            CƯA TRE · GÓC VUÔNG 90°
          </text>

          {/* Animated Bamboo Stilt House + Bright 90° Right-Angle Badge */}
          <g transform="translate(168, 8)">
            {/* Stilts */}
            <line x1="-42" y1="22" x2="-42" y2="66" stroke="#92400e" strokeWidth="8" strokeLinecap="round" />
            <line x1="42" y1="22" x2="42" y2="66" stroke="#92400e" strokeWidth="8" strokeLinecap="round" />
            {/* House body */}
            <rect x="-48" y="-22" width="96" height="46" fill="#fef08a" stroke="#18181b" strokeWidth="5.5" />
            {/* Pitched sturdy roof */}
            <path d="M -64 -18 L 0 -64 L 64 -18 Z" fill="#16a34a" stroke="#18181b" strokeWidth="6" strokeLinejoin="round" />
            {/* Moving bamboo saw */}
            <path
              d={`M ${-78 + sawMove} 50 L ${-48 + sawMove} 50`}
              stroke="#52525b"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Bright red 90° right-angle marker */}
            <path d="M -42 38 L -24 38 L -24 22" fill="none" stroke="#ef4444" strokeWidth="4.5" />
            <rect x="26" y="-66" width="58" height="32" rx="8" fill="#facc15" stroke="#18181b" strokeWidth="4" />
            <text x="55" y="-42" textAnchor="middle" fill="#dc2626" fontSize="22" fontWeight="900">
              90°
            </text>
          </g>
        </g>
      ) : null}
    </svg>
  );
};
