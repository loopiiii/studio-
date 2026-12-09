import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchFilter } from "../stickman/SketchFilter";
import { DISPLAY_FONT } from "../../lib/fonts";

type Week1ScoreIllustrationProps = {
  isVertical?: boolean;
};

export const Week1ScoreIllustration: React.FC<Week1ScoreIllustrationProps> = ({
  isVertical = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const boilSeed = Math.floor(frame / 4) % 3;
  const filterId = "sketch-ep02-week1-score";

  // Synced to voiceover (Scene starts 54.60s):
  // 55.04s (+0.44s) "Hết tuần 1."
  // 56.08s (+1.48s) "Bách Khoa còn 10." -> BK pulse!
  // 57.28s (+2.68s) "Ngoại Thương còn 9." -> FTU drops 10 -> 9 + red stamp!
  const bkBeatFrame = Math.round(1.45 * fps);
  const ftuDropFrame = Math.round(2.55 * fps);

  const boardEnter = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.75 },
  });

  const bkPulse = spring({
    frame: Math.max(0, frame - bkBeatFrame),
    fps,
    config: { damping: 10, stiffness: 260, mass: 0.6 },
  });
  const bkScale = frame >= bkBeatFrame ? 1 + (1 - bkPulse) * 0.14 : 1;

  const isDropped = frame >= ftuDropFrame;
  const dropSpring = spring({
    frame: Math.max(0, frame - ftuDropFrame),
    fps,
    config: { damping: 8, stiffness: 320, mass: 0.65 },
  });
  const stampScale = isDropped ? interpolate(dropSpring, [0, 1], [2.4, 1]) : 0;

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
        <pattern id="ep02-score-dots" width="32" height="32" patternUnits="userSpaceOnUse">
          <circle cx="16" cy="16" r="3" fill="rgba(250, 204, 21, 0.14)" />
        </pattern>
      </defs>

      <SketchFilter id={filterId} boilSeed={boilSeed} roughness={1.5} />

      {/* Dramatic Dark Scoreboard Arena Background */}
      <rect x="0" y="-150" width="960" height="1150" fill="#18181b" />
      <rect x="0" y="-150" width="960" height="1150" fill="url(#ep02-score-dots)" />

      {/* Golden Top Spotlight Beams */}
      <polygon points="180,-150 420,960 60,960" fill="rgba(59, 130, 246, 0.12)" />
      <polygon points="780,-150 900,960 540,960" fill="rgba(239, 68, 68, 0.12)" />

      {/* Main Giant Electronic Scoreboard Frame */}
      <g
        filter={`url(#${filterId})`}
        transform={`translate(480, 420) scale(${interpolate(boardEnter, [0, 1], [0.75, 1])})`}
      >
        {/* Outer metallic comic board */}
        <rect x="-428" y="-338" width="856" height="676" rx="34" fill="#09090b" transform="translate(12, 12)" />
        <rect x="-428" y="-338" width="856" height="676" rx="34" fill="#27272a" stroke="#facc15" strokeWidth="9" />

        {/* Header Strip: HẾT TUẦN 1 */}
        <rect x="-240" y="-382" width="480" height="92" rx="22" fill="#facc15" stroke="#18181b" strokeWidth="8" />
        <text x="0" y="-320" textAnchor="middle" fill="#18181b" fontSize="54" fontWeight="900" letterSpacing="2">
          HẾT TUẦN 1
        </text>

        {/* Sub-label */}
        <text x="0" y="-235" textAnchor="middle" fill="#a1a1aa" fontSize="26" fontWeight="800" letterSpacing="3">
          SỐ SINH VIÊN CÒN LẠI TRÊN ĐẢO
        </text>

        {/* ==================== LEFT SCORE CARD: BÁCH KHOA ==================== */}
        <g transform={`translate(-202, 24) scale(${bkScale})`}>
          <rect x="-180" y="-225" width="360" height="445" rx="26" fill="#0f172a" stroke="#3b82f6" strokeWidth="7" />
          {/* Team Pill */}
          <rect x="-148" y="-196" width="296" height="64" rx="16" fill="#2563eb" stroke="#18181b" strokeWidth="5" />
          <text x="0" y="-154" textAnchor="middle" fill="#ffffff" fontSize="34" fontWeight="900">
            BÁCH KHOA
          </text>

          {/* LED Digit Box */}
          <rect x="-140" y="-106" width="280" height="218" rx="20" fill="#020617" stroke="#1e40af" strokeWidth="5" />
          <text x="0" y="58" textAnchor="middle" fill="#60a5fa" fontSize="178" fontWeight="900">
            10
          </text>

          {/* Status Footer */}
          <rect x="-132" y="136" width="264" height="56" rx="14" fill="#16a34a" stroke="#18181b" strokeWidth="4.5" />
          <text x="0" y="173" textAnchor="middle" fill="#ffffff" fontSize="26" fontWeight="900">
            ✓ NGUYÊN VẸN
          </text>
        </g>

        {/* Center VS Divider */}
        <circle cx="0" cy="24" r="36" fill="#facc15" stroke="#18181b" strokeWidth="6" />
        <text x="0" y="36" textAnchor="middle" fill="#18181b" fontSize="30" fontWeight="900">
          VS
        </text>

        {/* ==================== RIGHT SCORE CARD: NGOẠI THƯƠNG ==================== */}
        <g transform="translate(202, 24)">
          <rect x="-180" y="-225" width="360" height="445" rx="26" fill="#1c1917" stroke="#ef4444" strokeWidth="7" />
          {/* Team Pill */}
          <rect x="-148" y="-196" width="296" height="64" rx="16" fill="#dc2626" stroke="#18181b" strokeWidth="5" />
          <text x="0" y="-154" textAnchor="middle" fill="#ffffff" fontSize="32" fontWeight="900">
            NGOẠI THƯƠNG
          </text>

          {/* LED Digit Box */}
          <rect x="-140" y="-106" width="280" height="218" rx="20" fill="#09090b" stroke="#991b1b" strokeWidth="5" />
          <text
            x="0"
            y="58"
            textAnchor="middle"
            fill={isDropped ? "#ef4444" : "#fca5a5"}
            fontSize="178"
            fontWeight="900"
          >
            {isDropped ? "9" : "10"}
          </text>

          {/* Status Footer */}
          <rect
            x="-132"
            y="136"
            width="264"
            height="56"
            rx="14"
            fill={isDropped ? "#dc2626" : "#52525b"}
            stroke="#18181b"
            strokeWidth="4.5"
          />
          <text x="0" y="173" textAnchor="middle" fill="#ffffff" fontSize="25" fontWeight="900">
            {isDropped ? "▼ RỚT 1 NGƯỜI!" : "ĐANG CẬP NHẬT..."}
          </text>

          {/* Red Slam Stamp "-1 LOẠI!" when dropping to 9 */}
          {isDropped ? (
            <g transform={`translate(76, -82) rotate(14) scale(${stampScale})`}>
              <rect x="-92" y="-34" width="184" height="68" rx="14" fill="#ef4444" stroke="#ffffff" strokeWidth="5" />
              <text x="0" y="10" textAnchor="middle" fill="#ffffff" fontSize="32" fontWeight="900">
                -1 LOẠI!
              </text>
            </g>
          ) : null}
        </g>
      </g>
    </svg>
  );
};
