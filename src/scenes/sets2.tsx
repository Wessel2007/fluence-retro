/**
 * More reusable low-poly sets (video 04 — tutorial do CVT Monitor).
 * Every set takes a mood/variation prop so later videos can reuse it without looking the same.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { psx, basic, pixelTex, rnd } from "../Scene3D";

/* ---------- home garage with a roll-up door (car faces the camera) ---------- */
export type GarageMood = "morning" | "night";
export const HomeGarage: React.FC<{ mood: GarageMood; door: number }> = ({ mood, door }) => {
  const night = mood === "night";
  const m = useMemo(() => {
    const floor = pixelTex(16, 16, (x, y) => {
      const n = rnd(x * 5 + y * 19) * 18;
      return night ? [70 + n, 70 + n, 78 + n] : [150 + n, 146 + n, 140 + n];
    });
    floor.repeat.set(4, 4);
    const brick = pixelTex(16, 8, (x, y) => {
      const mortar = y % 4 === 0 || (x + (Math.floor(y / 4) % 2) * 4) % 8 === 0;
      if (mortar) return night ? [60, 56, 60] : [214, 206, 196];
      const n = rnd(x * 3 + y * 11) * 20;
      return night ? [110 + n, 62, 56] : [186 + n, 104 + n / 2, 82];
    });
    brick.repeat.set(3, 3);
    const doorT = pixelTex(8, 16, (x, y) => (y % 4 === 0 ? [150, 156, 166] : [206, 212, 220]));
    doorT.repeat.set(4, 2);
    const drive = pixelTex(8, 8, (x, y) => {
      const n = rnd(x * 7 + y) * 14;
      return night ? [44 + n, 46 + n, 56 + n] : [170 + n, 170 + n, 164 + n];
    });
    drive.repeat.set(6, 6);
    return {
      floor: new THREE.MeshLambertMaterial({ map: floor }),
      wall: new THREE.MeshLambertMaterial({ map: brick }),
      inner: psx(night ? "#3a3d4a" : "#e7e1d4"),
      door: new THREE.MeshLambertMaterial({ map: doorT }),
      drive: new THREE.MeshLambertMaterial({ map: drive }),
      roof: psx(night ? "#4a2a2a" : "#a8432e"),
      lamp: basic(night ? "#fff0b0" : "#fffbe8"),
      shelf: psx("#7a5532"),
      box1: psx("#c9a46a"),
      box2: psx("#3a6fd8"),
      tire: psx("#151515"),
      grass: psx(night ? "#1f3a24" : "#4f9a3e"),
      board: psx("#5a4a3a"),
      tool: basic("#c9d2dc"),
    };
  }, [night]);
  const doorY = 1.6 + door * 2.7;
  return (
    <>
      {/* driveway + lawn */}
      {/* surfaces don't overlap and sit at clearly different heights (no z-fighting) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 9.5]} material={m.drive}><planeGeometry args={[7, 12]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 6]} material={m.grass}><planeGeometry args={[60, 40]} /></mesh>
      {/* interior */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 0]} material={m.floor}><planeGeometry args={[6.4, 7]} /></mesh>
      <mesh position={[0, 1.6, -3.5]} material={m.inner}><boxGeometry args={[6.4, 3.2, 0.1]} /></mesh>
      {[-3.2, 3.2].map((x) => (
        <mesh key={x} position={[x, 1.6, 0]} material={m.inner}><boxGeometry args={[0.1, 3.2, 7]} /></mesh>
      ))}
      <mesh position={[0, 3.2, 0]} material={m.inner}><boxGeometry args={[6.4, 0.1, 7]} /></mesh>
      {/* ceiling lamp */}
      <mesh position={[0, 3.12, 0]} material={m.lamp}><boxGeometry args={[1.8, 0.06, 0.25]} /></mesh>
      {/* shelf with boxes on the left wall */}
      <mesh position={[-2.85, 1.5, -1.2]} material={m.shelf}><boxGeometry args={[0.6, 0.08, 2.4]} /></mesh>
      <mesh position={[-2.85, 2.3, -1.2]} material={m.shelf}><boxGeometry args={[0.6, 0.08, 2.4]} /></mesh>
      <mesh position={[-2.85, 1.78, -1.8]} material={m.box1}><boxGeometry args={[0.5, 0.5, 0.6]} /></mesh>
      <mesh position={[-2.85, 1.72, -0.9]} material={m.box2}><boxGeometry args={[0.45, 0.38, 0.5]} /></mesh>
      <mesh position={[-2.85, 2.55, -1.4]} material={m.box1}><boxGeometry args={[0.5, 0.42, 0.8]} /></mesh>
      {/* tyres stacked + tool board on the right wall */}
      {[0.16, 0.48, 0.8].map((y) => (
        <mesh key={y} position={[2.6, y, -2.6]} material={m.tire}><cylinderGeometry args={[0.42, 0.42, 0.3, 10]} /></mesh>
      ))}
      <mesh position={[3.13, 1.9, -0.8]} material={m.board}><boxGeometry args={[0.04, 1.1, 1.8]} /></mesh>
      {[-1.4, -1.0, -0.6, -0.2].map((z) => (
        <mesh key={z} position={[3.09, 1.9, z]} material={m.tool}><boxGeometry args={[0.04, 0.6, 0.08]} /></mesh>
      ))}
      {/* facade: pillars, lintel, gable roof */}
      {[-4.4, 4.4].map((x) => (
        <mesh key={x} position={[x, 1.8, 3.5]} material={m.wall}><boxGeometry args={[2.4, 3.6, 0.3]} /></mesh>
      ))}
      <mesh position={[0, 3.6, 3.5]} material={m.wall}><boxGeometry args={[11.2, 0.9, 0.3]} /></mesh>
      <mesh position={[0, 4.6, 0.2]} rotation={[0, 0, Math.PI / 4]} material={m.roof}><boxGeometry args={[4.6, 4.6, 7.4]} /></mesh>
      {/* outside lamp */}
      <mesh position={[3.6, 3.0, 3.7]} material={m.lamp}><boxGeometry args={[0.3, 0.4, 0.2]} /></mesh>
      {/* roll-up door */}
      <mesh position={[0, doorY, 3.45]} material={m.door}><boxGeometry args={[6.4, 3.2, 0.12]} /></mesh>
    </>
  );
};

