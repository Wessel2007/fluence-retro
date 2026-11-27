import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { interpolate, useCurrentFrame, Easing } from "remotion";
import tl from "./timeline.json";

import { psx, basic } from "./psx";
export { psx, basic };
import { Fluence } from "./Fluence";

// Pixel texture helper (nearest filtering = crunchy retro texels)
export const pixelTex = (w: number, h: number, paint: (x: number, y: number) => [number, number, number]) => {
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [r, g, b] = paint(x, y);
      const i = (y * w + x) * 4;
      data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = 255;
    }
  const t = new THREE.DataTexture(data, w, h);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
};

// Pseudo-random but deterministic
export const rnd = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------- Low-poly sedan (Fluence-ish) ---------- */
export const CarGeneric: React.FC<{ wheelSpin: number; brake?: boolean }> = ({ wheelSpin, brake }) => {
  const geo = useMemo(() => {
    // Side profile, x = length (front +x), y = height
    const body = new THREE.Shape();
    const p: [number, number][] = [
      [-2.3, 0.32], [2.3, 0.32], [2.38, 0.62], [2.3, 0.86], [2.0, 0.95],
      [0.95, 1.05], [0.15, 1.48], [-0.95, 1.48], [-1.75, 1.1], [-2.3, 1.02], [-2.36, 0.62],
    ];
    body.moveTo(...p[0]);
    p.slice(1).forEach((q) => body.lineTo(...q));
    const bodyG = new THREE.ExtrudeGeometry(body, { depth: 1.78, bevelEnabled: false });
    bodyG.translate(0, 0, -0.89);

    const win = new THREE.Shape();
    const w: [number, number][] = [[0.82, 1.08], [0.16, 1.43], [-0.92, 1.43], [-1.66, 1.1]];
    win.moveTo(...w[0]);
    w.slice(1).forEach((q) => win.lineTo(...q));
    const winG = new THREE.ExtrudeGeometry(win, { depth: 1.81, bevelEnabled: false });
    winG.translate(0, 0, -0.905);

    const wheelG = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 8);
    wheelG.rotateX(Math.PI / 2);
    const hubG = new THREE.CylinderGeometry(0.2, 0.2, 0.3, 6);
    hubG.rotateX(Math.PI / 2);
    return { bodyG, winG, wheelG, hubG };
  }, []);

  const mats = useMemo(
    () => ({
      white: psx("#f2f2ee"),
      glass: psx("#1b2330"),
      tire: psx("#151515"),
      hub: psx("#9aa0a6"),
      head: basic("#fff3b0"),
      tail: basic("#ff2a2a"),
      tailDim: basic("#8a1010"),
      grille: psx("#222"),
      stripe: psx("#d8262e"),
    }),
    []
  );

  const wheels: [number, number][] = [[1.45, 0.86], [1.45, -0.86], [-1.45, 0.86], [-1.45, -0.86]];

  return (
    // Rotate so the car's front faces -Z
    <group rotation={[0, Math.PI / 2, 0]}>
      <mesh geometry={geo.bodyG} material={mats.white} />
      <mesh geometry={geo.winG} material={mats.glass} />
      {/* windshield + rear glass */}
      <mesh position={[0.55, 1.26, 0]} rotation={[0, 0, Math.atan2(0.43, -0.8) + Math.PI]} material={mats.glass}>
        <boxGeometry args={[0.92, 0.02, 1.5]} />
      </mesh>
      <mesh position={[-1.35, 1.29, 0]} rotation={[0, 0, Math.atan2(-0.38, -0.8) + Math.PI]} material={mats.glass}>
        <boxGeometry args={[0.85, 0.02, 1.45]} />
      </mesh>
      {/* red GT Line stripe */}
      <mesh position={[0, 0.5, 0]} material={mats.stripe}>
        <boxGeometry args={[4.5, 0.06, 1.8]} />
      </mesh>
      {/* lights + grille */}
      {[0.6, -0.6].map((z) => (
        <React.Fragment key={z}>
          <mesh position={[2.31, 0.78, z]} material={mats.head}>
            <boxGeometry args={[0.1, 0.12, 0.42]} />
          </mesh>
          <mesh position={[-2.33, 0.86, z]} material={brake === false ? mats.tailDim : mats.tail}>
            <boxGeometry args={[0.1, 0.14, 0.45]} />
          </mesh>
        </React.Fragment>
      ))}
      <mesh position={[2.37, 0.6, 0]} material={mats.grille}>
        <boxGeometry args={[0.06, 0.16, 0.9]} />
      </mesh>
      {wheels.map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0.36, z]} rotation={[0, 0, -wheelSpin]}>
          <mesh geometry={geo.wheelG} material={mats.tire} />
          <mesh geometry={geo.hubG} material={mats.hub} />
        </group>
      ))}
    </group>
  );
};

export const Car = Fluence;

