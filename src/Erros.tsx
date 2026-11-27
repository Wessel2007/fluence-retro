import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing, delayRender, continueRender } from "remotion";
import "@fontsource/press-start-2p/400.css";
import { Car, Road, Trees, Turntable, CameraRig, psx, basic } from "./Scene3D";
import { Avatar, Callout, CRT, FONT, Header, Icon, PText, Retro3D, Thermo, Txt, fade, pop } from "./ui";
import data from "./erros.json";

type Seg = (typeof data.segments)[number];
const seg = (id: string) => data.segments.find((s) => s.id === id)!;
const ev = (id: string) => seg(id).ev as Record<string, number>;
export const TOTAL = data.segments.reduce((a, s) => a + s.dur, 0);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const flashIn = (f: number) => 0.85 * (1 - fade(f, 0, 6));
const GREEN = "#0d6a2a";

/* ---------- extra 3D props ---------- */
const TrafficLight: React.FC<{ z: number; green: boolean }> = ({ z, green }) => {
  const m = useMemo(
    () => ({ pole: psx("#3a3a44"), box: psx("#111"), redOn: basic("#ff2a2a"), redOff: basic("#4a1010"), greenOn: basic("#3dff6a"), greenOff: basic("#0f3a1a"), yel: basic("#4a3a10") }),
    []
  );
  return (
    <group position={[-3.6, 0, z]}>
      <mesh position={[0, 2, 0]} material={m.pole}><boxGeometry args={[0.2, 4, 0.2]} /></mesh>
      <mesh position={[0, 4.4, 0]} material={m.box}><boxGeometry args={[0.7, 1.9, 0.5]} /></mesh>
      <mesh position={[0, 5.0, 0.26]} material={green ? m.redOff : m.redOn}><boxGeometry args={[0.42, 0.42, 0.05]} /></mesh>
      <mesh position={[0, 4.4, 0.26]} material={m.yel}><boxGeometry args={[0.42, 0.42, 0.05]} /></mesh>
      <mesh position={[0, 3.8, 0.26]} material={green ? m.greenOn : m.greenOff}><boxGeometry args={[0.42, 0.42, 0.05]} /></mesh>
    </group>
  );
};

const Crate: React.FC<{ pos: [number, number, number]; size: [number, number, number] }> = ({ pos, size }) => {
  const m = useMemo(() => psx("#a8743a"), []);
  const band = useMemo(() => psx("#6b4423"), []);
  return (
    <group position={pos}>
      <mesh material={m}><boxGeometry args={size} /></mesh>
      <mesh material={band}><boxGeometry args={[size[0] + 0.02, size[1] * 0.18, size[2] + 0.02]} /></mesh>
    </group>
  );
};

const Trailer: React.FC<{ spin: number }> = ({ spin }) => {
  const m = useMemo(() => ({ bed: psx("#5b6470"), tire: psx("#151515"), bar: psx("#30343a") }), []);
  return (
    <group position={[0, 0, 4.9]}>
      <mesh position={[0, 0.75, 0]} material={m.bed}><boxGeometry args={[1.7, 0.5, 2.2]} /></mesh>
      <mesh position={[0, 0.5, -1.6]} material={m.bar}><boxGeometry args={[0.12, 0.1, 1.1]} /></mesh>
      {[0.95, -0.95].map((x) => (
        <mesh key={x} position={[x, 0.36, 0]} rotation={[spin, 0, Math.PI / 2]} material={m.tire}>
          <cylinderGeometry args={[0.34, 0.34, 0.22, 8]} />
        </mesh>
      ))}
    </group>
  );
};

const Lights: React.FC<{ amb?: string; ambI?: number; dir?: string; dirI?: number }> = ({ amb = "#c9d6ff", ambI = 1.1, dir = "#fff4e0", dirI = 2.4 }) => (
  <>
    <ambientLight intensity={ambI} color={amb} />
    <directionalLight position={[-6, 10, 4]} intensity={dirI} color={dir} />
  </>
);

