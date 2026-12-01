/**
 * Reusable low-poly sets (PS1 style). Every set takes variation props (time of day / palette)
 * so later videos can reuse them without looking the same.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { psx, basic, pixelTex, rnd } from "../Scene3D";

/* ---------- generic traffic car (front faces -Z) ---------- */
export const TrafficCar: React.FC<{ color: string; pos: [number, number, number]; brake?: boolean; heads?: boolean; rotY?: number }> = ({ color, pos, brake, heads, rotY = 0 }) => {
  const m = useMemo(
    () => ({ body: psx(color), glass: psx("#1c2838"), tire: psx("#151515"), tail: basic(brake ? "#ff2a2a" : "#7a1414"), head: basic(heads ? "#fff6c8" : "#c9d2dc") }),
    [color, brake, heads]
  );
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.58, 0]} material={m.body}><boxGeometry args={[1.76, 0.56, 4.2]} /></mesh>
      <mesh position={[0, 1.1, 0.25]} material={m.body}><boxGeometry args={[1.56, 0.5, 2.1]} /></mesh>
      <mesh position={[0, 1.1, 0.25]} material={m.glass}><boxGeometry args={[1.6, 0.36, 1.9]} /></mesh>
      {[0.6, -0.6].map((x) => (
        <React.Fragment key={x}>
          <mesh position={[x, 0.68, 2.11]} material={m.tail}><boxGeometry args={[0.42, 0.14, 0.03]} /></mesh>
          <mesh position={[x, 0.68, -2.11]} material={m.head}><boxGeometry args={[0.38, 0.12, 0.03]} /></mesh>
        </React.Fragment>
      ))}
      {[[0.82, 1.35], [-0.82, 1.35], [0.82, -1.35], [-0.82, -1.35]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.32, z]} rotation={[0, 0, Math.PI / 2]} material={m.tire}>
          <cylinderGeometry args={[0.32, 0.32, 0.22, 8]} />
        </mesh>
      ))}
    </group>
  );
};

/* ---------- city street with low-poly buildings ---------- */
export type CityMood = "noon" | "night";
export const CityStreet: React.FC<{ mood: CityMood; travel?: number }> = ({ mood, travel = 0 }) => {
  const night = mood === "night";
  const mats = useMemo(() => {
    const asphalt = pixelTex(16, 16, (x, y) => {
      if ((x === 0 || x === 15) && y < 9) return [230, 230, 230];
      const n = rnd(x * 17 + y * 5) * 14;
      return night ? [30 + n, 30 + n, 40 + n] : [78 + n, 76 + n, 80 + n];
    });
    asphalt.repeat.set(2, 30);
    const walk = new THREE.MeshLambertMaterial({ color: night ? "#3b3d48" : "#b9b2a4" });
    const palette = night ? ["#2c2f4a", "#3a2f4f", "#24384a", "#40363a"] : ["#d9c9a8", "#c98f6b", "#9fb3c4", "#e0dccf", "#b7a6c9"];
    const builds = palette.map((c, i) => {
      const col = new THREE.Color(c);
      const t = pixelTex(8, 8, (x, y) => {
        const win = x % 4 !== 0 && y % 4 !== 0;
        if (!win) return [col.r * 255, col.g * 255, col.b * 255];
        if (night) return rnd(x * 7 + y * 3 + i * 11) > 0.45 ? [255, 214, 110] : [20, 24, 40];
        return [60, 80, 110];
      });
      t.repeat.set(2, 3);
      return new THREE.MeshLambertMaterial({ map: t });
    });
    const roof = psx(night ? "#15161f" : "#7a7168");
    return { asphalt: new THREE.MeshLambertMaterial({ map: asphalt }), walk, builds, roof };
  }, [night]);
  mats.asphalt.map!.offset.y = travel / 6.6;

  const span = 140;
  const blocks = Array.from({ length: 24 }, (_, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    const z = ((((Math.floor(i / 2) * 11.5 + travel) % span) + span) % span) - 110;
    const h = 7 + rnd(i * 3.3) * 16;
    const w = 6 + rnd(i * 1.7) * 3;
    return { x: side * (10 + w / 2), z, h, w, i };
  });
  const lamps = Array.from({ length: 10 }, (_, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    const z = ((((Math.floor(i / 2) * 22 + travel) % 110) + 110) % 110) - 90;
    return { x: side * 6.3, z, i };
  });
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -50]} material={mats.asphalt}><planeGeometry args={[11, 200]} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 7.5, 0.12, -50]} material={mats.walk}><boxGeometry args={[4, 0.24, 200]} /></mesh>
      ))}
      {blocks.map(({ x, z, h, w, i }) => (
        <group key={i} position={[x, h / 2, z]}>
          <mesh material={mats.builds[i % mats.builds.length]}><boxGeometry args={[w, h, 10]} /></mesh>
          <mesh position={[0, h / 2 + 0.2, 0]} material={mats.roof}><boxGeometry args={[w + 0.3, 0.4, 10.3]} /></mesh>
        </group>
      ))}
      {lamps.map(({ x, z, i }) => (
        <group key={`l${i}`} position={[x, 0, z]}>
          <mesh position={[0, 2.4, 0]} material={mats.roof}><boxGeometry args={[0.16, 4.8, 0.16]} /></mesh>
          <mesh position={[-Math.sign(x) * 0.6, 4.75, 0]} material={night ? basic("#ffe9a0") : mats.roof}><boxGeometry args={[1.2, 0.18, 0.4]} /></mesh>
        </group>
      ))}
    </>
  );
};