/* ---------- Environment ---------- */
export const Road: React.FC<{ travel: number }> = ({ travel }) => {
  const { roadMat, grassMat } = useMemo(() => {
    const road = pixelTex(16, 16, (x, y) => {
      if ((x === 7 || x === 8) && y < 8) return [235, 200, 40];
      if (x === 1 || x === 14) return [220, 220, 220];
      const n = rnd(x * 31 + y * 7) * 18;
      return [62 + n, 62 + n, 70 + n];
    });
    road.repeat.set(1, 40);
    const grass = pixelTex(8, 8, (x, y) => {
      const n = rnd(x * 13 + y * 3);
      return n > 0.7 ? [70, 140, 50] : [48, 112, 40];
    });
    grass.repeat.set(30, 60);
    return {
      roadMat: new THREE.MeshLambertMaterial({ map: road }),
      grassMat: new THREE.MeshLambertMaterial({ map: grass }),
    };
  }, []);
  roadMat.map!.offset.y = travel / 5;
  grassMat.map!.offset.y = travel / 3.33;

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -60]} material={roadMat}>
        <planeGeometry args={[7, 200]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -60]} material={grassMat}>
        <planeGeometry args={[100, 200]} />
      </mesh>
    </>
  );
};

export const Trees: React.FC<{ travel: number }> = ({ travel }) => {
  const mats = useMemo(() => ({ leaf: psx("#2f7d32"), leaf2: psx("#3c9a3a"), trunk: psx("#6b4423"), post: psx("#e8e8e8") }), []);
  const span = 120;
  const items = Array.from({ length: 22 }, (_, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (6 + rnd(i) * 9);
    const z = (((i * 11 + travel) % span) + span) % span - 100;
    return { x, z, s: 0.8 + rnd(i + 5) * 0.8, i };
  });
  const posts = Array.from({ length: 16 }, (_, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    const z = (((Math.floor(i / 2) * 15 + travel) % span) + span) % span - 100;
    return { x: side * 4, z, i };
  });
  return (
    <>
      {items.map(({ x, z, s, i }) => (
        <group key={i} position={[x, 0, z]} scale={s}>
          <mesh position={[0, 0.6, 0]} material={mats.trunk}>
            <cylinderGeometry args={[0.15, 0.2, 1.2, 5]} />
          </mesh>
          <mesh position={[0, 2.1, 0]} material={i % 3 ? mats.leaf : mats.leaf2}>
            <coneGeometry args={[1.1, 2.4, 6]} />
          </mesh>
        </group>
      ))}
      {posts.map(({ x, z, i }) => (
        <mesh key={`p${i}`} position={[x, 0.45, z]} material={mats.post}>
          <boxGeometry args={[0.12, 0.9, 0.12]} />
        </mesh>
      ))}
    </>
  );
};

export const Turntable: React.FC = () => {
  const mats = useMemo(() => ({ base: psx("#3a2d6e"), ring: basic("#ff5ad1") }), []);
  return (
    <>
      <mesh position={[0, -0.1, 0]} material={mats.base}>
        <cylinderGeometry args={[3.6, 3.8, 0.2, 12]} />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.ring}>
        <ringGeometry args={[3.4, 3.6, 12]} />
      </mesh>
    </>
  );
};

/* ---------- Camera + scene director ---------- */
export const CameraRig: React.FC<{ pos: [number, number, number]; look: [number, number, number] }> = ({ pos, look }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pos);
    camera.lookAt(...look);
    camera.updateProjectionMatrix();
  });
  return null;
};

export const Scene3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { scene } = useThree();

  const inTitle = frame < tl.title.end;
  const inDrive = frame >= tl.drive.start && frame < tl.drive.end;

  useLayoutEffect(() => {
    const color = inDrive ? "#8fb3ff" : "#1a1240";
    scene.background = new THREE.Color(color);
    scene.fog = inDrive ? new THREE.Fog("#b9cdf5", 12, 55) : new THREE.Fog("#1a1240", 10, 30);
  }, [inDrive, scene]);

  // Title & outro: car on a spinning turntable
  if (!inDrive) {
    const local = inTitle ? frame : frame - tl.outro.start;
    const spin = local * 0.035 + (inTitle ? -0.6 : 0.9);
    const drop = inTitle
      ? interpolate(frame, [0, 18], [6, 0], { extrapolateRight: "clamp", easing: Easing.bounce })
      : 0;
    const camDist = inTitle ? 11 : interpolate(local, [0, 100], [9, 10.5]);
    return (
      <>
        <CameraRig pos={[0, 3.6, camDist]} look={[0, 0.9, 0]} />
        <ambientLight intensity={0.9} color="#8a7cff" />
        <directionalLight position={[4, 8, 5]} intensity={2.2} color="#fff1dc" />
        <group position={[0, drop, inTitle ? 0 : 1.4]} rotation={[0, spin, 0]}>
          <Turntable />
          <Car wheelSpin={0} />
        </group>
      </>
    );
  }

  // Drive: chase cam behind the car, world scrolls toward camera
  const local = frame - tl.drive.start;
  const speed = interpolate(local, [0, 20], [0.2, 0.9], { extrapolateRight: "clamp" });
  const travel = local * 0.9 - (0.9 - speed) * 10;
  const sway = Math.sin(local * 0.06) * 0.35;
  const camX = interpolate(local, [0, 60, 170], [-3.8, -2.4, 2.8]);
  const camZ = interpolate(local, [0, 60, 170], [7.5, 9, 8.5]);
  return (
    <>
      <CameraRig pos={[camX, 3.4, camZ]} look={[sway * 0.5, -1.2, -2]} />
      <ambientLight intensity={1.1} color="#c9d6ff" />
      <directionalLight position={[-6, 10, 4]} intensity={2.4} color="#fff4e0" />
      <Road travel={travel} />
      <Trees travel={travel} />
      <group position={[sway, Math.sin(local * 0.9) * 0.015, 0]} rotation={[0, -sway * 0.08, 0]}>
        <Car wheelSpin={travel * 2.5} />
      </group>
    </>
  );
};
