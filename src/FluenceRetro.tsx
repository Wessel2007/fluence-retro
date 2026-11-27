import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, Easing, delayRender, continueRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import "@fontsource/press-start-2p/400.css";
import { Scene3D } from "./Scene3D";
import tl from "./timeline.json";

// The 3D scene renders at 1/4 resolution and is scaled up without smoothing
const LOW_W = 270;
const LOW_H = 480;
const SCALE = 4;

const FONT = "'Press Start 2P', monospace";
// Press Start 2P draws some accented capitals poorly, so we draw the accent as pixel art (1px = 1/8 em)
const ACUTE: [number, number][] = [[4, -3], [5, -3], [3, -2], [4, -2]];
const CIRC: [number, number][] = [[3, -3], [4, -3], [2, -2], [5, -2]];
const ACCENTS: Record<string, [string, [number, number][]]> = {
  "É": ["E", ACUTE], "Ê": ["E", CIRC], "Á": ["A", ACUTE], "Â": ["A", CIRC], "Í": ["I", ACUTE],
  "Ó": ["O", ACUTE], "Ô": ["O", CIRC], "Ú": ["U", ACUTE],
};
const Txt: React.FC<{ s: string }> = ({ s }) => (
  <>
    {Array.from(s).map((ch, i) => {
      const a = ACCENTS[ch];
      if (!a) return ch;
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

const shadow = (c = "#000", d = 6) => `${d}px ${d}px 0 ${c}, ${-d / 3}px ${-d / 3}px 0 ${c}`;

const PixelText: React.FC<{ children: React.ReactNode; size: number; color?: string; style?: React.CSSProperties }> = ({
  children, size, color = "#fff", style,
}) => (
  <div style={{ fontFamily: FONT, fontSize: size, color, textShadow: shadow("#000", Math.max(4, size / 10)), lineHeight: 1.4, textAlign: "center", ...style }}>
    {children}
  </div>
);

const TitleCard: React.FC<{ frame: number }> = ({ frame }) => {
  const y = interpolate(frame, [0, 18], [-500, 0], { extrapolateRight: "clamp", easing: Easing.bounce });
  const blink = Math.floor(frame / 10) % 2 === 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 260 }}>
      <div style={{ transform: `translateY(${y}px)` }}>
        <PixelText size={96} color="#ffffff">WHITELINE</PixelText>
        <PixelText size={96} color="#ff3b4e" style={{ marginTop: 20 }}>FLUENCE</PixelText>
      </div>
      {frame > 24 && blink && (
        <PixelText size={44} color="#ffe14d" style={{ position: "absolute", bottom: 300, width: "100%" }}>
          PRESS START
        </PixelText>
      )}
    </AbsoluteFill>
  );
};

const Dialog: React.FC<{ frame: number }> = ({ frame }) => {
  const { start, charsPerFrame, header, text } = tl.dialog;
  const shown = Math.max(0, Math.floor((frame - start) * charsPerFrame));
  const visible = text.slice(0, shown);
  const boxIn = interpolate(frame, [tl.drive.start + 8, tl.drive.start + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const done = shown >= text.length;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 170 }}>
      <div
        style={{
          width: 940,
          minHeight: 430,
          transform: `scaleY(${boxIn})`,
          background: "#101060",
          border: "10px solid #fff",
          outline: "10px solid #101060",
          boxShadow: "0 0 0 20px #000",
          padding: "44px 46px",
          boxSizing: "border-box",
        }}
      >
        <div style={{ fontFamily: FONT, fontSize: 40, color: "#ffe14d", marginBottom: 30 }}><Txt s={header} /></div>
        <div style={{ fontFamily: FONT, fontSize: 38, color: "#fff", lineHeight: 1.6 }}><Txt s={visible} /></div>
        {done && Math.floor(frame / 8) % 2 === 0 && (
          <div style={{ fontFamily: FONT, fontSize: 34, color: "#fff", textAlign: "right", marginTop: 6 }}>▼</div>
        )}
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ frame: number }> = ({ frame }) => {
  const local = frame - tl.outro.start;
  const pop = interpolate(local, [6, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.back(3) });
  const pop2 = interpolate(local, [28, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.back(3) });
  const coinY = interpolate(local, [6, 22], [0, -140], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const coinOpacity = interpolate(local, [6, 8, 22, 28], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 230 }}>
      <PixelText size={52} color="#ffe14d" style={{ transform: `scale(${pop})` }}>MONITORE SEU CVT</PixelText>
      <PixelText size={92} color="#fff" style={{ transform: `scale(${pop})`, marginTop: 34 }}>CVT</PixelText>
      <PixelText size={92} color="#ff3b4e" style={{ transform: `scale(${pop})` }}>MONITOR</PixelText>
      <div
        style={{
          position: "absolute", top: 760, width: 70, height: 90, borderRadius: "50%",
          background: "#ffd400", border: "8px solid #a86f00", transform: `translateY(${coinY}px)`, opacity: coinOpacity,
        }}
      />
      <div style={{ position: "absolute", bottom: 300, width: "100%", transform: `scale(${pop2})` }}>
        <PixelText size={56} color="#7dff7a">LINK NA BIO</PixelText>
      </div>
    </AbsoluteFill>
  );
};

// CRT feel: scanlines + vignette + a flash on scene cuts
const CRT: React.FC<{ frame: number }> = ({ frame }) => {
  const cuts = [tl.drive.start, tl.outro.start];
  const flash = Math.max(...cuts.map((c) => interpolate(frame, [c, c + 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * (frame >= c ? 1 : 0)));
  return (
    <>
      <AbsoluteFill
        style={{
          backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 4px, transparent 4px, transparent 8px)",
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.85 }} />
    </>
  );
};

export const FluenceRetro: React.FC = () => {
  const frame = useCurrentFrame();
  const [handle] = useState(() => delayRender("font"));
  useEffect(() => {
    document.fonts.load(`40px 'Press Start 2P'`).then(() => continueRender(handle));
  }, [handle]);

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <div
        style={{
          width: LOW_W, height: LOW_H, transform: `scale(${SCALE})`, transformOrigin: "top left", imageRendering: "pixelated",
        }}
      >
        <ThreeCanvas width={LOW_W} height={LOW_H} dpr={1} gl={{ antialias: false }} style={{ imageRendering: "pixelated" }}
          camera={{ fov: 55, near: 0.1, far: 200, position: [0, 3, 10] }}>
          <Scene3D />
        </ThreeCanvas>
      </div>

      {frame < tl.title.end && <TitleCard frame={frame} />}
      {frame >= tl.drive.start && frame < tl.drive.end && <Dialog frame={frame} />}
      {frame >= tl.outro.start && <Outro frame={frame} />}
      <CRT frame={frame} />
      <Audio src={staticFile("soundtrack.wav")} />
    </AbsoluteFill>
  );
};
