import React from "react";

type SketchFilterProps = {
  id: string;
  boilSeed: number;
  roughness?: number;
};

/**
 * Hand-drawn rough-ink SVG filter.
 * Stepping `boilSeed` every 3-4 frames recreates authentic 2D "line boil".
 */
export const SketchFilter: React.FC<SketchFilterProps> = ({
  id,
  boilSeed,
  roughness = 2.1,
}) => {
  return (
    <defs>
      <filter id={id} x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.035"
          numOctaves="2"
          seed={boilSeed + 1}
          result="noise"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="noise"
          scale={roughness}
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    </defs>
  );
};