/* ---------- Scenes ---------- */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("hook");
  const drop = interpolate(f, [0, 16], [-600, 0], { ...clamp, easing: Easing.bounce });
  const five = pop(f, e.five, 10);
  return (
    <AbsoluteFill>
      <Retro3D bg="#1a1240" fog={["#1a1240", 10, 30]}>
        <CameraRig pos={[0, 3.2, 11.5]} look={[0, 0.2, 0]} />
        <Lights amb="#8a7cff" ambI={0.9} dir="#fff1dc" dirI={2.2} />
        <group rotation={[0, f * 0.03 - 0.6, 0]} position={[0, -0.4, 0]}>
          <Turntable />
          <Car wheelSpin={0} />
        </group>
      </Retro3D>
      <div style={{ position: "absolute", top: 190, width: "100%", transform: `translateY(${drop}px)` }}>
        <PText s="5 ERROS QUE" size={84} />
        <PText s="CASTIGAM" size={100} color="#ff3b4e" style={{ marginTop: 18 }} />
        <PText s="O CVT" size={100} color="#ff3b4e" style={{ marginTop: 10 }} />
      </div>
      {f >= e.sub && (
        <div style={{ position: "absolute", top: 640, width: "100%", display: "flex", justifyContent: "center", transform: `scale(${pop(f, e.sub)})` }}>
          <div style={{ background: "#ffd83a", padding: "22px 30px", boxShadow: "0 0 0 8px #000, 12px 12px 0 8px #000" }}>
            <div style={{ fontFamily: FONT, fontSize: 38, color: "#111", textAlign: "center", lineHeight: 1.55 }}>
              <Txt s={"SEU CARRO É CVT?\nPRESTA ATENÇÃO NISSO"} />
            </div>
          </div>
        </div>
      )}
      <Avatar pose="susto" f={f} at={e.avatar} side="right" x={30} scale={3} bottom={-60} />
      {f >= e.five && (
        <div style={{ position: "absolute", left: 90, top: 1240, transform: `scale(${five}) rotate(-6deg)` }}>
          <PText s="SÃO" size={60} color="#ffd83a" style={{ textAlign: "left" }} />
          <PText s="5!" size={190} color="#fff" style={{ textAlign: "left" }} />
        </div>
      )}
    </AbsoluteFill>
  );
};

const E1: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("e1");
  const shudder = f < e.fix ? Math.sin(f * 1.7) * 0.03 : 0;
  const heat = interpolate(f, [e.heat, e.heat + 70], [0.15, 1], clamp);
  const cool = interpolate(f, [e.fix, e.fix + 50], [0, 0.55], clamp);
  return (
    <AbsoluteFill>
      <Retro3D bg="#8fb3ff" fog={["#b9cdf5", 14, 60]}>
        <CameraRig pos={[15, 4.6, 0.6]} look={[0, -1.4, 0.9]} />
        <Lights />
        <group rotation={[0.2, 0, 0]}>
          <Road travel={0} />
          <Trees travel={30} />
          <group position={[0, 0, shudder]}>
            <Car wheelSpin={0} brake={f >= e.fix} />
          </group>
        </group>
      </Retro3D>
      <Header n={1} title={"SEGURAR NA SUBIDA\nSÓ NO ACELERADOR"} f={f} />
      <Avatar pose="apontando" f={f} at={e.avatar} side="left" x={-20} scale={2.9} bottom={-60} />
      <Callout
        f={f} at={e.heat} right={50} top={1010} width={600}
        icon={<Thermo level={heat - cool} px={10} />}
        text={"CÂMBIO FAZ\nFORÇA PARADO:\nFLUIDO ESQUENTA"}
        size={34}
      />
      <Callout f={f} at={e.fix} right={50} top={1400} width={600} bg={GREEN} icon={<Icon name="check" px={9} />} text={"PAROU NA SUBIDA?\nPÉ NO FREIO"} size={34} />
    </AbsoluteFill>
  );
};

