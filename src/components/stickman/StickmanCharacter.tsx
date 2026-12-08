import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { StoryboardCharacter } from "../../types/storyboard";
import { StickmanIdle } from "./StickmanIdle";
import { StickmanSmug } from "./StickmanSmug";
import { StickmanShocked } from "./StickmanShocked";
import { StickmanAngry } from "./StickmanAngry";
import { StickmanExplaining } from "./StickmanExplaining";

type StickmanCharacterProps = {
  character: StoryboardCharacter;
  size: number;
  sceneId: string;
};

export const StickmanCharacter: React.FC<StickmanCharacterProps> = ({
  character,
  size,
  sceneId,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterMode = character.enterAnimation ?? "pop";
  const enterProgress = spring({
    frame,
    fps,
    config:
      enterMode === "slam"
        ? { damping: 10, stiffness: 260, mass: 0.7 }
        : { damping: 13, stiffness: 180, mass: 0.8 },
  });

  let enterScale = 1;
  let enterX = 0;
  let enterY = 0;
  let enterOpacity = 1;

  if (enterMode === "pop") {
    enterScale = interpolate(enterProgress, [0, 1], [0.45, 1]);
    enterOpacity = interpolate(frame, [0, 5], [0, 1], { extrapolateRight: "clamp" });
  } else if (enterMode === "slam") {
    enterScale = interpolate(enterProgress, [0, 1], [1.65, 1]);
    enterOpacity = interpolate(frame, [0, 4], [0, 1], { extrapolateRight: "clamp" });
  } else if (enterMode === "slide-up") {
    enterY = interpolate(enterProgress, [0, 1], [180, 0]);
    enterOpacity = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  } else if (enterMode === "slide-left") {
    enterX = interpolate(enterProgress, [0, 1], [220, 0]);
    enterOpacity = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  } else if (enterMode === "slide-right") {
    enterX = interpolate(enterProgress, [0, 1], [-220, 0]);
    enterOpacity = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  }

  // Lively talking bounce (squash & stretch feel)
  const talkBounceEnabled = character.talkBounce ?? true;
  const bounceY = talkBounceEnabled ? Math.abs(Math.sin(frame * 0.34)) * -10 : 0;
  const bounceScaleY = talkBounceEnabled ? 1 + Math.sin(frame * 0.34) * 0.025 : 1;
  const bounceScaleX = talkBounceEnabled ? 1 - Math.sin(frame * 0.34) * 0.02 : 1;

  const baseScale = character.scale ?? 1;
  const flipMultiplier = character.flipX ? -1 : 1;
  const filterId = `sketch-${sceneId}-${character.expression}`;

  const renderBuiltIn = () => {
    const props = {
      frame,
      inkColor: character.inkColor ?? "#18181b",
      filterId,
    };
    switch (character.expression) {
      case "smug":
        return <StickmanSmug {...props} />;
      case "shocked":
        return <StickmanShocked {...props} />;
      case "angry":
        return <StickmanAngry {...props} />;
      case "explaining":
        return <StickmanExplaining {...props} />;
      case "idle":
      default:
        return <StickmanIdle {...props} />;
    }
  };

  return (
    <div
      style={{
        width: size,
        height: size * 1.25,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: enterOpacity,
        transform: `translate3d(${enterX}px, ${enterY + bounceY}px, 0) scale(${
          enterScale * baseScale * bounceScaleX * flipMultiplier
        }, ${enterScale * baseScale * bounceScaleY})`,
        transformOrigin: "center bottom",
      }}
    >
      {character.customAsset ? (
        <Img
          src={staticFile(character.customAsset)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
          }}
        />
      ) : (
        renderBuiltIn()
      )}
    </div>
  );
};
