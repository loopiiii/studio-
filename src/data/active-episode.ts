import type { Caption } from "@remotion/captions";
import type { StoryboardData } from "../types/storyboard";
import storyboardRaw from "./episodes/demo/vi/storyboard.json";
import captionsRaw from "./episodes/demo/vi/captions.json";

export const ACTIVE_EPISODE = "demo";
export const ACTIVE_LANG = "vi";
export const activeStoryboard = storyboardRaw as StoryboardData;
export const activeCaptions = captionsRaw as Caption[];
