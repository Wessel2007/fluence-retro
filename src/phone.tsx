/**
 * Pixel phone mock-up for tutorials: illustrative screens (not real prints), buttons that get "tapped"
 * by a pixel hand, toggles, dialogs, and a step checklist that ticks off as the narration advances.
 */
import React from "react";
import { interpolate, Easing } from "remotion";
import { FONT, Icon, Txt, pop } from "./ui";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ---------- pixel hand (pointer) ---------- */
const HAND = [
  "....KK......",
  "...KWWK.....",
  "...KWWK.....",
  "...KWWK.....",
  "...KWWKKK...",
  "...KWWKWWKK.",
  ".KKKWWKWWKWK",
  "KWWKWWWWWKWK",
  "KWWWWWWWWWWK",
  ".KWWWWWWWWWK",
  "..KWWWWWWWK.",
  "..KWWWWWWWK.",
  "...KWWWWWK..",
  "...KKKKKKK..",
];
export const Hand: React.FC<{ px: number }> = ({ px }) => (
  <svg width={12 * px} height={14 * px} viewBox="0 0 12 14" shapeRendering="crispEdges" style={{ display: "block" }}>
    {HAND.map((r, y) => Array.from(r).map((c, x) => (c === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={c === "K" ? "#111" : "#ffe0c4"} />)))}
  </svg>
);

/* Tap: hand slides in, presses at `at`, ring bursts. Place inside a position:relative parent. */
export const Tap: React.FC<{ f: number; at: number; dx?: number; dy?: number }> = ({ f, at, dx = 0, dy = 0 }) => {
  if (f < at - 14 || f > at + 22) return null;
  const inP = interpolate(f, [at - 14, at - 2], [1, 0], { ...clamp, easing: Easing.out(Easing.quad) });
  const press = f >= at && f < at + 6 ? 0.85 : 1;
  const ring = interpolate(f, [at, at + 14], [0, 1], clamp);
  const out = interpolate(f, [at + 14, at + 22], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: `calc(50% + ${dx}px)`, top: `calc(50% + ${dy}px)`, pointerEvents: "none", zIndex: 5, opacity: out }}>
      {f >= at && (
        <div style={{ position: "absolute", left: -10 - ring * 50, top: -10 - ring * 50, width: 20 + ring * 100, height: 20 + ring * 100, border: `6px solid rgba(255,216,58,${1 - ring})`, boxSizing: "border-box" }} />
      )}
      <div style={{ position: "absolute", left: -18 + inP * 120, top: -6 + inP * 160, transform: `scale(${press})`, transformOrigin: "top left" }}>
        <Hand px={6} />
      </div>
    </div>
  );
};

/* ---------- phone frame ---------- */
export const PhoneMock: React.FC<{ f: number; at: number; left?: number; right?: number; top: number; width?: number; height?: number; bg?: string; kick?: number; children: React.ReactNode }> = ({
  f, at, left, right, top, width = 400, height = 720, bg = "#0f1420", kick = -99, children,
}) => {
  if (f < at) return null;
  const s = pop(f, at, 12);
  const k = f >= kick && f < kick + 8 ? 1 + 0.035 * (1 - (f - kick) / 8) : 1;
  return (
    <div style={{ position: "absolute", left, right, top, width, height, transform: `scale(${s * k})`, transformOrigin: "center" }}>
      <div style={{ position: "absolute", inset: 0, background: "#1a1c22", border: "8px solid #fff", boxShadow: "0 0 0 8px #000, 14px 14px 0 8px #000", padding: "34px 12px 30px", boxSizing: "border-box" }}>
        <div style={{ position: "absolute", top: 12, left: "50%", width: 14, height: 14, marginLeft: -7, background: "#000" }} />
        <div style={{ position: "relative", width: "100%", height: "100%", background: bg, overflow: "hidden" }}>
          {/* status bar */}
          <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px", fontFamily: FONT, fontSize: 13, color: "#cfd6e4" }}>
            <span>9:41</span>
            <span>▮▮▮ ▰</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
};

/* ---------- screen building blocks ---------- */
export const PTitle: React.FC<{ s: string; size?: number; color?: string; center?: boolean }> = ({ s, size = 20, color = "#fff", center = true }) => (
  <div style={{ fontFamily: FONT, fontSize: size, color, lineHeight: 1.55, textAlign: center ? "center" : "left", padding: "6px 16px" }}>
    <Txt s={s} />
  </div>
);

export const PBtn: React.FC<{ f: number; label: string; bg?: string; color?: string; tapAt?: number; outline?: boolean; size?: number; hl?: number }> = ({
  f, label, bg = "#e8262e", color = "#fff", tapAt, outline, size = 18, hl,
}) => {
  const pressed = tapAt !== undefined && f >= tapAt && f < tapAt + 8;
  const glow = hl !== undefined && f >= hl ? (Math.floor(f / 6) % 2 === 0 ? "0 0 0 5px #ffd83a" : "0 0 0 5px #ffffff") : "none";
  return (
    <div style={{ position: "relative", margin: "10px 16px" }}>
      <div
        style={{
          background: outline ? "transparent" : pressed ? "#ffd83a" : bg, color: pressed ? "#111" : color, border: outline ? `4px solid ${color}` : "4px solid #000",
          fontFamily: FONT, fontSize: size, lineHeight: 1.5, textAlign: "center", padding: "14px 8px", boxShadow: glow, transform: pressed ? "translateY(3px)" : "none",
        }}
      >
        <Txt s={label} />
      </div>
      {tapAt !== undefined && <Tap f={f} at={tapAt} dx={40} dy={0} />}
    </div>
  );
};

export const Toggle: React.FC<{ f: number; label: string; onAt: number }> = ({ f, label, onAt }) => {
  const on = interpolate(f, [onAt, onAt + 6], [0, 1], clamp);
  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", margin: "16px 16px", padding: "18px 14px", background: "#1c2233", border: "4px solid #2c3550" }}>
      <div style={{ fontFamily: FONT, fontSize: 18, color: "#fff", lineHeight: 1.5 }}><Txt s={label} /></div>
      <div style={{ position: "relative", width: 64, height: 32, background: on > 0.5 ? "#33d35a" : "#5a5f6a", border: "4px solid #000", flexShrink: 0 }}>
        <div style={{ position: "absolute", top: 2, left: 2 + on * 30, width: 20, height: 20, background: "#fff" }} />
        <Tap f={f} at={onAt} dx={-6} dy={-10} />
      </div>
    </div>
  );
};