/* ---------- ELM327 scanner (blue, OBD trapezoid plug on +Z) ---------- */
export const Scanner3D: React.FC<{ led?: boolean }> = ({ led }) => {
  const m = useMemo(() => ({ body: psx("#1f56d8"), plug: psx("#0f0f12"), label: basic("#f2f2f2"), led: basic(led ? "#3dff6a" : "#14301c"), pin: psx("#c9a24a") }), [led]);
  return (
    <group>
      <mesh material={m.body}><boxGeometry args={[1.0, 0.5, 1.4]} /></mesh>
      <mesh position={[0, 0.252, -0.1]} material={m.label}><boxGeometry args={[0.6, 0.01, 0.5]} /></mesh>
      <mesh position={[0.3, 0.252, 0.45]} material={m.led}><boxGeometry args={[0.1, 0.02, 0.1]} /></mesh>
      <mesh position={[0, 0, 0.85]} material={m.plug}><boxGeometry args={[0.9, 0.36, 0.3]} /></mesh>
      {[-0.3, -0.1, 0.1, 0.3].map((x) => (
        <mesh key={x} position={[x, 0.05, 1.01]} material={m.pin}><boxGeometry args={[0.06, 0.1, 0.02]} /></mesh>
      ))}
    </group>
  );
};

/* ---------- Android phone (screen faces +Z) ---------- */
export const Phone3D: React.FC<{ screen?: string }> = ({ screen = "#2a6cff" }) => {
  const m = useMemo(() => ({ body: psx("#1a1c22"), scr: basic(screen), cam: basic("#0a0a0a"), bar: basic("#ffd83a") }), [screen]);
  return (
    <group>
      <mesh material={m.body}><boxGeometry args={[1.3, 2.6, 0.14]} /></mesh>
      <mesh position={[0, 0, 0.075]} material={m.scr}><boxGeometry args={[1.14, 2.36, 0.01]} /></mesh>
      <mesh position={[0, 0.55, 0.082]} material={m.bar}><boxGeometry args={[0.8, 0.5, 0.01]} /></mesh>
      <mesh position={[0, 1.1, 0.082]} material={m.cam}><boxGeometry args={[0.1, 0.1, 0.01]} /></mesh>
    </group>
  );
};

