import React, { useLayoutEffect } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Img, staticFile, interpolate, Easing } from "remotion";

export const FONT = "'Press Start 2P', monospace";
export const W = 1080;

/* ---------- Text with hand-drawn accents (Press Start 2P has weak accented capitals) ---------- */
const ACUTE: [number, number][] = [[4, -3], [5, -3], [3, -2], [4, -2]];
const CIRC: [number, number][] = [[3, -3], [4, -3], [2, -2], [5, -2]];
const ACCENTS: Record<string, [string, [number, number][]]> = {
  "É": ["E", ACUTE], "Ê": ["E", CIRC], "Á": ["A", ACUTE], "Â": ["A", CIRC], "Í": ["I", ACUTE],
  "Ó": ["O", ACUTE], "Ô": ["O", CIRC], "Ú": ["U", ACUTE],
};
export const Txt: React.FC<{ s: string }> = ({ s }) => (
  <>
    {Array.from(s).map((ch, i) => {
      const a = ACCENTS[ch];
      if (!a) return ch === "\n" ? <br key={i} /> : ch;
      const [first, ...rest] = a[1];
      return (
        <span key={i} style={{ position: "relative", display: "inline-block" }}>
          {a[0]}
          <span
            style={{
              position: "absolute", width: "0.125em", height: "0.125em", background: "currentColor",
              left: `${first[0] * 0.125}em`, top: `${first[1] * 0.125 + 0.3}em`,
              boxShadow: rest.map(([x, y]) => `${(x - first[0]) * 0.125}em ${(y - first[1]) * 0.125}em 0 currentColor`).join(","),
            }}
          />
        </span>
      );
    })}
  </>
);

const hardShadow = (d: number) => `${d}px ${d}px 0 #000, ${-d / 2}px ${-d / 2}px 0 #000, ${d / 2}px ${-d / 2}px 0 #000, ${-d / 2}px ${d / 2}px 0 #000`;

export const PText: React.FC<{ s: string; size: number; color?: string; style?: React.CSSProperties }> = ({ s, size, color = "#fff", style }) => (
  <div style={{ fontFamily: FONT, fontSize: size, color, lineHeight: 1.45, textAlign: "center", textShadow: hardShadow(Math.max(4, Math.round(size / 9))), ...style }}>
    <Txt s={s} />
  </div>
);

/* ---------- Pop-in helper ---------- */
export const pop = (f: number, at: number, len = 10) =>
  interpolate(f, [at, at + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2.6)) });
