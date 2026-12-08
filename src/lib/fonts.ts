import { loadFont as loadBeVietnamPro } from "@remotion/google-fonts/BeVietnamPro";

const loaded = loadBeVietnamPro("normal", {
  weights: ["600", "700", "800", "900"],
  subsets: ["latin", "vietnamese"],
});

export const DISPLAY_FONT = `${loaded.fontFamily}, "Helvetica Neue", Arial, sans-serif`;
