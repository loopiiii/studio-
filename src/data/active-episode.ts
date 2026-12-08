import type { Caption } from "@remotion/captions";
import type { StoryboardData } from "../types/storyboard";
import storyboardRaw from "./episodes/ep01/vi/storyboard.json";
import captionsRaw from "./episodes/ep01/vi/captions.json";

export const ACTIVE_EPISODE = "ep01";
export const ACTIVE_LANG = "vi";
export const activeStoryboard = storyboardRaw as StoryboardData;
export const activeCaptions = captionsRaw as Caption[];
