import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AlertTriangle,
  Brain,
  DollarSign,
  Flame,
  Skull,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import type { PopupIconName, StoryboardPopup } from "../types/storyboard";
import { DISPLAY_FONT } from "../lib/fonts";

type ScenePopupProps = {
  popup: StoryboardPopup;
  isVertical: boolean;
};

const renderIcon = (name?: PopupIconName, size = 40, color = "#18181b") => {
  const props = { size, strokeWidth: 2.8, color };
  switch (name) {
    case "flame":
      return <Flame {...props} />;
    case "zap":
      return <Zap {...props} />;
    case "alert":
      return <AlertTriangle {...props} />;
    case "sparkles":
      return <Sparkles {...props} />;
    case "trophy":
      return <Trophy {...props} />;
    case "skull":
      return <Skull {...props} />;
    case "dollar":
      return <DollarSign {...props} />;
    case "brain":
      return <Brain {...props} />;
    default:
      return null;
  }
};

export const ScenePopup: React.FC<ScenePopupProps> = ({ popup, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const delayFrames = Math.round((popup.startSec ?? 0.12) * fps);
  const localFrame = frame - delayFrames;
  if (localFrame < 0) return null;

  const popSpring = spring({
    frame: localFrame,
    fps,
    config:
      popup.style === "stamp"
        ? { damping: 9, stiffness: 300, mass: 0.65 }
        : { damping: 12, stiffness: 210, mass: 0.75 },
  });

  const scale =
    popup.style === "stamp"
      ? interpolate(popSpring, [0, 1], [2.1, 1])
      : interpolate(popSpring, [0, 1], [0.4, 1]);

  const opacity = interpolate(localFrame, [0, 4], [0, 1], {
    extrapolateRight: "clamp",
  });

  const accent = popup.accentColor ?? "#facc15";
  const tilt = popup.style === "stamp" ? -4 : popup.style === "speech-bubble" ? 1.5 : -1.5;

  return (
    <div
      style={{
        fontFamily: DISPLAY_FONT,
        opacity,
        transform: `scale(${scale}) rotate(${tilt}deg)`,
        transformOrigin: "center center",
        maxWidth: isVertical ? 820 : 720,
        width: "100%",
      }}
    >
      <div
        style={{
          position: "relative",
          backgroundColor: popup.style === "stamp" ? accent : "#ffffff",
          border: "7px solid #18181b",
          borderRadius: popup.style === "speech-bubble" ? 36 : 24,
          padding: isVertical ? "24px 30px" : "30px 38px",
          boxShadow: "12px 12px 0px #18181b",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {popup.badge ? (
          <div
            style={{
              alignSelf: "flex-start",
              backgroundColor: popup.style === "stamp" ? "#18181b" : accent,
              color: popup.style === "stamp" ? "#ffffff" : "#18181b",
              border: "4px solid #18181b",
              borderRadius: 999,
              padding: "6px 18px",
              fontSize: isVertical ? 26 : 24,
              fontWeight: 900,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
            }}
          >
            {popup.badge}
          </div>
        ) : null}

        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {popup.icon ? (
            <div
              style={{
                width: isVertical ? 70 : 68,
                height: isVertical ? 70 : 68,
                borderRadius: 18,
                backgroundColor: popup.style === "stamp" ? "#ffffff" : accent,
                border: "5px solid #18181b",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {renderIcon(popup.icon, isVertical ? 38 : 36, "#18181b")}
            </div>
          ) : null}

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {popup.title ? (
              <div
                style={{
                  fontSize: isVertical ? 52 : 48,
                  fontWeight: 900,
                  lineHeight: 1.12,
                  color: "#18181b",
                  letterSpacing: "-0.02em",
                }}
              >
                {popup.title}
              </div>
            ) : null}

            {popup.subtitle ? (
              <div
                style={{
                  fontSize: isVertical ? 30 : 28,
                  fontWeight: 700,
                  lineHeight: 1.3,
                  color: "#3f3f46",
                }}
              >
                {popup.subtitle}
              </div>
            ) : null}
          </div>
        </div>

        {popup.image ? (
          <div
            style={{
              marginTop: 8,
              borderRadius: 16,
              overflow: "hidden",
              border: "5px solid #18181b",
              maxHeight: isVertical ? 320 : 280,
              display: "flex",
              justifyContent: "center",
              backgroundColor: "#f4f4f5",
            }}
          >
            <Img
              src={staticFile(popup.image)}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          </div>
        ) : null}

        {/* Comic speech bubble tail */}
        {popup.style === "speech-bubble" ? (
          <div
            style={{
              position: "absolute",
              bottom: -24,
              left: isVertical ? "50%" : 54,
              transform: isVertical ? "translateX(-50%) rotate(45deg)" : "rotate(45deg)",
              width: 36,
              height: 36,
              backgroundColor: "#ffffff",
              borderRight: "7px solid #18181b",
              borderBottom: "7px solid #18181b",
            }}
          />
        ) : null}
      </div>
    </div>
  );
};
