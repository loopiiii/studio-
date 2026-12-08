import React from "react";
import { Audio } from "@remotion/media";
import type { Caption } from "@remotion/captions";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  staticFile,
  useVideoConfig,
} from "remotion";
import type { StoryboardData } from "../types/storyboard";
import { StickmanSceneView } from "./StickmanSceneView";
import { TikTokCaptions } from "./TikTokCaptions";
import { DISPLAY_FONT } from "../lib/fonts";

const BackgroundMusic: React.FC<{ src: string; baseVolume: number }> = ({
  src,
  baseVolume,
}) => {
  const { fps, durationInFrames } = useVideoConfig();
  const fadeInFrames = Math.round(0.4 * fps);
  const fadeOutFrames = Math.round(2.0 * fps);
  const fadeOutStart = Math.max(fadeInFrames, durationInFrames - fadeOutFrames);

  return (
    <Audio
      src={staticFile(src)}
      loop
      volume={(f) => {
        const fadeIn = interpolate(f, [0, fadeInFrames], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const fadeOut = interpolate(
          f,
          [fadeOutStart, durationInFrames],
          [1, 0],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }
        );
        return baseVolume * fadeIn * fadeOut;
      }}
    />
  );
};

export type StickmanVideoProps = {
  storyboard: StoryboardData;
  captions: Caption[];
};

export const StickmanVideo: React.FC<StickmanVideoProps> = ({
  storyboard,
  captions,
}) => {
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  // Compute exact sequential start frame for each scene
  let cursorFrame = 0;
  const scheduledScenes = storyboard.scenes.map((scene) => {
    const durationInFrames = Math.max(1, Math.round(scene.durationInSeconds * fps));
    const from = cursorFrame;
    cursorFrame += durationInFrames;
    return { scene, from, durationInFrames };
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: storyboard.meta.defaultBackground ?? "#fffdf5",
        fontFamily: DISPLAY_FONT,
      }}
    >
      {/* Main Voiceover track (stored on Google Drive 02_Scripts_Voice) */}
      {storyboard.audio?.voiceover ? (
        <Audio
          src={staticFile(storyboard.audio.voiceover)}
          volume={storyboard.audio.voiceoverVolume ?? 1}
        />
      ) : null}

      {/* Optional Background Music track (stored on Google Drive 01_Assets/music) with smooth fade-out */}
      {storyboard.audio?.bgm?.src ? (
        <BackgroundMusic
          src={storyboard.audio.bgm.src}
          baseVolume={storyboard.audio.bgm.volume ?? 0.12}
        />
      ) : null}

      {/* Sequential Data-Driven Scenes */}
      {scheduledScenes.map(({ scene, from, durationInFrames }) => (
        <Sequence
          key={scene.id}
          name={`Scene: ${scene.id} (${scene.character.expression})`}
          from={from}
          durationInFrames={durationInFrames}
        >
          <StickmanSceneView
            scene={scene}
            durationInFrames={durationInFrames}
            isVertical={isVertical}
            defaultBackground={storyboard.meta.defaultBackground}
          />
        </Sequence>
      ))}

      {/* Subtle corner brand badge */}
      {storyboard.meta.brandTag ? (
        <div
          style={{
            position: "absolute",
            top: isVertical ? 46 : 36,
            left: isVertical ? 48 : 52,
            backgroundColor: "rgba(24, 24, 27, 0.85)",
            color: "#ffffff",
            fontSize: isVertical ? 21 : 22,
            fontWeight: 800,
            padding: "7px 16px",
            borderRadius: 999,
            border: "3px solid #18181b",
            letterSpacing: "0.03em",
            zIndex: 55,
          }}
        >
          {storyboard.meta.brandTag}
        </div>
      ) : null}

      {/* Dynamic TikTok / Karaoke Word-by-Word Captions */}
      {storyboard.captions?.enabled !== false && captions.length > 0 ? (
        <TikTokCaptions
          captions={captions}
          isVertical={isVertical}
          highlightColor={storyboard.captions?.highlightColor}
          textColor={storyboard.captions?.textColor}
          combineMs={storyboard.captions?.combineMs}
        />
      ) : null}
    </AbsoluteFill>
  );
};
