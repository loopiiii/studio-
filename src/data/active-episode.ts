import type { Caption } from "@remotion/captions";
import type { StoryboardData } from "../types/storyboard";
import storyboardRaw from "./episodes/ep02/vi/storyboard.json";
import captionsRaw from "./episodes/ep02/vi/captions.json";

export const ACTIVE_EPISODE = "ep02";
export const ACTIVE_LANG = "vi";
export const activeStoryboard = storyboardRaw as StoryboardData;
export const activeCaptions = captionsRaw as Caption[];
