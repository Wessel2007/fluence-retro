import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing, delayRender, continueRender } from "remotion";
import "@fontsource/press-start-2p/400.css";
import { Car, Road, Trees, CameraRig } from "./Scene3D";
import { Avatar, Callout, CRT, FONT, Header, Icon, PText, Retro3D, SAFE, Txt, fade, pop } from "./ui";
import { Console } from "./scenes/sets";
import { HomeGarage, Workbench, Phone3D, Scanner3D, GasStation, Cockpit } from "./scenes/sets2";
import { PhoneMock, PTitle, PBtn, Toggle, Dialog, DText, Row, Checklist, Tap } from "./phone";
import data from "./tutorial.json";

type Seg = (typeof data.segments)[number];
const ev = (id: string) => data.segments.find((s) => s.id === id)!.ev as Record<string, number>;
export const TUT_TOTAL = data.segments.reduce((a, s) => a + s.dur, 0);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GREEN = "#0d6a2a";
const RED = "#8a1420";
const AMBER = "#8a5a00";
const NAVY = "#101060";
const in_ = (f: number, a: number, b = 1e9) => f >= a && f < b;

/* layout shared by the phone steps: checklist on the left, phone on the right (inside the safe area) */
const COL_TOP = 560;
const PHONE = { right: 1080 - SAFE.right + 20, top: 540, width: 400, height: 760 };

const Lights: React.FC<{ amb?: string; ambI?: number; dir?: string; dirI?: number; pos?: [number, number, number] }> = ({ amb = "#c9d6ff", ambI = 1.1, dir = "#fff4e0", dirI = 2.4, pos = [-6, 10, 4] }) => (
  <>
    <ambientLight intensity={ambI} color={amb} />
    <directionalLight position={pos} intensity={dirI} color={dir} />
  </>
);

/* Box with a big title line + optional body, used for the free-trial / warning cards */
const Card: React.FC<{ f: number; at: number; top: number; left?: number; width: number; bg: string; title: string; body?: string; titleColor?: string; bodyColor?: string; tSize?: number; bSize?: number; icon?: React.ReactNode }> = (p) => {
  if (p.f < p.at) return null;
  return (
    <div style={{ position: "absolute", left: p.left ?? SAFE.left, top: p.top, width: p.width, transform: `scale(${pop(p.f, p.at)})`, transformOrigin: "left" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, background: p.bg, border: "8px solid #000", boxShadow: "12px 12px 0 0 #000", padding: "24px 24px" }}>
        {p.icon}
        <div>
          <div style={{ fontFamily: FONT, fontSize: p.tSize ?? 34, color: p.titleColor ?? "#111", lineHeight: 1.5 }}><Txt s={p.title} /></div>
          {p.body && <div style={{ fontFamily: FONT, fontSize: p.bSize ?? 24, color: p.bodyColor ?? "#111", lineHeight: 1.6, marginTop: 10 }}><Txt s={p.body} /></div>}
        </div>
      </div>
    </div>
  );
};

/* Real app print (demo mode) inside a phone frame with the yellow seal */
const RealPhone: React.FC<{ src: string; f: number; at: number; right: number; top: number; width: number; swapAt?: number }> = ({ src, f, at, right, top, width, swapAt = -99 }) => {
  if (f < at) return null;
  const s = pop(f, at, 12);
  const kick = f >= swapAt && f < swapAt + 8 ? 1 + 0.04 * (1 - (f - swapAt) / 8) : 1;
  return (
    <div style={{ position: "absolute", right, top, width, transform: `scale(${s * kick})`, transformOrigin: "center" }}>
      <div style={{ background: "#ffd83a", boxShadow: "0 0 0 6px #000", padding: "10px 8px", marginBottom: 22 }}>
        <div style={{ fontFamily: FONT, fontSize: 16, color: "#111", textAlign: "center", lineHeight: 1.5 }}><Txt s={"PRINT DO APP\nMODO DEMONSTRAÇÃO"} /></div>
      </div>
      <div style={{ background: "#111", border: "8px solid #fff", boxShadow: "0 0 0 8px #000, 14px 14px 0 8px #000", padding: "16px 10px" }}>
        <Img src={staticFile(`app/${src}.jpg`)} style={{ width: "100%", display: "block" }} />
      </div>
    </div>
  );
};

/* App logo strip shown at the top of the app's own screens */
const AppBar: React.FC = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px 4px" }}>
    <div style={{ background: "#e8262e", border: "3px solid #000", fontFamily: FONT, fontSize: 13, color: "#fff", padding: "6px 6px" }}>CVT</div>
    <div style={{ fontFamily: FONT, fontSize: 16, color: "#fff" }}>MONITOR</div>
  </div>
);

