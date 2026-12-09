import React from "react";
import type {
  SceneIllustrationConfig,
  SceneIllustrationName,
} from "../../types/storyboard";
import { IslandHookIllustration } from "./IslandHookIllustration";
import { KhoaCasioIllustration } from "./KhoaCasioIllustration";
import { LinhOrgChartIllustration } from "./LinhOrgChartIllustration";
import { BkActionIllustration } from "./BkActionIllustration";
import { FtuActionIllustration } from "./FtuActionIllustration";
import { Night1SplitIllustration } from "./Night1SplitIllustration";
import { Night5StormIllustration } from "./Night5StormIllustration";
import { RedButtonHeliIllustration } from "./RedButtonHeliIllustration";
import { Week1ScoreIllustration } from "./Week1ScoreIllustration";
import { KhoaErrorIllustration } from "./KhoaErrorIllustration";
import { CtaVoteIllustration } from "./CtaVoteIllustration";

type SceneIllustrationProps = {
  name: SceneIllustrationName;
  config?: SceneIllustrationConfig;
  isVertical?: boolean;
};

export const SceneIllustration: React.FC<SceneIllustrationProps> = ({
  name,
  config,
  isVertical = false,
}) => {
  switch (name) {
    case "ep02-island-hook":
      return <IslandHookIllustration config={config} isVertical={isVertical} />;
    case "ep02-khoa-casio":
      return <KhoaCasioIllustration isVertical={isVertical} />;
    case "ep02-linh-orgchart":
      return <LinhOrgChartIllustration isVertical={isVertical} />;
    case "ep02-bk-action":
      return <BkActionIllustration isVertical={isVertical} />;
    case "ep02-ftu-action":
      return <FtuActionIllustration isVertical={isVertical} />;
    case "ep02-night1-split":
      return <Night1SplitIllustration isVertical={isVertical} />;
    case "ep02-night5-storm":
      return <Night5StormIllustration isVertical={isVertical} />;
    case "ep02-red-button-heli":
      return <RedButtonHeliIllustration isVertical={isVertical} />;
    case "ep02-week1-score":
      return <Week1ScoreIllustration isVertical={isVertical} />;
    case "ep02-khoa-error":
      return <KhoaErrorIllustration isVertical={isVertical} />;
    case "ep02-cta":
      return <CtaVoteIllustration isVertical={isVertical} />;
    default:
      return null;
  }
};
