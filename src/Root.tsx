import React from "react";
import { Composition } from "remotion";
import { FluenceRetro } from "./FluenceRetro";
import { Erros, TOTAL } from "./Erros";
import tl from "./timeline.json";
import { FluenceTest } from "./FluenceTest";
import { CvtMonitor, CVT_TOTAL } from "./CvtMonitor";

export const Root: React.FC = () => (
  <>
    <Composition id="FluenceRetro" component={FluenceRetro} durationInFrames={tl.duration} fps={tl.fps} width={1080} height={1920} />
    <Composition id="CincoErros" component={Erros} durationInFrames={TOTAL} fps={30} width={1080} height={1920} defaultProps={{ music: true }} />
    <Composition id="FluenceTest" component={FluenceTest} durationInFrames={5} fps={30} width={1080} height={1080} defaultProps={{ pixel: false }} />
    <Composition id="CvtMonitor" component={CvtMonitor} durationInFrames={CVT_TOTAL} fps={30} width={1080} height={1920} defaultProps={{ music: true }} />
  </>
);