/* The app's start screen ("Conecte o scanner ao seu carro") */
const Welcome: React.FC<{ f: number; tapBuscar?: number; tapChave?: number; hlBuscar?: number; hlChave?: number }> = ({ f, tapBuscar, tapChave, hlBuscar, hlChave }) => (
  <>
    <AppBar />
    <PTitle s={"CONECTE O SCANNER\nAO SEU CARRO"} size={18} />
    <div style={{ height: 20 }} />
    <PBtn f={f} label="BUSCAR SCANNER" tapAt={tapBuscar} hl={hlBuscar} />
    <PBtn f={f} label={"TENHO UMA CHAVE\nDE ACESSO"} outline color="#fff" tapAt={tapChave} hl={hlChave} size={18} />
    <PBtn f={f} label={"EXPLORAR EM MODO\nDEMONSTRAÇÃO"} outline color="#9aa3ad" size={15} />
  </>
);

/* ---------- 1. Hook: garage door rises, 5 steps ---------- */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("hook");
  const door = interpolate(f, [e.door, e.door + 60], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const dolly = interpolate(f, [0, 177], [0, 1], clamp);
  const drop = interpolate(f, [e.title, e.title + 16], [-600, 0], { ...clamp, easing: Easing.bounce });
  const tiles: [string, string][] = [["1", "down"], ["2", "key"], ["3", "gear"], ["4", "bt"], ["5", "check"]];
  return (
    <AbsoluteFill>
      <Retro3D bg="#9fd0ff" fog={["#cfe6ff", 22, 60]}>
        <CameraRig pos={[0.6 - dolly * 0.4, 2.2, 13 - dolly * 2.2]} look={[0, 1.0, 0]} />
        <Lights amb="#fff1dc" ambI={1.15} dir="#fff4e0" dirI={2.2} pos={[-5, 9, 10]} />
        <HomeGarage mood="morning" door={door} />
        <group rotation={[0, Math.PI, 0]}><Car wheelSpin={0} /></group>
      </Retro3D>
      <div style={{ position: "absolute", top: SAFE.top + 30, width: "100%", transform: `translateY(${drop}px)` }}>
        <PText s={"DO DOWNLOAD\nAO PAINEL"} size={60} />
        <PText s="EM 5 PASSOS" size={76} color="#ffd83a" style={{ marginTop: 24 }} />
      </div>
      <div style={{ position: "absolute", top: 760, width: "100%", display: "flex", justifyContent: "center", gap: 24 }}>
        {tiles.map(([n, icon], i) => {
          const at = e.tiles + i * 10;
          const jump = f >= at && f < at + 8 ? -18 : 0;
          return (
            <div key={n} style={{ width: 128, height: 150, background: i === 4 ? GREEN : NAVY, border: "6px solid #fff", boxShadow: "0 0 0 6px #000, 8px 8px 0 6px #000", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, transform: `scale(${pop(f, at)}) translateY(${jump}px)` }}>
              <div style={{ fontFamily: FONT, fontSize: 40, color: "#ffd83a" }}>{n}</div>
              <Icon name={icon} px={icon === "key" ? 5 : 5} />
            </div>
          );
        })}
      </div>
      <Avatar pose="busto" f={f} at={e.avatar} side="right" x={-10} scale={2.0} bottom={-30} />
    </AbsoluteFill>
  );
};

/* ---------- 2. What you need: workbench with phone + scanner ---------- */
const Need: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("need");
  const hop = (at: number) => (f >= at && f < at + 14 ? Math.sin(((f - at) / 14) * Math.PI) * 0.6 : 0);
  return (
    <AbsoluteFill>
      <Retro3D bg="#d9c7a6" fog={["#d9c7a6", 10, 30]}>
        <CameraRig pos={[0.3, 3.0, 9.6]} look={[0.1, -0.6, 0]} />
        <Lights amb="#fff0dc" ambI={1.05} dir="#fff8ea" dirI={2.0} pos={[4, 8, 6]} />
        <Workbench mood="day" />
        <group position={[-1.5, 1.35 + hop(e.android), 0.2]} rotation={[-0.15, Math.sin(f * 0.04) * 0.5, 0]}><Phone3D screen="#33d35a" /></group>
        <group position={[1.6, 0.25 + hop(e.scanner), 0.4]} rotation={[0, f * 0.03, 0]}><Scanner3D led={f >= e.scanner} /></group>
      </Retro3D>
      <Header badge="VOCÊ PRECISA" title="" f={f} badgeBg="#1f56d8" />
      <Callout f={f} at={e.android} left={SAFE.left} top={COL_TOP} width={570} bg={GREEN} icon={<Icon name="check" px={8} />} text={"ANDROID 8\nOU MAIS NOVO"} size={28} />
      <Callout f={f} at={e.iphone} left={640} top={COL_TOP + 14} width={300} bg={RED} icon={<Icon name="cross" px={5} />} text="IPHONE" size={26} />
      <Callout f={f} at={e.scanner} left={SAFE.left} top={COL_TOP + 210} width={570} bg={GREEN} icon={<Icon name="check" px={8} />} text={"SCANNER ELM327\nBLUETOOTH"} size={26} />
      <Callout f={f} at={e.wifi} left={640} top={COL_TOP + 224} width={300} bg={RED} icon={<Icon name="cross" px={5} />} text="WI-FI" size={26} />
      <Avatar pose="apontando" f={f} at={e.avatar} side="right" x={-10} scale={2.1} bottom={-50} />
    </AbsoluteFill>
  );
};