/* ---------- mountain backdrop + guardrail for a serra road ---------- */
export const Mountains: React.FC<{ tint: string; tint2: string; travel: number }> = ({ tint, tint2, travel }) => {
  const m = useMemo(() => ({ a: psx(tint), b: psx(tint2), rail: psx("#c9ccd2"), post: psx("#6b6f78") }), [tint, tint2]);
  const peaks = Array.from({ length: 9 }, (_, i) => ({ x: (i - 4) * 18 + rnd(i) * 8, z: -95 - rnd(i + 3) * 30, h: 26 + rnd(i * 2) * 22, r: 16 + rnd(i * 5) * 8, i }));
  const span = 60;
  const posts = Array.from({ length: 16 }, (_, i) => ({ z: ((((i * 4 + travel) % span) + span) % span) - 50, i }));
  return (
    <>
      {peaks.map(({ x, z, h, r, i }) => (
        <mesh key={i} position={[x, h / 2 - 2, z]} material={i % 2 ? m.a : m.b}><coneGeometry args={[r, h, 5]} /></mesh>
      ))}
      <mesh position={[3.9, 0.62, -20]} material={m.rail}><boxGeometry args={[0.08, 0.24, 80]} /></mesh>
      {posts.map(({ z, i }) => (
        <mesh key={`p${i}`} position={[3.95, 0.35, z]} material={m.post}><boxGeometry args={[0.12, 0.7, 0.12]} /></mesh>
      ))}
    </>
  );
};

/* ---------- headlight beams on the road (night) ---------- */
export const Beams: React.FC = () => {
  const g = useMemo(() => {
    const pts = [[-0.75, 0.03, -2.4], [0.75, 0.03, -2.4], [2.8, 0.03, -16], [-2.8, 0.03, -16]];
    const pos: number[] = [];
    [[0, 1, 2], [0, 2, 3]].forEach((t) => t.forEach((k) => pos.push(...pts[k])));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    return geo;
  }, []);
  const m = useMemo(() => new THREE.MeshBasicMaterial({ color: "#fff2b0", transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }), []);
  return <mesh geometry={g} material={m} />;
};