/* ---------- workbench with pegboard (objects go on top at y≈0) ---------- */
export type BenchMood = "day" | "lamp";
export const Workbench: React.FC<{ mood: BenchMood }> = ({ mood }) => {
  const lamp = mood === "lamp";
  const m = useMemo(() => {
    const wood = pixelTex(16, 8, (x, y) => {
      const g = Math.sin(x * 0.9 + y * 2.3) * 10 + rnd(x + y * 31) * 14;
      return [150 + g, 98 + g * 0.7, 54 + g * 0.4];
    });
    wood.repeat.set(3, 2);
    const peg = pixelTex(8, 8, (x, y) => (x % 4 === 2 && y % 4 === 2 ? [60, 46, 30] : lamp ? [150, 118, 80] : [196, 164, 118]));
    peg.repeat.set(8, 4);
    return {
      top: new THREE.MeshLambertMaterial({ map: wood }),
      peg: new THREE.MeshLambertMaterial({ map: peg }),
      leg: psx("#3a3d44"),
      floor: psx(lamp ? "#1d1f28" : "#5a5f6a"),
      tool: psx("#d84a2a"),
      tool2: psx("#9aa3ad"),
      mug: psx("#e9e9e9"),
      cable: psx("#111111"),
      lampHead: basic("#ffe9a8"),
    };
  }, [lamp]);
  return (
    <>
      <mesh position={[0, -0.25, 0]} material={m.top}><boxGeometry args={[9, 0.5, 4]} /></mesh>
      {[[-4, -1.6], [4, -1.6], [-4, 1.6], [4, 1.6]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, -2.5, z]} material={m.leg}><boxGeometry args={[0.3, 4, 0.3]} /></mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -4.5, 0]} material={m.floor}><planeGeometry args={[40, 40]} /></mesh>
      <mesh position={[0, 2.5, -2.2]} material={m.peg}><boxGeometry args={[11, 6, 0.1]} /></mesh>
      {/* tools hanging */}
      <mesh position={[-3.2, 2.6, -2.1]} rotation={[0, 0, 0.3]} material={m.tool}><boxGeometry args={[0.25, 1.6, 0.08]} /></mesh>
      <mesh position={[-2.4, 2.4, -2.1]} material={m.tool2}><boxGeometry args={[0.18, 1.4, 0.08]} /></mesh>
      <mesh position={[3.0, 2.8, -2.1]} material={m.tool2}><torusGeometry args={[0.55, 0.08, 4, 10]} /></mesh>
      {/* mug + coiled cable on the bench */}
      <mesh position={[3.2, 0.4, 0.3]} material={m.mug}><cylinderGeometry args={[0.35, 0.32, 0.8, 8]} /></mesh>
      <mesh position={[-3.0, 0.05, 0.9]} rotation={[Math.PI / 2, 0, 0]} material={m.cable}><torusGeometry args={[0.5, 0.06, 4, 10]} /></mesh>
      {lamp && <mesh position={[2.2, 4.6, 0.6]} material={m.lampHead}><coneGeometry args={[0.7, 0.6, 6, 1, true]} /></mesh>}
    </>
  );
};

/* ---------- gas station canopy + pumps + convenience store ---------- */
export type StationMood = "night" | "dawn";
export const GasStation: React.FC<{ mood: StationMood; f: number }> = ({ mood, f }) => {
  const night = mood === "night";
  const m = useMemo(() => {
    const ground = pixelTex(16, 16, (x, y) => {
      if (y % 8 === 0) return night ? [70, 70, 80] : [130, 128, 130];
      const n = rnd(x * 11 + y * 3) * 14;
      return night ? [40 + n, 40 + n, 48 + n] : [100 + n, 98 + n, 104 + n];
    });
    ground.repeat.set(8, 8);
    const store = pixelTex(8, 4, (x, y) => (x % 4 !== 0 && y > 0 && y < 3 ? (night ? [255, 226, 140] : [150, 190, 220]) : [235, 235, 235]));
    store.repeat.set(4, 1);
    return {
      ground: new THREE.MeshLambertMaterial({ map: ground }),
      canopy: psx("#f2f2f2"),
      stripe: basic("#e8262e"),
      under: basic(night ? "#fff6d8" : "#f4f4f4"),
      pillar: psx("#d9d9d9"),
      pump: psx("#e8262e"),
      pumpScreen: basic("#3dff6a"),
      hose: psx("#111111"),
      store: new THREE.MeshLambertMaterial({ map: store }),
      roof: psx("#2a2d36"),
      sign: basic("#ffd83a"),
      signPole: psx("#5a5f6a"),
      island: psx("#9aa3ad"),
    };
  }, [night]);
  const blink = Math.floor(f / 20) % 2 === 0;
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} material={m.ground}><planeGeometry args={[60, 60]} /></mesh>
      {/* canopy */}
      <mesh position={[0, 4.4, -2]} material={m.canopy}><boxGeometry args={[12, 0.6, 7]} /></mesh>
      <mesh position={[0, 4.4, 1.52]} material={m.stripe}><boxGeometry args={[12.02, 0.3, 0.02]} /></mesh>
      <mesh position={[0, 4.09, -2]} material={m.under}><boxGeometry args={[10, 0.02, 5]} /></mesh>
      {[[-4.5, -4.5], [4.5, -4.5], [-4.5, 0.5], [4.5, 0.5]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 2.05, z]} material={m.pillar}><boxGeometry args={[0.4, 4.1, 0.4]} /></mesh>
      ))}
      {/* pump islands */}
      {[-2.6, 2.6].map((x) => (
        <group key={x} position={[x, 0, -2.4]}>
          <mesh position={[0, 0.12, 0]} material={m.island}><boxGeometry args={[1.2, 0.24, 3]} /></mesh>
          <mesh position={[0, 1.0, 0]} material={m.pump}><boxGeometry args={[0.8, 1.6, 0.6]} /></mesh>
          <mesh position={[0, 1.4, 0.31]} material={m.pumpScreen}><boxGeometry args={[0.4, 0.25, 0.02]} /></mesh>
          <mesh position={[0.45, 0.9, 0.1]} material={m.hose}><boxGeometry args={[0.08, 1.0, 0.08]} /></mesh>
        </group>
      ))}
      {/* convenience store */}
      <mesh position={[-9, 1.6, -10]} material={m.store}><boxGeometry args={[7, 3.2, 4]} /></mesh>
      <mesh position={[-9, 3.35, -10]} material={m.roof}><boxGeometry args={[7.4, 0.3, 4.4]} /></mesh>
      <mesh position={[-9, 3.0, -7.95]} material={m.stripe}><boxGeometry args={[7, 0.4, 0.05]} /></mesh>
      {/* price sign */}
      <mesh position={[8, 3, -6]} material={m.signPole}><boxGeometry args={[0.3, 6, 0.3]} /></mesh>
      <mesh position={[8, 6.4, -6]} material={blink ? m.sign : m.stripe}><boxGeometry args={[2.2, 1.6, 0.3]} /></mesh>
    </>
  );
};