/* ---------- 3. Step 1: download + install (gas station at night) ---------- */
const P1: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("p1");
  const orbit = f * 0.0025;
  const kick = [e.file, e.src, e.allow, e.inst, e.pp].filter((k) => f >= k).pop() ?? -99;
  return (
    <AbsoluteFill>
      <Retro3D bg="#0b1030" fog={["#0b1030", 16, 50]}>
        <CameraRig pos={[Math.sin(0.7 + orbit) * 11, 3.4, Math.cos(0.7 + orbit) * 11 - 2]} look={[0, 1.4, -2.4]} />
        <Lights amb="#6a74c8" ambI={0.9} dir="#fff6d8" dirI={1.6} pos={[0, 9, 0]} />
        <GasStation mood="night" f={f} />
        <group position={[0, 0, -2.4]}><Car wheelSpin={0} /></group>
      </Retro3D>
      <Header badge="PASSO 1" title="BAIXAR E INSTALAR" f={f} />
      <PhoneMock f={f} at={e.phone} right={PHONE.right} top={PHONE.top} width={PHONE.width} height={PHONE.height} kick={kick}>
        {in_(f, 0, e.file) && (
          <>
            <div style={{ margin: "4px 12px", background: "#e6e6e6", border: "3px solid #000", fontFamily: FONT, fontSize: 13, color: "#111", padding: "8px 8px" }}>whitelinefluence.com</div>
            <div style={{ height: 40 }} />
            <PTitle s="CVT MONITOR" size={26} color="#ffd83a" />
            <DText s={"TEMPERATURA DO\nCÂMBIO NO CELULAR"} size={15} color="#cfd6e4" center />
            <div style={{ height: 60 }} />
            <PBtn f={f} label={"BAIXAR O APP\nGRÁTIS"} tapAt={e.dl} hl={e.dl - 34} size={20} />
          </>
        )}
        {in_(f, e.file, e.src) && (
          <>
            <PTitle s="NOTIFICAÇÕES" size={18} color="#9aa3ad" center={false} />
            <Row f={f} label={"DOWNLOAD\nCONCLUÍDO"} sub="cvt-monitor.apk" tapAt={e.fileTap} />
          </>
        )}
        {in_(f, e.src, e.allow) && (
          <>
            <PTitle s="CVT MONITOR" size={20} color="#ffd83a" />
            <Dialog f={f} at={e.src + 4} top={110}>
              <DText s={"POR SEGURANÇA, SEU\nCELULAR NÃO PODE\nINSTALAR APPS\nDESTA FONTE"} size={17} />
              <PBtn f={f} label="CONFIGURAÇÕES" bg="#1f56d8" tapAt={e.cfg} size={17} />
              <PBtn f={f} label="CANCELAR" outline color="#555" size={17} />
            </Dialog>
          </>
        )}
        {in_(f, e.allow, e.inst) && (
          <>
            <PTitle s={"INSTALAR APPS\nDESCONHECIDOS"} size={18} center={false} />
            <div style={{ height: 30 }} />
            <Toggle f={f} label={"PERMITIR\nDESTA FONTE"} onAt={e.allowOn} />
          </>
        )}
        {in_(f, e.inst, e.pp) && (
          <Dialog f={f} at={e.inst} top={140}>
            <div style={{ display: "flex", justifyContent: "center", margin: "8px 0 12px" }}>
              <div style={{ background: "#e8262e", border: "4px solid #000", fontFamily: FONT, fontSize: 18, color: "#fff", padding: "14px 12px" }}>CVT</div>
            </div>
            <DText s="CVT MONITOR" size={20} center />
            <DText s={"DESEJA INSTALAR\nESTE APP?"} size={17} center />
            <PBtn f={f} label="INSTALAR" bg="#0d6a2a" tapAt={e.instTap} size={18} />
          </Dialog>
        )}
        {in_(f, e.pp) && (
          <Dialog f={f} at={e.pp} top={100}>
            <DText s="PLAY PROTECT" size={20} color="#0d6a2a" />
            <DText s={"APP DESCONHECIDO"} size={17} />
            <PBtn f={f} label="MAIS DETALHES" outline color="#1f56d8" tapAt={e.ppMore} size={17} />
            {f >= e.pp2 && <PBtn f={f} label={"INSTALAR ASSIM\nMESMO"} bg="#1f56d8" tapAt={e.ppTap} size={17} />}
          </Dialog>
        )}
      </PhoneMock>
      <Checklist
        f={f} top={COL_TOP} width={430} size={23}
        steps={[
          { at: e.dl, text: "BAIXAR O APP\nGRÁTIS" },
          { at: e.allowOn, text: "PERMITIR\nDESTA FONTE" },
          { at: e.instTap, text: "INSTALAR" },
          { at: e.c4, text: "PLAY PROTECT:\nINSTALAR\nASSIM MESMO" },
        ]}
      />
      <Callout f={f} at={e.bio} left={SAFE.left} top={1150} width={430} bg="#3a2a6a" icon={<Icon name="chat" px={5} />} text="LINK NA BIO" size={24} />
      <Avatar pose="apontando" f={f} at={e.avatar} side="left" x={0} scale={1.6} bottom={-50} flip />
    </AbsoluteFill>
  );
};

