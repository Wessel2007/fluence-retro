import * as THREE from "three";

// Low internal resolution used for vertex snapping (PS1 "wobble")
const SNAP = new THREE.Vector2(90, 160);

export const psx = (color: string, opts: Partial<THREE.MeshLambertMaterialParameters> = {}) => {
  const m = new THREE.MeshLambertMaterial({ color, flatShading: true, ...opts });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      "#include <project_vertex>",
      `#include <project_vertex>
       vec2 snapRes = vec2(${SNAP.x.toFixed(1)}, ${SNAP.y.toFixed(1)});
       gl_Position.xy = floor(gl_Position.xy / gl_Position.w * snapRes + 0.5) / snapRes * gl_Position.w;`
    );
  };
  return m;
};

export const basic = (color: string) => new THREE.MeshBasicMaterial({ color });

