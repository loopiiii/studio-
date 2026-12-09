import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchFilter } from "../stickman/SketchFilter";
import { DISPLAY_FONT } from "../../lib/fonts";

type Night5StormIllustrationProps = {
  isVertical?: boolean;
};

export const Night5StormIllustration: React.FC<Night5StormIllustrationProps> = ({
  isVertical = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const boilSeed = Math.floor(frame / 3) % 3;
  const filterId = "sketch-ep02-night5-storm";

  // Synced to voiceover (Scene starts 42.90s):
  // 44.26s (+1.36s) "bão tới" -> lightning flash!
  // 45.04s (+2.14s) "Mái lá Ngoại Thương bay sạch trong 3 phút" -> roof rips off!
  // 47.06s (+4.16s) "Nhà Bách Khoa vẫn đứng vững, vì khoa Điện đã đo hướng gió từ ngày đầu" -> blue airflow shield!
  const stormHitFrame = Math.round(1.3 * fps);
  const roofBlowFrame = Math.round(2.05 * fps);
  const bkShieldFrame = Math.round(4.1 * fps);

  const isLightning =
    (frame >= stormHitFrame && frame <= stormHitFrame + 4) ||
    (frame >= roofBlowFrame + 6 && frame <= roofBlowFrame + 9) ||
    (frame >= bkShieldFrame + 14 && frame <= bkShieldFrame + 17);

  // FTU leaf roof flying away rapidly!
  const blowProgress = interpolate(frame, [roofBlowFrame, roofBlowFrame + 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const roofFlyX = blowProgress * 320;
  const roofFlyY = -blowProgress * 220;
  const roofSpin = blowProgress * 68;

  // BK aerodynamic wind-arrow shield pop-in
  const shieldPop = spring({
    frame: Math.max(0, frame - bkShieldFrame),
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.7 },
  });

  // Heavy slanted rain offset
  const rainOffset = (frame * 26) % 180;
  const windShift = (frame * 18) % 360;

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
        <linearGradient id="ep02-storm-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isLightning ? "#475569" : "#020617"} />
          <stop offset="65%" stopColor={isLightning ? "#334155" : "#0f172a"} />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
      </defs>

      <SketchFilter id={filterId} boilSeed={boilSeed} roughness={1.8} />

      {/* Dark Storm Sky */}
      <rect x="0" y="-150" width="960" height="1150" fill="url(#ep02-storm-sky)" />

      {/* Heavy Storm Clouds */}
      <g filter={`url(#${filterId})`} transform={isVertical ? "translate(0, -68)" : undefined}>
        <path
          d="M -20 110 C 30 45, 160 40, 220 90 C 290 35, 440 35, 510 86 C 590 30, 740 38, 810 88 C 880 50, 960 60, 990 110 L 990 -100 L -20 -100 Z"
          fill="#1e293b"
          stroke="#020617"
          strokeWidth="6"
        />
      </g>

      {/* Jagged Lightning Bolts on Thunder Beats */}
      {isLightning ? (
        <g filter={`url(#${filterId})`}>
          <path
            d="M 240 60 L 188 185 L 236 190 L 165 340 L 268 175 L 222 170 Z"
            fill="#fef08a"
            stroke="#facc15"
            strokeWidth="5"
          />
          <path
            d="M 755 55 L 708 170 L 752 175 L 690 300 L 785 160 L 742 155 Z"
            fill="#fef08a"
            stroke="#facc15"
            strokeWidth="5"
          />
        </g>
      ) : null}

      {/* Wet Muddy Storm Ground */}
      <g filter={`url(#${filterId})`}>
        <rect x="-10" y="610" width="980" height="390" fill="#334155" stroke="#020617" strokeWidth="6" />
      </g>

      {/* ==================== LEFT PANEL: BÁCH KHOA STANDING STRONG ==================== */}
      <g filter={`url(#${filterId})`}>
        <g transform="translate(232, 165)">
          <rect x="-148" y="-28" width="296" height="54" rx="14" fill="#2563eb" stroke="#18181b" strokeWidth="5.5" />
          <text x="0" y="9" textAnchor="middle" fill="#ffffff" fontSize="26" fontWeight="900">
            BK · ĐỨNG VỮNG ✓
          </text>
        </g>

        {/* Rock-solid BK Stilt House */}
        <g transform="translate(235, 455)">
          <line x1="-122" y1="68" x2="-122" y2="175" stroke="#78350f" strokeWidth="14" strokeLinecap="round" />
          <line x1="122" y1="68" x2="122" y2="175" stroke="#78350f" strokeWidth="14" strokeLinecap="round" />
          {/* Cross bracing */}
          <line x1="-120" y1="88" x2="120" y2="162" stroke="#92400e" strokeWidth="7" />
          <line x1="120" y1="88" x2="-120" y2="162" stroke="#92400e" strokeWidth="7" />
          <rect x="-136" y="-28" width="272" height="104" fill="#fef3c7" stroke="#18181b" strokeWidth="7" />
          {/* Warm window light inside */}
          <rect x="-82" y="2" width="54" height="44" rx="6" fill="#fde047" stroke="#18181b" strokeWidth="4.5" />
          <rect x="28" y="2" width="54" height="44" rx="6" fill="#fde047" stroke="#18181b" strokeWidth="4.5" />
          {/* Sturdy aerodynamic roof */}
          <path d="M -164 -22 L 0 -132 L 164 -22 Z" fill="#15803d" stroke="#18181b" strokeWidth="8" strokeLinejoin="round" />
        </g>

        {/* Aerodynamic Cyan Wind-Deflection Arrows (Khoa Điện measured wind!) */}
        {frame >= bkShieldFrame ? (
          <g transform={`scale(${shieldPop})`} style={{ transformOrigin: "235px 380px" }}>
            <path
              d="M 48 420 Q 130 315, 235 280 T 425 320"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="24 14"
              strokeDashoffset={-frame * 6}
            />
            <path d="M 405 304 L 430 320 L 404 334" fill="none" stroke="#38bdf8" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />

            <path
              d="M 48 365 Q 135 265, 240 232 T 425 272"
              fill="none"
              stroke="#7dd3fc"
              strokeWidth="6.5"
              strokeLinecap="round"
              strokeDasharray="20 14"
              strokeDashoffset={-frame * 7}
            />

            {/* Badge */}
            <g transform="translate(235, 725)">
              <rect x="-195" y="-36" width="390" height="72" rx="16" fill="#0ea5e9" stroke="#18181b" strokeWidth="6" />
              <text x="0" y="9" textAnchor="middle" fill="#ffffff" fontSize="24" fontWeight="900">
                ⚡ KHOA ĐIỆN ĐO HƯỚNG GIÓ!
              </text>
            </g>
          </g>
        ) : null}
      </g>

      {/* ==================== RIGHT PANEL: FTU ROOF BLOWN AWAY ==================== */}
      <g filter={`url(#${filterId})`}>
        <g transform="translate(728, 165)">
          <rect x="-152" y="-28" width="304" height="54" rx="14" fill="#dc2626" stroke="#18181b" strokeWidth="5.5" />
          <text x="0" y="9" textAnchor="middle" fill="#ffffff" fontSize="26" fontWeight="900">
            FTU · BAY SẠCH! 💨
          </text>
        </g>

        {/* Fragile FTU Bamboo Poles Shaking in Wind */}
        <g transform={`translate(715, 485)`}>
          <line
            x1="-102"
            y1="-20"
            x2={-114 + Math.sin(frame * 0.9) * 6}
            y2="145"
            stroke="#92400e"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <line
            x1="102"
            y1="-20"
            x2={114 + Math.sin(frame * 0.9) * 6}
            y2="145"
            stroke="#92400e"
            strokeWidth="10"
            strokeLinecap="round"
          />

          {/* 2 Shocked FTU Stickmen Holding Heads in Rain */}
          {[-42, 46].map((ox, i) => (
            <g key={i} transform={`translate(${ox}, 84)`}>
              <rect x="-18" y="4" width="36" height="44" rx="6" fill="#dc2626" stroke="#18181b" strokeWidth="4.5" />
              <circle cx="0" cy="-22" r="22" fill="#ffffff" stroke="#18181b" strokeWidth="5" />
              {/* Shocked wide eyes & screaming mouth */}
              <circle cx="-8" cy="-26" r="5" fill="#18181b" />
              <circle cx="8" cy="-26" r="5" fill="#18181b" />
              <ellipse cx="0" cy="-10" rx="8" ry="10" fill="#18181b" />
              {/* Arms waving up */}
              <path d="M -18 10 L -32 -28 M 18 10 L 32 -28" stroke="#18181b" strokeWidth="5" strokeLinecap="round" />
            </g>
          ))}

          {/* Palm-Leaf Roof Getting Ripped Off & Flying Away! */}
          <g
            transform={`translate(${roofFlyX}, ${roofFlyY}) rotate(${roofSpin})`}
            opacity={1 - blowProgress * 0.25}
          >
            <path
              d="M -138 -10 L 0 -86 L 138 -10 Z"
              fill="#4d7c0f"
              stroke="#18181b"
              strokeWidth="7"
              strokeLinejoin="round"
            />
            {/* Flying loose palm leaves */}
            <path d="M -80 -60 Q -40 -95, 10 -78" fill="none" stroke="#84cc16" strokeWidth="6" strokeLinecap="round" />
            <path d="M 30 -50 Q 80 -80, 128 -44" fill="none" stroke="#84cc16" strokeWidth="6" strokeLinecap="round" />
          </g>
        </g>

        {/* Flying Gale Wind Swirls across FTU side */}
        <g opacity="0.72" stroke="#cbd5e1" strokeWidth="5" fill="none" strokeLinecap="round">
          <path d={`M ${495 + (windShift % 120)} 360 Q ${580 + (windShift % 120)} 325, ${660 + (windShift % 120)} 355`} />
          <path d={`M ${525 + ((windShift + 140) % 140)} 440 Q ${620 + ((windShift + 140) % 140)} 405, ${710 + ((windShift + 140) % 140)} 435`} />
        </g>

        {frame >= roofBlowFrame ? (
          <g transform="translate(725, 725) rotate(2)">
            <rect x="-175" y="-36" width="350" height="72" rx="16" fill="#ef4444" stroke="#18181b" strokeWidth="6" />
            <text x="0" y="9" textAnchor="middle" fill="#ffffff" fontSize="27" fontWeight="900">
              🌪️ BAY TRONG 3 PHÚT!
            </text>
          </g>
        ) : null}
      </g>

      {/* Center Split Line */}
      <line x1="480" y1="88" x2="480" y2="960" stroke="#020617" strokeWidth="10" />
      <line x1="480" y1="88" x2="480" y2="960" stroke="#94a3b8" strokeWidth="3.5" strokeDasharray="14 14" />

      {/* Slanted Driving Rain Overlay across the entire panel */}
      <g stroke="rgba(186, 230, 253, 0.48)" strokeWidth="3.5" strokeLinecap="round">
        {Array.from({ length: 28 }).map((_, i) => {
          const rx = ((i * 68 + rainOffset * 1.4) % 1120) - 80;
          const ry = ((i * 97 + rainOffset * 2.2) % 1080) - 140;
          return <line key={i} x1={rx} y1={ry} x2={rx - 28} y2={ry + 62} />;
        })}
      </g>

      {/* Top Center Banner */}
      <g transform={`translate(480, ${isVertical ? -22 : 52}) rotate(-1.5)`}>
        <rect x="-276" y="-36" width="560" height="74" rx="18" fill="#18181b" />
        <rect x="-284" y="-44" width="560" height="74" rx="18" fill="#facc15" stroke="#18181b" strokeWidth="7" />
        <text x="-4" y="8" textAnchor="middle" fill="#18181b" fontSize="36" fontWeight="900">
          ⛈️ ĐÊM THỨ 5 · BÃO TỚI!
        </text>
      </g>
    </svg>
  );
};