/* ---------- 4. Step 2: activate the key (gas station at dawn) ---------- */
const P2: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("p2");
  const leave = interpolate(f, [0, 465], [0, 9], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill>
      <Retro3D bg="#f5a98a" fog={["#f7b99a", 14, 55]}>
        <CameraRig pos={[-7.5, 2.6, 6]} look={[0, 1.2, -4]} />
        <Lights amb="#ffd2c0" ambI={1.0} dir="#ffb27a" dirI={2.0} pos={[-10, 4, -8]} />
        <GasStation mood="dawn" f={f} />
        <group position={[0, 0, -2.4 - leave]}><Car wheelSpin={leave * 2.5} /></group>
      </Retro3D>
      <Header badge="PASSO 2" title="ATIVAR A CHAVE" f={f} />
      <PhoneMock f={f} at={e.phone} right={PHONE.right} top={PHONE.top} width={PHONE.width} height={PHONE.height} kick={f >= e.ok ? e.ok : f >= e.field ? e.field : -99}>
        {in_(f, 0, e.field) && <Welcome f={f} tapChave={e.keyTap} hlChave={e.key - 20} />}
        {in_(f, e.field, e.ok) && (
          <>
            <AppBar />
            <PTitle s={"ATIVAR CHAVE\nDE ACESSO"} size={20} />
            <div style={{ height: 30 }} />
            <div style={{ margin: "0 16px", background: "#fff", border: "4px solid #000", padding: "18px 10px", fontFamily: FONT, fontSize: 19, lineHeight: 1.6, color: f >= e.paste ? "#111" : "#9aa3ad", textAlign: "center" }}>
              {f >= e.paste ? <>CVT-XXXX-<br />XXXX-XXXX</> : <>CVT-____-<br />____-____</>}
            </div>
            <div style={{ position: "relative", height: 0 }}>{f < e.paste + 20 && <Tap f={f} at={e.paste} dx={0} dy={-60} />}</div>
            <div style={{ height: 30 }} />
            <PBtn f={f} label="ATIVAR" bg="#0d6a2a" tapAt={e.ativar + 4} size={20} />
          </>
        )}
        {in_(f, e.ok) && (
          <>
            <AppBar />
            <div style={{ height: 90 }} />
            <div style={{ display: "flex", justifyContent: "center", transform: `scale(${pop(f, e.ok)})` }}><Icon name="check" px={16} /></div>
            <div style={{ height: 30 }} />
            <PTitle s={"VERSÃO\nCOMPLETA"} size={24} color="#33d35a" />
          </>
        )}
      </PhoneMock>
      {in_(f, 15, e.net) && (
        <Card f={f} at={15} top={COL_TOP} width={430} bg="#ffd83a" title={"SE JÁ\nCOMPROU"} tSize={34} />
      )}
      <Checklist
        f={f} top={COL_TOP} width={430} size={23} until={e.nao}
        steps={[
          { at: e.net, text: "INTERNET\nLIGADA" },
          { at: e.key, text: "TENHO UMA\nCHAVE" },
          { at: e.paste, text: "COLAR A CHAVE\nDO E-MAIL" },
          { at: e.ativar, text: "ATIVAR" },
        ]}
      />
      <Card f={f} at={e.nao} top={COL_TOP} width={430} bg="#ffd83a" title={"NÃO\nCOMPROU?"} tSize={36} />
      <Card f={f} at={e.free} top={COL_TOP + 250} width={430} bg="#33d35a" title="TESTE GRÁTIS" body={"5 MIN POR DIA\nNO SEU CARRO"} tSize={28} bSize={22} />
      <Avatar pose="bracos" f={f} at={e.nao} side="left" x={0} scale={1.6} bottom={-50} />
    </AbsoluteFill>
  );
};