/* ---------- CVT cutaway: two variable pulleys and the belt ---------- */
const Pulley: React.FC<{ x: number; spin: number; mat: THREE.Material; face: THREE.Material }> = ({ x, spin, mat, face }) => (
  <group position={[x, 0, 0]} rotation={[0, 0, spin]}>
    {[1, -1].map((s) => (
      <mesh key={s} position={[0, 0, s * 0.28]} rotation={[s * Math.PI / 2, 0, 0]} material={mat}>
        <cylinderGeometry args={[0.18, 1.15, 0.42, 10]} />
      </mesh>
    ))}
    <mesh rotation={[Math.PI / 2, 0, 0]} material={face}><cylinderGeometry args={[0.12, 0.12, 1.8, 6]} /></mesh>
  </group>
);

export const CvtCutaway: React.FC<{ f: number; ratio: number; heat: number }> = ({ f, ratio, heat }) => {
  const m = useMemo(() => ({ steel: psx("#aeb6c2"), shaft: psx("#5a616c"), belt: psx("#3a3f48"), floor: psx("#1b2233") }), []);
  // ratio 0..1: 0 = low gear (small primary radius), 1 = overdrive
  const r1 = 0.45 + ratio * 0.5;
  const r2 = 0.95 - ratio * 0.5;
  const key = Math.round(ratio * 40);
  const beltG = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const a = -2, b = 2;
    for (let i = 0; i <= 16; i++) {
      const t = Math.PI / 2 + (i / 16) * Math.PI;
      pts.push(new THREE.Vector3(a + Math.cos(t) * r1, Math.sin(t) * r1, 0));
    }
    for (let i = 0; i <= 16; i++) {
      const t = -Math.PI / 2 + (i / 16) * Math.PI;
      pts.push(new THREE.Vector3(b + Math.cos(t) * r2, Math.sin(t) * r2, 0));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 48, 0.09, 4, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const glow = useMemo(() => new THREE.Color("#2fd0ff").lerp(new THREE.Color("#ff2a1a"), heat), [heat]);
  const oil = useMemo(() => new THREE.MeshBasicMaterial({ color: glow, transparent: true, opacity: 0.35, depthWrite: false }), [glow]);
  return (
    <>
      <ambientLight intensity={0.8} color={glow} />
      <directionalLight position={[3, 6, 8]} intensity={2.2} color="#fff4e0" />
      <Pulley x={-2} spin={f * 0.25} mat={m.steel} face={m.shaft} />
      <Pulley x={2} spin={f * 0.25 * (r1 / r2)} mat={m.steel} face={m.shaft} />
      <mesh geometry={beltG} material={m.belt} />
      {/* oil bath */}
      <mesh position={[0, -1.55, 0]} material={oil}><boxGeometry args={[7.4, 0.7, 2.6]} /></mesh>
      <mesh position={[0, -1.95, 0]} material={m.floor}><boxGeometry args={[8, 0.1, 3]} /></mesh>
    </>
  );
};

/* ---------- Fluence centre console: radio, flap and the OBD port ---------- */
export const Console: React.FC<{ flap: number; plug: number; screen: string }> = ({ flap, plug, screen }) => {
  const m = useMemo(
    () => ({
      dash: psx("#2b2d33"), dark: psx("#16171b"), trim: psx("#8d939c"), knob: psx("#3f434b"),
      scr: basic(screen), port: psx("#0b0b0d"), pin: psx("#c9a24a"), scan: psx("#1f56d8"), label: basic("#f2f2f2"), led: basic("#3dff6a"),
    }),
    [screen]
  );
  return (
    <>
      <mesh position={[0, 0.9, -0.25]} material={m.dash}><boxGeometry args={[2.6, 3.0, 0.4]} /></mesh>
      {/* vents */}
      {[-0.42, 0.42].map((x) => (
        <mesh key={x} position={[x, 2.05, -0.04]} material={m.dark}><boxGeometry args={[0.62, 0.32, 0.04]} /></mesh>
      ))}
      {/* radio / multimedia */}
      <mesh position={[0, 1.5, -0.03]} material={m.dark}><boxGeometry args={[1.5, 0.72, 0.06]} /></mesh>
      <mesh position={[0, 1.52, 0.005]} material={m.scr}><boxGeometry args={[1.0, 0.44, 0.02]} /></mesh>
      <mesh position={[0, 1.13, -0.02]} material={m.trim}><boxGeometry args={[1.5, 0.04, 0.04]} /></mesh>
      {/* climate knobs */}
      {[-0.5, 0, 0.5].map((x) => (
        <mesh key={x} position={[x, 0.88, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={m.knob}><cylinderGeometry args={[0.13, 0.13, 0.1, 8]} /></mesh>
      ))}
      {/* OBD port behind the flap */}
      <mesh position={[0, 0.42, -0.04]} material={m.port}><boxGeometry args={[0.5, 0.2, 0.04]} /></mesh>
      {[-0.15, -0.05, 0.05, 0.15].map((x) => (
        <mesh key={x} position={[x, 0.42, -0.015]} material={m.pin}><boxGeometry args={[0.03, 0.05, 0.02]} /></mesh>
      ))}
      {/* the little flap, hinged at its bottom edge */}
      <group position={[0, 0.27, 0.0]} rotation={[flap * 1.35, 0, 0]}>
        <mesh position={[0, 0.16, 0.0]} material={m.dash}><boxGeometry args={[0.72, 0.32, 0.03]} /></mesh>
        <mesh position={[0, 0.16, 0.018]} material={m.trim}><boxGeometry args={[0.2, 0.03, 0.01]} /></mesh>
      </group>
      {/* ELM327 scanner sliding in */}
      <group position={[0, 0.42, 0.2 + (1 - plug) * 1.6]}>
        <mesh material={m.scan}><boxGeometry args={[0.46, 0.22, 0.34]} /></mesh>
        <mesh position={[0, 0.04, 0.172]} material={m.label}><boxGeometry args={[0.3, 0.06, 0.01]} /></mesh>
        <mesh position={[0.15, -0.05, 0.172]} material={plug >= 1 ? m.led : m.dark}><boxGeometry args={[0.04, 0.04, 0.01]} /></mesh>
      </group>
    </>
  );
};

/* ---------- parking lot with painted bays ---------- */
export const ParkingLot: React.FC = () => {
  const m = useMemo(() => {
    const t = pixelTex(16, 16, (x, y) => {
      const n = rnd(x * 9 + y * 13) * 16;
      return [92 + n, 92 + n, 98 + n];
    });
    t.repeat.set(12, 12);
    return { ground: new THREE.MeshLambertMaterial({ map: t }), line: basic("#f2f2f2"), pole: psx("#6b6f78"), lamp: basic("#fff3c4"), curb: psx("#c7c2b8"), bush: psx("#3f8a3a") };
  }, []);
  const bays = Array.from({ length: 9 }, (_, i) => (i - 4) * 2.7);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} material={m.ground}><planeGeometry args={[60, 60]} /></mesh>
      {[0, -12].map((row) =>
        bays.map((x) => (
          <mesh key={`${row}${x}`} position={[x + 1.35, 0.015, row]} material={m.line}><boxGeometry args={[0.1, 0.02, 5.2]} /></mesh>
        ))
      )}
      {[-14.9, 2.8].map((z) => (
        <group key={z}>
          <mesh position={[0, 0.15, z]} material={m.curb}><boxGeometry args={[26, 0.3, 0.6]} /></mesh>
          {Array.from({ length: 7 }, (_, i) => (
            <mesh key={i} position={[(i - 3) * 4, 0.7, z + (z > 0 ? 0.8 : -0.8)]} material={m.bush}><icosahedronGeometry args={[0.8, 0]} /></mesh>
          ))}
        </group>
      ))}
      {[-8, 8].map((x) => (
        <group key={x} position={[x, 0, -6]}>
          <mesh position={[0, 3, 0]} material={m.pole}><boxGeometry args={[0.18, 6, 0.18]} /></mesh>
          <mesh position={[0, 6, 0]} material={m.lamp}><boxGeometry args={[1.2, 0.2, 0.5]} /></mesh>
        </group>
      ))}
    </>
  );
};