export const fade = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/* ---------- Pixel icons ---------- */
const PAL: Record<string, string> = {
  R: "#e8262e", O: "#ff8a1c", Y: "#ffd83a", W: "#ffffff", K: "#111111", G: "#33d35a", B: "#2a4fd8", P: "#c81e2a", S: "#9aa3ad", D: "#3a2a1a",
};
const ICONS: Record<string, string[]> = {
  bt: [
    "..BBBBB..", ".BBBWBBB.", "BBBBWWBBB", "BWBBWBWBB", "BBWBWWBBB", "BBBWWBBBB",
    "BBWBWWBBB", "BWBBWBWBB", "BBBBWWBBB", ".BBBWBBB.", "..BBBBB..",
  ],
  speaker: [
    "....W.......", "...WW...W...", "WWWWW....W..", "WWWWW..W..W.", "WWWWW...W.W.",
    "WWWWW...W.W.", "WWWWW..W..W.", "WWWWW....W..", "...WW...W...", "....W.......",
  ],
  sun: [
    ".....Y.....", ".Y...Y...Y.", "..Y.....Y..", "....YYY....", "...YYYYY...", "YY.YYYYY.YY",
    "...YYYYY...", "....YYY....", "..Y.....Y..", ".Y...Y...Y.", ".....Y.....",
  ],
  lock: [
    "..KKKK..", ".K....K.", ".K....K.", "GGGGGGGG", "GGGGGGGG", "GGGKKGGG", "GGGKKGGG", "GGGGGGGG",
  ],
  fire: [
    "....R.....", "....RR....", "...RRR..R.", "..RROR.RR.", "..ROOORRR.", ".RROOOORR.",
    ".ROOYYOOR.", "RROYYYYORR", "ROOYYYYOOR", "ROYYWWYYOR", ".ROYYYYOR.", "..RRRRRR..",
  ],
  check: [".........G", "........GG", ".......GG.", "G.....GG..", "GG...GG...", ".GG.GG....", "..GGG.....", "...G......"],
  cross: ["RR....RR", "RRR..RRR", ".RRRRRR.", "..RRRR..", "..RRRR..", ".RRRRRR.", "RRR..RRR", "RR....RR"],
  warn: [
    ".....Y.....", "....YYY....", "....YKY....", "...YYKYY...", "...YYKYY...", "..YYYKYYY..",
    "..YYYYYYY..", ".YYYYKYYYY.", ".YYYYYYYYY.", "YYYYYYYYYYY",
  ],
  book: [
    ".WWWW..WWWW.", "WWKKWWWWKKWW", "WWWWWWWWWWWW", "WWKKKWWKKKWW", "WWWWWWWWWWWW", "WWKKWWWWKKWW",
    "WWWWWWWWWWWW", "BBBBBBBBBBBB", ".BBBBBBBBBB.",
  ],
  down: ["..WWWW..", "..WWWW..", "..WWWW..", "..WWWW..", "WWWWWWWW", ".WWWWWW.", "..WWWW..", "...WW..."],
  up: ["...WW...", "..WWWW..", ".WWWWWW.", "WWWWWWWW", "..WWWW..", "..WWWW..", "..WWWW..", "..WWWW.."],
  pump: [
    "PPPPPP...", "PWWWWP...", "PWWWWP.P.", "PPPPPP.P.", "PPPPPPPP.", "PPPPPP.P.",
    "PPPPPP.P.", "PPPPPP.P.", "PPPPPP.PP", "PPPPPP...", "KKKKKKKK.",
  ],
  chat: [
    ".WWWWWWWWWW.", "WWWWWWWWWWWW", "WWKWWKWWKWWW", "WWWWWWWWWWWW", ".WWWWWWWWWW.", "..WW........", ".WW.........",
  ],
  key: [
    "..YYY.........", ".YKKKY........", "YK...KYYYYYYYY", "YK...KYYYYYYYY", ".YKKKY...YY.YY", "..YYY....YY.YY",
  ],
  wifi: [
    "..WWWWWWW..", ".W.......W.", "W..WWWWW..W", "..W.....W..", "....WWW....", "...........", ".....W.....",
  ],
  battery: [
    "..KKKK..", ".KKKKKK.", ".KWWWWK.", ".KGGGGK.", ".KGGGGK.", ".KGGGGK.", ".KGGGGK.", ".KGGGGK.", ".KKKKKK.",
  ],
  phone: [
    "KKKKKKK", "KBBBBBK", "KBYYYBK", "KBBBBBK", "KBWWWBK", "KBWWWBK", "KBBBBBK", "KBBBBBK", "KKKWKKK", "KKKKKKK",
  ],
  gear: [
    "...SS.SS...", "...SSSSS...", ".SSSSSSSSS.", ".SSSKKKSSS.", "SSSK...KSSS", "SSSK...KSSS",
    "SSSK...KSSS", ".SSSKKKSSS.", ".SSSSSSSSS.", "...SSSSS...", "...SS.SS...",
  ],
};
export const Icon: React.FC<{ name: keyof typeof ICONS | string; px: number; tint?: string; style?: React.CSSProperties }> = ({ name, px, tint, style }) => {
  const rows = ICONS[name];
  const w = rows[0].length;
  const h = rows.length;
  return (
    <svg width={w * px} height={h * px} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" style={{ display: "block", ...style }}>
      {rows.map((r, y) =>
        Array.from(r).map((c, x) =>
          c === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={tint && c === "W" ? tint : PAL[c]} />
        )
      )}
    </svg>
  );
};

/* ---------- Pixel thermometer ---------- */
export const Thermo: React.FC<{ level: number; px?: number }> = ({ level, px = 12 }) => {
  const rows = 16;
  const filled = Math.round(level * (rows - 2));
  const col = level > 0.75 ? "#ff2a2a" : level > 0.45 ? "#ff8a1c" : "#33d35a";
  return (
    <div style={{ width: px * 6, position: "relative" }}>
      {Array.from({ length: rows }).map((_, i) => {
        const fromBottom = rows - 1 - i;
        const on = fromBottom < filled + 2;
        return (
          <div key={i} style={{ height: px, display: "flex", justifyContent: "center" }}>
            <div style={{ width: px * (fromBottom < 2 ? 5 : 3), height: px, background: on ? col : "#2b2b3a", boxShadow: `0 0 0 ${px / 2}px #000` }} />
          </div>
        );
      })}
    </div>
  );
};

/* ---------- Avatar sprite ---------- */
export type Pose = "busto" | "susto" | "bracos" | "apontando" | "joinha";
const POSE_H: Record<Pose, number> = { busto: 200, susto: 260, bracos: 260, apontando: 260, joinha: 260 };