/* ---------- 5. Step 3: plug the scanner (console in daylight) ---------- */
const StartButton: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  if (f < at - 14) return null;
  const lit = f >= at + 6;
  const pulse = lit && Math.floor(f / 6) % 2 === 0;
  return (
    <div style={{ position: "absolute", right: 1080 - SAFE.right, top: 790, width: 250, height: 250, transform: `scale(${pop(f, at - 14)})` }}>
      <div style={{ position: "absolute", inset: 0, background: "#1a1c22", border: "10px solid #000", borderRadius: "50%", boxShadow: lit ? `0 0 0 ${pulse ? 16 : 10}px #e8262e` : "0 0 0 10px #444" }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
        <div style={{ fontFamily: FONT, fontSize: 30, color: lit ? "#ff5a5a" : "#cfd6e4" }}>START</div>
        <div style={{ fontFamily: FONT, fontSize: 18, color: "#9aa3ad" }}>STOP</div>
      </div>
      <Tap f={f} at={at} dx={0} dy={0} />
    </div>
  );
};

const P3: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("p3");
  const flap = interpolate(f, [e.flap, e.flap + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const plug = interpolate(f, [e.plug, e.plug + 27], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const drift = f * 0.0012;
  return (
    <AbsoluteFill>
      <Retro3D bg="#cbb79a" fog={["#cbb79a", 6, 14]}>
        <CameraRig pos={[-1.7 + drift, 1.9, 6.2]} look={[0.1, 0.45, 0]} />
        <Lights amb="#ffe9cf" ambI={1.25} dir="#fff6e6" dirI={2.0} pos={[-3, 5, 6]} />
        <Console flap={flap} plug={plug} screen={f >= e.start + 6 ? "#ff8a1c" : "#1a1c22"} />
      </Retro3D>
      <Header badge="PASSO 3" title="PLUGAR O SCANNER" f={f} />
      {f < e.plug && <Callout f={f} at={e.fl} left={SAFE.left} top={COL_TOP} width={660} icon={<Icon name="down" px={6} />} text={"FLUENCE: CONSOLE,\nABAIXO DO RÁDIO"} size={26} />}
      {f < e.plug && <Callout f={f} at={e.lancer} left={SAFE.left} top={COL_TOP + 180} width={660} bg="#3a2a6a" icon={<Icon name="down" px={6} />} text={"LANCER: EMBAIXO\nDO PAINEL"} size={26} />}
      {in_(f, e.plug, e.ign) && <Callout f={f} at={e.plug} left={SAFE.left} top={COL_TOP} width={560} bg={GREEN} icon={<Icon name="check" px={8} />} text={"ENCAIXA O\nSCANNER"} size={30} />}
      {f >= e.ign && <Callout f={f} at={e.ign} left={SAFE.left} top={COL_TOP} width={620} icon={<Icon name="key" px={5} />} text={"IGNIÇÃO SEM\nDAR PARTIDA"} size={30} />}
      <StartButton f={f} at={e.start} />
      <Callout f={f} at={e.freio} left={SAFE.left} top={COL_TOP + 250} width={420} bg={RED} icon={<Icon name="cross" px={6} />} text={"SEM O PÉ\nNO FREIO"} size={28} />
      <Avatar pose="apontando" f={f} at={e.avatar} side="right" x={-10} scale={2.0} bottom={-50} />
    </AbsoluteFill>
  );
};

/* ---------- 6. Step 4: connect (cockpit at night) ---------- */
const P4: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("p4");
  const glow = interpolate(f, [15, 45], [0, 1], clamp);
  const digits = "1234".slice(0, Math.max(0, Math.min(4, Math.floor((f - e.pinType) / 4) + 1)));
  const prog = interpolate(f, [e.conn, e.ready - 10], [0, 1], clamp);
  const kick = [e.perm, e.list, e.pin, e.conn, e.ready].filter((k) => f >= k).pop() ?? -99;
  return (
    <AbsoluteFill>
      <Retro3D bg="#060a1e" fog={["#060a1e", 10, 50]}>
        <CameraRig pos={[-0.6, 0.75, 2.6]} look={[-0.4, -0.35, -3]} />
        <Lights amb="#5a64a8" ambI={0.75} dir="#9fb0ff" dirI={0.9} pos={[2, 6, 3]} />
        <Cockpit glow={glow} f={f} />
      </Retro3D>
      <Header badge="PASSO 4" title="CONECTAR O APP" f={f} />
      <PhoneMock f={f} at={e.phone} right={PHONE.right} top={PHONE.top} width={PHONE.width} height={PHONE.height} kick={kick}>
        {in_(f, 0, e.perm) && <Welcome f={f} tapBuscar={e.buscar} hlBuscar={e.buscar - 30} />}
        {in_(f, e.perm, e.list) && (
          <>
            <Welcome f={f} />
            <Dialog f={f} at={e.perm} top={120}>
              <DText s={"PERMITIR QUE O\nCVT MONITOR\nENCONTRE\nDISPOSITIVOS\nPRÓXIMOS?"} size={17} />
              <PBtn f={f} label="PERMITIR" bg="#1f56d8" tapAt={e.permTap} size={17} />
              <PBtn f={f} label="NÃO PERMITIR" outline color="#555" size={15} />
            </Dialog>
          </>
        )}
        {in_(f, e.list, e.conn) && (
          <>
            <AppBar />
            <PTitle s="ESCOLHA O SCANNER" size={18} />
            <DText s="DISPOSITIVOS PRÓXIMOS" size={14} color="#9aa3ad" />
            <Row f={f} label="OBDII" badge="RECOMENDADO" tapAt={e.obd} />
            <Row f={f} label="FONE BLUETOOTH" />
            {f >= e.pin && (
              <Dialog f={f} at={e.pin} top={140}>
                <DText s={"SOLICITAÇÃO DE\nPAREAMENTO"} size={17} />
                <DText s="OBDII" size={15} color="#555" />
                <div style={{ margin: "10px 16px", border: "4px solid #000", background: "#fff", fontFamily: FONT, fontSize: 22, letterSpacing: 8, textAlign: "center", padding: "12px 0", color: "#111", minHeight: 30 }}>
                  {f >= e.pinType ? digits : "_ _ _ _"}
                </div>
                <PBtn f={f} label="OK" bg="#1f56d8" tapAt={e.pinOk} size={17} />
              </Dialog>
            )}
          </>
        )}
        {in_(f, e.conn, e.ready) && (
          <>
            <AppBar />
            <div style={{ height: 80 }} />
            <PTitle s={"CONECTANDO\nAO CARRO"} size={20} />
            <div style={{ margin: "20px 24px", height: 26, border: "4px solid #fff", background: "#1c2233" }}>
              <div style={{ width: `${prog * 100}%`, height: "100%", background: "#33d35a" }} />
            </div>
            <DText s={prog < 0.5 ? "LENDO MÓDULO\nDO MOTOR" : "LENDO MÓDULO\nDO CÂMBIO"} size={15} color="#9aa3ad" center />
          </>
        )}
        {in_(f, e.ready) && (
          <>
            <AppBar />
            <div style={{ display: "flex", justifyContent: "center", marginTop: 14, transform: `scale(${pop(f, e.ready)})` }}><Icon name="check" px={10} /></div>
            <PTitle s="TUDO PRONTO" size={20} color="#33d35a" />
            <Row f={f} label="VEÍCULO" sub="RENAULT FLUENCE" />
            <div style={{ boxShadow: f >= e.resp && Math.floor(f / 6) % 2 === 0 ? "0 0 0 5px #ffd83a" : "none", margin: "0 0" }}>
              <Row f={f} label={"MÓDULO DO\nCÂMBIO"} sub="RESPONDENDO" ok />
            </div>
            <PBtn f={f} label="ABRIR PAINEL" bg="#0d6a2a" tapAt={e.abrir} size={18} />
          </>
        )}
      </PhoneMock>
      <Checklist
        f={f} top={COL_TOP} width={430} size={23}
        steps={[
          { at: e.bt, text: "BLUETOOTH\nLIGADO" },
          { at: e.buscar + 4, text: "BUSCAR\nSCANNER" },
          { at: e.obd + 4, text: "ESCOLHER\nOBDII" },
          { at: e.senha, text: "SENHA: 1234\nOU 0000" },
          { at: e.resp, text: "CÂMBIO:\nRESPONDENDO" },
        ]}
      />
      <Avatar pose="apontando" f={f} at={e.avatar} side="left" x={0} scale={1.5} bottom={-50} flip />
    </AbsoluteFill>
  );
};

/* ---------- 7. Step 5: drive and watch (rainy dusk road, real print) ---------- */
const Rain: React.FC<{ f: number }> = ({ f }) => (
  <>
    {Array.from({ length: 46 }).map((_, i) => {
      const x = (i * 197) % 1120 - 20;
      const speed = 38 + (i % 5) * 6;
      const y = ((f * speed + i * 263) % 2100) - 120;
      return <div key={i} style={{ position: "absolute", left: x - y * 0.12, top: y, width: 6, height: 44, background: "rgba(210,225,255,0.55)", transform: "rotate(7deg)" }} />;
    })}
  </>
);

const P5: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("p5");
  const travel = f * 0.6;
  const sway = Math.sin(f * 0.04) * 0.3;
  const img = f < e.g2 ? "01-painel" : f < e.g3 ? "02-painel-atencao" : f < e.voice + 20 ? "03-painel-quente" : "02-painel-atencao";
  const swap = f >= e.voice + 20 ? e.voice + 20 : f >= e.g3 ? e.g3 : f >= e.g2 ? e.g2 : -99;
  const bands: [number, string, string][] = [
    [e.g1, "ATÉ 90°\nTRANQUILO", GREEN],
    [e.g2, "90 A 110°\nATENÇÃO", AMBER],
    [e.g3, "ACIMA DE 110°\nREDUZ", RED],
  ];
  return (
    <AbsoluteFill>
      <Retro3D bg="#4a5670" fog={["#5a6680", 10, 45]}>
        <CameraRig pos={[-2.6, 3.0, 8.2]} look={[1.4, 0.6, -5]} />
        <Lights amb="#9aa6c8" ambI={0.95} dir="#c8d0ff" dirI={1.2} pos={[-6, 8, -4]} />
        <Road travel={travel} />
        <Trees travel={travel} />
        <group position={[sway, 0, 0]}><Car wheelSpin={travel * 2.5} brake={f >= e.g3 && f < e.voice} /></group>
      </Retro3D>
      <Rain f={f} />
      <Header badge="PASSO 5" title="DIRIJA E ACOMPANHE" f={f} />
      <RealPhone src={img} f={f} at={e.phone} right={PHONE.right} top={PHONE.top} width={380} swapAt={swap} />
      {f < e.voice &&
        bands.map(([at, label, bg], i) => (
          <Callout key={label} f={f} at={at} left={SAFE.left} top={COL_TOP + i * 175} width={440} bg={bg} icon={<Thermo3 level={i} />} text={label} size={24} />
        ))}
      {f >= e.voice && <Callout f={f} at={e.voice} left={SAFE.left} top={COL_TOP} width={460} icon={<Icon name="speaker" px={5} />} text={"AVISA POR VOZ\nCOM A TELA\nAPAGADA"} size={22} />}
      <Callout f={f} at={e.sup} left={SAFE.left} top={COL_TOP + 220} width={460} bg={GREEN} icon={<Icon name="check" px={6} />} text={"CELULAR NO\nSUPORTE"} size={24} />
      <Callout f={f} at={e.mexe} left={SAFE.left} top={COL_TOP + 400} width={460} bg={RED} icon={<Icon name="cross" px={6} />} text={"NÃO MEXA\nDIRIGINDO"} size={24} />
      <Avatar pose="susto" f={f} at={e.g3} side="left" x={0} scale={1.5} bottom={-50} />
    </AbsoluteFill>
  );
};

