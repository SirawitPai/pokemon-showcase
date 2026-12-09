import type { SceneId } from "../../lib/types";
import { Frame, random, useSvgId } from "./sceneKit";

/*
 * Nine original backdrops inspired by the look and climate of each main
 * region (and the real places they're based on). Same 1600×900 canvas as the
 * classic sets: the walkable ground starts by y ≈ 480 so the team's feet
 * always land on it.
 */

type Props = { animated: boolean };
const cls = (animated: boolean, name: string) => (animated ? name : undefined);

function hills(seed: number, baseY: number, amp: number, segments = 6) {
  const rand = random(seed);
  const step = 1760 / segments;
  let d = `M-80 ${baseY}`;
  for (let i = 0; i < segments; i++) {
    const x = -80 + step * (i + 1);
    const peak = baseY - amp * (0.4 + rand() * 0.6);
    d += ` Q ${x - step / 2} ${peak.toFixed(1)} ${x.toFixed(1)} ${(baseY - rand() * amp * 0.25).toFixed(1)}`;
  }
  return `${d} L1680 900 L-80 900 Z`;
}

function Cloud({ x, y, w, fill = "#ffffff", opacity = 0.9 }: { x: number; y: number; w: number; fill?: string; opacity?: number }) {
  return (
    <g fill={fill} opacity={opacity}>
      <rect x={x} y={y} width={w} height={w * 0.22} rx={w * 0.11} />
      <circle cx={x + w * 0.35} cy={y} r={w * 0.18} />
      <circle cx={x + w * 0.6} cy={y + w * 0.02} r={w * 0.13} />
    </g>
  );
}

function RoundTree({ x, y, r, leaf, trunk = "#6b4e3a" }: { x: number; y: number; r: number; leaf: string; trunk?: string }) {
  return (
    <g>
      <rect x={x - r * 0.12} y={y - r * 0.2} width={r * 0.24} height={r * 1.1} rx={r * 0.08} fill={trunk} />
      <circle cx={x - r * 0.45} cy={y - r * 0.2} r={r * 0.7} fill={leaf} />
      <circle cx={x + r * 0.45} cy={y - r * 0.25} r={r * 0.66} fill={leaf} />
      <circle cx={x} cy={y - r * 0.75} r={r * 0.78} fill={leaf} />
      <circle cx={x - r * 0.25} cy={y - r * 0.95} r={r * 0.3} fill="#ffffff" opacity="0.12" />
    </g>
  );
}

