import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchFilter } from "../stickman/SketchFilter";
import { DISPLAY_FONT } from "../../lib/fonts";

const CASIO_DISPLAYS = [
  "∫ x² dx =",
  "Δ = b²-4ac",
  "E = m·c²",
  "π = 3.1415",
  "P = 99.9%",
  "sin²+cos²=1",
];

const FLOATING_FORMULAS = [
  { text: "∑ F = m·a", x: 145, y: 240, rot: -8, delay: 4, color: "#1d4ed8" },
  { text: "∫ f(x) dx", x: 785, y: 225, rot: 7, delay: 9, color: "#0369a1" },
  { text: "Δ = b² - 4ac", x: 160, y: 455, rot: -5, delay: 14, color: "#4338ca" },
  { text: "v = v₀ + a·t", x: 790, y: 410, rot: 6, delay: 18, color: "#1d4ed8" },
  { text: "lim x → ∞", x: 165, y: 645, rot: 5, delay: 22, color: "#0284c7" },
  { text: "P(A|B) = ?", x: 790, y: 615, rot: -6, delay: 26, color: "#1e40af" },
];

type KhoaCasioIllustrationProps = {
  isVertical?: boolean;
};

export const KhoaCasioIllustration: React.FC<KhoaCasioIllustrationProps> = ({
  isVertical = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const boilSeed = Math.floor(frame / 4) % 3;
  const filterId = "sketch-ep02-khoa-casio";

  // Smooth zoom-in entrance
  const enterSpring = spring({
    frame,
    fps,
    config: { damping: 13, stiffness: 190, mass: 0.8 },
  });
  const charScale = interpolate(enterSpring, [0, 1], [0.78, 1]);
  const charY = interpolate(enterSpring, [0, 1], [70, 0]);

  // Lively talking bounce & finger tapping Casio
  const bounceY = Math.abs(Math.sin(frame * 0.32)) * -7;
  const mouthOpen = Math.abs(Math.sin(frame * 0.48)) * 10 + 4;
  const tapMotion = Math.sin(frame * 0.65) * 8;
  const isTapping = Math.sin(frame * 0.65) > 0.45;

  // Rapidly cycling Casio LCD screen
  const screenText = CASIO_DISPLAYS[Math.floor(frame / 9) % CASIO_DISPLAYS.length];
  const cursorBlink = Math.floor(frame / 5) % 2 === 0;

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
        {/* Blueprint engineering graph-paper grid */}
        <pattern id="ep02-bk-grid" width="44" height="44" patternUnits="userSpaceOnUse">
          <path
            d="M 44 0 L 0 0 0 44"
            fill="none"
            stroke="rgba(37, 99, 235, 0.14)"
            strokeWidth="2"
          />
        </pattern>
      </defs>

      <SketchFilter id={filterId} boilSeed={boilSeed} roughness={1.8} />

      {/* Background: Crisp engineering blueprint paper */}
      <rect x="0" y="-150" width="960" height="1150" fill="#eff6ff" />
      <rect x="0" y="-150" width="960" height="1150" fill="url(#ep02-bk-grid)" />

      {/* Subtle comic speed burst behind Khoa */}
      <g opacity="0.16" stroke="#2563eb" strokeWidth="6" strokeLinecap="round">
        {[0, 20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240, 260, 280, 300, 320, 340].map(
          (deg) => (
            <line
              key={deg}
              x1={480 + Math.cos((deg * Math.PI) / 180) * 230}
              y1={460 + Math.sin((deg * Math.PI) / 180) * 230}
              x2={480 + Math.cos((deg * Math.PI) / 180) * 460}
              y2={460 + Math.sin((deg * Math.PI) / 180) * 460}
            />
          )
        )}
      </g>

      {/* Top Comic Nameplate: KHOA · BÁCH KHOA */}
      <g transform={`translate(480, ${isVertical ? 14 : 82}) rotate(-1.5)`}>
        <rect x="-228" y="-36" width="464" height="76" rx="18" fill="#18181b" />
        <rect
          x="-236"
          y="-44"
          width="464"
          height="76"
          rx="18"
          fill="#2563eb"
          stroke="#18181b"
          strokeWidth="7"
        />
        <text x="-4" y="10" textAnchor="middle" fill="#ffffff" fontSize="38" fontWeight="900">
          KHOA · BÁCH KHOA
        </text>
      </g>

      {/* Floating Animated Math Formulas */}
      {FLOATING_FORMULAS.map((item, idx) => {
        const fSpring = spring({
          frame: Math.max(0, frame - item.delay),
          fps,
          config: { damping: 12, stiffness: 220, mass: 0.7 },
        });
        const bob = Math.sin(frame * 0.14 + idx * 1.4) * 10;
        const opacity = interpolate(frame, [item.delay, item.delay + 6], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        return (
          <g
            key={item.text}
            transform={`translate(${item.x}, ${item.y + bob}) rotate(${item.rot}) scale(${fSpring})`}
            opacity={opacity}
            filter={`url(#${filterId})`}
          >
            <rect
              x="-96"
              y="-30"
              width="192"
              height="58"
              rx="14"
              fill="#ffffff"
              stroke="#18181b"
              strokeWidth="4.5"
            />
            <text
              x="0"
              y="10"
              textAnchor="middle"
              fill={item.color}
              fontSize="27"
              fontWeight="900"
            >
              {item.text}
            </text>
          </g>
        );
      })}

      {/* Main Character: KHOA (Zoomed-in portrait + Casio calculator) */}
      <g
        filter={`url(#${filterId})`}
        transform={`translate(480, ${495 + charY + bounceY}) scale(${charScale})`}
      >
        {/* Ground shadow */}
        <ellipse cx="0" cy="300" rx="165" ry="20" fill="rgba(24,24,27,0.14)" stroke="none" />

        {/* Blue BK Polo / T-Shirt Torso */}
        <path
          d="M -112 72 C -126 140, -122 230, -104 300 L 104 300 C 122 230, 126 140, 112 72 C 74 42, -74 42, -112 72 Z"
          fill="#2563eb"
          stroke="#18181b"
          strokeWidth="10"
          strokeLinejoin="round"
        />
        {/* White collar accent */}
        <path
          d="M -38 52 L 0 92 L 38 52"
          fill="#ffffff"
          stroke="#18181b"
          strokeWidth="7"
          strokeLinejoin="round"
        />
        {/* BK chest badge */}
        <rect
          x="18"
          y="108"
          width="66"
          height="42"
          rx="10"
          fill="#ffffff"
          stroke="#18181b"
          strokeWidth="5"
        />
        <text x="51" y="139" textAnchor="middle" fill="#1d4ed8" fontSize="28" fontWeight="900">
          BK
        </text>

        {/* Neck */}
        <line x1="0" y1="34" x2="0" y2="62" stroke="#18181b" strokeWidth="14" strokeLinecap="round" />

        {/* Head */}
        <path
          d="M 0 -172 C 88 -176, 120 -114, 112 -48 C 104 18, 60 44, -4 42 C -70 40, -114 8, -112 -58 C -110 -126, -68 -170, 0 -172 Z"
          fill="#ffffff"
          stroke="#18181b"
          strokeWidth="11"
        />

        {/* Spiky neat hair tuft */}
        <path
          d="M -46 -166 C -26 -196, 2 -192, 16 -170 C 32 -194, 58 -184, 62 -158"
          fill="none"
          stroke="#18181b"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Square Nerd Glasses */}
        <g>
          {/* Left square lens */}
          <rect
            x="-78"
            y="-108"
            width="64"
            height="52"
            rx="8"
            fill="rgba(224, 242, 254, 0.85)"
            stroke="#18181b"
            strokeWidth="8"
          />
          {/* Right square lens */}
          <rect
            x="14"
            y="-108"
            width="64"
            height="52"
            rx="8"
            fill="rgba(224, 242, 254, 0.85)"
            stroke="#18181b"
            strokeWidth="8"
          />
          {/* Bridge & temples */}
          <line x1="-14" y1="-84" x2="14" y2="-84" stroke="#18181b" strokeWidth="8" />
          <line x1="-108" y1="-88" x2="-78" y2="-88" stroke="#18181b" strokeWidth="7" />
          <line x1="78" y1="-88" x2="108" y2="-88" stroke="#18181b" strokeWidth="7" />

          {/* Confident pupils */}
          <circle cx="-44" cy="-82" r="7" fill="#18181b" />
          <circle cx="48" cy="-82" r="7" fill="#18181b" />

          {/* Lens reflection shine */}
          <line x1="-66" y1="-98" x2="-54" y2="-88" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
          <line x1="26" y1="-98" x2="38" y2="-88" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
        </g>

        {/* Confident eyebrows */}
        <path d="M -74 -126 L -22 -120" stroke="#18181b" strokeWidth="7" strokeLinecap="round" />
        <path d="M 22 -120 L 74 -126" stroke="#18181b" strokeWidth="7" strokeLinecap="round" />

        {/* Animated talking mouth */}
        <ellipse
          cx="2"
          cy="-12"
          rx="22"
          ry={mouthOpen}
          fill="#18181b"
          stroke="#18181b"
          strokeWidth="5"
        />

        {/* Left Arm holding Casio fx-580VN X Calculator */}
        <path
          d="M -110 120 C -162 155, -160 222, -110 232"
          fill="none"
          stroke="#18181b"
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* CASIO FX-580 CALCULATOR (Big, iconic, readable!) */}
        <g transform="translate(-105, 195) rotate(-8)">
          {/* Calculator body */}
          <rect
            x="-74"
            y="-92"
            width="154"
            height="198"
            rx="18"
            fill="#27272a"
            stroke="#18181b"
            strokeWidth="8"
          />
          {/* Top label CASIO */}
          <text x="-48" y="-66" fill="#e4e4e7" fontSize="16" fontWeight="900" letterSpacing="1">
            CASIO
          </text>
          <text x="20" y="-66" fill="#38bdf8" fontSize="13" fontWeight="800">
            fx-580
          </text>

          {/* Glowing LCD Screen */}
          <rect
            x="-58"
            y="-54"
            width="122"
            height="48"
            rx="7"
            fill={cursorBlink ? "#d9f99d" : "#bef264"}
            stroke="#18181b"
            strokeWidth="4.5"
          />
          <text
            x="3"
            y="-22"
            textAnchor="middle"
            fill="#18181b"
            fontSize="19"
            fontWeight="900"
          >
            {screenText}
          </text>

          {/* Scientific keypad buttons */}
          {[0, 1, 2, 3].map((row) =>
            [0, 1, 2, 3].map((col) => {
              const bx = -52 + col * 29;
              const by = 12 + row * 22;
              const isAccent = row === 3 && col === 3;
              const isDel = row === 1 && col >= 2;
              return (
                <rect
                  key={`${row}-${col}`}
                  x={bx}
                  y={by}
                  width="22"
                  height="15"
                  rx="4"
                  fill={isAccent ? "#facc15" : isDel ? "#f97316" : "#52525b"}
                  stroke="#18181b"
                  strokeWidth="2.5"
                />
              );
            })
          )}
        </g>

        {/* Right Arm tapping Casio buttons */}
        <g transform={`translate(0, ${tapMotion})`}>
          <path
            d="M 110 120 C 145 190, 82 238, -22 246"
            fill="none"
            stroke="#18181b"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <circle cx="-26" cy="246" r="14" fill="#ffffff" stroke="#18181b" strokeWidth="6" />
        </g>

        {/* Little comic "TÍP!" tap spark when finger hits calculator */}
        {isTapping ? (
          <g transform="translate(-26, 212)">
            <path
              d="M 0 -22 L 0 -36 M -18 -14 L -30 -24 M 18 -14 L 30 -24"
              stroke="#facc15"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </g>
        ) : null}
      </g>
    </svg>
  );
};