/* small 3-level pixel bar used as the band icon */
const Thermo3: React.FC<{ level: number }> = ({ level }) => {
  const col = ["#33d35a", "#ffd83a", "#ff2a2a"][level];
  return (
    <div style={{ display: "flex", flexDirection: "column-reverse", gap: 4 }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 34, height: 14, background: i <= level ? col : "#2b2b3a", boxShadow: "0 0 0 3px #000" }} />
      ))}
    </div>
  );
};

/* ---------- 8. Battery tip (workbench under a lamp) ---------- */
const Dica: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("dica");
  const kick = [e.s2, e.s3, e.s4].filter((k) => f >= k).pop() ?? -99;
  return (
    <AbsoluteFill>
      <Retro3D bg="#14121c" fog={["#14121c", 8, 24]}>
        <CameraRig pos={[-0.8, 3.0, 6.4]} look={[0.2, 0.4, 0]} />
        <Lights amb="#7a6a58" ambI={0.8} dir="#ffd9a0" dirI={2.2} pos={[2, 6, 2]} />
        <Workbench mood="lamp" />
        <group position={[0.3, 0.1, 0.6]} rotation={[-Math.PI / 2, 0, f * 0.01]}><Phone3D screen="#1c2233" /></group>
      </Retro3D>
      <Header badge="DICA" title="XIAOMI OU SAMSUNG?" f={f} badgeBg="#8a5a00" />
      <PhoneMock f={f} at={e.phone} right={PHONE.right} top={PHONE.top} width={PHONE.width} height={PHONE.height} bg="#f2f2f2" kick={kick}>
        {in_(f, 0, e.s2) && (
          <>
            <PTitle s="CONFIGURAÇÕES" size={20} color="#111" center={false} />
            {["CONEXÕES", "TELA", "APPS", "BATERIA"].map((l) => (
              <LightRow key={l} f={f} label={l} tapAt={l === "APPS" ? e.apps : undefined} />
            ))}
          </>
        )}
        {in_(f, e.s2, e.s3) && (
          <>
            <PTitle s="APPS" size={20} color="#111" center={false} />
            {["AGENDA", "CVT MONITOR", "GALERIA"].map((l) => (
              <LightRow key={l} f={f} label={l} tapAt={l === "CVT MONITOR" ? e.app : undefined} />
            ))}
          </>
        )}
        {in_(f, e.s3, e.s4) && (
          <>
            <PTitle s="CVT MONITOR" size={20} color="#111" center={false} />
            {["NOTIFICAÇÕES", "BATERIA", "ARMAZENAMENTO"].map((l) => (
              <LightRow key={l} f={f} label={l} tapAt={l === "BATERIA" ? e.bat : undefined} />
            ))}
          </>
        )}
        {in_(f, e.s4) && (
          <>
            <PTitle s="BATERIA" size={20} color="#111" center={false} />
            <Radio f={f} label="SEM RESTRIÇÕES" on={f >= e.sem} tapAt={e.sem} />
            <Radio f={f} label="OTIMIZADA" on={f < e.sem} />
            <Radio f={f} label="RESTRITA" on={false} />
          </>
        )}
      </PhoneMock>
      <Checklist
        f={f} top={COL_TOP} width={430} size={20} gap={18}
        steps={[
          { at: e.s1, text: "CONFIGURAÇÕES" },
          { at: e.apps, text: "APPS" },
          { at: e.app, text: "CVT MONITOR" },
          { at: e.bat, text: "BATERIA" },
          { at: e.sem, text: "SEM\nRESTRIÇÕES" },
        ]}
      />
      <Callout f={f} at={e.senao} left={SAFE.left} top={1120} width={430} bg={RED} icon={<Icon name="cross" px={5} />} text={"SENÃO PARA\nDE AVISAR"} size={22} />
    </AbsoluteFill>
  );
};