function Pine({ x, base, h, color, snow }: { x: number; base: number; h: number; color: string; snow?: boolean }) {
  const w = h * 0.5;
  return (
    <g>
      <rect x={x - h * 0.03} y={base - h * 0.12} width={h * 0.06} height={h * 0.14} fill="#5a4636" />
      {[0, 1, 2].map((tier) => {
        const top = base - h + tier * h * 0.25;
        const bottom = base - h * 0.1 - (2 - tier) * h * 0.2;
        const half = (w / 2) * (0.55 + tier * 0.22);
        return (
          <g key={tier}>
            <polygon points={`${x},${top} ${x - half},${bottom} ${x + half},${bottom}`} fill={color} />
            {snow && (
              <polygon
                points={`${x},${top} ${x - half * 0.45},${top + (bottom - top) * 0.45} ${x + half * 0.45},${top + (bottom - top) * 0.45}`}
                fill="#f5f9fd"
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

function Palm({ x, base, h, lean }: { x: number; base: number; h: number; lean: number }) {
  const topX = x + lean;
  const topY = base - h;
  return (
    <g>
      <path
        d={`M${x - 9} ${base} Q ${x + lean * 0.2} ${base - h * 0.5} ${topX - 4} ${topY} L ${topX + 6} ${topY} Q ${x + lean * 0.3 + 10} ${base - h * 0.5} ${x + 11} ${base} Z`}
        fill="#8a6a4a"
      />
      {[-150, -110, -60, -20, 20, 60].map((angle) => {
        const rad = (angle * Math.PI) / 180;
        const len = h * 0.42;
        const ex = topX + Math.cos(rad) * len;
        const ey = topY + Math.sin(rad) * len * 0.6 + len * 0.35;
        return (
          <path
            key={angle}
            d={`M${topX} ${topY} Q ${(topX + ex) / 2} ${Math.min(topY, ey) - 30} ${ex} ${ey}`}
            stroke="#3f9a5c"
            strokeWidth="16"
            strokeLinecap="round"
            fill="none"
          />
        );
      })}
    </g>
  );
}

/* --------------------------------------------------------------- Kanto */

function Kanto({ animated }: Props) {
  const id = useSvgId("kanto");
  const rand = random(5);
  const tufts = Array.from({ length: 22 }, () => ({ x: rand() * 1600, y: 600 + rand() * 280 })).filter(
    (t) => Math.abs(t.x - 800) > 380,
  );
  return (
    <Frame>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9fd5ef" />
          <stop offset="1" stopColor="#e9f6ef" />
        </linearGradient>
        <linearGradient id={`${id}grass`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#86c46d" />
          <stop offset="1" stopColor="#5d9f4e" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}sky)`} />
      <circle cx="300" cy="140" r="70" fill="#fff6cf" />
      <circle cx="300" cy="140" r="120" fill="#fff6cf" opacity="0.35" />
      <g className={cls(animated, "amb-drift")}>
        <Cloud x={520} y={120} w={220} />
        <Cloud x={1150} y={90} w={260} />
      </g>
      <path d="M980 430 L1200 210 L1260 250 L1320 200 L1560 430 Z" fill="#9db4c6" />
      <path d="M1200 210 L1240 246 L1260 250 L1290 226 L1320 200 L1300 260 L1230 262 Z" fill="#eef4f8" />
      <path d={hills(2, 440, 90)} fill="#a9d796" />
      <g>
        <rect x="260" y="352" width="70" height="44" fill="#f7efe2" />
        <polygon points="250,356 295,322 340,356" fill="#d5574a" />
        <rect x="286" y="372" width="16" height="24" fill="#8a6a4a" />
      </g>
      <path d={hills(9, 480, 60, 5)} fill={`url(#${id}grass)`} />
      <path d="M760 470 C 700 560, 900 620, 780 720 S 640 860, 700 900 L 900 900 C 860 850, 980 760, 900 690 S 840 560, 840 470 Z" fill="#e4cf9f" opacity="0.85" />
      <g stroke="#a3784f" strokeWidth="8" strokeLinecap="round">
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={1000 + i * 70} y1={560 + i * 8} x2={1000 + i * 70} y2={610 + i * 8} />
        ))}
        <line x1="995" y1="575" x2="1285" y2="607" />
      </g>
      <g fill="#3f8a43">
        {tufts.map((t, i) => (
          <path key={i} d={`M${t.x - 26} ${t.y} l10 -34 l8 26 l9 -38 l8 32 l10 -30 l7 44 Z`} />
        ))}
      </g>
      <RoundTree x={90} y={560} r={110} leaf="#4e9a52" />
      <RoundTree x={1520} y={570} r={120} leaf="#4a9150" />
    </Frame>
  );
}

/* --------------------------------------------------------------- Johto */

function Johto({ animated }: Props) {
  const id = useSvgId("johto");
  const rand = random(13);
  const leaves = Array.from({ length: 40 }, () => ({
    x: rand() * 1600,
    y: 520 + rand() * 370,
    c: ["#d9573b", "#e9823f", "#f0b04a"][Math.floor(rand() * 3)],
    r: rand() * 40,
  }));
  return (
    <Frame>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e88f63" />
          <stop offset="0.55" stopColor="#f6c38f" />
          <stop offset="1" stopColor="#fbe5c2" />
        </linearGradient>
        <linearGradient id={`${id}ground`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d8b285" />
          <stop offset="1" stopColor="#b98d62" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}sky)`} />
      <circle cx="420" cy="330" r="90" fill="#ffe4b0" opacity="0.8" />
      <path d={hills(4, 430, 120)} fill="#c88a78" opacity="0.8" />
      {/* Five-tier pagoda */}
      <g fill="#6e3f37">
        <rect x="1232" y="150" width="8" height="40" />
        {[0, 1, 2, 3, 4].map((tier) => {
          const y = 190 + tier * 48;
          const half = 52 + tier * 10;
          return (
            <g key={tier}>
              <rect x={1236 - half * 0.55} y={y + 10} width={half * 1.1} height="38" fill="#8d4f42" />
              <path d={`M${1236 - half - 18} ${y + 14} Q ${1236} ${y - 10} ${1236 + half + 18} ${y + 14} L ${1236 + half} ${y + 18} L ${1236 - half} ${y + 18} Z`} />
            </g>
          );
        })}
      </g>
      <path d={hills(17, 470, 50, 5)} fill="#b77d5e" />
      <rect y="470" width="1600" height="430" fill={`url(#${id}ground)`} />
      <g stroke="#a6805a" strokeWidth="3" opacity="0.45">
        {[540, 610, 700, 810].map((y) => (
          <line key={y} x1="0" y1={y} x2="1600" y2={y} />
        ))}
      </g>
      <g fill="#8f8a80">
        {[230, 1370].map((x) => (
          <g key={x}>
            <rect x={x - 10} y="560" width="20" height="90" />
            <rect x={x - 32} y="540" width="64" height="26" rx="4" />
            <polygon points={`${x - 44},540 ${x},505 ${x + 44},540`} />
            <rect x={x - 18} y="566" width="36" height="22" fill="#ffd58a" className={cls(animated, "amb-flicker")} />
          </g>
        ))}
      </g>
      <RoundTree x={70} y={520} r={140} leaf="#d9573b" trunk="#5a3a2e" />
      <RoundTree x={1560} y={530} r={150} leaf="#e9823f" trunk="#5a3a2e" />
      <g>
        {leaves.map((l, i) => (
          <ellipse key={i} cx={l.x} cy={l.y} rx="9" ry="5" fill={l.c} transform={`rotate(${l.r} ${l.x} ${l.y})`} opacity="0.85" />
        ))}
      </g>
    </Frame>
  );
}

/* --------------------------------------------------------------- Hoenn */

function Hoenn({ animated }: Props) {
  const id = useSvgId("hoenn");
  return (
    <Frame>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fcbe6" />
          <stop offset="1" stopColor="#def4f1" />
        </linearGradient>
        <linearGradient id={`${id}sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3fb7c4" />
          <stop offset="1" stopColor="#7fd8cf" />
        </linearGradient>
        <linearGradient id={`${id}sand`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3dfae" />
          <stop offset="1" stopColor="#e2c387" />
        </linearGradient>
        <radialGradient id={`${id}lava`}>
          <stop offset="0" stopColor="#ffb25a" />
          <stop offset="1" stopColor="#ff7a3d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}sky)`} />
      <g fill="#b9c3c7" className={cls(animated, "amb-ray")}>
        <circle cx="610" cy="120" r="60" opacity="0.7" />
        <circle cx="680" cy="80" r="75" opacity="0.6" />
        <circle cx="770" cy="60" r="60" opacity="0.5" />
        <circle cx="580" cy="170" r="40" opacity="0.8" />
      </g>
      <circle cx="600" cy="210" r="90" fill={`url(#${id}lava)`} className={cls(animated, "amb-glow")} />
      <path d="M240 420 L540 200 L660 200 L1000 420 Z" fill="#7b6a63" />
      <path d="M540 200 L560 230 L600 214 L640 236 L660 200 Z" fill="#ff8a45" />
      <path d="M380 420 L540 260 L520 330 L470 420 Z" fill="#6b5b55" />
      <path d={hills(21, 430, 60, 7)} fill="#2f8a57" />
      <rect y="425" width="1600" height="70" fill={`url(#${id}sea)`} />
      <g stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.6" className={cls(animated, "amb-wave")}>
        <path d="M60 455 q 30 -8 60 0 M400 470 q 30 -8 60 0 M900 452 q 30 -8 60 0 M1300 468 q 30 -8 60 0" fill="none" />
      </g>
      <path d="M-40 490 C 300 470, 600 500, 900 482 S 1400 476, 1640 496 L1640 900 L-40 900 Z" fill={`url(#${id}sand)`} />
      <g fill="#6caa5a">
        <ellipse cx="180" cy="620" rx="160" ry="40" />
        <ellipse cx="1440" cy="640" rx="170" ry="44" />
      </g>
      <Palm x={150} base={640} h={420} lean={70} />
      <Palm x={1470} base={660} h={460} lean={-80} />
      <g>
        <circle cx="260" cy="800" r="10" fill="#f0e6d8" />
        <path d="M1260 820 l14 -26 l14 26 z" fill="#f6d5c8" />
      </g>
    </Frame>
  );
}

/* -------------------------------------------------------------- Sinnoh */

function Sinnoh({ animated }: Props) {
  const id = useSvgId("sinnoh");
  const rand = random(31);
  const flakes = Array.from({ length: 46 }, () => ({ x: rand() * 1600, y: rand() * 700, r: 2.5 + rand() * 4, d: rand() * 6 }));
  return (
    <Frame>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9cfe6" />
          <stop offset="1" stopColor="#eef4fa" />
        </linearGradient>
        <linearGradient id={`${id}snow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6f9fd" />
          <stop offset="1" stopColor="#d9e4f0" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}sky)`} />
      <path d="M-40 430 L220 200 L330 280 L520 90 L700 300 L820 220 L1000 400 Z" fill="#8ca2bf" />
      <path d="M600 430 L860 160 L960 250 L1120 60 L1330 290 L1440 220 L1660 430 Z" fill="#7d93b2" />
      <g fill="#f4f8fc">
        <path d="M520 90 L470 150 L505 140 L530 170 L560 135 L600 160 Z" />
        <path d="M1120 60 L1060 130 L1100 122 L1125 150 L1160 116 L1205 140 Z" />
        <path d="M860 160 L820 200 L850 196 L875 210 Z" />
        <path d="M220 200 L180 240 L215 236 L240 252 Z" />
      </g>
      <path d={hills(41, 470, 70)} fill="#e4ecf5" />
      {[90, 200, 1380, 1500].map((x, i) => (
        <Pine key={x} x={x} base={500 + (i % 2) * 20} h={210 + (i % 2) * 40} color="#3e6870" snow />
      ))}
      {[420, 1150].map((x) => (
        <Pine key={x} x={x} base={470} h={120} color="#4b767d" snow />
      ))}
      <rect y="490" width="1600" height="410" fill={`url(#${id}snow)`} />
      <path d="M-40 490 C 300 470, 600 505, 900 486 S 1400 476, 1640 500 L1640 520 L-40 520 Z" fill="#ffffff" />
      <g fill="#c8d6e6" opacity="0.7">
        <ellipse cx="300" cy="700" rx="220" ry="18" />
        <ellipse cx="1260" cy="760" rx="240" ry="20" />
      </g>
      <g fill="#ffffff">
        {flakes.map((f, i) => (
          <circle
            key={i}
            cx={f.x}
            cy={f.y}
            r={f.r}
            opacity={animated ? undefined : 0.8}
            className={cls(animated, "amb-snow")}
            style={animated ? { animationDelay: `${-f.d}s` } : undefined}
          />
        ))}
      </g>
    </Frame>
  );
}

/* --------------------------------------------------------------- Unova */

function Unova({ animated }: Props) {
  const id = useSvgId("unova");
  const rand = random(57);
  const buildings = Array.from({ length: 18 }, (_, i) => ({
    x: 560 + i * 62 + rand() * 10,
    w: 50 + rand() * 30,
    h: 120 + rand() * 230,
  }));
  const stars = Array.from({ length: 50 }, () => ({ x: rand() * 1600, y: rand() * 230, r: 1 + rand() * 2 }));
  return (
    <Frame>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141b3d" />
          <stop offset="1" stopColor="#3d3f78" />
        </linearGradient>
        <linearGradient id={`${id}plaza`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#555c80" />
          <stop offset="1" stopColor="#363c5c" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}sky)`} />
      <g fill="#ffffff">
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} opacity="0.7" />
        ))}
      </g>
      <circle cx="1460" cy="110" r="40" fill="#f6f1d8" />
      {buildings.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={430 - b.h} width={b.w} height={b.h} fill={i % 2 ? "#2a3264" : "#323a70"} />
          {Array.from({ length: Math.floor(b.h / 28) }, (_, row) =>
            [0, 1, 2].map((col) =>
              (row * 3 + col + i) % 3 === 0 ? (
                <rect
                  key={`${row}-${col}`}
                  x={b.x + 8 + col * ((b.w - 16) / 3)}
                  y={430 - b.h + 12 + row * 28}
                  width="8"
                  height="12"
                  fill="#ffd98a"
                  className={(row + col) % 4 === 0 ? cls(animated, "amb-shimmer") : undefined}
                  style={animated ? { animationDelay: `${(row + i) * 0.3}s` } : undefined}
                />
              ) : null,
            ),
          )}
        </g>
      ))}
      {/* Suspension bridge */}
      <g stroke="#e58d6a" strokeWidth="5" fill="none">
        <path d="M-20 300 Q 160 420 340 300 Q 450 400 560 330" />
      </g>
      <g fill="#c86f55">
        <rect x="150" y="270" width="18" height="160" />
        <rect x="330" y="270" width="18" height="160" />
      </g>
      <rect x="-20" y="380" width="620" height="12" fill="#c86f55" />
      <g fill="#ffe7a6">
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={10 + i * 50} cy="378" r="3" />
        ))}
      </g>
      <rect y="430" width="1600" height="60" fill="#27305a" />
      <g fill="#ffd98a" opacity="0.35">
        {[640, 760, 900, 1040, 1180, 1320].map((x) => (
          <rect key={x} x={x} y="440" width="4" height="40" />
        ))}
      </g>
      <rect y="490" width="1600" height="410" fill={`url(#${id}plaza)`} />
      <g stroke="#6d7499" strokeWidth="2" opacity="0.6">
        {[540, 600, 680, 780].map((y) => (
          <line key={y} x1="0" y1={y} x2="1600" y2={y} />
        ))}
        {[-600, -300, 0, 300, 600].map((dx) => (
          <line key={dx} x1={800 + dx * 0.25} y1="490" x2={800 + dx * 1.6} y2="900" />
        ))}
      </g>
      <rect y="486" width="1600" height="8" fill="#8a91b5" />
      {[120, 1480].map((x) => (
        <g key={x}>
          <rect x={x - 4} y="560" width="8" height="200" fill="#20264a" />
          <circle cx={x} cy="556" r="16" fill="#ffe7a6" className={cls(animated, "amb-flicker")} />
          <circle cx={x} cy="556" r="46" fill="#ffe7a6" opacity="0.18" />
        </g>
      ))}
    </Frame>
  );
}

/* --------------------------------------------------------------- Kalos */

function Kalos({ animated }: Props) {
  const id = useSvgId("kalos");
  return (
    <Frame>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f5c9d0" />
          <stop offset="1" stopColor="#fcefe4" />
        </linearGradient>
        <linearGradient id={`${id}lawn`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a6d494" />
          <stop offset="1" stopColor="#7fb874" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}sky)`} />
      <g className={cls(animated, "amb-drift")}>
        <Cloud x={200} y={130} w={200} fill="#fff7f5" />
        <Cloud x={760} y={90} w={180} fill="#fff7f5" />
      </g>
      {/* Lattice tower */}
      <g stroke="#8a7f9c" fill="none" strokeWidth="5">
        <path d="M1160 440 L1215 120 L1225 120 L1280 440" />
        <path d="M1185 330 L1255 330 M1200 240 L1240 240 M1170 400 L1270 400" />
        <path d="M1185 330 L1240 240 M1255 330 L1200 240 M1170 400 L1255 330 M1270 400 L1185 330" strokeWidth="3" />
        <path d="M1192 440 Q 1220 380 1248 440" />
        <line x1="1220" y1="70" x2="1220" y2="120" />
      </g>
      {/* Mansard rooftops */}
      <g>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const x = 380 + i * 95 + (i > 3 ? 420 : 0);
          return (
            <g key={i}>
              <rect x={x} y="370" width="90" height="80" fill="#f4e9d8" />
              <path d={`M${x - 4} 370 L${x + 12} 336 L${x + 78} 336 L${x + 94} 370 Z`} fill="#7b8aa6" />
              <rect x={x + 16} y="388" width="12" height="20" fill="#c7b9a6" />
              <rect x={x + 60} y="388" width="12" height="20" fill="#c7b9a6" />
            </g>
          );
        })}
      </g>
      <rect y="450" width="1600" height="450" fill={`url(#${id}lawn)`} />
      <path d="M700 450 L900 450 L1120 900 L480 900 Z" fill="#ecdcc4" />
      <g fill="#4f9a5a">
        {[90, 290, 1310, 1510].map((x) => (
          <rect key={x} x={x - 80} y="560" width="160" height="60" rx="30" />
        ))}
        {[170, 1430].map((x) => (
          <g key={x}>
            <polygon points={`${x},480 ${x - 34},590 ${x + 34},590`} />
            <rect x={x - 26} y="590" width="52" height="34" rx="8" fill="#c99b7a" />
          </g>
        ))}
      </g>
      {/* Fountain on the left lawn */}
      <g>
        <ellipse cx="300" cy="500" rx="110" ry="22" fill="#c9d9e2" />
        <ellipse cx="300" cy="494" rx="96" ry="16" fill="#9fd0e6" />
        <rect x="290" y="440" width="20" height="56" fill="#e7ddd0" />
        <g stroke="#bfe6f6" strokeWidth="5" fill="none" strokeLinecap="round" className={cls(animated, "amb-shimmer")}>
          <path d="M300 440 Q 260 420 240 488" />
          <path d="M300 440 Q 340 420 360 488" />
          <path d="M300 440 L 300 410" />
        </g>
      </g>
      <g fill="#e98aa8">
        {[60, 130, 1460, 1540, 360, 1240].map((x, i) => (
          <circle key={x} cx={x} cy={i < 4 ? 556 : 700} r="9" />
        ))}
      </g>
    </Frame>
  );
}

/* --------------------------------------------------------------- Alola */

function Alola({ animated }: Props) {
  const id = useSvgId("alola");
  return (
    <Frame>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5ec0ea" />
          <stop offset="1" stopColor="#c9f0f4" />
        </linearGradient>
        <linearGradient id={`${id}sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2fb2c6" />
          <stop offset="1" stopColor="#8fe0d6" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}sky)`} />
      <circle cx="1300" cy="130" r="64" fill="#fff8d0" />
      <g className={cls(animated, "amb-drift")}>
        <Cloud x={240} y={140} w={240} />
        <Cloud x={820} y={110} w={200} />
      </g>
      <path d="M980 420 C 1080 300, 1160 260, 1230 270 C 1300 280, 1400 330, 1520 420 Z" fill="#4f9d6b" />
      <path d="M1180 290 C 1210 262, 1250 262, 1280 290 L1260 300 L1200 300 Z" fill="#3e8058" />
      <rect y="410" width="1600" height="90" fill={`url(#${id}sea)`} />
      <g stroke="#ffffff" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.7">
        <path d="M120 440 q 40 -10 80 0 M640 460 q 40 -10 80 0 M1100 444 q 40 -10 80 0" className={cls(animated, "amb-wave")} />
        <path d="M-40 498 C 300 480, 700 512, 1000 494 S 1500 484, 1640 500" className={cls(animated, "amb-wave-alt")} />
      </g>
      <path d="M-40 500 C 300 482, 700 514, 1000 496 S 1500 486, 1640 502 L1640 900 L-40 900 Z" fill="#f6e4ba" />
      <path d="M-40 520 C 300 504, 700 534, 1000 516 S 1500 508, 1640 522 L1640 900 L-40 900 Z" fill="#f2dcab" opacity="0.7" />
      <Palm x={120} base={700} h={480} lean={80} />
      <Palm x={260} base={640} h={360} lean={40} />
      <Palm x={1500} base={690} h={470} lean={-90} />
      <g>
        <ellipse cx="1360" cy="720" rx="120" ry="30" fill="#4a9a5c" />
        {[1290, 1340, 1400, 1440].map((x, i) => (
          <g key={x}>
            <circle cx={x} cy={700 + (i % 2) * 14} r="14" fill={i % 2 ? "#ef5a78" : "#f7a23f"} />
            <circle cx={x} cy={700 + (i % 2) * 14} r="4" fill="#fff3c4" />
          </g>
        ))}
      </g>
      <rect x="380" y="620" width="34" height="150" rx="17" fill="#ef806e" transform="rotate(-12 397 695)" />
    </Frame>
  );
}

/* --------------------------------------------------------------- Galar */

function Galar({ animated }: Props) {
  const id = useSvgId("galar");
  const rand = random(77);
  const sheep = Array.from({ length: 5 }, () => ({ x: 120 + rand() * 1360, y: 520 + rand() * 60 })).filter(
    (s) => Math.abs(s.x - 800) > 300,
  );
  return (
    <Frame>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9b6c8" />
          <stop offset="1" stopColor="#e6e9ee" />
        </linearGradient>
        <linearGradient id={`${id}moor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#93ad72" />
          <stop offset="1" stopColor="#6c8d50" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}sky)`} />
      <g className={cls(animated, "amb-drift")}>
        <Cloud x={120} y={110} w={340} fill="#f2f4f7" />
        <Cloud x={700} y={70} w={300} fill="#f2f4f7" />
        <Cloud x={1180} y={130} w={320} fill="#f2f4f7" />
      </g>
      <path d={hills(61, 420, 110)} fill="#8a9a86" />
      {/* Castle ruin */}
      <g fill="#6f7680">
        <rect x="1150" y="250" width="70" height="140" />
        <rect x="1220" y="300" width="120" height="90" />
        <rect x="1340" y="270" width="50" height="120" />
        {[1150, 1172, 1194, 1340, 1362].map((x) => (
          <rect key={x} x={x} y={x < 1300 ? 236 : 256} width="14" height="16" />
        ))}
        <path d="M1255 390 L1255 340 Q 1280 314 1305 340 L1305 390 Z" fill="#a9b6c8" />
      </g>
      <path d={hills(63, 470, 60, 5)} fill={`url(#${id}moor)`} />
      <rect y="490" width="1600" height="410" fill={`url(#${id}moor)`} />
      <g fill="#9b7aa6" opacity="0.75">
        <ellipse cx="200" cy="760" rx="180" ry="40" />
        <ellipse cx="1420" cy="700" rx="200" ry="44" />
        <ellipse cx="900" cy="560" rx="120" ry="14" />
      </g>
      <g stroke="#8e8a80" strokeWidth="14" strokeLinecap="round" fill="none">
        <path d="M-20 600 L 420 540 L 640 560" />
        <path d="M980 560 L 1260 600 L 1640 560" />
      </g>
      <g fill="#a7a296">
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} cx={20 + i * 45} cy={598 - i * 4.2} r="6" />
        ))}
      </g>
      {sheep.map((s, i) => (
        <g key={i}>
          <ellipse cx={s.x} cy={s.y} rx="26" ry="18" fill="#f6f4ef" />
          <circle cx={s.x + 24} cy={s.y - 4} r="9" fill="#3c3a38" />
          <rect x={s.x - 14} y={s.y + 12} width="5" height="12" fill="#3c3a38" />
          <rect x={s.x + 10} y={s.y + 12} width="5" height="12" fill="#3c3a38" />
        </g>
      ))}
    </Frame>
  );
}

/* -------------------------------------------------------------- Paldea */

function Paldea({ animated }: Props) {
  const id = useSvgId("paldea");
  const rand = random(91);
  const olives = Array.from({ length: 8 }, (_, i) => ({ x: i < 4 ? 60 + i * 110 : 1180 + (i - 4) * 110, y: 560 + rand() * 120 }));
  return (
    <Frame>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3c27a" />
          <stop offset="1" stopColor="#fdf0d4" />
        </linearGradient>
        <linearGradient id={`${id}ground`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e3bb7c" />
          <stop offset="1" stopColor="#c99a5b" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}sky)`} />
      <circle cx="1240" cy="150" r="80" fill="#fff6d6" className={cls(animated, "amb-glow")} />
      <circle cx="1240" cy="150" r="56" fill="#fffbe8" />
      {/* Great crater on the horizon */}
      <path d="M520 420 C 600 330, 1000 330, 1080 420 Z" fill="#b97a5a" />
      <path d="M600 420 C 670 372, 930 372, 1000 420 Z" fill="#8e5844" />
      <path d="M-40 430 L80 330 L300 330 L380 430 Z" fill="#d48a5e" />
      <path d="M1180 430 L1260 350 L1460 350 L1560 430 Z" fill="#c27349" />
      {/* White hill town */}
      <g>
        <path d="M120 430 C 200 380, 340 370, 460 430 Z" fill="#cfa06a" />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = 170 + i * 42;
          const y = 392 - (i % 3) * 14;
          return (
            <g key={i}>
              <rect x={x} y={y} width="36" height="30" fill="#fbf7ef" />
              <polygon points={`${x - 3},${y} ${x + 18},${y - 14} ${x + 39},${y}`} fill="#d06a45" />
            </g>
          );
        })}
      </g>
      <rect y="430" width="1600" height="470" fill={`url(#${id}ground)`} />
      <g stroke="#b98a52" strokeWidth="3" opacity="0.5">
        {[520, 600, 700, 820].map((y) => (
          <line key={y} x1="0" y1={y} x2="1600" y2={y} />
        ))}
      </g>
      {olives.map((o, i) => (
        <g key={i}>
          <rect x={o.x - 5} y={o.y - 6} width="10" height="40" fill="#7a5d44" />
          <ellipse cx={o.x} cy={o.y - 22} rx="46" ry="30" fill="#8a9a6a" />
          <ellipse cx={o.x - 14} cy={o.y - 30} rx="20" ry="12" fill="#a3b283" />
        </g>
      ))}
    </Frame>
  );
}

export function RegionScene({ scene, animated }: { scene: SceneId; animated: boolean }) {
  switch (scene) {
    case "kanto":
      return <Kanto animated={animated} />;
    case "johto":
      return <Johto animated={animated} />;
    case "hoenn":
      return <Hoenn animated={animated} />;
    case "sinnoh":
      return <Sinnoh animated={animated} />;
    case "unova":
      return <Unova animated={animated} />;
    case "kalos":
      return <Kalos animated={animated} />;
    case "alola":
      return <Alola animated={animated} />;
    case "galar":
      return <Galar animated={animated} />;
    case "paldea":
      return <Paldea animated={animated} />;
    default:
      return null;
  }
}
