import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { StoryboardCamera } from "../types/storyboard";

type CameraRigProps = {
  camera?: StoryboardCamera;
  durationInFrames: number;
  children: React.ReactNode;
};

/**
 * Deterministic anime speed-lines overlay for dramatic punchlines.
 */
const ComicSpeedLines: React.FC<{ frame: number }> = ({ frame }) => {
  const pulse = 0.22 + Math.abs(Math.sin(frame * 0.6)) * 0.14;
  const rotation = (frame % 3) * 4;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: pulse,
        transform: `rotate(${rotation}deg) scale(1.25)`,
        background: `repeating-conic-gradient(
          from 0deg at 50% 50%,
          rgba(24, 24, 27, 0.75) 0deg 1.2deg,
          transparent 1.2deg 9deg
        )`,
        WebkitMaskImage:
          "radial-gradient(circle at center, transparent 34%, black 72%)",
        maskImage:
          "radial-gradient(circle at center, transparent 34%, black 72%)",
      }}
    />
  );
};

export const CameraRig: React.FC<CameraRigProps> = ({
  camera,
  durationInFrames,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const zoomMode = camera?.zoom ?? "none";
  const intensity =
    camera?.zoomIntensity ?? (zoomMode === "punch-in" ? 0.26 : 0.12);

  let scale = 1;

  if (zoomMode === "zoom-in") {
    const smoothZoom = spring({
      frame,
      fps,
      durationInFrames: Math.max(durationInFrames, 15),
      config: { damping: 200, stiffness: 60 },
    });
    scale = interpolate(smoothZoom, [0, 1], [1, 1 + intensity]);
  } else if (zoomMode === "zoom-out") {
    const smoothZoom = spring({
      frame,
      fps,
      durationInFrames: Math.max(durationInFrames, 15),
      config: { damping: 200, stiffness: 60 },
    });
    scale = interpolate(smoothZoom, [0, 1], [1 + intensity, 1]);
  } else if (zoomMode === "punch-in") {
    const punchSpring = spring({
      frame,
      fps,
      config: { damping: 11, stiffness: 260, mass: 0.65 },
    });
    scale = interpolate(punchSpring, [0, 1], [1, 1 + intensity]);
  }

  // Deterministic screen shake with smooth decay
  let shakeX = 0;
  let shakeY = 0;
  let shakeRot = 0;

  if (camera?.shake?.enabled) {
    const startFrame = Math.round((camera.shake.startSec ?? 0) * fps);
    const shakeDuration = Math.round((camera.shake.durationSec ?? 0.45) * fps);
    const shakeAmp = camera.shake.intensity ?? 18;
    const localFrame = frame - startFrame;

    if (localFrame >= 0 && localFrame <= shakeDuration) {
      const decay = 1 - localFrame / Math.max(shakeDuration, 1);
      const amp = shakeAmp * decay * decay;
      shakeX =
        (Math.sin(localFrame * 3.7) * 0.65 + Math.cos(localFrame * 7.3) * 0.35) * amp;
      shakeY =
        (Math.cos(localFrame * 4.3) * 0.65 + Math.sin(localFrame * 8.1) * 0.35) * amp;
      shakeRot = Math.sin(localFrame * 5.1) * (amp * 0.1);
    }
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translate3d(${shakeX}px, ${shakeY}px, 0) scale(${scale}) rotate(${shakeRot}deg)`,
          transformOrigin: "center center",
        }}
      >
        {children}
      </AbsoluteFill>
      {camera?.speedLines ? <ComicSpeedLines frame={frame} /> : null}
    </AbsoluteFill>
  );
};