const LightRow: React.FC<{ f: number; label: string; tapAt?: number }> = ({ f, label, tapAt }) => {
  const pressed = tapAt !== undefined && f >= tapAt && f < tapAt + 8;
  return (
    <div style={{ position: "relative", margin: "6px 12px", padding: "16px 12px", background: pressed ? "#ffd83a" : "#fff", border: "3px solid #c9ccd4", fontFamily: FONT, fontSize: 18, color: "#111" }}>
      <Txt s={label} />
      {tapAt !== undefined && <Tap f={f} at={tapAt} dx={40} dy={0} />}
    </div>
  );
};

const Radio: React.FC<{ f: number; label: string; on: boolean; tapAt?: number }> = ({ f, label, on, tapAt }) => (
  <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 14, margin: "8px 12px", padding: "16px 12px", background: on ? "#dff7e6" : "#fff", border: `3px solid ${on ? "#0d6a2a" : "#c9ccd4"}` }}>
    <div style={{ width: 22, height: 22, border: "4px solid #111", background: on ? "#0d6a2a" : "#fff", flexShrink: 0 }} />
    <div style={{ fontFamily: FONT, fontSize: 17, color: "#111", lineHeight: 1.5 }}><Txt s={label} /></div>
    {tapAt !== undefined && <Tap f={f} at={tapAt} dx={30} dy={0} />}
  </div>
);

