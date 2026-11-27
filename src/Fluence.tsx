/**
 * Low-poly Renault Fluence GT Line (2015+ facelift), PS1 style.
 * Built in a "profile frame": x = length (front = +x), y = up, z = width.
 * The outer group rotates it so the car's front faces -Z, like the rest of the scenes.
 * Real proportions: 4.62 m long, 1.81 m wide, 1.48 m tall, 2.70 m wheelbase.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { psx, basic } from "./psx";

type Station = { x: number; b: number; belt: number; top: number; hw: number; tw: number };
// Cross-sections from the front bumper to the rear bumper
const ST: Station[] = [
  { x: 2.31, b: 0.32, belt: 0.6, top: 0.63, hw: 0.72, tw: 0.6 }, // nose
  { x: 2.2, b: 0.27, belt: 0.76, top: 0.79, hw: 0.87, tw: 0.74 }, // hood front / headlights
  { x: 1.75, b: 0.25, belt: 0.87, top: 0.91, hw: 0.905, tw: 0.8 }, // hood
  { x: 1.02, b: 0.25, belt: 0.97, top: 1.0, hw: 0.905, tw: 0.8 }, // windshield base
  { x: 0.3, b: 0.25, belt: 1.01, top: 1.46, hw: 0.905, tw: 0.68 }, // roof front
  { x: -0.75, b: 0.25, belt: 1.04, top: 1.47, hw: 0.905, tw: 0.68 }, // roof rear
  { x: -1.3, b: 0.26, belt: 1.06, top: 1.3, hw: 0.9, tw: 0.71 }, // rear glass
  { x: -1.74, b: 0.28, belt: 1.07, top: 1.1, hw: 0.88, tw: 0.8 }, // trunk lid start
  { x: -2.22, b: 0.31, belt: 1.05, top: 1.08, hw: 0.84, tw: 0.78 }, // trunk edge
  { x: -2.31, b: 0.36, belt: 0.97, top: 1.0, hw: 0.74, tw: 0.66 }, // rear face
];
// What each segment between stations is: glassSide = side window, glassTop = windshield/rear glass
const SEG: { glassSide?: boolean; glassTop?: boolean }[] = [
  {}, {}, {},
  { glassSide: true, glassTop: true }, // A-pillar zone: front door glass + windshield
  { glassSide: true }, // roof over side windows
  { glassSide: true, glassTop: true }, // rear door glass + rear window
  { glassTop: true }, // C-pillar + rear window
  {}, {},
];

const BODY = new THREE.Color("#f3f3ef");
const GLASS = new THREE.Color("#18202c");
const UNDER = new THREE.Color("#161616");

// Half cross-section, bottom -> roof centre: [y, z]
const ring = (s: Station): [number, number][] => [
  [s.b, s.hw * 0.88],
  [s.b + 0.16, s.hw],
  [s.belt - 0.06, s.hw],
  [s.belt, s.hw - 0.03],
  [s.belt + (s.top - s.belt) * 0.85, s.tw],
  [s.top, s.tw * 0.78],
  [s.top, 0],
];

const buildBody = () => {
  const pos: number[] = [];
  const col: number[] = [];
  const tri = (a: number[], b: number[], c: number[], color: THREE.Color) => {
    pos.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) col.push(color.r, color.g, color.b);
  };
  const quad = (a: number[], b: number[], c: number[], d: number[], color: THREE.Color) => {
    tri(a, b, c, color);
    tri(a, c, d, color);
  };
  const rings = ST.map((s) => ring(s).map(([y, z]) => [s.x, y, z]));
  const mirror = (p: number[]) => [p[0], p[1], -p[2]];

  for (let k = 0; k < ST.length - 1; k++) {
    const A = rings[k], B = rings[k + 1], seg = SEG[k];
    for (let i = 0; i < 6; i++) {
      let c = BODY;
      if (i === 3 && seg.glassSide) c = GLASS;
      if (i === 5 && seg.glassTop) c = GLASS;
      quad(A[i], A[i + 1], B[i + 1], B[i], c);
      quad(mirror(A[i]), mirror(B[i]), mirror(B[i + 1]), mirror(A[i + 1]), c);
    }
    quad(A[0], B[0], mirror(B[0]), mirror(A[0]), UNDER);
  }
  // Front and rear caps (fan from the centre)
  for (const k of [0, ST.length - 1]) {
    const R = rings[k];
    const full = [...R, ...R.slice(0, 6).reverse().map(mirror)];
    const cy = full.reduce((a, p) => a + p[1], 0) / full.length;
    const centre = [R[0][0], cy, 0];
    for (let i = 0; i < full.length; i++) tri(centre, full[i], full[(i + 1) % full.length], BODY);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return g;
};

// Flat polygon from explicit 3D points (fan)
const polyGeo = (pts: number[][]) => {
  const pos: number[] = [];
  for (let i = 1; i < pts.length - 1; i++) pos.push(...pts[0], ...pts[i], ...pts[i + 1]);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  return g;
};
const mirrorPts = (pts: number[][]) => pts.map((p) => [p[0], p[1], -p[2]]);

// Thin bar between two points in the XY plane
const Bar: React.FC<{ a: [number, number]; b: [number, number]; z: number; h: number; d: number; m: THREE.Material }> = ({ a, b, z, h, d, m }) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} rotation={[0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])]} material={m}>
      <boxGeometry args={[len, h, d]} />
    </mesh>
  );
};

const FRONT_AXLE = 1.38;
const REAR_AXLE = -1.32;
const WHEEL_R = 0.32;

export const Fluence: React.FC<{ wheelSpin: number; brake?: boolean }> = ({ wheelSpin, brake }) => {
  const g = useMemo(() => {
    // Swept headlight (right side), slightly proud of the surface
    const head = [
      [2.322, 0.575, 0.32], [2.306, 0.675, 0.32], [2.212, 0.8, 0.78], [2.235, 0.745, 0.875], [2.29, 0.62, 0.76],
    ];
    const headInner = [
      [2.327, 0.6, 0.38], [2.312, 0.665, 0.38], [2.26, 0.735, 0.6], [2.284, 0.67, 0.64],
    ];
    const wheel = new THREE.CylinderGeometry(WHEEL_R, WHEEL_R, 0.22, 12);
    wheel.rotateX(Math.PI / 2);
    const rim = new THREE.CylinderGeometry(0.215, 0.215, 0.232, 10);
    rim.rotateX(Math.PI / 2);
    const cap = new THREE.CylinderGeometry(0.05, 0.05, 0.25, 6);
    cap.rotateX(Math.PI / 2);
    return {
      body: buildBody(),
      headR: polyGeo(head),
      headL: polyGeo(mirrorPts(head)),
      headInR: polyGeo(headInner),
      headInL: polyGeo(mirrorPts(headInner)),
      arch: new THREE.CircleGeometry(0.42, 8, 0, Math.PI),
      wheel, rim, cap,
    };
  }, []);

  const m = useMemo(
    () => ({
      body: psx("#ffffff", { vertexColors: true, side: THREE.DoubleSide }),
      paint: psx("#f3f3ef"),
      black: psx("#141414", { side: THREE.DoubleSide }),
      glass: psx("#18202c"),
      chrome: psx("#d6dbe1"),
      lamp: basic("#e3ecf6"),
      lampDark: psx("#2a2f38", { side: THREE.DoubleSide }),
      led: basic("#f4fbff"),
      plate: basic("#ecece6"),
      tail: basic("#ff2a2a"),
      tailDim: basic("#7a1414"),
      tire: psx("#151515"),
      rim: psx("#3a3e45"),
      spoke: psx("#c4c9cf"),
      arch: psx("#0c0c0c", { side: THREE.DoubleSide }),
    }),
    []
  );

  const tail = brake === false ? m.tailDim : m.tail;
  const sides = [1, -1];

  return (
    <group rotation={[0, Math.PI / 2, 0]}>
      <mesh geometry={g.body} material={m.body} />

      {/* ---- front ---- */}
      <mesh geometry={g.headR} material={m.lamp} />
      <mesh geometry={g.headL} material={m.lamp} />
      <mesh geometry={g.headInR} material={m.lampDark} />
      <mesh geometry={g.headInL} material={m.lampDark} />
      {/* upper grille band + Renault diamond */}
      <mesh position={[2.312, 0.625, 0]} rotation={[0, 0, 0.35]} material={m.black}><boxGeometry args={[0.03, 0.07, 0.66]} /></mesh>
      <mesh position={[2.33, 0.6, 0]} scale={[0.3, 1.25, 0.85]} material={m.chrome}><octahedronGeometry args={[0.1, 0]} /></mesh>
      {/* plate, lower grille, side vents with LED strips */}
      <mesh position={[2.322, 0.49, 0]} material={m.plate}><boxGeometry args={[0.02, 0.1, 0.38]} /></mesh>
      <mesh position={[2.318, 0.37, 0]} material={m.black}><boxGeometry args={[0.03, 0.1, 0.84]} /></mesh>
      {sides.map((s) => (
        <group key={`fv${s}`}>
          <mesh position={[2.316, 0.43, s * 0.54]} material={m.black}><boxGeometry args={[0.03, 0.12, 0.26]} /></mesh>
          <mesh position={[2.33, 0.455, s * 0.54]} material={m.led}><boxGeometry args={[0.02, 0.025, 0.22]} /></mesh>
        </group>
      ))}

      {/* ---- rear ---- */}
      {sides.map((s) => (
        <group key={`rl${s}`}>
          <mesh position={[-2.318, 0.87, s * 0.5]} material={tail}><boxGeometry args={[0.03, 0.15, 0.4]} /></mesh>
          <mesh position={[-2.2, 0.9, s * 0.835]} rotation={[0, s * 0.35, 0]} material={tail}><boxGeometry args={[0.26, 0.13, 0.03]} /></mesh>
        </group>
      ))}
      <mesh position={[-2.322, 0.86, 0]} material={m.chrome}><boxGeometry args={[0.02, 0.035, 0.56]} /></mesh>
      <mesh position={[-2.335, 0.79, 0]} scale={[0.3, 1.1, 0.75]} material={m.chrome}><octahedronGeometry args={[0.1, 0]} /></mesh>
      <mesh position={[-2.322, 0.63, 0]} material={m.plate}><boxGeometry args={[0.02, 0.11, 0.38]} /></mesh>
      <mesh position={[-2.31, 0.44, 0]} material={m.black}><boxGeometry args={[0.04, 0.08, 1.0]} /></mesh>

      {/* ---- roof: sunroof + shark fin ---- */}
      <mesh position={[0.02, 1.472, 0]} material={m.glass}><boxGeometry args={[0.6, 0.012, 0.78]} /></mesh>
      <mesh position={[-0.68, 1.5, 0]} rotation={[0, 0, -0.35]} material={m.black}><boxGeometry args={[0.18, 0.06, 0.05]} /></mesh>

      {/* ---- sides ---- */}
      {sides.map((s) => (
        <group key={`sd${s}`}>
          {/* chrome window line */}
          <Bar a={[1.02, 0.975]} b={[0.3, 1.015]} z={s * 0.884} h={0.022} d={0.012} m={m.chrome} />
          <Bar a={[0.3, 1.015]} b={[-0.75, 1.045]} z={s * 0.884} h={0.022} d={0.012} m={m.chrome} />
          <Bar a={[-0.75, 1.045]} b={[-1.3, 1.065]} z={s * 0.879} h={0.022} d={0.012} m={m.chrome} />
          {/* black B-pillar */}
          <mesh position={[-0.2, 1.22, s * 0.79]} rotation={[-s * 0.48, 0, 0]} material={m.black}><boxGeometry args={[0.09, 0.42, 0.012]} /></mesh>
          {/* mirror */}
          <mesh position={[0.9, 1.05, s * 0.955]} material={m.paint}><boxGeometry args={[0.2, 0.11, 0.15]} /></mesh>
          <mesh position={[0.93, 1.0, s * 0.895]} material={m.black}><boxGeometry args={[0.12, 0.05, 0.06]} /></mesh>
          {/* door shut lines + handles */}
          {[1.0, 0.3, -0.78].map((x) => (
            <mesh key={x} position={[x, 0.66, s * 0.907]} material={m.arch}><boxGeometry args={[0.012, 0.56, 0.004]} /></mesh>
          ))}
          <mesh position={[0.2, 0.88, s * 0.912]} material={m.chrome}><boxGeometry args={[0.13, 0.03, 0.012]} /></mesh>
          <mesh position={[-0.88, 0.9, s * 0.912]} material={m.chrome}><boxGeometry args={[0.13, 0.03, 0.012]} /></mesh>
          {/* wheel arches */}
          {[FRONT_AXLE, REAR_AXLE].map((x) => (
            <mesh key={`a${x}`} geometry={g.arch} position={[x, WHEEL_R, s * 0.909]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} material={m.arch} />
          ))}
        </group>
      ))}

      {/* ---- wheels: dark 5-spoke alloys ---- */}
      {[FRONT_AXLE, REAR_AXLE].flatMap((x) =>
        sides.map((s) => (
          <group key={`w${x}${s}`} position={[x, WHEEL_R, s * 0.8]} rotation={[0, 0, -wheelSpin]}>
            <mesh geometry={g.wheel} material={m.tire} />
            <mesh geometry={g.rim} material={m.rim} />
            <mesh geometry={g.cap} material={m.spoke} />
            {[0, 1, 2, 3, 4].map((i) => (
              <mesh key={i} position={[0, 0, s * 0.118]} rotation={[0, 0, (i * Math.PI * 2) / 5]} material={m.spoke}>
                <boxGeometry args={[0.045, 0.4, 0.01]} />
              </mesh>
            ))}
          </group>
        ))
      )}
    </group>
  );
};
