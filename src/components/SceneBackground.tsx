import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import type { StoryboardBackground } from "../types/storyboard";

type SceneBackgroundProps = {
  background?: StoryboardBackground;
  fallbackColor?: string;
};

export const SceneBackground: React.FC<SceneBackgroundProps> = ({
  background,
  fallbackColor = "#fffdf5",
}) => {
  const color = background?.color ?? fallbackColor;
  const pattern = background?.pattern ?? "notebook";

  let patternStyle: React.CSSProperties = {};
  if (pattern === "notebook") {
    patternStyle = {
      backgroundImage: `
        linear-gradient(to bottom, transparent 47px, rgba(59, 130, 246, 0.13) 48px),
        linear-gradient(to right, rgba(239, 68, 68, 0.14) 2px, transparent 2px)
      `,
      backgroundSize: "100% 48px, 100% 100%",
      backgroundPosition: "0 20px, 96px 0",
    };
  } else if (pattern === "dot-grid") {
    patternStyle = {
      backgroundImage: "radial-gradient(rgba(24, 24, 27, 0.16) 2.2px, transparent 2.2px)",
      backgroundSize: "34px 34px",
    };
  } else if (pattern === "radial-comic") {
    patternStyle = {
      backgroundImage: `
        repeating-conic-gradient(
          from 0deg at 50% 50%,
          rgba(255, 255, 255, 0.16) 0deg 10deg,
          transparent 10deg 20deg
        )
      `,
    };
  }

  return (
    <AbsoluteFill style={{ backgroundColor: color }}>
      <AbsoluteFill style={patternStyle} />
      {background?.image ? (
        <AbsoluteFill style={{ opacity: background.imageOpacity ?? 0.35 }}>
          <Img
            src={staticFile(background.image)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      ) : null}
      {/* Subtle paper vignette for depth */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at center, transparent 58%, rgba(0,0,0,0.08) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
