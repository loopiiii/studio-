import React from "react";
import { Video } from "@remotion/media";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import type { StoryboardBackground } from "../types/storyboard";

type SceneBackgroundProps = {
  background?: StoryboardBackground;
  fallbackColor?: string;
  isFullBroll?: boolean;
};

export const SceneBackground: React.FC<SceneBackgroundProps> = ({
  background,
  fallbackColor = "#fffdf5",
  isFullBroll = false,
}) => {
  const { fps } = useVideoConfig();
  const color = background?.color ?? (isFullBroll ? "#09090b" : fallbackColor);
  const pattern = background?.pattern ?? "notebook";

  let patternStyle: React.CSSProperties = {};
  if (!isFullBroll) {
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
        backgroundImage:
          "radial-gradient(rgba(24, 24, 27, 0.16) 2.2px, transparent 2.2px)",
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
  }

  const trimBefore = Math.max(
    0,
    Math.round((background?.videoStartSec ?? 0) * fps)
  );

  return (
    <AbsoluteFill style={{ backgroundColor: color }}>
      {!isFullBroll ? <AbsoluteFill style={patternStyle} /> : null}

      {background?.image ? (
        <AbsoluteFill style={{ opacity: background.imageOpacity ?? 0.35 }}>
          <Img
            src={staticFile(background.image)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center center",
            }}
          />
        </AbsoluteFill>
      ) : null}

      {background?.video ? (
        <AbsoluteFill
          style={{ opacity: background.videoOpacity ?? (isFullBroll ? 1 : 0.35) }}
        >
          <Video
            src={staticFile(background.video)}
            muted
            loop
            objectFit="cover"
            trimBefore={trimBefore}
            playbackRate={background.videoPlaybackRate ?? 1}
            style={{
              width: "100%",
              height: "100%",
            }}
          />
        </AbsoluteFill>
      ) : null}

      {/* Readability gradient scrim for full B-roll, or subtle paper vignette */}
      <AbsoluteFill
        style={{
          background: isFullBroll
            ? "linear-gradient(to bottom, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.08) 32%, rgba(0,0,0,0.12) 64%, rgba(0,0,0,0.68) 100%)"
            : "radial-gradient(circle at center, transparent 58%, rgba(0,0,0,0.08) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
