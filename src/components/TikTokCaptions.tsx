import React, { useMemo } from "react";
import { createTikTokStyleCaptions, type Caption } from "@remotion/captions";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { DISPLAY_FONT } from "../lib/fonts";

type TikTokCaptionsProps = {
  captions: Caption[];
  isVertical: boolean;
  highlightColor?: string;
  textColor?: string;
  combineMs?: number;
};

export const TikTokCaptions: React.FC<TikTokCaptionsProps> = ({
  captions,
  isVertical,
  highlightColor = "#facc15",
  textColor = "#ffffff",
  combineMs = 1100,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTimeMs = (frame / fps) * 1000;

  const { pages } = useMemo(() => {
    if (!captions || captions.length === 0) {
      return { pages: [] };
    }
    return createTikTokStyleCaptions({
      captions,
      combineTokensWithinMilliseconds: combineMs,
    });
  }, [captions, combineMs]);

  const activePage = pages.find((page, index) => {
    const nextPage = pages[index + 1];
    const pageEndMs = nextPage
      ? Math.min(nextPage.startMs, page.startMs + page.durationMs + 150)
      : page.startMs + page.durationMs + 250;
    return currentTimeMs >= page.startMs && currentTimeMs < pageEndMs;
  });

  if (!activePage) return null;

  const pageStartFrame = Math.round((activePage.startMs / 1000) * fps);
  const pagePop = spring({
    frame: Math.max(0, frame - pageStartFrame),
    fps,
    config: { damping: 14, stiffness: 260, mass: 0.6 },
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: isVertical ? 260 : 66,
        paddingLeft: isVertical ? 48 : 140,
        paddingRight: isVertical ? 48 : 140,
        pointerEvents: "none",
        zIndex: 50,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: isVertical ? "10px 14px" : "8px 14px",
          transform: `scale(${0.92 + pagePop * 0.08})`,
          fontFamily: DISPLAY_FONT,
          maxWidth: isVertical ? 960 : 1460,
        }}
      >
        {activePage.tokens.map((token, idx) => {
          const isActive =
            currentTimeMs >= token.fromMs && currentTimeMs <= token.toMs;
          const isSpoken = currentTimeMs > token.toMs;

          const tokenStartFrame = Math.round((token.fromMs / 1000) * fps);
          const wordSpring = isActive
            ? spring({
                frame: Math.max(0, frame - tokenStartFrame),
                fps,
                config: { damping: 12, stiffness: 340, mass: 0.5 },
              })
            : 0;

          const wordScale = isActive ? 1 + wordSpring * 0.14 : 1;

          return (
            <span
              key={`${token.fromMs}-${idx}`}
              style={{
                display: "inline-block",
                padding: isVertical ? "8px 18px" : "6px 16px",
                borderRadius: 16,
                backgroundColor: isActive
                  ? highlightColor
                  : "rgba(24, 24, 27, 0.88)",
                color: isActive ? "#18181b" : isSpoken ? "#e4e4e7" : textColor,
                fontSize: isVertical ? 62 : 54,
                fontWeight: 900,
                lineHeight: 1.15,
                letterSpacing: "-0.01em",
                border: "5px solid #18181b",
                boxShadow: isActive
                  ? "6px 6px 0px #18181b"
                  : "4px 4px 0px rgba(0,0,0,0.45)",
                transform: `scale(${wordScale}) translateY(${isActive ? -5 : 0}px)`,
                textTransform: "uppercase",
                whiteSpace: "pre",
              }}
            >
              {token.text.trim()}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
