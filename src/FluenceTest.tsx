import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Fluence } from "./Fluence";
import { CameraRig } from "./Scene3D";

// Frame N = viewing angle N (front 3/4, side, rear 3/4, front, top-ish)
const VIEWS: [number, number, number][] = [[-4.2, 1.5, -4.6], [-7, 1.2, 0], [4.4, 1.7, 4.6], [0, 1.1, -6.5], [-4, 7, -4]];

export const FluenceTest: React.FC<{ pixel?: boolean }> = ({ pixel }) => {
  const f = useCurrentFrame();
  const v = VIEWS[f % VIEWS.length];
  const W = pixel ? 270 : 1080, H = pixel ? 270 : 1080;
  return (
    <AbsoluteFill style={{ background: "#7fa6e8" }}>
      <div style={{ width: W, height: H, transform: `scale(${1080 / W})`, transformOrigin: "top left" }}>
        <ThreeCanvas width={W} height={H} dpr={1} gl={{ antialias: !pixel }} style={{ imageRendering: "pixelated" }} camera={{ fov: 40, near: 0.1, far: 100 }}>
          <CameraRig pos={v} look={[0, 0.65, 0]} />
          <ambientLight intensity={1.1} color="#c9d6ff" />
          <directionalLight position={[-6, 10, -4]} intensity={2.4} color="#fff4e0" />
          <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><meshLambertMaterial color="#5d6066" /></mesh>
          <Fluence wheelSpin={0} />
        </ThreeCanvas>
      </div>
    </AbsoluteFill>
  );
};
