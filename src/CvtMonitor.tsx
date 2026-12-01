import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing, delayRender, continueRender } from "remotion";
import "@fontsource/press-start-2p/400.css";
import { Car, Road, Trees, CameraRig } from "./Scene3D";
import { Avatar, Callout, CRT, FONT, Header, Icon, PText, Retro3D, Thermo, Txt, fade, pop } from "./ui";
import { TrafficCar, CityStreet, Mountains, Beams, CvtCutaway, Console, ParkingLot } from "./scenes/sets";
import data from "./cvtmonitor.json";

type Seg = (typeof data.segments)[number];
const ev = (id: string) => data.segments.find((s) => s.id === id)!.ev as Record<string, number>;
export const CVT_TOTAL = data.segments.reduce((a, s) => a + s.dur, 0);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GREEN = "#0d6a2a";
const RED = "#8a1420";
const AMBER = "#8a5a00";

const Lights: React.FC<{ amb?: string; ambI?: number; dir?: string; dirI?: number; pos?: [number, number, number] }> = ({ amb = "#c9d6ff", ambI = 1.1, dir = "#fff4e0", dirI = 2.4, pos = [-6, 10, 4] }) => (
  <>
    <ambientLight intensity={ambI} color={amb} />
    <directionalLight position={pos} intensity={dirI} color={dir} />
  </>
);

/* ---------- phone with a real app print ---------- */
const Phone: React.FC<{ src: string; f: number; at: number; left?: number; right?: number; top: number; width: number; swapAt?: number }> = ({ src, f, at, left, right, top, width, swapAt = -99 }) => {
  if (f < at) return null;
  const s = pop(f, at, 12);
  const kick = f >= swapAt && f < swapAt + 8 ? 1 + 0.04 * (1 - (f - swapAt) / 8) : 1;
  return (
    <div style={{ position: "absolute", left, right, top, width, transform: `scale(${s * kick})`, transformOrigin: "center" }}>
      <div style={{ background: "#ffd83a", boxShadow: "0 0 0 6px #000", padding: "10px 8px", marginBottom: 22 }}>
        <div style={{ fontFamily: FONT, fontSize: 17, color: "#111", textAlign: "center", lineHeight: 1.5 }}>
          <Txt s={"PRINT DO APP\nMODO DEMONSTRAÇÃO"} />
        </div>
      </div>
      <div style={{ background: "#111", border: "8px solid #fff", boxShadow: "0 0 0 8px #000, 14px 14px 0 8px #000", padding: "16px 10px" }}>
        <Img src={staticFile(`app/${src}.jpg`)} style={{ width: "100%", display: "block" }} />
      </div>
    </div>
  );
};

const Tag: React.FC<{ f: number; at: number; text: string; bg: string; icon?: React.ReactNode; size?: number; top: number; left?: number; right?: number; width?: number }> = (p) => (
  <Callout f={p.f} at={p.at} top={p.top} left={p.left} right={p.right} width={p.width ?? 560} bg={p.bg} icon={p.icon} text={p.text} size={p.size ?? 30} />
);