const E2: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("e2");
  const t = f - e.launch;
  const travel = t <= 0 ? 0 : t < 20 ? 0.03 * t * t : 12 + 1.2 * (t - 20);
  const shake = t >= 0 && t < 20 ? Math.sin(t * 3) * 10 * (1 - t / 20) : 0;
  const stats: [number, string, string][] = [
    [e.stats, "gear", "ATRITO"],
    [e.stats + 20, "fire", "CALOR"],
    [e.stats + 40, "pump", "CONSUMO"],
  ];
  return (
    <AbsoluteFill>
      <Retro3D bg="#8fb3ff" fog={["#b9cdf5", 12, 55]} shake={shake}>
        <CameraRig pos={[2.4, 3.3, 8.5]} look={[0, -0.6, -4]} />
        <Lights />
        <Road travel={travel} />
        <Trees travel={travel} />
        <TrafficLight z={-7 + travel} green={f >= e.green} />
        <group position={[0, 0, 0]} rotation={[t > 0 && t < 25 ? 0.04 : 0, 0, 0]}>
          <Car wheelSpin={travel * 2.5} brake={f < e.green} />
        </group>
      </Retro3D>
      {t > 0 && t < 80 &&
        Array.from({ length: 14 }).map((_, i) => {
          const x = (i * 137) % 1000 + 40;
          const y = ((i * 311 + t * 90) % 2200) - 200;
          return <div key={i} style={{ position: "absolute", left: x, top: y, width: 10, height: 160, background: "rgba(255,255,255,0.75)" }} />;
        })}
      <Header n={2} title={"ARRANCADA FORTE\nEM TODO SEMÁFORO"} f={f} />
      <Avatar pose="bracos" f={f} at={e.avatar} side="left" x={30} scale={3} bottom={-60} />
      {f < e.fix &&
        stats.map(([at, icon, label], i) => (
          <Callout
            key={label} f={f} at={at} right={50} top={1000 + i * 170} width={560} size={36}
            icon={<div style={{ display: "flex", gap: 14 }}><Icon name={icon} px={6} /><Icon name="up" px={6} tint="#ff3b4e" /></div>}
            text={label}
          />
        ))}
      <Callout f={f} at={e.fix} right={50} top={1150} width={600} bg={GREEN} icon={<Icon name="check" px={9} />} text={"ACELERE\nAOS POUCOS"} size={40} />
    </AbsoluteFill>
  );
};

const GearSelector: React.FC<{ active: "R" | "D"; alarm: boolean }> = ({ active, alarm }) => (
  <div style={{ background: "#1a1a22", border: "8px solid #fff", boxShadow: "0 0 0 8px #000, 12px 12px 0 8px #000", padding: "18px 34px" }}>
    {["P", "R", "N", "D"].map((g) => {
      const on = g === active;
      return (
        <div key={g} style={{ fontFamily: FONT, fontSize: 64, lineHeight: 1.5, textAlign: "center", color: on ? (alarm ? "#ff3b4e" : "#ffd83a") : "#555", textShadow: on ? "0 0 0 #000" : "none" }}>
          {on ? `>${g}<` : ` ${g} `}
        </div>
      );
    })}
  </div>
);