/* ---------- cockpit seen from the driver's seat ---------- */
export const Cockpit: React.FC<{ glow: number; f: number }> = ({ glow, f }) => {
  const m = useMemo(() => {
    const c = new THREE.Color("#0b1030").lerp(new THREE.Color("#2fd0ff"), glow);
    const c2 = new THREE.Color("#140a04").lerp(new THREE.Color("#ff8a1c"), glow);
    return {
      dash: psx("#1e2026"), hood: psx("#e9e9ee"), wheel: psx("#151619"), center: psx("#2b2d33"),
      ring: basic(`#${c.getHexString()}`), ring2: basic(`#${c2.getHexString()}`), face: basic("#05060a"),
      screen: basic(glow > 0.5 ? "#2a6cff" : "#0a0f20"), needle: basic("#ff2a2a"), road: psx("#20222c"), line: basic("#f2f2f2"),
    };
  }, [glow]);
  const needle = glow * 1.6;
  const dash = ((f * 0.25) % 4) - 4;
  return (
    <>
      {/* road through the windshield */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, -30]} material={m.road}><planeGeometry args={[14, 60]} /></mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[0, -1.18, dash - i * 4 - 4]} material={m.line}><boxGeometry args={[0.15, 0.01, 1.6]} /></mesh>
      ))}
      {/* white bonnet */}
      <mesh position={[0, -0.6, -3.2]} rotation={[0.12, 0, 0]} material={m.hood}><boxGeometry args={[4.4, 0.1, 2.6]} /></mesh>
      {/* dashboard */}
      <mesh position={[0, -0.55, -1.4]} material={m.dash}><boxGeometry args={[6, 0.9, 1.2]} /></mesh>
      {/* cluster hood + two dials */}
      <mesh position={[-0.9, -0.02, -1.25]} material={m.dash}><boxGeometry args={[1.8, 0.4, 0.7]} /></mesh>
      {[[-1.35, m.ring], [-0.45, m.ring2]].map(([x, mat], i) => (
        <group key={i} position={[x as number, -0.32, -0.79]}>
          <mesh material={m.face}><circleGeometry args={[0.32, 10]} /></mesh>
          <mesh position={[0, 0, 0.005]} material={mat as THREE.Material}><ringGeometry args={[0.26, 0.32, 10]} /></mesh>
          <mesh position={[0, 0, 0.01]} rotation={[0, 0, 2.2 - needle - i * 0.3]} material={m.needle}><boxGeometry args={[0.03, 0.24, 0.01]} /></mesh>
        </group>
      ))}
      {/* centre stack + multimedia screen */}
      <mesh position={[0.9, -0.55, -0.85]} material={m.center}><boxGeometry args={[0.9, 0.8, 0.1]} /></mesh>
      <mesh position={[0.9, -0.42, -0.79]} material={m.screen}><boxGeometry args={[0.7, 0.36, 0.01]} /></mesh>
      {/* steering wheel */}
      <group position={[-0.9, -0.55, -0.45]} rotation={[0.35, 0, 0]}>
        <mesh material={m.wheel}><torusGeometry args={[0.62, 0.07, 4, 14]} /></mesh>
        <mesh material={m.wheel}><boxGeometry args={[1.2, 0.12, 0.06]} /></mesh>
        <mesh position={[0, -0.3, 0]} material={m.wheel}><boxGeometry args={[0.12, 0.6, 0.06]} /></mesh>
      </group>
    </>
  );
};
