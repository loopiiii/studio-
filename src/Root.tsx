import React from "react";
import { type CalculateMetadataFunction, Composition } from "remotion";
import {
  StickmanVideo,
  type StickmanVideoProps,
} from "./components/StickmanVideo";
import type { StoryboardData } from "./types/storyboard";
import { activeCaptions, activeStoryboard } from "./data/active-episode";

const getTotalDurationInFrames = (data: StoryboardData): number => {
  const fps = data.meta.fps || 30;
  const totalSec = data.scenes.reduce(
    (sum, scene) => sum + (scene.durationInSeconds || 0),
    0
  );
  return Math.max(fps, Math.round(totalSec * fps));
};

const calculateMetadata: CalculateMetadataFunction<StickmanVideoProps> = ({
  props,
}) => {
  const fps = props.storyboard.meta.fps || 30;
  return {
    fps,
    durationInFrames: getTotalDurationInFrames(props.storyboard),
    defaultOutName: props.storyboard.meta.projectName || "stickman_video",
  };
};

const initialDuration = getTotalDurationInFrames(activeStoryboard);
const initialFps = activeStoryboard.meta.fps || 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="StickmanLandscape"
        component={StickmanVideo}
        durationInFrames={initialDuration}
        fps={initialFps}
        width={1920}
        height={1080}
        defaultProps={{
          storyboard: activeStoryboard,
          captions: activeCaptions,
        }}
        calculateMetadata={calculateMetadata}
      />
      <Composition
        id="StickmanVertical"
        component={StickmanVideo}
        durationInFrames={initialDuration}
        fps={initialFps}
        width={1080}
        height={1920}
        defaultProps={{
          storyboard: activeStoryboard,
          captions: activeCaptions,
        }}
        calculateMetadata={calculateMetadata}
      />
    </>
  );
};