const E3: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("e3");
  const rollEnd = e.shift + 40;
  const travel = -Math.min(f, rollEnd) * 0.07;
  const t = f - e.shift;
  const shake = t >= 0 && t < 16 ? Math.sin(t * 2.5) * 16 * (1 - t / 16) : 0;
  const alarm = f >= e.shift && f < e.fix && Math.floor(f / 5) % 2 === 0;
  return (
    <AbsoluteFill>
      <Retro3D bg="#8fb3ff" fog={["#b9cdf5", 12, 55]} shake={shake}>
        <CameraRig pos={[5, 3.4, -10]} look={[0, -0.4, 0]} />
        <Lights />
        <Road travel={travel} />
        <Trees travel={travel} />
        <group rotation={[t >= 0 && t < 12 ? -0.05 : 0, 0, 0]}>
          <Car wheelSpin={travel * 2.5} brake={f >= e.fix} />
        </group>
      </Retro3D>
      <Header n={3} title={"TROCAR DE RÉ PRA DRIVE\nCOM O CARRO ANDANDO"} f={f} />
      {f < e.shift ? (
        <Avatar pose="apontando" f={f} at={e.avatar} side="left" x={-20} scale={2.9} bottom={-60} />
      ) : (
        <Avatar pose="susto" f={f} at={e.shift} side="left" x={20} scale={3} bottom={-60} />
      )}
      <div style={{ position: "absolute", right: 70, top: 960, transform: `scale(${pop(f, e.avatar + 6)})` }}>
        <GearSelector active={f < e.shift ? "R" : "D"} alarm={alarm} />
        {f >= e.shift && f < e.fix && (
          <div style={{ position: "absolute", left: -150, top: 90, transform: `scale(${pop(f, e.shift, 6)})` }}>
            <Icon name="cross" px={18} />
          </div>
        )}
      </div>
      <Callout f={f} at={e.fix} right={50} top={1420} width={640} bg={GREEN} icon={<Icon name="check" px={9} />} text={"ESPERE PARAR\nDEPOIS TROQUE"} size={36} />
    </AbsoluteFill>
  );
};

const E4: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("e4");
  const fall = (at: number) => interpolate(f, [at, at + 10], [7, 0], { ...clamp, easing: Easing.bounce });
  const sag = interpolate(f, [e.load + 20, e.load + 34], [0, 0.07], clamp);
  const travel = f * 0.18;
  const heat = interpolate(f, [e.heat, e.heat + 60], [0.2, 1], clamp);
  return (
    <AbsoluteFill>
      <Retro3D bg="#8fb3ff" fog={["#b9cdf5", 14, 60]}>
        <CameraRig pos={[9.5, 4.6, 11]} look={[0, -1.0, 2.4]} />
        <Lights />
        <Road travel={travel} />
        <Trees travel={travel} />
        <group rotation={[sag, 0, 0]}>
          <Car wheelSpin={travel * 2.5} />
          {f >= e.load && <Crate pos={[0, 1.75 + fall(e.load), -0.2]} size={[1.3, 0.5, 1.4]} />}
          {f >= e.load + 8 && <Crate pos={[0, 2.2 + fall(e.load + 8), -0.3]} size={[1.0, 0.4, 1.0]} />}
          <Trailer spin={travel * 3} />
          {f >= e.load + 16 && <Crate pos={[0, 1.5 + fall(e.load + 16), 4.9]} size={[1.5, 1.0, 1.9]} />}
        </group>
      </Retro3D>
      <Header n={4} title={"CARGA ALÉM DA CONTA\nOU CARRETINHA SEM\nHOMOLOGAÇÃO"} f={f} />
      <Avatar pose="busto" f={f} at={e.avatar} side="left" x={-30} scale={2.6} bottom={-20} />
      <Callout f={f} at={e.heat} right={50} top={1010} width={600} icon={<Thermo level={heat} px={10} />} text={"PESO EXTRA:\nCÂMBIO TENDE A\nSUPERAQUECER"} size={29} />
      <Callout f={f} at={e.fix} right={40} top={1400} width={680} bg={GREEN} icon={<Icon name="check" px={9} />} text={"SÓ REBOQUE SE\nFOR HOMOLOGADO"} size={30} />
    </AbsoluteFill>
  );
};

