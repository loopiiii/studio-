import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import type { StoryboardScene } from "../types/storyboard";
import { SceneBackground } from "./SceneBackground";
import { CameraRig } from "./CameraRig";
import { StickmanCharacter } from "./stickman/StickmanCharacter";
import { ScenePopup } from "./ScenePopup";
import { SfxLayer } from "./SfxLayer";

type StickmanSceneViewProps = {
  scene: StoryboardScene;
  durationInFrames: number;
  isVertical: boolean;
  defaultBackground?: string;
};

const EnterFlash: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 5], [0.75, 0], {
    extrapolateRight: "clamp",
  });
  if (opacity <= 0) return null;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#ffffff",
        opacity,
        pointerEvents: "none",
        zIndex: 60,
      }}
    />
  );
};

export const StickmanSceneView: React.FC<StickmanSceneViewProps> = ({
  scene,
  durationInFrames,
  isVertical,
  defaultBackground,
}) => {
  const hasPopup = Boolean(
    scene.popup &&
      (scene.popup.title || scene.popup.subtitle || scene.popup.image || scene.popup.badge)
  );

  // Adaptive character sizing & positioning for 16:9 vs 9:16
  const charSize = isVertical
    ? hasPopup
      ? 500
      : 620
    : hasPopup
      ? 470
      : 540;

  const charPos = scene.character.position ?? (hasPopup && !isVertical ? "left" : "center");

  return (
    <AbsoluteFill>
      <CameraRig camera={scene.camera} durationInFrames={durationInFrames}>
        <SceneBackground
          background={scene.background}
          fallbackColor={defaultBackground}
        />

        {isVertical ? (
          /* VERTICAL 9:16 LAYOUT (TikTok / Reels / Shorts) */
          <AbsoluteFill
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "flex-start",
              paddingTop: 225,
              paddingBottom: 420,
              paddingLeft: 96,
              paddingRight: 96,
              gap: 36,
            }}
          >
            {hasPopup && scene.popup ? (
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "center",
                  zIndex: 20,
                }}
              >
                <ScenePopup popup={scene.popup} isVertical />
              </div>
            ) : null}

            <div
              style={{
                flex: 1,
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 10,
              }}
            >
              <StickmanCharacter
                character={scene.character}
                size={charSize}
                sceneId={scene.id}
              />
            </div>
          </AbsoluteFill>
        ) : (
          /* LANDSCAPE 16:9 LAYOUT (YouTube) */
          <AbsoluteFill
            style={{
              display: "flex",
              flexDirection: charPos === "right" ? "row-reverse" : "row",
              alignItems: "center",
              justifyContent: hasPopup ? "space-between" : "center",
              paddingLeft: 130,
              paddingRight: 130,
              paddingTop: 60,
              paddingBottom: 175,
              gap: 64,
            }}
          >
            <div
              style={{
                flex: hasPopup ? "0 0 42%" : "1",
                display: "flex",
                alignItems: "center",
                justifyContent:
                  !hasPopup && charPos === "left"
                    ? "flex-start"
                    : !hasPopup && charPos === "right"
                      ? "flex-end"
                      : "center",
                zIndex: 10,
              }}
            >
              <StickmanCharacter
                character={scene.character}
                size={charSize}
                sceneId={scene.id}
              />
            </div>

            {hasPopup && scene.popup ? (
              <div
                style={{
                  flex: "0 0 54%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 20,
                }}
              >
                <ScenePopup popup={scene.popup} isVertical={false} />
              </div>
            ) : null}
          </AbsoluteFill>
        )}
      </CameraRig>

      {/* SFX Audio & Comic Visual Bursts */}
      <SfxLayer sfxList={scene.sfx} isVertical={isVertical} />

      {/* Impact white flash on dramatic scene entry */}
      {scene.flashOnEnter ? <EnterFlash /> : null}
    </AbsoluteFill>
  );
};