export const Avatar: React.FC<{ pose: Pose; f: number; at: number; side?: "left" | "right"; scale?: number; bottom?: number; x?: number; flip?: boolean }> = ({
  pose, f, at, side = "left", scale = 3, bottom = -40, x = 10, flip,
}) => {
  const p = pop(f, at, 12);
  const bob = Math.floor(f / 8) % 2 === 0 ? 0 : -6;
  const slide = (1 - p) * (side === "left" ? -500 : 500);
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", bottom, [side]: x, transform: `translateX(${slide}px) translateY(${bob}px) scaleX(${flip ? -1 : 1})`, transformOrigin: "bottom center" }}>
      <Img src={staticFile(`avatars/${pose}.png`)} style={{ height: POSE_H[pose] * scale, imageRendering: "pixelated", filter: "drop-shadow(8px 8px 0 rgba(0,0,0,0.55))" }} />
    </div>
  );
};

/* ---------- Safe area for TikTok / Reels (1080x1920) ----------
 * Top ~280 px: TikTok "Seguindo | Para você" tabs and the Reels header.
 * Right ~140 px from y≈820: like/comment/share rail. Bottom ~470 px: caption, username, music.
 * Keep text inside SAFE (avatars and 3D can bleed outside).
 */
export const SAFE = { top: 300, bottom: 1450, left: 50, right: 940 } as const;

/* ---------- Header: "ERRO N" badge + title ---------- */
export const Header: React.FC<{ n?: number; badge?: string; title: string; f: number; color?: string; top?: number; size?: number; badgeBg?: string }> = ({
  n, badge, title, f, color = "#fff", top = SAFE.top, size = 46, badgeBg = "#e8262e",
}) => {
  const s = pop(f, 4, 10);
  const t = pop(f, 12, 10);
  return (
    <div style={{ position: "absolute", top, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ transform: `scale(${s})`, background: badgeBg, padding: "18px 30px", boxShadow: "0 0 0 8px #000, 10px 10px 0 8px #000" }}>
        <div style={{ fontFamily: FONT, fontSize: 50, color: "#fff" }}>
          <Txt s={badge ?? `ERRO ${n}`} />
        </div>
      </div>
      {title ? <PText s={title} size={size} color={color} style={{ marginTop: 40, padding: "0 60px", transform: `scale(${t})` }} /> : null}
    </div>
  );
};

/* ---------- Callout box with icon ---------- */
export const Callout: React.FC<{ f: number; at: number; icon?: React.ReactNode; text: string; color?: string; bg?: string; top: number; left?: number; right?: number; width?: number; size?: number }> = ({
  f, at, icon, text, color = "#fff", bg = "#101060", top, left, right, width = 620, size = 40,
}) => {
  if (f < at) return null;
  const s = pop(f, at, 10);
  return (
    <div
      style={{
        position: "absolute", top, left, right, width, transform: `scale(${s})`, background: bg, border: "8px solid #fff",
        boxShadow: "0 0 0 8px #000, 12px 12px 0 8px #000", padding: "26px 28px", display: "flex", alignItems: "center", gap: 26, boxSizing: "border-box",
      }}
    >
      {icon}
      <div style={{ fontFamily: FONT, fontSize: size, color, lineHeight: 1.5 }}>
        <Txt s={text} />
      </div>
    </div>
  );
};

/* ---------- Low-res 3D layer ---------- */
const LOW_W = 270, LOW_H = 480, SCALE = 4;

const Atmos: React.FC<{ bg: string; fog: [string, number, number] }> = ({ bg, fog }) => {
  const { scene } = useThree();
  useLayoutEffect(() => {
    scene.background = new THREE.Color(bg);
    scene.fog = new THREE.Fog(fog[0], fog[1], fog[2]);
  }, [bg, fog, scene]);
  return null;
};

export const Retro3D: React.FC<{ bg: string; fog: [string, number, number]; children: React.ReactNode; shake?: number }> = ({ bg, fog, children, shake = 0 }) => (
  <AbsoluteFill style={{ transform: `translate(${shake}px, ${-shake * 0.6}px)` }}>
    <div style={{ width: LOW_W, height: LOW_H, transform: `scale(${SCALE})`, transformOrigin: "top left" }}>
      <ThreeCanvas width={LOW_W} height={LOW_H} dpr={1} gl={{ antialias: false }} style={{ imageRendering: "pixelated" }} camera={{ fov: 55, near: 0.1, far: 200 }}>
        <Atmos bg={bg} fog={fog} />
        {children}
      </ThreeCanvas>
    </div>
  </AbsoluteFill>
);

/* ---------- CRT overlay ---------- */
export const CRT: React.FC<{ flash: number }> = ({ flash }) => (
  <>
    <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.2) 0px, rgba(0,0,0,0.2) 4px, transparent 4px, transparent 8px)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
    <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
  </>
);
