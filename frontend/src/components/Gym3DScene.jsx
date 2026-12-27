import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/* ───────────────────────── Réglages rapides ───────────────────────── */
const BRIGHTNESS = 1; // ↑ (ex: 1.4) si la salle te paraît trop sombre, ↓ si trop claire

// Caméras de la visite — MÊME ORDRE que STOPS dans Gym3D.jsx
const CAMS = [
  { pos: [0, 1.7, 17.5], target: [0, 2.3, 8] }, // façade
  { pos: [0, 1.65, 6.4], target: [0, 1.5, -6] }, // entrée
  { pos: [-1.0, 1.65, 2.6], target: [-5.4, 1.1, -3.4] }, // machines
  { pos: [0.4, 1.65, 1.2], target: [5.6, 1.0, -2.6] }, // poids libres
  { pos: [2.6, 1.65, -1.4], target: [-0.4, 1.2, -7.8] }, // plateforme
];
const CAM_V = CAMS.map((c) => ({ pos: new THREE.Vector3(...c.pos), tgt: new THREE.Vector3(...c.target) }));

/* ───────────────────────── Textures (canvas, 0 fichier externe) ───────────────────────── */
const mkCanvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
const toTex = (c, repeat) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
};

function textTex(text, o = {}) {
  const { w = 1024, h = 256, size = 170, color = '#fff', glow, italic = true, grad, bg, spacing = 0, weight = '400' } = o;
  const c = mkCanvas(w, h);
  const g = c.getContext('2d');
  if (bg) {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
  }
  const family = '"Bebas Neue", Impact, "Arial Narrow", sans-serif';
  let s = size;
  g.font = `${italic ? 'italic ' : ''}${weight} ${s}px ${family}`;
  if (spacing && 'letterSpacing' in g) g.letterSpacing = `${spacing}px`;
  const m = g.measureText(text).width;
  if (m > w * 0.92) {
    s *= (w * 0.92) / m;
    g.font = `${italic ? 'italic ' : ''}${weight} ${s}px ${family}`;
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.translate(w / 2, h / 2 + s * 0.04);
  if (italic) g.transform(1, 0, -0.16, 1, 0, 0);
  let fill = color;
  if (grad) {
    const gr = g.createLinearGradient(0, -s / 2, 0, s / 2);
    grad.forEach(([p, col]) => gr.addColorStop(p, col));
    fill = gr;
  }
  if (glow) {
    g.shadowColor = glow;
    g.shadowBlur = s * 0.22;
    g.fillStyle = fill;
    g.fillText(text, 0, 0);
    g.shadowBlur = s * 0.08;
    g.fillText(text, 0, 0);
    g.shadowBlur = 0;
  }
  g.fillStyle = fill;
  g.fillText(text, 0, 0);
  return toTex(c);
}

function diamondTex(rx, ry) {
  const c = mkCanvas(256, 256);
  const g = c.getContext('2d');
  g.fillStyle = '#7d8288';
  g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 4; x++) {
      g.save();
      g.translate(x * 64 + 32, y * 64 + 32);
      g.rotate((x + y) % 2 ? Math.PI / 4 : -Math.PI / 4);
      const gr = g.createLinearGradient(-22, 0, 22, 0);
      gr.addColorStop(0, '#eef1f4');
      gr.addColorStop(1, '#5d6268');
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(0, 0, 22, 6.5, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  return toTex(c, [rx, ry]);
}

function floorTex(rx, ry) {
  const c = mkCanvas(512, 512);
  const g = c.getContext('2d');
  g.fillStyle = '#3a3c40';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) {
    const v = 40 + Math.random() * 40;
    g.fillStyle = `rgba(${v},${v + 2},${v + 5},${0.25 + Math.random() * 0.35})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 3, 2 + Math.random() * 3);
  }
  g.strokeStyle = 'rgba(0,0,0,0.55)';
  g.lineWidth = 3;
  g.strokeRect(0, 0, 512, 512);
  return toTex(c, [rx, ry]);
}

function barsTex() {
  const c = mkCanvas(256, 192);
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 192);
  gr.addColorStop(0, '#2a323b');
  gr.addColorStop(1, '#10141a');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 192);
  g.strokeStyle = '#d6dbe0';
  g.lineWidth = 7;
  g.strokeRect(3, 3, 250, 186);
  g.lineWidth = 5;
  for (let x = 1; x < 5; x++) {
    g.beginPath();
    g.moveTo(x * 51, 0);
    g.lineTo(x * 51, 192);
    g.stroke();
  }
  for (let y = 1; y < 4; y++) {
    g.beginPath();
    g.moveTo(0, y * 48);
    g.lineTo(256, y * 48);
    g.stroke();
  }
  return toTex(c);
}

function slatTex() {
  const c = mkCanvas(256, 256);
  const g = c.getContext('2d');
  g.fillStyle = '#1b1d20';
  g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    g.fillStyle = '#0c0d0f';
    g.fillRect(0, y, 256, 5);
    g.fillStyle = '#2d3035';
    g.fillRect(0, y + 5, 256, 2);
  }
  return toTex(c);
}

function posterTex(lines, a, b) {
  const c = mkCanvas(256, 384);
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 256, 384);
  gr.addColorStop(0, a);
  gr.addColorStop(1, b);
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 384);
  g.fillStyle = 'rgba(255,255,255,0.12)';
  for (let i = 0; i < 9; i++) g.fillRect(-40 + i * 46, 0, 14, 384); // rayures graphiques (pas de personnes)
  g.textAlign = 'center';
  g.fillStyle = '#fff';
  g.shadowColor = 'rgba(0,0,0,0.6)';
  g.shadowBlur = 8;
  lines.forEach((l, i) => {
    g.font = `italic ${l.s || 64}px "Bebas Neue", Impact, sans-serif`;
    g.fillStyle = l.c || '#fff';
    g.fillText(l.t, 128, l.y ?? 120 + i * 70);
  });
  return toTex(c);
}

function useFontsReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let on = true;
    const f = document.fonts;
    if (!f?.load) {
      setReady(true);
      return;
    }
    Promise.all([f.load('italic 200px "Bebas Neue"'), f.load('200px "Bebas Neue"')])
      .catch(() => {})
      .finally(() => on && setReady(true));
    return () => {
      on = false;
    };
  }, []);
  return ready;
}

/* ───────────────────────── Matériaux partagés ───────────────────────── */
const mat = (color, rough = 0.6, metal = 0.2, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
const M = {
  frame: mat('#17181b', 0.4, 0.65),
  steel: mat('#9aa0a6', 0.3, 0.9),
  dark: mat('#222428', 0.7, 0.2),
  yellow: mat('#f2c200', 0.55, 0.1),
  pad: mat('#16171a', 0.8, 0.05),
  plate: mat('#101113', 0.5, 0.5),
  rubber: mat('#2a2b2e', 0.95, 0),
  wood: mat('#d28a2a', 0.65, 0),
  wall: mat('#2b2d31', 0.92, 0.05),
  ceiling: mat('#0d0d0f', 0.95, 0),
  facade: mat('#202226', 0.85, 0.1),
  glass: new THREE.MeshStandardMaterial({ color: '#9db8cc', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.14, depthWrite: false }),
  mirror: new THREE.MeshStandardMaterial({ color: '#0b1118', roughness: 0.06, metalness: 0.95, emissive: '#0e2233', emissiveIntensity: 0.55 }),
  led: new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
  bottle: new THREE.MeshStandardMaterial({ color: '#7fb7ff', transparent: true, opacity: 0.65, roughness: 0.2 }),
};

/* ───────────────────────── Petits helpers ───────────────────────── */
const B = ({ s, p = [0, 0, 0], r = [0, 0, 0], m = M.frame }) => (
  <mesh position={p} rotation={r} material={m}>
    <boxGeometry args={s} />
  </mesh>
);
const C = ({ a, p = [0, 0, 0], r = [0, 0, 0], m = M.steel, seg = 18 }) => (
  <mesh position={p} rotation={r} material={m}>
    <cylinderGeometry args={[a[0], a[1] ?? a[0], a[2], seg]} />
  </mesh>
);

/* ───────────────────────── Équipements ───────────────────────── */
function Bench({ p, ry = 0, incline = 0 }) {
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <B s={[0.1, 0.42, 0.1]} p={[0, 0.21, 0.35]} />
      <B s={[0.1, 0.42, 0.1]} p={[0, 0.21, -0.35]} />
      <B s={[0.5, 0.05, 0.1]} p={[0, 0.025, 0.35]} />
      <B s={[0.5, 0.05, 0.1]} p={[0, 0.025, -0.35]} />
      <B s={[0.32, 0.1, 0.62]} p={[0, 0.47, 0.18]} m={M.pad} />
      <B s={[0.33, 0.02, 0.62]} p={[0, 0.405, 0.18]} m={M.yellow} />
      <group position={[0, 0.5, -0.16]} rotation={[-0.15 - incline, 0, 0]}>
        <B s={[0.32, 0.1, 0.8]} p={[0, 0.05, -0.38]} m={M.pad} />
        <B s={[0.33, 0.02, 0.8]} p={[0, -0.005, -0.38]} m={M.yellow} />
      </group>
    </group>
  );
}

function WeightStack({ p, n = 10, h = 1.4 }) {
  return (
    <group position={p}>
      <B s={[0.5, h, 0.46]} p={[0, h / 2, 0]} m={M.dark} />
      {Array.from({ length: n }).map((_, i) => (
        <B key={i} s={[0.4, 0.05, 0.36]} p={[0, 0.12 + i * ((h - 0.25) / n), 0.235]} m={i === 3 ? M.yellow : M.steel} />
      ))}
    </group>
  );
}

function ChestPress({ p, ry = 0 }) {
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <B s={[0.9, 0.06, 1.8]} p={[0, 0.03, -0.2]} />
      <B s={[0.44, 0.1, 0.44]} p={[0, 0.48, 0.05]} m={M.yellow} />
      <B s={[0.44, 0.8, 0.1]} p={[0, 0.95, -0.24]} r={[-0.12, 0, 0]} m={M.yellow} />
      <B s={[0.08, 1.7, 0.08]} p={[-0.24, 0.9, -0.5]} />
      <B s={[0.08, 1.7, 0.08]} p={[0.24, 0.9, -0.5]} />
      <B s={[0.6, 0.07, 0.07]} p={[0, 1.74, -0.5]} />
      <WeightStack p={[0, 0, -0.95]} />
      <B s={[0.06, 0.06, 0.8]} p={[-0.38, 1.12, 0.1]} />
      <B s={[0.06, 0.06, 0.8]} p={[0.38, 1.12, 0.1]} />
      <C a={[0.022, 0.022, 0.2]} p={[-0.38, 1.12, 0.5]} r={[0, 0, Math.PI / 2]} m={M.pad} />
      <C a={[0.022, 0.022, 0.2]} p={[0.38, 1.12, 0.5]} r={[0, 0, Math.PI / 2]} m={M.pad} />
    </group>
  );
}

function LatPull({ p, ry = 0 }) {
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <B s={[0.9, 0.06, 1.7]} p={[0, 0.03, -0.1]} />
      <B s={[0.44, 0.1, 0.44]} p={[0, 0.48, 0.1]} m={M.yellow} />
      <B s={[0.08, 2.4, 0.08]} p={[-0.28, 1.2, -0.55]} />
      <B s={[0.08, 2.4, 0.08]} p={[0.28, 1.2, -0.55]} />
      <B s={[0.7, 0.08, 1.1]} p={[0, 2.38, -0.05]} />
      <C a={[0.02, 0.02, 1.9]} p={[0, 1.35, 0.55]} r={[0, 0, Math.PI / 2]} m={M.steel} seg={12} />
      <C a={[0.006, 0.006, 1.0]} p={[-0.45, 1.85, 0.55]} m={M.steel} seg={6} />
      <C a={[0.006, 0.006, 1.0]} p={[0.45, 1.85, 0.55]} m={M.steel} seg={6} />
      <B s={[0.5, 0.1, 0.12]} p={[0, 0.8, 0.12]} m={M.pad} />
      <WeightStack p={[0, 0, -1.0]} h={1.7} />
    </group>
  );
}

function CableTower({ p }) {
  return (
    <group position={p}>
      {[-1.5, 1.5].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <B s={[0.14, 2.6, 0.14]} p={[0, 1.3, 0.35]} />
          <B s={[0.14, 2.6, 0.14]} p={[0, 1.3, -0.35]} />
          <B s={[0.14, 0.14, 0.84]} p={[0, 2.55, 0]} />
          <WeightStack p={[0, 0, -0.62]} h={2.0} n={14} />
          <C a={[0.09, 0.09, 0.05]} p={[0, 2.35, 0.35]} r={[0, 0, Math.PI / 2]} m={M.steel} />
          <C a={[0.09, 0.09, 0.05]} p={[0, 0.35, 0.35]} r={[0, 0, Math.PI / 2]} m={M.steel} />
          <C a={[0.012, 0.012, 0.9]} p={[0, 1.4, 0.4]} m={M.steel} seg={6} />
          <B s={[0.16, 0.05, 0.05]} p={[0, 0.95, 0.4]} m={M.yellow} />
        </group>
      ))}
      <B s={[3.2, 0.14, 0.14]} p={[0, 2.55, 0.35]} />
      <B s={[3.2, 0.14, 0.14]} p={[0, 2.55, -0.35]} />
      <B s={[3.2, 0.06, 1.4]} p={[0, 0.03, 0]} />
    </group>
  );
}

function DumbbellRack({ p, ry = 0 }) {
  const heads = useMemo(() => {
    const out = [];
    for (let tier = 0; tier < 2; tier++)
      for (let i = 0; i < 9; i++) {
        const r = 0.045 + i * 0.0085;
        out.push({ x: -1.5 + i * 0.37, y: 0.62 + tier * 0.55, r, k: tier * 9 + i });
      }
    return out;
  }, []);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {[-1.75, 1.75].map((x) => (
        <group key={x}>
          <B s={[0.07, 1.05, 0.07]} p={[x, 0.52, 0.2]} />
          <B s={[0.07, 1.05, 0.07]} p={[x, 0.52, -0.2]} />
          <B s={[0.07, 0.07, 0.5]} p={[x, 0.04, 0]} />
        </group>
      ))}
      {[0.5, 1.05].map((y) => (
        <B key={y} s={[3.6, 0.05, 0.5]} p={[0, y, 0]} m={M.dark} />
      ))}
      {heads.map((d) => (
        <group key={d.k} position={[d.x, d.y + d.r + 0.025, 0]}>
          <C a={[0.014, 0.014, 0.2]} r={[Math.PI / 2, 0, 0]} m={M.steel} seg={8} />
          <C a={[d.r, d.r, 0.07]} p={[0, 0, 0.1]} r={[Math.PI / 2, 0, 0]} m={M.plate} />
          <C a={[d.r, d.r, 0.07]} p={[0, 0, -0.1]} r={[Math.PI / 2, 0, 0]} m={M.plate} />
        </group>
      ))}
    </group>
  );
}

function Barbell({ p, len = 2.2, plates = 2, ry = 0 }) {
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <C a={[0.014, 0.014, len]} r={[0, 0, Math.PI / 2]} m={M.steel} seg={10} />
      {[-1, 1].map((s) =>
        Array.from({ length: plates }).map((_, i) => (
          <C key={`${s}${i}`} a={[0.225 - i * 0.03, 0.225 - i * 0.03, 0.03]} p={[s * (len / 2 - 0.2 - i * 0.04), 0, 0]} r={[0, 0, Math.PI / 2]} m={i === 0 ? M.plate : M.yellow} seg={28} />
        ))
      )}
    </group>
  );
}

function Platform({ p }) {
  return (
    <group position={p}>
      <B s={[0.8, 0.06, 2.6]} p={[-1.0, 0.03, 0]} m={M.rubber} />
      <B s={[0.8, 0.06, 2.6]} p={[1.0, 0.03, 0]} m={M.rubber} />
      <B s={[1.2, 0.06, 2.6]} p={[0, 0.03, 0]} m={M.wood} />
      <Barbell p={[0, 0.285, 0.2]} />
    </group>
  );
}

function PowerRack({ p, ry = 0 }) {
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {[
        [-0.6, 0.55],
        [0.6, 0.55],
        [-0.6, -0.55],
        [0.6, -0.55],
      ].map(([x, z], i) => (
        <B key={i} s={[0.08, 2.4, 0.08]} p={[x, 1.2, z]} />
      ))}
      <B s={[1.28, 0.08, 0.08]} p={[0, 2.4, 0.55]} />
      <B s={[1.28, 0.08, 0.08]} p={[0, 2.4, -0.55]} />
      <B s={[0.08, 0.08, 1.1]} p={[-0.6, 2.4, 0]} />
      <B s={[0.08, 0.08, 1.1]} p={[0.6, 2.4, 0]} />
      <C a={[0.018, 0.018, 1.3]} p={[0, 2.25, 0.55]} r={[0, 0, Math.PI / 2]} m={M.steel} seg={10} />
      <B s={[0.1, 0.1, 0.14]} p={[-0.6, 1.35, 0.6]} m={M.yellow} />
      <B s={[0.1, 0.1, 0.14]} p={[0.6, 1.35, 0.6]} m={M.yellow} />
      <Barbell p={[0, 1.42, 0.6]} len={2.1} plates={2} />
      <B s={[1.6, 0.05, 1.5]} p={[0, 0.025, 0]} m={M.rubber} />
    </group>
  );
}

function PlateTree({ p }) {
  return (
    <group position={p}>
      <C a={[0.03, 0.03, 1.5]} p={[0, 0.75, 0]} m={M.frame} />
      <C a={[0.2, 0.2, 0.05]} p={[0, 0.03, 0]} m={M.frame} />
      {[0.35, 0.65, 1.0].map((y, i) => (
        <group key={y}>
          <C a={[0.2 - i * 0.02, 0.2 - i * 0.02, 0.04]} p={[0.1, y, 0]} r={[0, 0, Math.PI / 2]} m={M.plate} seg={24} />
          <C a={[0.2 - i * 0.02, 0.2 - i * 0.02, 0.04]} p={[-0.1, y + 0.05, 0]} r={[0, 0, Math.PI / 2]} m={M.yellow} seg={24} />
        </group>
      ))}
    </group>
  );
}

function Bottle({ p }) {
  return (
    <group position={p}>
      <C a={[0.034, 0.034, 0.2]} p={[0, 0.1, 0]} m={M.bottle} seg={12} />
      <C a={[0.018, 0.018, 0.03]} p={[0, 0.215, 0]} m={M.pad} seg={10} />
    </group>
  );
}

/* ───────────────────────── Plafond : LED + poutres ───────────────────────── */
function LedFrame({ x, z, w, d, y = 3.55 }) {
  const t = 0.07;
  return (
    <group position={[x, y, z]}>
      <mesh material={M.led} position={[0, 0, d / 2]}><boxGeometry args={[w, t, t]} /></mesh>
      <mesh material={M.led} position={[0, 0, -d / 2]}><boxGeometry args={[w, t, t]} /></mesh>
      <mesh material={M.led} position={[w / 2, 0, 0]}><boxGeometry args={[t, t, d]} /></mesh>
      <mesh material={M.led} position={[-w / 2, 0, 0]}><boxGeometry args={[t, t, d]} /></mesh>
    </group>
  );
}

const LED_FRAMES = [
  { x: 0, z: 4.2, w: 5.4, d: 3.0 },
  { x: 0, z: 4.2, w: 2.8, d: 1.3 },
  { x: -0.3, z: -0.6, w: 6.6, d: 3.6 },
  { x: -0.3, z: -0.6, w: 3.6, d: 1.6 },
  { x: 0, z: -6.2, w: 6.8, d: 3.2 },
  { x: 0, z: -6.2, w: 3.8, d: 1.3 },
];
const LIGHTS = [
  [0, 2.6, 4.2],
  [-0.3, 2.6, -0.6],
  [-3.2, 2.6, -3.4],
  [0, 2.6, -6.2],
  [3.4, 2.6, 0.4],
];

/* ───────────────────────── Panneau mural texte ───────────────────────── */
function WallText({ tex, p, ry = 0, size = [4, 0.7], led = true }) {
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <B s={[size[0] + 0.3, size[1] + 0.2, 0.08]} m={M.frame} />
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={size} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
      {led && <mesh material={M.led} position={[0, -size[1] / 2 - 0.16, 0.05]}><boxGeometry args={[size[0] + 0.3, 0.035, 0.03]} /></mesh>}
    </group>
  );
}

/* ───────────────────────── Intérieur ───────────────────────── */
function Interior({ T }) {
  const W = 12;
  const L = 17; // z de -9 à 8
  const cz = -0.5;
  return (
    <group>
      {/* sol */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, cz]}>
        <planeGeometry args={[W, L]} />
        <meshStandardMaterial map={T.floor} roughness={0.85} metalness={0.05} />
      </mesh>
      {/* plafond */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.6, cz]} material={M.ceiling}>
        <planeGeometry args={[W, L]} />
      </mesh>
      {[5.6, 1.2, -3.2].map((z) => (
        <B key={z} s={[W, 0.32, 0.34]} p={[0, 3.44, z]} m={M.ceiling} />
      ))}
      {/* murs */}
      <mesh position={[0, 1.8, -9]} material={M.wall}><planeGeometry args={[W, 3.6]} /></mesh>
      <mesh position={[-6, 1.8, cz]} rotation={[0, Math.PI / 2, 0]} material={M.wall}><planeGeometry args={[L, 3.6]} /></mesh>
      <mesh position={[6, 1.8, cz]} rotation={[0, -Math.PI / 2, 0]} material={M.wall}><planeGeometry args={[L, 3.6]} /></mesh>
      {/* soubassement tôle larmée */}
      <mesh position={[0, 0.48, -8.99]}><planeGeometry args={[W, 0.96]} /><meshStandardMaterial map={T.dia(50, 4)} metalness={0.7} roughness={0.35} /></mesh>
      <mesh position={[-5.99, 0.48, cz]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[L, 0.96]} /><meshStandardMaterial map={T.dia(71, 4)} metalness={0.7} roughness={0.35} /></mesh>
      <mesh position={[5.99, 0.48, cz]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[L, 0.96]} /><meshStandardMaterial map={T.dia(71, 4)} metalness={0.7} roughness={0.35} /></mesh>
      <B s={[W, 0.04, 0.05]} p={[0, 0.97, -8.97]} m={M.steel} />
      <B s={[0.05, 0.04, L]} p={[-5.97, 0.97, cz]} m={M.steel} />
      <B s={[0.05, 0.04, L]} p={[5.97, 0.97, cz]} m={M.steel} />

      {/* miroirs mur gauche */}
      {[-6.6, -3.9, -1.2, 1.5].map((z) => (
        <group key={z} position={[-5.96, 2.05, z + 0.0]} rotation={[0, Math.PI / 2, 0]}>
          <B s={[2.6, 2.15, 0.04]} m={M.frame} />
          <mesh position={[0, 0, 0.025]} material={M.mirror}><planeGeometry args={[2.5, 2.05]} /></mesh>
          <mesh position={[0.3, 0, 0.03]} rotation={[0, 0, 0.5]}>
            <planeGeometry args={[0.35, 2.6]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.05} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        </group>
      ))}
      <WallText tex={T.hard} p={[-5.93, 3.28, -2.6]} ry={Math.PI / 2} size={[3.4, 0.5]} />

      {/* mur du fond */}
      <WallText tex={T.strong} p={[0, 2.95, -8.93]} size={[5.6, 0.78]} />
      <WallText tex={T.leg} p={[5.93, 2.8, -5.6]} ry={-Math.PI / 2} size={[2.6, 0.8]} />
      <mesh position={[-3.7, 1.95, -8.97]}><planeGeometry args={[3, 1.5]} /><meshStandardMaterial map={T.slat} roughness={0.8} /></mesh>
      {[-4.8, -4.2, -3.6, -3.0, -2.6].map((x, i) => (
        <C key={x} a={[0.014, 0.014, 0.4 + (i % 2) * 0.15]} p={[x, 1.85 - (i % 2) * 0.07, -8.86]} r={[Math.PI / 2, 0, Math.PI / 2 + 0.2]} m={i % 2 ? M.yellow : M.steel} seg={8} />
      ))}
      {[3.2, 4.6].map((x) => (
        <group key={x} position={[x, 1.9, -8.96]}>
          <B s={[1.0, 1.4, 0.04]} m={M.frame} />
          <mesh position={[0, 0, 0.025]}><planeGeometry args={[0.9, 1.3]} /><meshBasicMaterial map={x < 4 ? T.p1 : T.p2} toneMapped={false} /></mesh>
        </group>
      ))}

      {/* fenêtres à barreaux mur droit */}
      {[-2.2, 1.4].map((z) => (
        <group key={z} position={[5.97, 2.1, z]} rotation={[0, -Math.PI / 2, 0]}>
          <B s={[1.5, 1.1, 0.05]} m={M.frame} />
          <mesh position={[0, 0, 0.03]}><planeGeometry args={[1.4, 1.0]} /><meshBasicMaterial map={T.bars} color="#7f8890" toneMapped={false} /></mesh>
        </group>
      ))}

      {/* plafond : LED */}
      {LED_FRAMES.map((f, i) => (
        <LedFrame key={i} {...f} />
      ))}
      {LIGHTS.map((p, i) => (
        <pointLight key={i} position={p} intensity={34 * BRIGHTNESS} distance={13} decay={2} color="#f2f6ff" />
      ))}

      {/* — Équipements — */}
      {/* machines côté miroir */}
      <ChestPress p={[-4.55, 0, -0.6]} ry={-Math.PI / 2} />
      <LatPull p={[-4.55, 0, -3.3]} ry={-Math.PI / 2} />
      <ChestPress p={[-4.55, 0, -6.0]} ry={-Math.PI / 2} />
      <Bench p={[-2.6, 0, 1.6]} ry={Math.PI / 2} incline={0.5} />
      <Bench p={[-2.6, 0, -1.8]} ry={Math.PI / 2} />
      <Barbell p={[-3.1, 0.55, -1.8]} len={1.8} plates={1} ry={Math.PI / 2} />

      {/* poids libres côté droit */}
      <DumbbellRack p={[5.45, 0, -3.8]} ry={-Math.PI / 2} />
      <Bench p={[3.7, 0, -2.2]} ry={-Math.PI / 2} incline={0.45} />
      <Bench p={[3.7, 0, -4.4]} ry={-Math.PI / 2} />
      <Bottle p={[3.3, 0, -3.1]} />
      <Bottle p={[-2.2, 0, -0.3]} />
      <PlateTree p={[5.3, 0, -7.9]} />
      <PlateTree p={[-1.9, 0, -8.2]} />

      {/* fond */}
      <CableTower p={[0, 0, -8.15]} />
      <Platform p={[0.2, 0, -5.4]} />
      <PowerRack p={[3.8, 0, -6.9]} />
    </group>
  );
}

/* ───────────────────────── Façade + portes + enseigne ───────────────────────── */
function Facade({ T, open }) {
  const left = useRef();
  const right = useRef();
  const sign = useRef();
  useFrame(({ clock }, dt) => {
    const k = 1 - Math.exp(-dt * 2.2);
    const a = open ? 1.55 : 0;
    if (left.current) left.current.rotation.y += (a - left.current.rotation.y) * k;
    if (right.current) right.current.rotation.y += (-a - right.current.rotation.y) * k;
    if (sign.current) sign.current.opacity = 0.94 + Math.sin(clock.elapsedTime * 2.4) * 0.05;
  });

  const leaf = (side) => (
    <group key={side} position={[side * 1.2, 0, 8.04]} ref={side < 0 ? left : right}>
      <group scale={[side * -1, 1, 1]}>
        <B s={[1.2, 0.07, 0.07]} p={[0.6, 2.46, 0]} />
        <B s={[1.2, 0.07, 0.07]} p={[0.6, 0.04, 0]} />
        <B s={[0.07, 2.5, 0.07]} p={[0.035, 1.25, 0]} />
        <B s={[0.07, 2.5, 0.07]} p={[1.165, 1.25, 0]} />
        <mesh position={[0.6, 1.25, 0]} material={M.glass}><planeGeometry args={[1.1, 2.4]} /></mesh>
        <mesh position={[0.6, 0.62, 0.012]} scale={[side > 0 ? -1 : 1, 1, 1]}><planeGeometry args={[0.5, 0.75]} /><meshBasicMaterial map={side < 0 ? T.p1 : T.p2} toneMapped={false} transparent opacity={0.92} /></mesh>
        <mesh position={[0.6, 1.6, 0.012]} scale={[side > 0 ? -1 : 1, 1, 1]}><planeGeometry args={[0.5, 0.75]} /><meshBasicMaterial map={side < 0 ? T.p3 : T.p1} toneMapped={false} transparent opacity={0.92} /></mesh>
        <C a={[0.018, 0.018, 0.55]} p={[1.05, 1.1, 0.07]} m={M.steel} seg={8} />
      </group>
    </group>
  );

  return (
    <group>
      {/* mur façade avec ouverture de porte */}
      <B s={[5.0, 4.4, 0.3]} p={[-3.7, 2.2, 8.0]} m={M.facade} />
      <B s={[5.0, 4.4, 0.3]} p={[3.7, 2.2, 8.0]} m={M.facade} />
      <B s={[2.4, 1.9, 0.3]} p={[0, 3.45, 8.0]} m={M.facade} />
      {/* soubassement gris */}
      <B s={[5.0, 1.0, 0.06]} p={[-3.7, 0.5, 8.17]} m={mat('#55585d', 0.8, 0.1)} />
      <B s={[5.0, 1.0, 0.06]} p={[3.7, 0.5, 8.17]} m={mat('#55585d', 0.8, 0.1)} />

      {/* enseigne */}
      <B s={[8.2, 1.8, 0.14]} p={[0, 3.5, 8.23]} m={mat('#060607', 0.5, 0.3)} />
      <mesh material={M.led} position={[0, 2.58, 8.32]}><boxGeometry args={[8.2, 0.04, 0.03]} /></mesh>
      <mesh material={M.led} position={[0, 4.42, 8.32]}><boxGeometry args={[8.2, 0.04, 0.03]} /></mesh>
      <mesh position={[0, 3.5, 8.32]}>
        <planeGeometry args={[7.8, 1.95]} />
        <meshBasicMaterial ref={sign} map={T.sign} transparent toneMapped={false} />
      </mesh>
      <pointLight position={[0, 3.5, 9.6]} intensity={14} distance={9} color="#ffc590" />

      {/* fenêtres à barreaux */}
      {[-3.8, 3.8].map((x) => (
        <group key={x} position={[x, 1.75, 8.18]}>
          <B s={[1.9, 1.5, 0.08]} m={M.frame} />
          <mesh position={[0, 0, 0.045]}><planeGeometry args={[1.8, 1.4]} /><meshBasicMaterial map={T.bars} color="#7f8890" toneMapped={false} /></mesh>
        </group>
      ))}

      {/* cadre de porte */}
      <B s={[0.1, 2.55, 0.16]} p={[-1.25, 1.27, 8.0]} />
      <B s={[0.1, 2.55, 0.16]} p={[1.25, 1.27, 8.0]} />
      <B s={[2.6, 0.1, 0.16]} p={[0, 2.55, 8.0]} />
      {leaf(-1)}
      {leaf(1)}
      <B s={[2.6, 0.03, 0.6]} p={[0, 0.015, 8.2]} m={M.steel} />
    </group>
  );
}

function Outside() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 30]}><planeGeometry args={[90, 50]} /><meshStandardMaterial color="#0e0f11" roughness={0.95} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 10.3]}><planeGeometry args={[24, 4.6]} /><meshStandardMaterial color="#222428" roughness={0.9} /></mesh>
      <pointLight position={[-5, 4.5, 12]} intensity={18} distance={16} color="#ffe6c8" />
      <pointLight position={[5, 4.5, 12]} intensity={18} distance={16} color="#ffe6c8" />
    </group>
  );
}

/* ───────────────────────── Poussière en suspension ───────────────────────── */
function Dust() {
  const ref = useRef();
  const geo = useMemo(() => {
    const n = 140;
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      a[i * 3] = (Math.random() - 0.5) * 11;
      a[i * 3 + 1] = 0.3 + Math.random() * 3;
      a[i * 3 + 2] = -8.5 + Math.random() * 16;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    return g;
  }, []);
  useFrame((_, dt) => {
    const p = ref.current?.geometry.attributes.position;
    if (!p) return;
    for (let i = 0; i < p.count; i++) {
      let y = p.getY(i) + dt * 0.03;
      if (y > 3.4) y = 0.3;
      p.setY(i, y);
    }
    p.needsUpdate = true;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.035} color="#dfe6ff" transparent opacity={0.4} depthWrite={false} sizeAttenuation />
    </points>
  );
}

/* ───────────────────────── Caméra : visite + regard à la souris/doigt ───────────────────────── */
function Rig({ wp, interactRef }) {
  const { camera, gl, size } = useThree();
  const st = useRef({
    pos: CAM_V[0].pos.clone(),
    tgt: CAM_V[0].tgt.clone(),
    yaw: 0,
    pitch: 0,
    drag: false,
    lx: 0,
    ly: 0,
  });
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    camera.fov = size.width / size.height < 0.9 ? 78 : 62;
    camera.updateProjectionMatrix();
  }, [size.width, size.height, camera]);

  useEffect(() => {
    const el = gl.domElement;
    const s = st.current;
    const down = (e) => {
      s.drag = true;
      s.lx = e.clientX;
      s.ly = e.clientY;
      interactRef.current = Date.now();
      el.setPointerCapture?.(e.pointerId);
    };
    const move = (e) => {
      if (!s.drag) return;
      s.yaw = THREE.MathUtils.clamp(s.yaw + (e.clientX - s.lx) * 0.005, -1.5, 1.5);
      s.pitch = THREE.MathUtils.clamp(s.pitch + (e.clientY - s.ly) * 0.004, -0.55, 0.55);
      s.lx = e.clientX;
      s.ly = e.clientY;
      interactRef.current = Date.now();
    };
    const up = (e) => {
      s.drag = false;
      el.releasePointerCapture?.(e.pointerId);
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
  }, [gl, interactRef]);

  useEffect(() => {
    st.current.reset = true; // revenir à l'axe quand on change d'étape
  }, [wp]);

  useFrame(({ clock }, dt) => {
    const s = st.current;
    const to = CAM_V[wp];
    const k = 1 - Math.exp(-dt * 1.5);
    s.pos.lerp(to.pos, k);
    s.tgt.lerp(to.tgt, k);
    if (s.reset && !s.drag) {
      s.yaw += (0 - s.yaw) * (1 - Math.exp(-dt * 2.5));
      s.pitch += (0 - s.pitch) * (1 - Math.exp(-dt * 2.5));
      if (Math.abs(s.yaw) + Math.abs(s.pitch) < 0.01) s.reset = false;
    }
    const base = tmp.subVectors(s.tgt, s.pos);
    const len = base.length();
    const yaw = Math.atan2(base.x, base.z) + s.yaw + Math.sin(clock.elapsedTime * 0.35) * 0.018;
    const pitch = THREE.MathUtils.clamp(Math.asin(base.y / len) + s.pitch + Math.sin(clock.elapsedTime * 0.5) * 0.008, -1.2, 1.2);
    const cp = Math.cos(pitch);
    camera.position.set(s.pos.x, s.pos.y + Math.sin(clock.elapsedTime * 0.9) * 0.012, s.pos.z);
    camera.lookAt(camera.position.x + Math.sin(yaw) * cp, camera.position.y + Math.sin(pitch), camera.position.z + Math.cos(yaw) * cp);
  });
  return null;
}

/* ───────────────────────── Scène ───────────────────────── */
function World({ wp, interactRef }) {
  const ready = useFontsReady();
  const T = useMemo(() => {
    if (!ready) return null;
    const sign = textTex('IRONGYM', {
      w: 2048,
      h: 512,
      size: 400,
      italic: true,
      spacing: 6,
      grad: [
        [0, '#ffffff'],
        [0.55, '#fff3e0'],
        [1, '#ffa24a'],
      ],
      glow: '#ffb468',
    });
    return {
      sign,
      floor: floorTex(5, 8),
      dia: (x, y) => diamondTex(x, y),
      bars: barsTex(),
      slat: slatTex(),
      hard: textTex('HARD OR GO HOME', { w: 1024, h: 160, size: 120, italic: false, color: '#f4f4f4', spacing: 8 }),
      strong: textTex('MAKE YOURSELF STRONG', { w: 1536, h: 192, size: 150, italic: false, color: '#ffffff', glow: '#ffffff', spacing: 10 }),
      leg: textTex('LEG DAY', { w: 768, h: 256, size: 230, italic: true, color: '#f1f1f1' }),
      p1: posterTex([{ t: 'WELCOME', s: 58, y: 110 }, { t: 'TO THE', s: 40, y: 160 }, { t: 'IRON GYM', s: 74, y: 240, c: '#ffd24a' }], '#1b1d22', '#5b3d12'),
      p2: posterTex([{ t: 'NEVER', s: 70, y: 120 }, { t: 'GIVE UP', s: 82, y: 205, c: '#ffd24a' }], '#16222e', '#3a2a12'),
      p3: posterTex([{ t: 'NEVER', s: 64, y: 120 }, { t: 'COMPLAIN', s: 62, y: 190, c: '#ffd24a' }], '#241415', '#4a3512'),
    };
  }, [ready]);

  if (!T) return null;
  return (
    <>
      <color attach="background" args={['#07080a']} />
      <fog attach="fog" args={['#07080a', 16, 50]} />
      <ambientLight intensity={0.9 * BRIGHTNESS} color="#cfd6e6" />
      <hemisphereLight args={['#dfe7ff', '#1a1b1d', 0.8 * BRIGHTNESS]} />
      <Rig wp={wp} interactRef={interactRef} />
      <Outside />
      <Facade T={T} open={wp > 0} />
      <Interior T={T} />
      <Dust />
    </>
  );
}

export default function Gym3DScene({ wp, active, interactRef }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ fov: 62, near: 0.1, far: 90, position: CAMS[0].pos }}
      frameloop={active ? 'always' : 'never'}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.15;
      }}
      style={{ touchAction: 'pan-y', cursor: 'grab' }}
    >
      <World wp={wp} interactRef={interactRef} />
    </Canvas>
  );
}
