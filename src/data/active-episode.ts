import type { Caption } from "@remotion/captions";
import type { StoryboardData } from "../types/storyboard";
import storyboardRaw from "./episodes/demo/storyboard.json";
import captionsRaw from "./episodes/demo/captions.json";

export const ACTIVE_EPISODE = "demo";
export const activeStoryboard = storyboardRaw as StoryboardData;
export const activeCaptions = captionsRaw as Caption[];