export const Dialog: React.FC<{ f: number; at: number; children: React.ReactNode; top?: number }> = ({ f, at, children, top = 150 }) => {
  if (f < at) return null;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)" }} />
      <div style={{ position: "absolute", left: 14, right: 14, top, background: "#f2f2f2", border: "4px solid #000", padding: "16px 0 8px", transform: `scale(${pop(f, at - 3, 8)})` }}>
        {children}
      </div>
    </>
  );
};

export const DText: React.FC<{ s: string; size?: number; color?: string; center?: boolean }> = ({ s, size = 17, color = "#111", center }) => (
  <div style={{ fontFamily: FONT, fontSize: size, color, lineHeight: 1.6, padding: "4px 16px", textAlign: center ? "center" : "left" }}>
    <Txt s={s} />
  </div>
);

export const Row: React.FC<{ f: number; label: string; sub?: string; badge?: string; tapAt?: number; ok?: boolean }> = ({ f, label, sub, badge, tapAt, ok }) => {
  const pressed = tapAt !== undefined && f >= tapAt && f < tapAt + 8;
  return (
    <div style={{ position: "relative", margin: "8px 16px", padding: "14px 14px", background: pressed ? "#ffd83a" : "#1c2233", border: `4px solid ${ok ? "#33d35a" : "#2c3550"}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div style={{ fontFamily: FONT, fontSize: 18, color: pressed ? "#111" : "#fff", lineHeight: 1.5 }}><Txt s={label} /></div>
        {badge && <div style={{ fontFamily: FONT, fontSize: 12, color: "#111", background: "#33d35a", padding: "4px 6px" }}><Txt s={badge} /></div>}
      </div>
      {sub && <div style={{ fontFamily: FONT, fontSize: 15, color: ok ? "#33d35a" : "#9aa3ad", lineHeight: 1.5, marginTop: 6 }}><Txt s={sub} /></div>}
      {tapAt !== undefined && <Tap f={f} at={tapAt} dx={60} dy={0} />}
    </div>
  );
};

/* ---------- step checklist (left column) ---------- */
export type Step = { at: number; text: string };
export const Checklist: React.FC<{ f: number; steps: Step[]; left?: number; top: number; width?: number; size?: number; gap?: number; until?: number }> = ({
  f, steps, left = 50, top, width = 430, size = 24, gap = 22, until = 1e9,
}) => {
  if (f >= until) return null;
  const shown = steps.filter((s) => f >= s.at);
  return (
    <div style={{ position: "absolute", left, top, width, display: "flex", flexDirection: "column", gap }}>
      {shown.map((s, i) => {
        const current = i === shown.length - 1;
        return (
          <div
            key={s.text}
            style={{
              transform: `scale(${pop(f, s.at, 10)})`, transformOrigin: "left", display: "flex", alignItems: "center", gap: 18,
              background: current ? "#101060" : "#0d4a22", border: `6px solid ${current ? "#ffd83a" : "#fff"}`, boxShadow: "0 0 0 6px #000, 10px 10px 0 6px #000", padding: "16px 16px",
            }}
          >
            {current ? (
              <div style={{ width: 44, height: 44, flexShrink: 0, background: "#ffd83a", border: "4px solid #000", fontFamily: FONT, fontSize: 22, color: "#111", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
                {i + 1}
              </div>
            ) : (
              <div style={{ width: 44, flexShrink: 0, display: "flex", justifyContent: "center" }}><Icon name="check" px={5} /></div>
            )}
            <div style={{ fontFamily: FONT, fontSize: size, color: current ? "#fff" : "#d6ffe0", lineHeight: 1.5 }}><Txt s={s.text} /></div>
          </div>
        );
      })}
    </div>
  );
};