/* ---------- 1. Hook: stuck in traffic at noon ---------- */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("hook");
  const drop = interpolate(f, [e.title, e.title + 16], [-700, 0], { ...clamp, easing: Easing.bounce });
  const blink = Math.floor(f / 7) % 2 === 0;
  const level = 0.55 + 0.35 * (0.5 + 0.5 * Math.sin(f * 0.3));
  return (
    <AbsoluteFill>
      <Retro3D bg="#ffe6a3" fog={["#ffd98a", 18, 70]}>
        <CameraRig pos={[0.6, 4.2, 11.5]} look={[1.3, 0.9, -5]} />
        <Lights amb="#ffe7c2" ambI={1.15} dir="#fff2d0" dirI={2.6} pos={[6, 12, 3]} />
        <CityStreet mood="noon" />
        <Car wheelSpin={0} brake />
        <TrafficCar color="#c8282e" pos={[0, 0, -6.6]} brake />
        <TrafficCar color="#3a6fd8" pos={[0, 0, -13.2]} brake />
        <TrafficCar color="#e6e6e6" pos={[0, 0, -19.8]} brake />
        <TrafficCar color="#2b2b2b" pos={[3.3, 0, -3.5]} brake />
        <TrafficCar color="#d8b23a" pos={[3.3, 0, -10]} brake />
        <TrafficCar color="#5a8a4a" pos={[3.3, 0, -16.5]} brake />
        <TrafficCar color="#8a8f99" pos={[-3.3, 0, -2]} brake />
        <TrafficCar color="#7a3ab8" pos={[-3.3, 0, -8.6]} brake />
      </Retro3D>
      {/* heat shimmer */}
      {Array.from({ length: 9 }).map((_, i) => {
        const y = 1700 - ((f * 6 + i * 190) % 900);
        const x = 60 + ((i * 263) % 960);
        return <div key={i} style={{ position: "absolute", left: x + Math.sin((f + i * 9) * 0.25) * 18, top: y, width: 60, height: 8, background: "rgba(255,255,255,0.45)" }} />;
      })}
      <div style={{ position: "absolute", top: 180, width: "100%", transform: `translateY(${drop}px)` }}>
        <PText s="SEU CVT A ?? °C" size={66} color="#ffd83a" />
        <PText s="E VOCÊ NEM SABE" size={54} style={{ marginTop: 22 }} />
      </div>
      <div style={{ position: "absolute", top: 440, right: 60, transform: `scale(${pop(f, e.title + 10)})` }}>
        <Icon name="sun" px={12} />
      </div>
      {f >= e.thermo && (
        <div style={{ position: "absolute", left: 50, top: 600, display: "flex", alignItems: "center", gap: 28, background: "rgba(10,10,30,0.82)", border: "6px solid #fff", boxShadow: "0 0 0 6px #000", padding: "22px 30px", transform: `scale(${pop(f, e.thermo)})`, transformOrigin: "left" }}>
          <Thermo level={level} px={13} />
          <div>
            <PText s="CÂMBIO" size={40} style={{ textAlign: "left" }} />
            <PText s="?? °C" size={84} color={blink ? "#ff3b4e" : "#ffffff"} style={{ textAlign: "left", marginTop: 16 }} />
          </div>
        </div>
      )}
      <Callout f={f} at={e.panel} left={50} top={960} width={560} bg={RED} icon={<Icon name="cross" px={9} />} text={"O PAINEL\nNÃO MOSTRA"} size={34} />
      <Avatar pose="susto" f={f} at={e.avatar} side="right" x={20} scale={2.9} bottom={-60} />
    </AbsoluteFill>
  );
};

