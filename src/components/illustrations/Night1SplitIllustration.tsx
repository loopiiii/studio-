import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchFilter } from "../stickman/SketchFilter";
import { DISPLAY_FONT } from "../../lib/fonts";

type Night1SplitIllustrationProps = {
  isVertical?: boolean;
};

export const Night1SplitIllustration: React.FC<Night1SplitIllustrationProps> = ({
  isVertical = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const boilSeed = Math.floor(frame / 4) % 3;
  const filterId = "sketch-ep02-night1-split";

  // Synced to voiceover (Scene starts 34.70s):
  // 37.28s (+2.58s) "nhưng quên kiếm đồ ăn, ngồi nhìn nhau nhai lá" -> Casio SỐ DỪA = 0 slams in!
  // 39.42s (+4.72s) "Ngoại Thương có dừa, có lửa, chill hết nấc, chỉ thiếu cái mái nhà"
  const casioZeroFrame = Math.round(2.55 * fps);
  const ftuSpotlightFrame = Math.round(4.65 * fps);

  const casioSpring = spring({
    frame: Math.max(0, frame - casioZeroFrame),
    fps,
    config: { damping: 9, stiffness: 300, mass: 0.65 },
  });
  const ftuPop = spring({
    frame: Math.max(0, frame - ftuSpotlightFrame),
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.7 },
  });

  // Animated chewing, fire flicker, twinkling stars
  const chew = Math.sin(frame * 0.55) * 4;
  const fireFlicker = 1 + Math.sin(frame * 0.65) * 0.1;
  const missingRoofBlink = Math.floor(frame / 8) % 2 === 0 ? 0.95 : 0.35;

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
        <linearGradient id="ep02-night-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="68%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
      </defs>

      <SketchFilter id={filterId} boilSeed={boilSeed} roughness={1.7} />

      {/* Starry Night Sky */}
      <rect x="0" y="-150" width="960" height="1150" fill="url(#ep02-night-sky)" />

      {/* Twinkling stars & crescent moon */}
      {[
        [78, 35],
        [185, 86],
        [312, 42],
        [635, 52],
        [760, 88],
        [878, 38],
        [120, 175],
        [835, 165],
      ].map(([sx, sy], i) => (
        <circle
          key={i}
          cx={sx}
          cy={isVertical ? sy - 70 : sy}
          r={3.5 + (i % 2) * 2}
          fill="#fef08a"
          opacity={0.45 + Math.abs(Math.sin(frame * 0.12 + i)) * 0.55}
        />
      ))}
      <g transform={`translate(868, ${isVertical ? -20 : 62})`}>
        <path
          d="M 10 -28 A 28 28 0 1 0 32 16 A 22 22 0 1 1 10 -28 Z"
          fill="#fef08a"
          stroke="#18181b"
          strokeWidth="3.5"
        />
      </g>

      {/* Night sand ground */}
      <g filter={`url(#${filterId})`}>
        <rect x="-10" y="540" width="980" height="460" fill="#475569" stroke="#0f172a" strokeWidth="6" />
        {/* Warm campfire glow on right (FTU) half */}
        <ellipse cx="725" cy="640" rx="210" ry="120" fill="rgba(251, 146, 60, 0.24)" stroke="none" />
      </g>

      {/* ==================== LEFT HALF: BÁCH KHOA ==================== */}
      <g filter={`url(#${filterId})`}>
        {/* Side Label */}
        <g transform="translate(232, 134)">
          <rect x="-132" y="-28" width="264" height="54" rx="14" fill="#2563eb" stroke="#18181b" strokeWidth="5.5" />
          <text x="0" y="9" textAnchor="middle" fill="#ffffff" fontSize="28" fontWeight="900">
            BÁCH KHOA
          </text>
        </g>

        {/* Sturdy Stilt House (90° solid!) */}
        <g transform="translate(235, 380)">
          <line x1="-130" y1="75" x2="-130" y2="185" stroke="#92400e" strokeWidth="14" strokeLinecap="round" />
          <line x1="130" y1="75" x2="130" y2="185" stroke="#92400e" strokeWidth="14" strokeLinecap="round" />
          {/* Wooden floor & walls */}
          <rect x="-148" y="-32" width="296" height="114" fill="#fef3c7" stroke="#18181b" strokeWidth="7" />
          {/* Strong pitched roof */}
          <path d="M -178 -26 L 0 -138 L 178 -26 Z" fill="#15803d" stroke="#18181b" strokeWidth="8" strokeLinejoin="round" />
          {/* House status tag */}
          <rect x="-92" y="-110" width="184" height="36" rx="10" fill="#22c55e" stroke="#18181b" strokeWidth="4" />
          <text x="0" y="-85" textAnchor="middle" fill="#ffffff" fontSize="20" fontWeight="900">
            NHÀ XỊN 10/10 ✓
          </text>

          {/* 3 Blank-Faced BK Stickmen Sitting & Chewing Leaves */}
          {[-76, 0, 76].map((ox, idx) => (
            <g key={idx} transform={`translate(${ox}, 36)`}>
              {/* Blue shirt */}
              <rect x="-20" y="4" width="40" height="40" rx="8" fill="#2563eb" stroke="#18181b" strokeWidth="4.5" />
              {/* Head */}
              <circle cx="0" cy="-22" r="24" fill="#ffffff" stroke="#18181b" strokeWidth="5" />
              {/* Khoa's square glasses on middle stickman */}
              {idx === 1 ? (
                <>
                  <rect x="-18" y="-32" width="16" height="13" rx="2" fill="#e0f2fe" stroke="#18181b" strokeWidth="3" />
                  <rect x="2" y="-32" width="16" height="13" rx="2" fill="#e0f2fe" stroke="#18181b" strokeWidth="3" />
                </>
              ) : null}
              {/* Deadpan blank eyes */}
              <circle cx="-9" cy="-25" r="3" fill="#18181b" />
              <circle cx="9" cy="-25" r="3" fill="#18181b" />
              {/* Chewing mouth + green leaf sticking out */}
              <line x1="-8" y1="-10" x2="8" y2={-10 + chew * 0.4} stroke="#18181b" strokeWidth="3.5" strokeLinecap="round" />
              <path
                d={`M 6 -10 C 16 ${-20 + chew}, 30 ${-18 + chew}, 34 ${-8 + chew} C 24 ${-2 + chew}, 14 ${-4 + chew}, 6 -10 Z`}
                fill="#4ade80"
                stroke="#18181b"
                strokeWidth="3"
              />
            </g>
          ))}
        </g>

        {/* Comic speech bubble: "Nhai lá..." */}
        <g transform="translate(155, 578)">
          <rect x="-106" y="-28" width="212" height="52" rx="14" fill="#ffffff" stroke="#18181b" strokeWidth="5" />
          <text x="0" y="8" textAnchor="middle" fill="#18181b" fontSize="24" fontWeight="900">
            🍃 NHAI LÁ...
          </text>
        </g>
      </g>

      {/* ==================== RIGHT HALF: NGOẠI THƯƠNG ==================== */}
      <g filter={`url(#${filterId})`}>
        {/* Side Label */}
        <g transform="translate(728, 134)">
          <rect x="-142" y="-28" width="284" height="54" rx="14" fill="#dc2626" stroke="#18181b" strokeWidth="5.5" />
          <text x="0" y="9" textAnchor="middle" fill="#ffffff" fontSize="28" fontWeight="900">
            NGOẠI THƯƠNG
          </text>
        </g>

        {/* Missing Roof Dashed Outline Blinking Overhead */}
        <g transform="translate(725, 310)" opacity={missingRoofBlink}>
          <path
            d="M -160 20 L 0 -86 L 160 20 Z"
            fill="rgba(239, 68, 68, 0.14)"
            stroke="#f87171"
            strokeWidth="6"
            strokeDasharray="14 10"
            strokeLinejoin="round"
          />
          <rect x="-112" y="-36" width="224" height="42" rx="10" fill="#18181b" stroke="#f87171" strokeWidth="4" />
          <text x="0" y="-8" textAnchor="middle" fill="#fca5a5" fontSize="22" fontWeight="900">
            ❌ THIẾU MÁI NHÀ!
          </text>
        </g>

        {/* Pile of Coconuts */}
        <g transform="translate(572, 576)">
          {[
            [-28, 22],
            [8, 24],
            [44, 22],
            [-12, -8],
            [24, -8],
            [6, -36],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="22" fill="#16a34a" stroke="#18181b" strokeWidth="4.5" />
          ))}
        </g>

        {/* Roaring Animated Campfire */}
        <g transform={`translate(725, 610) scale(${fireFlicker})`}>
          <line x1="-42" y1="22" x2="42" y2="8" stroke="#78350f" strokeWidth="12" strokeLinecap="round" />
          <line x1="-42" y1="8" x2="42" y2="22" stroke="#78350f" strokeWidth="12" strokeLinecap="round" />
          <path
            d="M -36 10 C -44 -36, -12 -64, 0 -92 C 16 -58, 46 -34, 36 10 Z"
            fill="#f97316"
            stroke="#18181b"
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          <path
            d="M -18 10 C -22 -18, -4 -36, 2 -54 C 12 -32, 24 -16, 18 10 Z"
            fill="#facc15"
            stroke="#18181b"
            strokeWidth="4"
          />
        </g>

        {/* Linh & FTU Teammate Chilling with Sunglasses + Coconut Drinks */}
        {[
          { x: 650, y: 470, isLinh: true },
          { x: 830, y: 495, isLinh: false },
        ].map((p, idx) => (
          <g key={idx} transform={`translate(${p.x}, ${p.y + Math.sin(frame * 0.2 + idx) * 4})`}>
            {p.isLinh ? (
              <path d="M -22 -42 C -46 -56, -56 -24, -44 0" fill="#18181b" stroke="#18181b" strokeWidth="5" />
            ) : null}
            <path d="M -26 6 L 26 6 L 30 62 L -30 62 Z" fill="#dc2626" stroke="#18181b" strokeWidth="5.5" strokeLinejoin="round" />
            <circle cx="0" cy="-22" r="28" fill="#ffffff" stroke="#18181b" strokeWidth="5.5" />
            {/* Cool sunglasses */}
            <rect x="-20" y="-32" width="18" height="12" rx="3" fill="#18181b" />
            <rect x="2" y="-32" width="18" height="12" rx="3" fill="#18181b" />
            <line x1="-2" y1="-27" x2="2" y2="-27" stroke="#18181b" strokeWidth="3" />
            {/* Chill smile */}
            <path d="M -10 -10 Q 0 -1, 10 -10" fill="none" stroke="#18181b" strokeWidth="4" strokeLinecap="round" />
            {/* Coconut cup in hand */}
            <circle cx={p.isLinh ? 36 : -36} cy="16" r="14" fill="#22c55e" stroke="#18181b" strokeWidth="4" />
            <line x1={p.isLinh ? 38 : -38} y1="2" x2={p.isLinh ? 44 : -44} y2="-12" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />
          </g>
        ))}

        {/* CHILL HẾT NẤC Badge */}
        {frame >= ftuSpotlightFrame ? (
          <g transform={`translate(730, 735) rotate(2) scale(${ftuPop})`}>
            <rect x="-165" y="-36" width="330" height="72" rx="18" fill="#18181b" transform="translate(6, 6)" />
            <rect x="-165" y="-36" width="330" height="72" rx="18" fill="#fef08a" stroke="#18181b" strokeWidth="6" />
            <text x="0" y="10" textAnchor="middle" fill="#b91c1c" fontSize="30" fontWeight="900">
              🥥 CHILL HẾT NẤC!
            </text>
          </g>
        ) : null}
      </g>

      {/* Center Vertical Split Line */}
      <line x1="480" y1="68" x2="480" y2="960" stroke="#18181b" strokeWidth="10" />
      <line x1="480" y1="68" x2="480" y2="960" stroke="#facc15" strokeWidth="4" strokeDasharray="16 14" />

      {/* Top Center Banner: TỐI NGÀY 1 */}
      <g transform={`translate(480, ${isVertical ? -22 : 52})`}>
        <rect x="-168" y="-34" width="344" height="70" rx="18" fill="#18181b" />
        <rect x="-176" y="-42" width="344" height="70" rx="18" fill="#facc15" stroke="#18181b" strokeWidth="7" />
        <text x="-4" y="9" textAnchor="middle" fill="#18181b" fontSize="40" fontWeight="900">
          🌙 TỐI NGÀY 1
        </text>
      </g>

      {/* SIGNATURE GAG: Zoomed-in Casio fx-580 Screen showing "SỐ DỪA = 0" */}
      {frame >= casioZeroFrame ? (
        <g
          filter={`url(#${filterId})`}
          transform={`translate(240, ${isVertical ? 758 : 715}) rotate(-3) scale(${interpolate(casioSpring, [0, 1], [1.9, 1])})`}
        >
          <rect x="-204" y="-88" width="408" height="176" rx="22" fill="#18181b" transform="translate(8, 8)" />
          <rect x="-204" y="-88" width="408" height="176" rx="22" fill="#27272a" stroke="#18181b" strokeWidth="7" />
          <text x="-176" y="-56" fill="#e4e4e7" fontSize="18" fontWeight="900" letterSpacing="1">
            CASIO
          </text>
          <text x="108" y="-56" fill="#38bdf8" fontSize="16" fontWeight="800">
            fx-580VN X
          </text>
          {/* Glowing LCD screen */}
          <rect
            x="-180"
            y="-40"
            width="360"
            height="104"
            rx="12"
            fill={Math.floor(frame / 6) % 2 === 0 ? "#d9f99d" : "#fef08a"}
            stroke="#18181b"
            strokeWidth="5"
          />
          <text x="0" y="28" textAnchor="middle" fill="#dc2626" fontSize="48" fontWeight="900">
            SỐ DỪA = 0
          </text>
        </g>
      ) : null}
    </svg>
  );
};
