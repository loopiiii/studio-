import React from "react";
import { Audio } from "@remotion/media";
import {
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { StoryboardSfx } from "../types/storyboard";
import { DISPLAY_FONT } from "../lib/fonts";

const BUILTIN_SFX_MAP: Record<string, string> = {
  boom: "builtin_sfx/boom.wav",
  whoosh: "builtin_sfx/whoosh.wav",
  pop: "builtin_sfx/pop.wav",
};

const ComicBurstBadge: React.FC<{ text: string; isVertical: boolean }> = ({
  text,
  isVertical,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 9, stiffness: 320, mass: 0.6 },
  });
  const scale = interpolate(pop, [0, 1], [0.2, 1]);
  const fadeOut = interpolate(frame, [16, 26], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: isVertical ? 410 : 120,
        right: isVertical ? 64 : 110,
        fontFamily: DISPLAY_FONT,
        fontSize: isVertical ? 66 : 62,
        fontWeight: 900,
        color: "#facc15",
        backgroundColor: "#ef4444",
        border: "6px solid #18181b",
        borderRadius: 20,
        padding: "8px 26px",
        boxShadow: "8px 8px 0px #18181b",
        transform: `scale(${scale}) rotate(8deg)`,
        opacity: fadeOut,
        letterSpacing: "0.04em",
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      {text}
    </div>
  );
};

type SfxLayerProps = {
  sfxList?: StoryboardSfx[];
  isVertical: boolean;
};

export const SfxLayer: React.FC<SfxLayerProps> = ({ sfxList, isVertical }) => {
  const { fps } = useVideoConfig();

  if (!sfxList || sfxList.length === 0) return null;

  return (
    <>
      {sfxList.map((sfx, idx) => {
        const startFrame = Math.max(0, Math.round((sfx.atSec ?? 0) * fps));
        const audioPath =
          sfx.src || (sfx.name ? BUILTIN_SFX_MAP[sfx.name] : undefined);

        return (
          <Sequence
            key={`${sfx.name ?? sfx.src ?? "sfx"}-${idx}`}
            from={startFrame}
            layout="none"
          >
            {audioPath ? (
              <Audio
                src={staticFile(audioPath)}
                volume={sfx.volume ?? 0.85}
              />
            ) : null}
            {sfx.visualText ? (
              <ComicBurstBadge text={sfx.visualText} isVertical={isVertical} />
            ) : null}
          </Sequence>
        );
      })}
    </>
  );
};
