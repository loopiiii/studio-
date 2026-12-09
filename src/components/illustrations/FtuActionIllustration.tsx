import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchFilter } from "../stickman/SketchFilter";
import { DISPLAY_FONT } from "../../lib/fonts";

type FtuActionIllustrationProps = {
  isVertical?: boolean;
};

export const FtuActionIllustration: React.FC<FtuActionIllustrationProps> = ({
  isVertical = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const boilSeed = Math.floor(frame / 4) % 3;
  const filterId = "sketch-ep02-ftu-action";

  const bounceY = Math.abs(Math.sin(frame * 0.28)) * -5;
  const ponytailWave = Math.sin(frame * 0.24) * 8;
  const mouthOpen = Math.abs(Math.sin(frame * 0.44)) * 7 + 3;

  // Timed reveals synced to voiceover (Scene starts 25.20s):
  // 27.06s (+1.86s) KICK-OFF!
  // 28.06s (+2.86s) HỘI ĐỒNG ĐẢO HOANG
  // 29.40s (+4.20s) KPI: DỪA · CỦI · KHẢO SÁT
  // 33.06s (+7.86s) THƯỞNG NƯỚC DỪA
  const kickoffFrame = Math.round(1.7 * fps);
  const councilFrame = Math.round(2.75 * fps);
  const kpiFrame = Math.round(4.1 * fps);
  const rewardFrame = Math.round(7.45 * fps);

  const kickoffSpring = spring({
    frame: Math.max(0, frame - kickoffFrame),
    fps,
    config: { damping: 9, stiffness: 280, mass: 0.65 },
  });
  const councilSpring = spring({
    frame: Math.max(0, frame - councilFrame),
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.7 },
  });
  const kpiSpring = spring({
    frame: Math.max(0, frame - kpiFrame),
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.7 },
  });
  const rewardSpring = spring({
    frame: Math.max(0, frame - rewardFrame),
    fps,
    config: { damping: 10, stiffness: 260, mass: 0.65 },
  });

  const sparkleRot = (frame * 3) % 360;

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
        <linearGradient id="ep02-ftu4-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff7ed" />
          <stop offset="56%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
      </defs>

      <SketchFilter id={filterId} boilSeed={boilSeed} roughness={1.7} />

      <rect x="0" y="-150" width="960" height="1150" fill="url(#ep02-ftu4-bg)" />

      {/* Beach sand floor */}
      <g filter={`url(#${filterId})`}>
        <path
          d="M -20 535 C 240 500, 700 500, 980 535 L 980 1000 L -20 1000 Z"
          fill="#fcd34d"
          stroke="#18181b"
          strokeWidth="6"
        />
      </g>

      {/* Top Nameplate */}
      <g transform={`translate(480, ${isVertical ? -22 : 66}) rotate(1.2)`}>
        <rect x="-360" y="-36" width="728" height="74" rx="18" fill="#18181b" />
        <rect
          x="-368"
          y="-44"
          width="728"
          height="74"
          rx="18"
          fill="#dc2626"
          stroke="#18181b"
          strokeWidth="7"
        />
        <text x="-4" y="8" textAnchor="middle" fill="#ffffff" fontSize="34" fontWeight="900">
          NGOẠI THƯƠNG · HỌP TRƯỚC ĐÃ
        </text>
      </g>

      {/* Bamboo Presentation Easel / Strategy Board (Right Side) */}
      <g filter={`url(#${filterId})`} transform={`translate(620, ${isVertical ? 335 : 370})`}>
        {/* Bamboo tripod legs */}
        <line x1="-155" y1="150" x2="-195" y2="275" stroke="#92400e" strokeWidth="12" strokeLinecap="round" />
        <line x1="155" y1="150" x2="195" y2="275" stroke="#92400e" strokeWidth="12" strokeLinecap="round" />
        <line x1="0" y1="150" x2="0" y2="265" stroke="#78350f" strokeWidth="10" strokeLinecap="round" />

        {/* Whiteboard surface */}
        <rect x="-240" y="-180" width="480" height="340" rx="22" fill="#18181b" transform="translate(8, 8)" />
        <rect x="-240" y="-180" width="480" height="340" rx="22" fill="#ffffff" stroke="#18181b" strokeWidth="8" />

        {/* KICK-OFF Stamp */}
        {frame >= kickoffFrame ? (
          <g
            transform={`translate(-105, -135) rotate(-5) scale(${interpolate(kickoffSpring, [0, 1], [1.9, 1])})`}
          >
            <rect x="-110" y="-30" width="220" height="58" rx="14" fill="#facc15" stroke="#18181b" strokeWidth="5.5" />
            <text x="0" y="9" textAnchor="middle" fill="#18181b" fontSize="30" fontWeight="900">
              🔥 KICK-OFF!
            </text>
          </g>
        ) : null}

        {/* HỘI ĐỒNG ĐẢO HOANG Header */}
        {frame >= councilFrame ? (
          <g transform={`translate(0, -48) scale(${councilSpring})`}>
            <rect x="-212" y="-34" width="424" height="62" rx="14" fill="#fee2e2" stroke="#dc2626" strokeWidth="4.5" />
            <text x="0" y="7" textAnchor="middle" fill="#b91c1c" fontSize="29" fontWeight="900">
              HỘI ĐỒNG ĐẢO HOANG
            </text>
          </g>
        ) : null}

        {/* KPI Checklist */}
        {frame >= kpiFrame ? (
          <g transform={`translate(0, 62) scale(${kpiSpring})`}>
            <rect x="-212" y="-66" width="424" height="136" rx="16" fill="#fffbeb" stroke="#18181b" strokeWidth="4.5" />
            <text x="-188" y="-32" fill="#dc2626" fontSize="23" fontWeight="900">
              KPI TEAM SINH TỒN:
            </text>
            <text x="-188" y="4" fill="#18181b" fontSize="24" fontWeight="800">
              ✅ 1. Kiếm dừa  ✅ 2. Nhặt củi
            </text>
            <text x="-188" y="42" fill="#18181b" fontSize="24" fontWeight="800">
              ✅ 3. Khảo sát địa hình
            </text>
          </g>
        ) : null}
      </g>

      {/* Left: Linh presenting with pointer stick */}
      <g
        filter={`url(#${filterId})`}
        transform={`translate(178, ${440 + bounceY}) scale(0.84)`}
      >
        <ellipse cx="0" cy="272" rx="115" ry="16" fill="rgba(120, 53, 15, 0.22)" stroke="none" />
        {/* High Ponytail */}
        <g transform={`translate(-48, -140) rotate(${ponytailWave})`}>
          <path
            d="M 0 0 C -54 -30, -96 16, -84 84 C -64 60, -44 66, -28 88 C -16 44, -8 18, 0 0 Z"
            fill="#18181b"
            stroke="#18181b"
            strokeWidth="6"
          />
          <ellipse cx="-6" cy="2" rx="12" ry="16" fill="#ef4444" stroke="#18181b" strokeWidth="4.5" />
        </g>

        {/* Legs */}
        <path d="M -28 190 L -42 268 M 28 190 L 46 268" fill="none" stroke="#18181b" strokeWidth="12" strokeLinecap="round" />

        {/* Red Blazer */}
        <path
          d="M -84 48 C -94 108, -90 165, -76 206 L 76 206 C 90 165, 94 108, 84 48 C 52 24, -52 24, -84 48 Z"
          fill="#dc2626"
          stroke="#18181b"
          strokeWidth="10"
          strokeLinejoin="round"
        />
        <path d="M -28 32 L 0 102 L 28 32 Z" fill="#ffffff" stroke="#18181b" strokeWidth="5.5" />
        <path d="M -30 34 L -48 80 L -12 96 L 0 110 L 12 96 L 48 80 L 30 34" fill="none" stroke="#18181b" strokeWidth="6" />
        <circle cx="40" cy="98" r="13" fill="#facc15" stroke="#18181b" strokeWidth="3.5" />
        <text x="40" y="102" textAnchor="middle" fill="#18181b" fontSize="10" fontWeight="900">FTU</text>

        {/* Left hand on hip */}
        <path d="M -84 82 C -124 112, -124 162, -82 178" fill="none" stroke="#18181b" strokeWidth="11" strokeLinecap="round" />
        {/* Right arm holding pointer stick toward board */}
        <path d="M 80 78 C 122 68, 152 46, 184 28" fill="none" stroke="#18181b" strokeWidth="11" strokeLinecap="round" />
        <line x1="184" y1="28" x2="275" y2="-28" stroke="#78350f" strokeWidth="8" strokeLinecap="round" />
        <circle cx="184" cy="28" r="12" fill="#ffffff" stroke="#18181b" strokeWidth="5.5" />

        {/* Head */}
        <path
          d="M 0 -150 C 70 -154, 96 -100, 90 -44 C 84 10, 48 34, -4 32 C -56 30, -92 4, -90 -52 C -88 -108, -54 -148, 0 -150 Z"
          fill="#ffffff"
          stroke="#18181b"
          strokeWidth="10"
        />
        <path
          d="M -80 -96 C -58 -150, 20 -164, 76 -114 C 40 -126, -12 -122, -62 -84 Z"
          fill="#18181b"
          stroke="#18181b"
          strokeWidth="5"
        />
        <circle cx="-22" cy="-66" r="7" fill="#18181b" />
        <circle cx="34" cy="-66" r="7" fill="#18181b" />
        <ellipse cx="6" cy="-16" rx="17" ry={mouthOpen} fill="#18181b" />
      </g>

      {/* Semicircle of Sitting FTU Teammates Listening & Taking Notes */}
      <g filter={`url(#${filterId})`}>
        {[
          { x: 255, y: 742, phase: 0.3 },
          { x: 385, y: 760, phase: 1.4 },
          { x: 525, y: 765, phase: 2.2 },
          { x: 665, y: 755, phase: 0.8 },
          { x: 795, y: 738, phase: 1.9 },
        ].map((member, i) => {
          const nod = Math.sin(frame * 0.25 + member.phase) * 3;
          return (
            <g key={i} transform={`translate(${member.x}, ${member.y + nod})`}>
              <ellipse cx="0" cy="48" rx="34" ry="9" fill="rgba(120,53,15,0.22)" stroke="none" />
              {/* Sitting red FTU shirt */}
              <path
                d="M -22 2 L 22 2 L 28 42 L -28 42 Z"
                fill="#dc2626"
                stroke="#18181b"
                strokeWidth="5"
                strokeLinejoin="round"
              />
              {/* Head */}
              <circle cx="0" cy="-22" r="20" fill="#ffffff" stroke="#18181b" strokeWidth="5.5" />
              {/* Raised enthusiastic hand on some members */}
              {i === 1 || i === 3 ? (
                <path
                  d={`M 20 8 L 36 ${-26 + Math.sin(frame * 0.35 + i) * 6}`}
                  stroke="#18181b"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
              ) : null}
            </g>
          );
        })}
      </g>

      {/* Sparkling Coconut Drink Reward Popup at End of Scene */}
      {frame >= rewardFrame ? (
        <g
          filter={`url(#${filterId})`}
          transform={`translate(660, ${isVertical ? 715 : 648}) scale(${interpolate(rewardSpring, [0, 1], [0.25, 1])})`}
        >
          {/* Rotating sparkle rays */}
          <g transform={`rotate(${sparkleRot})`} stroke="#f59e0b" strokeWidth="6" strokeLinecap="round">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1={Math.cos((deg * Math.PI) / 180) * 110}
                y1={Math.sin((deg * Math.PI) / 180) * 110}
                x2={Math.cos((deg * Math.PI) / 180) * 140}
                y2={Math.sin((deg * Math.PI) / 180) * 140}
              />
            ))}
          </g>
          {/* Reward card */}
          <rect x="-215" y="-82" width="430" height="164" rx="26" fill="#18181b" transform="translate(8, 8)" />
          <rect x="-215" y="-82" width="430" height="164" rx="26" fill="#fef9c3" stroke="#18181b" strokeWidth="7" />

          {/* Cute hand-drawn coconut with straw & cocktail umbrella */}
          <g transform="translate(-128, 12)">
            {/* Straw */}
            <path d="M 8 -32 L 24 -76 L 44 -72" fill="none" stroke="#ef4444" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            {/* Coconut shell */}
            <circle cx="0" cy="4" r="46" fill="#16a34a" stroke="#18181b" strokeWidth="6" />
            <ellipse cx="0" cy="-24" rx="26" ry="10" fill="#fefce8" stroke="#18181b" strokeWidth="4.5" />
            {/* Shine */}
            <path d="M -26 4 C -24 22, -12 32, -2 34" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="5" strokeLinecap="round" />
          </g>

          <text x="48" y="-14" textAnchor="middle" fill="#b45309" fontSize="24" fontWeight="900">
            🏆 THƯỞNG TOP KPI
          </text>
          <text x="48" y="34" textAnchor="middle" fill="#15803d" fontSize="38" fontWeight="900">
            NƯỚC DỪA!
          </text>
        </g>
      ) : null}
    </svg>
  );
};
