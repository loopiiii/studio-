import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import type { StoryboardScene } from "../types/storyboard";
import { SceneBackground } from "./SceneBackground";
import { CameraRig } from "./CameraRig";
import { StickmanCharacter } from "./stickman/StickmanCharacter";
import { ScenePopup } from "./ScenePopup";
import { SfxLayer } from "./SfxLayer";
import { SceneIllustration } from "./illustrations/SceneIllustration";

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
  const isFullBroll =
    scene.layout === "broll-full" && Boolean(scene.background?.video);
  const isFullIllustration =
    scene.layout === "illustration-full" && Boolean(scene.illustration);

  const hasPopup = Boolean(
    scene.popup &&
      (scene.popup.title ||
        scene.popup.subtitle ||
        scene.popup.image ||
        scene.popup.video ||
        scene.popup.badge)
  );
  const hasPopupVideo = Boolean(scene.popup?.video);

  // Adaptive character sizing & positioning for 16:9 vs 9:16
  const charSize = isVertical
    ? hasPopupVideo
      ? 390
      : hasPopup
        ? 480
        : 620
    : hasPopupVideo
      ? 430
      : hasPopup
        ? 470
        : 540;

  const charPos =
    scene.character.position ?? (hasPopup && !isVertical ? "left" : "center");

  return (
    <AbsoluteFill>
      <CameraRig camera={scene.camera} durationInFrames={durationInFrames}>
        <SceneBackground
          background={scene.background}
          fallbackColor={defaultBackground}
          isFullBroll={isFullBroll}
        />

        {isFullIllustration && scene.illustration ? (
          /* FULL-STAGE HAND-DRAWN COMIC ILLUSTRATION PANEL (Method A) */
          <AbsoluteFill
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              paddingTop: isVertical ? 120 : 78,
              paddingBottom: isVertical ? 475 : 210,
              paddingLeft: isVertical ? 46 : 110,
              paddingRight: isVertical ? 46 : 110,
              gap: 20,
            }}
          >
            {hasPopup && scene.popup ? (
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "center",
                  zIndex: 25,
                }}
              >
                <ScenePopup popup={scene.popup} isVertical={isVertical} />
              </div>
            ) : null}

            <div
              style={{
                width: isVertical ? "100%" : "auto",
                height: isVertical ? "auto" : "100%",
                maxWidth: isVertical ? 988 : 1180,
                maxHeight: isVertical ? 1110 : 750,
                aspectRatio: isVertical ? "960 / 1060" : "960 / 840",
                borderRadius: 28,
                border: "8px solid #18181b",
                boxShadow: "14px 14px 0px #18181b",
                overflow: "hidden",
                backgroundColor: "#ffffff",
                zIndex: 15,
              }}
            >
              <SceneIllustration
                name={scene.illustration}
                config={scene.illustrationConfig}
                isVertical={isVertical}
              />
            </div>
          </AbsoluteFill>
        ) : isFullBroll ? (
          /* FULL-BLEED B-ROLL CUTAWAY (with optional top badge & corner Stickman PiP) */
          <AbsoluteFill>
            {hasPopup && scene.popup ? (
              <div
                style={{
                  position: "absolute",
                  top: isVertical ? 175 : 54,
                  left: isVertical ? 84 : 110,
                  right: isVertical ? 84 : 110,
                  display: "flex",
                  justifyContent: "center",
                  zIndex: 25,
                }}
              >
                <ScenePopup popup={scene.popup} isVertical={isVertical} />
              </div>
            ) : null}

            {scene.showCharacterInBroll !== false ? (
              <div
                style={{
                  position: "absolute",
                  bottom: isVertical ? 470 : 195,
                  right: isVertical ? 44 : 74,
                  width: isVertical ? 260 : 250,
                  height: isVertical ? 260 : 250,
                  borderRadius: "50%",
                  backgroundColor: "rgba(255, 253, 245, 0.94)",
                  border: "7px solid #18181b",
                  boxShadow: "10px 10px 0px #18181b",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  paddingTop: 42,
                  zIndex: 25,
                }}
              >
                <StickmanCharacter
                  character={{
                    ...scene.character,
                    scale: (scene.character.scale ?? 1) * 0.95,
                  }}
                  size={isVertical ? 220 : 210}
                  sceneId={scene.id}
                />
              </div>
            ) : null}
          </AbsoluteFill>
        ) : isVertical ? (
          /* VERTICAL 9:16 LAYOUT (TikTok / Reels / Shorts) */
          <AbsoluteFill
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "flex-start",
              paddingTop: hasPopupVideo ? 165 : 225,
              paddingBottom: 420,
              paddingLeft: 84,
              paddingRight: 84,
              gap: hasPopupVideo ? 22 : 36,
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
              paddingLeft: 110,
              paddingRight: 110,
              paddingTop: 52,
              paddingBottom: 175,
              gap: 54,
            }}
          >
            <div
              style={{
                flex: hasPopup ? (hasPopupVideo ? "0 0 36%" : "0 0 42%") : "1",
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
                  flex: hasPopupVideo ? "0 0 60%" : "0 0 54%",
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