const E5: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("e5");
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.25);
  const blink = Math.floor(f / 8) % 2 === 0;
  return (
    <AbsoluteFill>
      <Retro3D bg="#140c1c" fog={["#140c1c", 10, 28]}>
        <CameraRig pos={[0, 3.4, 12]} look={[0, -0.6, 0]} />
        <ambientLight intensity={0.6} color="#7c5cff" />
        <directionalLight position={[4, 8, 5]} intensity={1.6 + pulse * 1.4} color="#ff4a4a" />
        <group rotation={[0, f * 0.012 + 0.7, 0]} position={[0, -0.4, 0]}>
          <Turntable />
          <Car wheelSpin={0} />
        </group>
      </Retro3D>
      <Header n={5} title={"O FLUIDO"} f={f} color="#ffd83a" />
      {f > 20 && blink && (
        <div style={{ position: "absolute", top: 470, width: "100%", display: "flex", justifyContent: "center", gap: 30, alignItems: "center" }}>
          <Icon name="warn" px={7} />
          <PText s="O MAIS POLÊMICO" size={40} color="#ff3b4e" />
          <Icon name="warn" px={7} />
        </div>
      )}
      <Avatar pose="bracos" f={f} at={e.avatar} side="right" x={20} scale={3} bottom={-60} />

      {f >= e.vs && f < e.severe && (
        <div style={{ position: "absolute", top: 1010, left: 50, width: 700 }}>
          <PText s={"CADA MONTADORA\nFALA UMA COISA"} size={36} color="#fff" style={{ textAlign: "left", transform: `scale(${pop(f, e.vs)})`, transformOrigin: "left" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 34 }}>
            <div style={{ transform: `translateX(${(1 - pop(f, e.vs + 4)) * -700}px)`, background: "#2a4fd8", padding: "22px 20px", boxShadow: "0 0 0 8px #000" }}>
              <div style={{ fontFamily: FONT, fontSize: 42, color: "#fff", textAlign: "center", lineHeight: 1.5 }}><Txt s={"VIDA\nTODA"} /></div>
            </div>
            <PText s="VS" size={60} color="#ffd83a" style={{ transform: `scale(${pop(f, e.vs + 12, 8) * 1.2})` }} />
            <div style={{ transform: `translateX(${(1 - pop(f, e.vs + 4)) * 900}px)`, background: "#e8262e", padding: "22px 20px", boxShadow: "0 0 0 8px #000" }}>
              <div style={{ fontFamily: FONT, fontSize: 42, color: "#fff", textAlign: "center", lineHeight: 1.5 }}><Txt s={"PEDE\nTROCA"} /></div>
            </div>
          </div>
        </div>
      )}

      {f >= e.severe && f < e.manual && (
        <div style={{ position: "absolute", top: 1000, left: 50, width: 680 }}>
          <div style={{ transform: `scale(${pop(f, e.severe)})`, transformOrigin: "left" }}>
            <PText s="CONTA COMO USO SEVERO:" size={30} color="#ffd83a" style={{ textAlign: "left" }} />
          </div>
          {[["TRÂNSITO PESADO", e.severe + 30], ["TRAJETO CURTO", e.severe + 60]].map(([label, at]) =>
            f >= (at as number) ? (
              <div key={label as string} style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 34, transform: `scale(${pop(f, at as number)})`, transformOrigin: "left" }}>
                <Icon name="check" px={7} />
                <PText s={label as string} size={36} />
              </div>
            ) : null
          )}
        </div>
      )}

      {f >= e.manual && (
        <div style={{ position: "absolute", top: 980, left: 50, width: 700, transform: `scale(${pop(f, e.manual)})`, transformOrigin: "left top" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
            <Icon name="book" px={11} />
            <PText s={"A RESPOSTA\nTÁ NO MANUAL"} size={40} color="#7dff7a" style={{ textAlign: "left" }} />
          </div>
          {f >= e.manual + 30 && (
            <PText s={"NÃO NO ACHISMO"} size={44} color="#ff3b4e" style={{ textAlign: "left", marginTop: 40, transform: `scale(${pop(f, e.manual + 30)})`, transformOrigin: "left" }} />
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("outro");
  const travel = f * 0.8;
  const days = Math.round(interpolate(f, [e.years, e.yearsEnd], [1, 1825], { ...clamp, easing: Easing.in(Easing.quad) }));
  const bounce = Math.floor(f / 6) % 2 === 0 ? 0 : 16;
  return (
    <AbsoluteFill>
      <Retro3D bg="#ff9a5c" fog={["#ffb27a", 12, 50]}>
        <CameraRig pos={[2.2, 3.4, 8.5]} look={[0, -0.8, -4]} />
        <Lights amb="#ffc9a0" ambI={1.0} dir="#ffe0b0" dirI={2.0} />
        <Road travel={travel} />
        <Trees travel={travel} />
        <Car wheelSpin={travel * 2.5} />
      </Retro3D>
      <Avatar pose="joinha" f={f} at={e.avatar} side="left" x={10} scale={3} bottom={-60} />
      {f < e.cta && (
        <>
          <div style={{ position: "absolute", top: 200, width: "100%", transform: `scale(${pop(f, 4)})` }}>
            <PText s={"NENHUM DESSES HÁBITOS\nQUEBRA O CÂMBIO\nDE UM DIA PRO OUTRO"} size={42} />
          </div>
          {f >= e.years && (
            <div style={{ position: "absolute", top: 560, width: "100%", transform: `scale(${pop(f, e.years)})` }}>
              <PText s={"O PROBLEMA É REPETIR"} size={38} color="#ffd83a" />
              <PText s={`DIA ${days}`} size={96} color="#fff" style={{ marginTop: 26 }} />
              {f >= e.yearsEnd && <PText s={"POR ANOS"} size={64} color="#ff3b4e" style={{ marginTop: 14, transform: `scale(${pop(f, e.yearsEnd + 2, 8)})` }} />}
            </div>
          )}
        </>
      )}
      {f >= e.cta && (
        <div style={{ position: "absolute", top: 230, width: "100%", display: "flex", justifyContent: "center", transform: `scale(${pop(f, e.cta)})` }}>
          <div style={{ background: "#101060", border: "10px solid #fff", boxShadow: "0 0 0 10px #000, 14px 14px 0 10px #000", padding: "40px 40px", width: 900, boxSizing: "border-box" }}>
            <div style={{ fontFamily: FONT, fontSize: 46, color: "#fff", textAlign: "center", lineHeight: 1.6 }}>
              <Txt s={"JÁ TROCOU O\nFLUIDO DO CVT"} />
            </div>
            <div style={{ fontFamily: FONT, fontSize: 40, color: "#ffd83a", textAlign: "center", lineHeight: 1.6, marginTop: 20 }}>
              <Txt s={"OU CONFIA NO\n\"VITALÍCIO\"?"} />
            </div>
          </div>
        </div>
      )}
      {f >= e.comment && (
        <div style={{ position: "absolute", top: 1060, right: 50, width: 620, transform: `scale(${pop(f, e.comment)})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 26, background: GREEN, border: "8px solid #fff", boxShadow: "0 0 0 8px #000, 12px 12px 0 8px #000", padding: "26px 28px" }}>
            <Icon name="chat" px={8} />
            <div style={{ fontFamily: FONT, fontSize: 34, color: "#fff", lineHeight: 1.6 }}>
              <Txt s={"COMENTA AÍ:\nSEU CARRO\n+ QUANTOS KM"} />
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 70, marginTop: 50, transform: `translateY(${bounce}px)` }}>
            <Icon name="down" px={12} /><Icon name="down" px={12} /><Icon name="down" px={12} />
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC> = { hook: Hook, e1: E1, e2: E2, e3: E3, e4: E4, e5: E5, outro: Outro };

const Flash: React.FC<{ skip?: boolean }> = ({ skip }) => {
  const f = useCurrentFrame();
  return <CRT flash={skip ? 0 : flashIn(f)} />;
};

export const Erros: React.FC<{ music?: boolean }> = ({ music = true }) => {
  const [handle] = useState(() => delayRender("font"));
  useEffect(() => {
    document.fonts.load(`40px 'Press Start 2P'`).then(() => continueRender(handle));
  }, [handle]);
  let start = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {data.segments.map((s: Seg) => {
        const Comp = SCENES[s.id];
        const from = start;
        start += s.dur;
        return (
          <Sequence key={s.id} from={from} durationInFrames={s.dur}>
            <Comp />
            <Flash skip={s.id === "hook"} />
          </Sequence>
        );
      })}
      <Audio src={staticFile(music ? "erros_full.wav" : "erros_sfx.wav")} />
    </AbsoluteFill>
  );
};