/* ---------- 2. Problem: CVT cutaway heating up ---------- */
const Problema: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("problema");
  const heat = interpolate(f, [e.heat, e.heat + 120], [0.05, 1], clamp);
  const ratio = 0.5 + 0.45 * Math.sin(f * 0.035);
  const dark = fade(f, e.dark, e.dark + 20) * 0.6;
  const risks: [number, string, string][] = [
    [e.risks, "warn", "TRANCO"],
    [e.risks + 16, "cross", "PATINAÇÃO"],
    [e.risks + 32, "fire", "CONSERTO CARO"],
  ];
  return (
    <AbsoluteFill>
      <Retro3D bg="#0d1420" fog={["#0d1420", 14, 40]} shake={f >= e.heat && f < e.dark ? Math.sin(f * 2.1) * heat * 3 : 0}>
        <CameraRig pos={[0, 2.2, 13.5]} look={[0, -2.6, 0]} />
        <group rotation={[0.2, -0.25, 0]}>
          <CvtCutaway f={f} ratio={ratio} heat={heat} />
        </group>
      </Retro3D>
      <AbsoluteFill style={{ background: "#000", opacity: dark }} />
      <Header badge="O PROBLEMA" title={"CALOR CASTIGA\nO CVT"} f={f} />
      <Avatar pose="susto" f={f} at={e.avatar} side="left" x={0} scale={2.8} bottom={-60} />
      {f < e.risks && (
        <Callout f={f} at={e.heat} right={40} top={1040} width={620} icon={<Thermo level={heat} px={10} />} text={"ÓLEO QUENTE\nGASTA MAIS\nRÁPIDO"} size={34} />
      )}
      {f >= e.risks && f < e.dark &&
        risks.map(([at, icon, label], i) => (
          <Callout key={label} f={f} at={at} right={40} top={1000 + i * 170} width={620} bg={RED} icon={<Icon name={icon} px={6} />} text={label} size={32} />
        ))}
      {f >= e.dark && (
        <div style={{ position: "absolute", right: 40, top: 1060, width: 640, transform: `scale(${pop(f, e.dark)})` }}>
          <PText s={"VOCÊ DIRIGE"} size={44} />
          <PText s={"NO ESCURO"} size={60} color="#ffd83a" style={{ marginTop: 20 }} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ---------- 3. Solution: plugging the scanner in the console ---------- */
const Conexao: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("conexao");
  const flap = interpolate(f, [e.flap, e.flap + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const plug = interpolate(f, [e.plug, e.plug + 27], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const btPulse = f >= e.bt && f < e.bt + 27 ? (Math.floor(f / 4) % 2 === 0 ? 1.15 : 1) : 1;
  return (
    <AbsoluteFill>
      <Retro3D bg="#0e0f14" fog={["#0e0f14", 6, 14]}>
        <CameraRig pos={[1.2, 1.1, 5.4]} look={[0.95, 0.95, 0]} />
        <Lights amb="#9aa6c8" ambI={1.0} dir="#ffe2b8" dirI={2.2} pos={[3, 4, 6]} />
        <Console flap={flap} plug={plug} screen={plug >= 1 ? "#2fd06a" : "#2a6cff"} />
      </Retro3D>
      <Header badge="A SOLUÇÃO" title={"CVT MONITOR"} f={f} color="#ffd83a" />
      <Callout
        f={f} at={e.plug} right={40} top={760} width={580} size={30}
        icon={<div style={{ transform: `scale(${btPulse})` }}><Icon name="bt" px={7} /></div>}
        text={"SCANNER OBD2\nBLUETOOTH"}
      />
      <Callout f={f} at={e.port} right={40} top={1000} width={580} bg={GREEN} icon={<Icon name="check" px={8} />} text={"PORTA NO\nCONSOLE, ABAIXO\nDO RÁDIO"} size={28} />
      <Avatar pose="apontando" f={f} at={e.avatar} side="right" x={-10} scale={2.5} bottom={-50} />
    </AbsoluteFill>
  );
};

/* ---------- 4. Demo: climbing the serra while the app reads the oil ---------- */
const Demo: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("demo");
  const travel = f * 0.55;
  const sway = Math.sin(f * 0.05) * 0.4;
  const img = f < e.g2 ? "01-painel" : f < e.g3 ? "02-painel-atencao" : f < e.bubble ? "03-painel-quente" : "02-painel-atencao";
  const swap = f >= e.bubble ? e.bubble : f >= e.g3 ? e.g3 : f >= e.g2 ? e.g2 : -99;
  const ranges: [number, string, string, string][] = [
    [e.g1, "ATÉ 89°", "TRANQUILO", GREEN],
    [e.g2, "90 A 109°", "ATENÇÃO", AMBER],
    [e.g3, "110°+", "REDUZA", RED],
  ];
  const wave = Math.floor(f / 6) % 3;
  return (
    <AbsoluteFill>
      <Retro3D bg="#f2b36b" fog={["#f5c48a", 16, 70]}>
        <CameraRig pos={[-2.2, 3.2, 8.4]} look={[2.0, 0.6, -5]} />
        <Lights amb="#ffd6a8" ambI={1.0} dir="#ffc98a" dirI={2.3} pos={[-8, 6, -6]} />
        <group rotation={[0.08, 0, 0]}>
          <Road travel={travel} />
          <Trees travel={travel} />
          <Mountains tint="#8a6aa8" tint2="#6d5a92" travel={travel} />
          <group position={[sway, 0, 0]} rotation={[0, -sway * 0.08, 0]}>
            <Car wheelSpin={travel * 2.5} />
          </group>
        </group>
      </Retro3D>
      <Phone src={img} f={f} at={e.phone} right={40} top={190} width={420} swapAt={swap} />
      <div style={{ position: "absolute", left: 40, top: 230, width: 540 }}>
        <div style={{ transform: `scale(${pop(f, e.phone + 6)})`, transformOrigin: "left" }}>
          <PText s={"TEMPERATURA\nDO ÓLEO\nAO VIVO"} size={34} color="#ffd83a" style={{ textAlign: "left" }} />
        </div>
      </div>
      {ranges.map(([at, deg, label, bg], i) =>
        f >= at ? (
          <div key={label} style={{ position: "absolute", left: 40, top: 480 + i * 175, width: 540, transform: `scale(${pop(f, at)})`, transformOrigin: "left" }}>
            <div style={{ background: bg, border: "6px solid #fff", boxShadow: "0 0 0 6px #000, 10px 10px 0 6px #000", padding: "18px 18px" }}>
              <div style={{ fontFamily: FONT, fontSize: 30, color: "#fff", lineHeight: 1.6 }}><Txt s={deg} /></div>
              <div style={{ fontFamily: FONT, fontSize: 30, color: "#ffd83a", lineHeight: 1.6 }}><Txt s={label} /></div>
            </div>
          </div>
        ) : null
      )}
      {f >= e.voice && f < e.bubble && (
        <div style={{ position: "absolute", left: 40, right: 40, top: 1260, transform: `scale(${pop(f, e.voice)})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 30, background: "#101060", border: "8px solid #fff", boxShadow: "0 0 0 8px #000, 12px 12px 0 8px #000", padding: "26px 28px" }}>
            <Icon name="speaker" px={9} />
            <div style={{ fontFamily: FONT, fontSize: 32, color: "#fff", lineHeight: 1.6 }}><Txt s={"AVISA POR VOZ\nATÉ COM A TELA\nAPAGADA"} /></div>
          </div>
        </div>
      )}
      {f >= e.bubble && (
        <div style={{ position: "absolute", left: 40, right: 40, top: 1240, transform: `scale(${pop(f, e.bubble)})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 28, background: "#fff", border: "8px solid #000", boxShadow: "12px 12px 0 0 #000", padding: "26px 26px" }}>
            <div style={{ display: "flex", alignItems: "center" }}>
              <Icon name="speaker" px={8} tint="#111" />
              <div style={{ width: 20 * wave, height: 8, background: "#111", marginLeft: 10 }} />
            </div>
            <div style={{ fontFamily: FONT, fontSize: 28, color: "#111", lineHeight: 1.65 }}>
              <Txt s={"\"ATENÇÃO.\nTEMPERATURA DO\nCÂMBIO EM 101 GRAUS.\""} />
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ---------- 5. Extras: night drive, fluid wear / graph / error codes ---------- */
const Extras: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("extras");
  const travel = f * 0.7;
  const img = f < e.s2 ? "10-fluido" : f < e.s3 ? "09-graficos-esquentando" : "13-codigos-de-erro";
  const swap = f >= e.s3 ? e.s3 : f >= e.s2 ? e.s2 : -99;
  const items: [number, string, string][] = [
    [e.s1, "fire", "DESGASTE\nDO FLUIDO"],
    [e.s2, "up", "QUE TRECHO\nESQUENTA"],
    [e.s3, "book", "CÓDIGOS DE\nERRO EM\nPORTUGUÊS"],
  ];
  return (
    <AbsoluteFill>
      <Retro3D bg="#070b1e" fog={["#070b1e", 8, 34]}>
        <CameraRig pos={[-1.6, 3.4, 8.6]} look={[-2.6, 0.2, -5]} />
        <Lights amb="#5a64a8" ambI={0.75} dir="#9fb0ff" dirI={0.9} pos={[4, 10, -6]} />
        <Road travel={travel} />
        <Trees travel={travel} />
        <Beams />
        <Car wheelSpin={travel * 2.5} brake={false} />
      </Retro3D>
      <Phone src={img} f={f} at={e.s1} left={40} top={190} width={420} swapAt={swap} />
      {items.map(([at, icon, label], i) => (
        <Callout key={label} f={f} at={at} right={40} top={300 + i * 255} width={540} icon={<Icon name={icon} px={icon === "book" ? 6 : 7} tint={icon === "up" ? "#3dff6a" : undefined} />} text={label} size={28} />
      ))}
      {f >= e.ro && (
        <div style={{ position: "absolute", left: 40, right: 40, top: 1290, transform: `scale(${pop(f, e.ro)})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 30, background: GREEN, border: "8px solid #fff", boxShadow: "0 0 0 8px #000, 12px 12px 0 8px #000", padding: "28px 30px" }}>
            <Icon name="lock" px={11} />
            <div>
              <div style={{ fontFamily: FONT, fontSize: 40, color: "#ffd83a", lineHeight: 1.6 }}><Txt s={"SÓ LÊ"} /></div>
              <div style={{ fontFamily: FONT, fontSize: 30, color: "#fff", lineHeight: 1.6 }}><Txt s={"NÃO APAGA NEM\nALTERA NADA"} /></div>
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ---------- 6. Compatibility + free trial: parking lot, morning ---------- */
const Compat: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("compat");
  const orbit = f * 0.004;
  const camR = 13;
  const items: [number, string][] = [[e.c1, "FLUENCE 2.0 CVT"], [e.c2, "LANCER 2.0 CVT"], [e.c3, "CELULAR ANDROID"]];
  return (
    <AbsoluteFill>
      <Retro3D bg="#bfe0ff" fog={["#d8ecff", 18, 60]}>
        <CameraRig pos={[Math.sin(0.5 + orbit) * camR, 6.5, Math.cos(0.5 + orbit) * camR]} look={[-1.0, 4.6, -3]} />
        <Lights amb="#e6f0ff" ambI={1.05} dir="#fff0d6" dirI={2.3} pos={[8, 10, 6]} />
        <ParkingLot />
        <Car wheelSpin={0} brake={false} />
        <TrafficCar color="#c8282e" pos={[-2.7, 0, 0]} />
        <TrafficCar color="#3a6fd8" pos={[-8.1, 0, 0]} />
        <TrafficCar color="#e6e6e6" pos={[0, 0, -12]} rotY={Math.PI} />
        <TrafficCar color="#d8b23a" pos={[-5.4, 0, -12]} rotY={Math.PI} />
      </Retro3D>
      <Header badge="FUNCIONA EM" title={""} f={f} />
      {items.map(([at, label], i) => (
        <Callout key={label} f={f} at={at} left={50} top={360 + i * 165} width={760} icon={<Icon name="check" px={8} />} text={label} size={34} />
      ))}
      {f >= e.free && (
        <div style={{ position: "absolute", left: 50, top: 900, width: 660, transform: `scale(${pop(f, e.free)})`, transformOrigin: "left" }}>
          <div style={{ background: "#ffd83a", border: "8px solid #000", boxShadow: "12px 12px 0 0 #000", padding: "28px 26px" }}>
            <div style={{ fontFamily: FONT, fontSize: 42, color: "#111", lineHeight: 1.5 }}><Txt s={"TESTE GRÁTIS"} /></div>
            <div style={{ fontFamily: FONT, fontSize: 28, color: "#111", lineHeight: 1.7, marginTop: 10 }}><Txt s={"NO SEU CARRO\n5 MIN POR DIA\nANTES DE PAGAR"} /></div>
          </div>
        </div>
      )}
      <Avatar pose="bracos" f={f} at={e.avatar} side="right" x={10} scale={2.7} bottom={-60} />
    </AbsoluteFill>
  );
};

/* ---------- 7. CTA: city at night ---------- */
const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("cta");
  const travel = f * 0.6;
  const bounce = Math.floor(f / 6) % 2 === 0 ? 0 : 16;
  const oz = ((f * 0.9) % 60) - 40;
  return (
    <AbsoluteFill>
      <Retro3D bg="#0b1030" fog={["#0b1030", 14, 60]}>
        <CameraRig pos={[2.8, 3.6, 9.5]} look={[0, 0.3, -6]} />
        <Lights amb="#6a74c8" ambI={0.85} dir="#ffd9a0" dirI={1.2} pos={[0, 8, -4]} />
        <CityStreet mood="night" travel={travel} />
        <Beams />
        <Car wheelSpin={travel * 2.5} brake={false} />
        <TrafficCar color="#c8282e" pos={[-3.3, 0, oz]} rotY={Math.PI} heads />
        <TrafficCar color="#e6e6e6" pos={[-3.3, 0, oz - 30]} rotY={Math.PI} heads />
      </Retro3D>
      <div style={{ position: "absolute", top: 220, width: "100%", display: "flex", justifyContent: "center", transform: `scale(${pop(f, e.pay)})` }}>
        <div style={{ background: "#101060", border: "10px solid #fff", boxShadow: "0 0 0 10px #000, 14px 14px 0 10px #000", padding: "36px 40px", width: 920, boxSizing: "border-box" }}>
          <div style={{ fontFamily: FONT, fontSize: 48, color: "#ffd83a", textAlign: "center", lineHeight: 1.6 }}><Txt s={"PAGAMENTO ÚNICO"} /></div>
          <div style={{ fontFamily: FONT, fontSize: 36, color: "#fff", textAlign: "center", lineHeight: 1.6, marginTop: 14 }}><Txt s={"SEM MENSALIDADE"} /></div>
        </div>
      </div>
      {f >= e.link && (
        <div style={{ position: "absolute", top: 1000, right: 40, width: 640, transform: `scale(${pop(f, e.link)})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 26, background: GREEN, border: "8px solid #fff", boxShadow: "0 0 0 8px #000, 12px 12px 0 8px #000", padding: "26px 28px" }}>
            <Icon name="chat" px={8} />
            <div style={{ fontFamily: FONT, fontSize: 32, color: "#fff", lineHeight: 1.6 }}><Txt s={"LINK NA BIO\nE NOS\nCOMENTÁRIOS"} /></div>
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 70, marginTop: 50, transform: `translateY(${bounce}px)` }}>
            <Icon name="down" px={12} /><Icon name="down" px={12} /><Icon name="down" px={12} />
          </div>
        </div>
      )}
      <Avatar pose="joinha" f={f} at={e.avatar} side="left" x={0} scale={2.9} bottom={-60} />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC> = { hook: Hook, problema: Problema, conexao: Conexao, demo: Demo, extras: Extras, compat: Compat, cta: Cta };

const Flash: React.FC<{ skip?: boolean }> = ({ skip }) => {
  const f = useCurrentFrame();
  return <CRT flash={skip ? 0 : 0.85 * (1 - fade(f, 0, 6))} />;
};

export const CvtMonitor: React.FC<{ music?: boolean }> = ({ music = true }) => {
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
      <Audio src={staticFile(music ? "cvtmonitor_full.wav" : "cvtmonitor_sfx.wav")} />
    </AbsoluteFill>
  );
};