/* ---------- 9. CTA: garage at night ---------- */
const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const e = ev("cta");
  const bounce = Math.floor(f / 6) % 2 === 0 ? 0 : 16;
  const orbit = f * 0.003;
  return (
    <AbsoluteFill>
      <Retro3D bg="#0b1030" fog={["#0b1030", 18, 50]}>
        <CameraRig pos={[Math.sin(-0.08 + orbit) * 12, 2.3, Math.cos(-0.08 + orbit) * 12]} look={[0, 1.0, 0]} />
        <Lights amb="#5a64a8" ambI={0.85} dir="#fff0b0" dirI={1.8} pos={[0, 3, 2]} />
        <HomeGarage mood="night" door={1} />
        <group rotation={[0, Math.PI, 0]}><Car wheelSpin={0} /></group>
      </Retro3D>
      <div style={{ position: "absolute", top: SAFE.top + 40, width: "100%", transform: `scale(${pop(f, e.q)})` }}>
        <PText s={"TRAVOU EM\nALGUM PASSO?"} size={60} />
      </div>
      {f >= e.box && (
        <div style={{ position: "absolute", top: 700, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${pop(f, e.box)})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 26, background: GREEN, border: "8px solid #fff", boxShadow: "0 0 0 8px #000, 12px 12px 0 8px #000", padding: "28px 34px" }}>
            <Icon name="chat" px={8} />
            <div style={{ fontFamily: FONT, fontSize: 48, color: "#fff", lineHeight: 1.5 }}><Txt s="COMENTA AÍ" /></div>
          </div>
          <div style={{ fontFamily: FONT, fontSize: 28, color: "#ffd83a", lineHeight: 1.6, marginTop: 40, textAlign: "center", textShadow: "4px 4px 0 #000", background: "rgba(5,8,30,0.85)", border: "6px solid #000", padding: "16px 24px" }}><Txt s={"QUE EU TE AJUDO\nA RESOLVER"} /></div>
          <div style={{ display: "flex", gap: 70, marginTop: 40, transform: `translateY(${bounce}px)` }}>
            <Icon name="down" px={12} /><Icon name="down" px={12} /><Icon name="down" px={12} />
          </div>
        </div>
      )}
      <Avatar pose="joinha" f={f} at={e.avatar} side="left" x={20} scale={2.3} bottom={-50} />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC> = { hook: Hook, need: Need, p1: P1, p2: P2, p3: P3, p4: P4, p5: P5, dica: Dica, cta: Cta };

const Flash: React.FC<{ skip?: boolean }> = ({ skip }) => {
  const f = useCurrentFrame();
  return <CRT flash={skip ? 0 : 0.85 * (1 - fade(f, 0, 6))} />;
};

export const Tutorial: React.FC<{ music?: boolean }> = ({ music = true }) => {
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
      <Audio src={staticFile(music ? "tutorial_full.wav" : "tutorial_sfx.wav")} />
    </AbsoluteFill>
  );
};
