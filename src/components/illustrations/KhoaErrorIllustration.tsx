import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchFilter } from "../stickman/SketchFilter";
import { DISPLAY_FONT } from "../../lib/fonts";

type KhoaErrorIllustrationProps = {
  isVertical?: boolean;
};

export const KhoaErrorIllustration: React.FC<KhoaErrorIllustrationProps> = ({
  isVertical = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const boilSeed = Math.floor(frame / 3) % 3;
  const filterId = "sketch-ep02-khoa-error";

  // Synced to voiceover (Scene starts 58.30s):
  // 58.64s (+0.34s) "Nhưng khoan gáy."
  // 59.82s (+1.52s) "Tập sau, Khoa lần đầu tiên gặp chuyện mà công thức cũng bó tay."
  const errorTriggerFrame = Math.round(1.5 * fps);
  const isError = frame >= errorTriggerFrame;
  const errLocal = Math.max(0, frame - errorTriggerFrame);

  // Subtle digital glitch jitter on ERROR
  const glitchTick = isError && (errLocal % 11 === 0 || errLocal % 11 === 1 || errLocal % 17 === 0);
  const glitchOffsetX = glitchTick ? (errLocal % 2 === 0 ? 14 : -14) : 0;
  const redFlash = isError ? (Math.floor(errLocal / 5) % 2 === 0 ? 1 : 0.55) : 0;

  // Big anime/comic sweat drop dripping down Khoa's temple
  const sweatDropY = interpolate(frame, [10, 120], [-108, -22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const trembleX = isError ? Math.sin(frame * 1.9) * 3.5 : 0;

  // Error banner pop
  const errSpring = spring({
    frame: errLocal,
    fps,
    config: { damping: 9, stiffness: 300, mass: 0.6 },
  });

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
        <radialGradient id="ep02-err-bg" cx="50%" cy="50%" r="70%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#020617" />
        </radialGradient>
      </defs>

      <SketchFilter id={filterId} boilSeed={boilSeed} roughness={1.8} />

      {/* Dramatic Suspense Background */}
      <rect x="0" y="-150" width="960" height="1150" fill="url(#ep02-err-bg)" />

      {/* Pulsing Crimson Alarm Vignette when ERROR hits */}
      {isError ? (
        <rect
          x="0"
          y="-150"
          width="960"
          height="1150"
          fill="rgba(220, 38, 38, 0.24)"
          opacity={redFlash}
        />
      ) : null}

      {/* Dramatic Tension Speed Lines */}
      <g opacity="0.22" stroke={isError ? "#ef4444" : "#38bdf8"} strokeWidth="5" strokeLinecap="round">
        {[0, 18, 36, 54, 72, 90, 108, 126, 144, 162, 180, 198, 216, 234, 252, 270, 288, 306, 324, 342].map(
          (deg) => (
            <line
              key={deg}
              x1={480 + Math.cos((deg * Math.PI) / 180) * 260}
              y1={400 + Math.sin((deg * Math.PI) / 180) * 260}
              x2={480 + Math.cos((deg * Math.PI) / 180) * 580}
              y2={400 + Math.sin((deg * Math.PI) / 180) * 580}
            />
          )
        )}
      </g>

      {/* Top Teaser Banner */}
      <g transform={`translate(480, ${isVertical ? -22 : 58}) rotate(-1.2)`}>
        <rect x="-346" y="-34" width="700" height="72" rx="18" fill="#09090b" />
        <rect
          x="-354"
          y="-42"
          width="700"
          height="72"
          rx="18"
          fill={isError ? "#dc2626" : "#facc15"}
          stroke="#18181b"
          strokeWidth="7"
        />
        <text
          x="-4"
          y="9"
          textAnchor="middle"
          fill={isError ? "#ffffff" : "#18181b"}
          fontSize="34"
          fontWeight="900"
        >
          {isError ? "⚠️ TẬP SAU: CÔNG THỨC BÓ TAY!" : "⚠️ NHƯNG KHOAN GÁY..."}
        </text>
      </g>

      {/* Close-up of Khoa sweating & stunned */}
      <g filter={`url(#${filterId})`} transform={`translate(${480 + trembleX}, 355)`}>
        {/* Blue BK Shoulders / Collar */}
        <path
          d="M -178 96 C -196 175, -196 260, -182 340 L 182 340 C 196 260, 196 175, 178 96 C 118 52, -118 52, -178 96 Z"
          fill="#2563eb"
          stroke="#18181b"
          strokeWidth="11"
          strokeLinejoin="round"
        />
        <path d="M -52 68 L 0 120 L 52 68" fill="#ffffff" stroke="#18181b" strokeWidth="7" />

        {/* Big Close-up Head */}
        <path
          d="M 0 -214 C 112 -218, 152 -140, 142 -58 C 132 24, 76 58, -4 56 C -88 54, -144 12, -142 -68 C -140 -152, -86 -210, 0 -214 Z"
          fill="#ffffff"
          stroke="#18181b"
          strokeWidth="12"
        />
        {/* Spiky Hair */}
        <path
          d="M -56 -206 C -32 -242, 4 -238, 22 -210 C 44 -240, 74 -226, 78 -194"
          fill="none"
          stroke="#18181b"
          strokeWidth="10"
          strokeLinecap="round"
        />

        {/* Square Glasses reflecting red ERROR glow */}
        <rect
          x="-104"
          y="-134"
          width="86"
          height="68"
          rx="10"
          fill={isError ? "rgba(254, 202, 202, 0.9)" : "rgba(224, 242, 254, 0.9)"}
          stroke="#18181b"
          strokeWidth="9"
        />
        <rect
          x="18"
          y="-134"
          width="86"
          height="68"
          rx="10"
          fill={isError ? "rgba(254, 202, 202, 0.9)" : "rgba(224, 242, 254, 0.9)"}
          stroke="#18181b"
          strokeWidth="9"
        />
        <line x1="-18" y1="-102" x2="18" y2="-102" stroke="#18181b" strokeWidth="9" />

        {/* Tiny Shrunken Shocked Pupils staring down at Casio */}
        <circle cx="-60" cy="-92" r="6" fill="#18181b" />
        <circle cx="60" cy="-92" r="6" fill="#18181b" />

        {/* Worried slanted eyebrows */}
        <path d="M -98 -144 L -32 -162" stroke="#18181b" strokeWidth="8" strokeLinecap="round" />
        <path d="M 32 -162 L 98 -144" stroke="#18181b" strokeWidth="8" strokeLinecap="round" />

        {/* Wobbly tense mouth */}
        <path
          d="M -34 -8 Q -18 -20, 0 -8 T 34 -8"
          fill="none"
          stroke="#18181b"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Giant Comic Blue Sweat Drop running down temple! */}
        <g transform={`translate(114, ${sweatDropY})`}>
          <path
            d="M 0 -34 C 16 -6, 22 14, 0 22 C -22 14, -16 -6, 0 -34 Z"
            fill="#38bdf8"
            stroke="#18181b"
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          <ellipse cx="-5" cy="4" rx="3.5" ry="7" fill="#ffffff" />
        </g>
      </g>

      {/* FOREGROUND HERO PROP: Giant Casio fx-580 Flashing Crimson ERROR + Glitch! */}
      <g
        filter={`url(#${filterId})`}
        transform={`translate(${480 + glitchOffsetX}, ${isVertical ? 690 : 645}) scale(${isError ? interpolate(errSpring, [0, 1], [1.18, 1]) : 1})`}
      >
        {/* Glitch cyan/red ghost layers on glitch frames */}
        {glitchTick ? (
          <>
            <rect x="-276" y="-128" width="552" height="260" rx="28" fill="rgba(56, 189, 248, 0.45)" transform="translate(-14, -6)" />
            <rect x="-276" y="-128" width="552" height="260" rx="28" fill="rgba(239, 68, 68, 0.55)" transform="translate(14, 6)" />
          </>
        ) : null}

        {/* Casio Body */}
        <rect x="-276" y="-128" width="552" height="260" rx="28" fill="#09090b" transform="translate(10, 10)" />
        <rect x="-276" y="-128" width="552" height="260" rx="28" fill="#27272a" stroke="#18181b" strokeWidth="9" />
        <text x="-240" y="-88" fill="#e4e4e7" fontSize="24" fontWeight="900" letterSpacing="2">
          CASIO
        </text>
        <text x="135" y="-88" fill="#38bdf8" fontSize="22" fontWeight="800">
          fx-580VN X
        </text>

        {/* Giant LCD Screen */}
        <rect
          x="-244"
          y="-68"
          width="488"
          height="168"
          rx="16"
          fill={isError ? (redFlash > 0.7 ? "#ef4444" : "#991b1b") : "#bef264"}
          stroke="#18181b"
          strokeWidth="6.5"
        />

        {/* Screen Text */}
        {isError ? (
          <>
            <text
              x="0"
              y="26"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="94"
              fontWeight="900"
              letterSpacing="6"
            >
              ERROR
            </text>
            <text
              x="0"
              y="76"
              textAnchor="middle"
              fill="#fef08a"
              fontSize="26"
              fontWeight="900"
              letterSpacing="2"
            >
              SYNTAX / MATH BÓ TAY!!
            </text>
          </>
        ) : (
          <text x="0" y="34" textAnchor="middle" fill="#18181b" fontSize="54" fontWeight="900">
            CALCULATING...
          </text>
        )}

        {/* Horizontal glitch tear bars across LCD */}
        {glitchTick ? (
          <>
            <rect x="-244" y="-12" width="488" height="14" fill="#ffffff" opacity="0.6" />
            <rect x="-244" y="42" width="320" height="10" fill="#38bdf8" opacity="0.7" />
          </>
        ) : null}
      </g>
    </svg>
  );
};
