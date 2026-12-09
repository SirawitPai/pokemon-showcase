import type { SceneId } from "../../lib/types";
import { RegionScene } from "./regionScenes";
import { Frame, random, useSvgId } from "./sceneKit";

/*
 * Four hand-built SVG sets, all drawn on a 1600×900 canvas with the ground
 * starting around y = 440–530, so the team's feet always land on walkable
 * ground. `slice` keeps the middle of the set when the stage is cropped to a
 * portrait frame on phones.
 */

export const SCENES: { id: SceneId; name: string; group: "classic" | "region"; region?: string }[] = [
  { id: "forest", name: "Green Forest", group: "classic" },
  { id: "beach", name: "Sunset Beach", group: "classic" },
  { id: "cave", name: "Crystal Cave", group: "classic" },
  { id: "arena", name: "Battle Arena", group: "classic" },
  { id: "kanto", name: "Kanto Meadow", group: "region", region: "Kanto" },
  { id: "johto", name: "Johto Old Town", group: "region", region: "Johto" },
  { id: "hoenn", name: "Hoenn Volcano Coast", group: "region", region: "Hoenn" },
  { id: "sinnoh", name: "Sinnoh Snowfield", group: "region", region: "Sinnoh" },
  { id: "unova", name: "Unova City Lights", group: "region", region: "Unova" },
  { id: "kalos", name: "Kalos Garden", group: "region", region: "Kalos" },
  { id: "alola", name: "Alola Island", group: "region", region: "Alola" },
  { id: "galar", name: "Galar Highlands", group: "region", region: "Galar" },
  { id: "paldea", name: "Paldea Plateau", group: "region", region: "Paldea" },
];

/* ---------------------------------------------------------------- Forest */

function conifers(seed: number, baseY: number, minH: number, maxH: number) {
  const rand = random(seed);
  let d = `M-40 ${baseY + 60} L-40 ${baseY}`;
  let x = -40;
  while (x < 1640) {
    const w = 46 + rand() * 54;
    const h = minH + rand() * (maxH - minH);
    d += ` L${(x + w * 0.5).toFixed(1)} ${(baseY - h).toFixed(1)} L${(x + w).toFixed(1)} ${baseY}`;
    x += w * 0.72;
  }
  return `${d} L1640 ${baseY} L1640 ${baseY + 60} Z`;
}

function Forest({ animated }: { animated: boolean }) {
  const id = useSvgId("forest");
  const rand = random(7);
  const midTrees = Array.from({ length: 9 }, (_, i) => ({
    x: 90 + i * 180 + rand() * 60,
    y: 395 + rand() * 25,
    r: 52 + rand() * 30,
  }));
  const flowers = Array.from({ length: 26 }, () => ({
    x: rand() * 1600,
    y: 560 + rand() * 330,
    c: ["#FFF4E0", "#F5C52B", "#F49AB5"][Math.floor(rand() * 3)],
  })).filter((f) => Math.abs(f.x - 800) > 420 || f.y > 840);

  return (
    <Frame>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B7DEC9" />
          <stop offset="0.55" stopColor="#E6F0CF" />
          <stop offset="1" stopColor="#F6EEC6" />
        </linearGradient>
        <linearGradient id={`${id}ground`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#82BC64" />
          <stop offset="1" stopColor="#4C8B43" />
        </linearGradient>
        <radialGradient id={`${id}clearing`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#C2E192" />
          <stop offset="0.65" stopColor="#A6D17C" />
          <stop offset="1" stopColor="#A6D17C" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}ray`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF8DA" stopOpacity="0.75" />
          <stop offset="1" stopColor="#FFF8DA" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}sky)`} />
      <circle cx="1040" cy="160" r="170" fill="#FFF8DC" opacity="0.75" />
      <path d={conifers(3, 400, 120, 230)} fill="#A9CFB3" />
      <path d={conifers(11, 430, 90, 190)} fill="#7FB28C" />
      {midTrees.map((t, i) => (
        <g key={i}>
          <rect x={t.x - 9} y={t.y - 10} width="18" height="70" rx="6" fill="#5B4636" />
          <circle cx={t.x - t.r * 0.45} cy={t.y - t.r * 0.35} r={t.r * 0.75} fill="#4E9555" />
          <circle cx={t.x + t.r * 0.5} cy={t.y - t.r * 0.3} r={t.r * 0.7} fill="#478C4E" />
          <circle cx={t.x} cy={t.y - t.r * 0.85} r={t.r * 0.8} fill="#5AA35F" />
        </g>
      ))}
      <rect y="440" width="1600" height="460" fill={`url(#${id}ground)`} />
      <ellipse cx="800" cy="700" rx="780" ry="260" fill={`url(#${id}clearing)`} />
      <path
        d="M690 445 C 720 520, 640 600, 700 700 S 760 860, 720 900 L 880 900 C 860 840, 900 760, 860 680 S 900 520, 910 445 Z"
        fill="#D9C99A"
        opacity="0.35"
      />
      {flowers.map((f, i) => (
        <g key={i}>
          <circle cx={f.x} cy={f.y} r="6" fill={f.c} />
          <circle cx={f.x} cy={f.y} r="2.2" fill="#E8A33A" />
        </g>
      ))}
      {/* Framing trees at the edges */}
      <g fill="#2E6639">
        <rect x="40" y="0" width="74" height="780" rx="18" fill="#4A3628" />
        <circle cx="40" cy="60" r="210" />
        <circle cx="210" cy="-10" r="170" fill="#367443" />
        <circle cx="-30" cy="330" r="150" fill="#2A5E35" />
        <rect x="1490" y="0" width="80" height="800" rx="18" fill="#4A3628" />
        <circle cx="1560" cy="70" r="220" />
        <circle cx="1380" cy="-20" r="170" fill="#367443" />
        <circle cx="1650" cy="350" r="160" fill="#2A5E35" />
      </g>
      <g fill="#3B7C45">
        <ellipse cx="80" cy="880" rx="220" ry="90" />
        <ellipse cx="1530" cy="890" rx="240" ry="95" />
      </g>
      <g className={animated ? "amb-ray" : undefined} opacity="0.5">
        <polygon points="930,0 1010,0 1180,900 900,900" fill={`url(#${id}ray)`} />
        <polygon points="1080,0 1130,0 1420,900 1250,900" fill={`url(#${id}ray)`} opacity="0.7" />
        <polygon points="780,0 820,0 760,900 600,900" fill={`url(#${id}ray)`} opacity="0.5" />
      </g>
    </Frame>
  );
}

/* ----------------------------------------------------------------- Beach */

function wavePath(y: number, amplitude: number, length: number) {
  let d = `M-120 ${y}`;
  for (let x = -120; x < 1720; x += length) {
    d += ` q ${length / 4} ${-amplitude} ${length / 2} 0 t ${length / 2} 0`;
  }
  return d;
}

function Beach({ animated }: { animated: boolean }) {
  const id = useSvgId("beach");
  return (
    <Frame>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2E3566" />
          <stop offset="0.32" stopColor="#874D7D" />
          <stop offset="0.62" stopColor="#E8765B" />
          <stop offset="0.85" stopColor="#F6B067" />
          <stop offset="1" stopColor="#FCD79E" />
        </linearGradient>
        <linearGradient id={`${id}sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7C6AA8" />
          <stop offset="1" stopColor="#4C6CAA" />
        </linearGradient>
        <linearGradient id={`${id}sand`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4D5A3" />
          <stop offset="1" stopColor="#E5B57B" />
        </linearGradient>
        <radialGradient id={`${id}glow`}>
          <stop offset="0" stopColor="#FFE6A8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFE6A8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="420" fill={`url(#${id}sky)`} />
      <circle cx="990" cy="400" r="330" fill={`url(#${id}glow)`} />
      <circle cx="990" cy="405" r="118" fill="#FFE3A0" />
      <g fill="#F4A18A" opacity="0.65">
        <rect x="180" y="150" width="360" height="26" rx="13" />
        <rect x="260" y="186" width="240" height="18" rx="9" />
        <rect x="1180" y="110" width="300" height="22" rx="11" />
        <rect x="1240" y="142" width="180" height="16" rx="8" />
      </g>
      {/* Distant island with a palm */}
      <path d="M120 412 C 200 360, 330 350, 430 412 Z" fill="#3A3366" />
      <path d="M300 378 C 296 340, 304 312, 318 290" stroke="#3A3366" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path
        d="M318 290 c -30 -6 -54 6 -66 22 M318 290 c 26 -14 54 -10 70 4 M318 290 c -8 -24 6 -44 22 -52 M318 290 c -26 -20 -50 -20 -64 -12"
        stroke="#3A3366"
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
      />
      <rect y="410" width="1600" height="116" fill={`url(#${id}sea)`} />
      <g fill="#FFD796">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect
            key={i}
            x={990 - (110 - i * 14)}
            y={418 + i * 12}
            width={(110 - i * 14) * 2}
            height="5"
            rx="2.5"
            className={animated ? "amb-shimmer" : undefined}
            style={animated ? { animationDelay: `${i * 0.35}s` } : undefined}
          />
        ))}
      </g>
      <g fill="none" stroke="#FFF3E3" strokeLinecap="round">
        <path d={wavePath(452, 8, 120)} strokeWidth="4" opacity="0.45" className={animated ? "amb-wave-alt" : undefined} />
        <path d={wavePath(478, 10, 150)} strokeWidth="5" opacity="0.6" className={animated ? "amb-wave" : undefined} />
      </g>
      <path
        d="M-40 504 C 200 482, 420 522, 700 498 S 1200 484, 1640 506 L 1640 900 L -40 900 Z"
        fill="#D5AE84"
      />
      <path
        d="M-40 516 C 220 498, 440 536, 720 514 S 1220 500, 1640 522 L 1640 900 L -40 900 Z"
        fill={`url(#${id}sand)`}
      />
      <path
        d="M-40 504 C 200 482, 420 522, 700 498 S 1200 484, 1640 506"
        fill="none"
        stroke="#FFF6EA"
        strokeWidth="7"
        strokeLinecap="round"
        opacity="0.85"
        className={animated ? "amb-wave" : undefined}
      />
      {/* Shells and a starfish near the edges */}
      <g>
        <path d="M150 800 l 12 -26 l 12 26 z" fill="#F8E7D2" stroke="#C99A77" strokeWidth="3" strokeLinejoin="round" />
        <path d="M1430 760 a 18 14 0 0 1 36 0 z" fill="#F9DCCB" stroke="#C99A77" strokeWidth="3" />
        <path
          d="M1360 850 l 9 -20 l 9 20 l 21 2 l -16 13 l 6 21 l -20 -11 l -20 11 l 6 -21 l -16 -13 z"
          fill="#E8765B"
          stroke="#B85843"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <ellipse cx="260" cy="700" rx="16" ry="6" fill="#D9B286" />
        <ellipse cx="1240" cy="640" rx="12" ry="5" fill="#D9B286" />
      </g>
    </Frame>
  );
}

/* ------------------------------------------------------------------ Cave */

function shard(x: number, base: number, w: number, h: number, tilt: number) {
  const left = `${x - w / 2},${base} ${x - w / 2},${base - h * 0.72} ${x},${base - h} ${x},${base}`;
  const right = `${x},${base} ${x},${base - h} ${x + w / 2},${base - h * 0.72} ${x + w / 2},${base}`;
  return { left, right, transform: `rotate(${tilt} ${x} ${base})` };
}

const CRYSTALS = [
  // left cluster
  { x: 210, base: 520, w: 60, h: 250, tilt: -14, c: "#6FE0EE" },
  { x: 280, base: 525, w: 74, h: 330, tilt: 2, c: "#B48CFF" },
  { x: 350, base: 520, w: 52, h: 210, tilt: 16, c: "#6FE0EE" },
  { x: 130, base: 515, w: 40, h: 140, tilt: -24, c: "#FF8FD0" },
  // right cluster
  { x: 1300, base: 520, w: 70, h: 300, tilt: -6, c: "#6FE0EE" },
  { x: 1380, base: 524, w: 56, h: 220, tilt: 12, c: "#FF8FD0" },
  { x: 1235, base: 518, w: 44, h: 170, tilt: -20, c: "#B48CFF" },
  { x: 1460, base: 515, w: 42, h: 150, tilt: 24, c: "#6FE0EE" },
  // little ones at the back of the floor
  { x: 620, base: 472, w: 26, h: 70, tilt: -12, c: "#B48CFF" },
  { x: 650, base: 474, w: 22, h: 52, tilt: 14, c: "#6FE0EE" },
  { x: 990, base: 470, w: 28, h: 80, tilt: 8, c: "#6FE0EE" },
  { x: 960, base: 472, w: 20, h: 46, tilt: -16, c: "#FF8FD0" },
];

function lighten(hex: string) {
  return `color-mix(in srgb, ${hex} 55%, #ffffff)`;
}

function Cave({ animated }: { animated: boolean }) {
  const id = useSvgId("cave");
  const rand = random(21);
  const motes = Array.from({ length: 18 }, () => ({
    x: 120 + rand() * 1360,
    y: 380 + rand() * 420,
    r: 2 + rand() * 3,
    delay: rand() * 7,
  }));

  return (
    <Frame>
      <defs>
        <radialGradient id={`${id}bg`} cx="0.5" cy="0.42" r="0.75">
          <stop offset="0" stopColor="#3D3270" />
          <stop offset="1" stopColor="#141128" />
        </radialGradient>
        <linearGradient id={`${id}floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#332B5E" />
          <stop offset="1" stopColor="#17132E" />
        </linearGradient>
        <filter id={`${id}blur`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}bg)`} />
      <path
        d="M0 470 L0 260 L90 300 L170 210 L260 280 L380 190 L470 260 L560 230 L640 300 L760 250 L860 310 L960 240 L1060 300 L1170 210 L1270 280 L1380 200 L1480 270 L1600 230 L1600 470 Z"
        fill="#2A2352"
      />
      <path
        d="M0 470 L0 360 L120 380 L230 330 L360 390 L520 350 L700 400 L900 370 L1080 405 L1240 350 L1400 390 L1600 340 L1600 470 Z"
        fill="#231D45"
      />
      {/* Stalactites */}
      <g fill="#1B1736">
        <path d="M0 0 H1600 V60 L1540 70 L1510 150 L1470 60 L1380 80 L1340 190 L1300 70 L1180 60 L1140 130 L1100 60 L980 70 L940 160 L900 60 L760 70 L720 120 L690 60 L560 80 L520 200 L480 70 L360 60 L320 140 L280 60 L170 80 L130 170 L90 60 L0 70 Z" />
      </g>
      {/* Glow behind the crystals */}
      <g filter={`url(#${id}blur)`} className={animated ? "amb-glow" : undefined} opacity="0.6">
        <ellipse cx="270" cy="400" rx="170" ry="140" fill="#7C6CFF" />
        <ellipse cx="1340" cy="400" rx="170" ry="140" fill="#4FD6E8" />
        <ellipse cx="800" cy="440" rx="260" ry="70" fill="#B48CFF" opacity="0.5" />
      </g>
      <rect y="460" width="1600" height="440" fill={`url(#${id}floor)`} />
      <path d="M0 470 C 300 450, 600 480, 800 462 S 1300 452, 1600 474 L1600 490 L0 490 Z" fill="#3A3168" />
      {/* Crystal reflections on the floor */}
      <g opacity="0.35" filter={`url(#${id}blur)`}>
        <ellipse cx="270" cy="560" rx="200" ry="40" fill="#B48CFF" />
        <ellipse cx="1340" cy="560" rx="200" ry="40" fill="#6FE0EE" />
      </g>
      {CRYSTALS.map((c, i) => {
        const s = shard(c.x, c.base, c.w, c.h, c.tilt);
        return (
          <g key={i} transform={s.transform}>
            <polygon points={s.left} fill={c.c} />
            <polygon points={s.right} fill={lighten(c.c)} />
            <polygon points={s.left} fill="none" stroke="#1B1736" strokeOpacity="0.35" strokeWidth="3" />
          </g>
        );
      })}
      <g fill="#2A2352">
        <ellipse cx="160" cy="850" rx="200" ry="60" />
        <ellipse cx="1470" cy="860" rx="220" ry="60" />
      </g>
      <g fill="#9DEBF5">
        {motes.map((m, i) => (
          <circle
            key={i}
            cx={m.x}
            cy={m.y}
            r={m.r}
            opacity={animated ? undefined : 0.5}
            className={animated ? "amb-mote" : undefined}
            style={animated ? { animationDelay: `${-m.delay}s` } : undefined}
          />
        ))}
      </g>
    </Frame>
  );
}

/* ----------------------------------------------------------------- Arena */

function Arena({ animated }: { animated: boolean }) {
  const id = useSvgId("arena");
  const rand = random(42);
  const crowd: { x: number; y: number; c: string }[] = [];
  for (let row = 0; row < 7; row++) {
    const y = 178 + row * 34;
    for (let x = 10 + (row % 2) * 12; x < 1600; x += 22 + rand() * 10) {
      crowd.push({ x, y: y + rand() * 6, c: ["#F5C52B", "#D3263A", "#FFF8EC", "#8EA3E3", "#E95A86"][Math.floor(rand() * 5)] });
    }
  }

  return (
    <Frame>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0E1430" />
          <stop offset="1" stopColor="#1F2B58" />
        </linearGradient>
        <linearGradient id={`${id}field`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3F8F58" />
          <stop offset="1" stopColor="#2F7446" />
        </linearGradient>
        <linearGradient id={`${id}beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF6D2" stopOpacity="0.5" />
          <stop offset="1" stopColor="#FFF6D2" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}lamp`}>
          <stop offset="0" stopColor="#FFF9E0" />
          <stop offset="0.4" stopColor="#FFF0B8" stopOpacity="0.7" />
          <stop offset="1" stopColor="#FFF0B8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}sky)`} />
      {/* Stands */}
      <rect y="150" width="1600" height="270" fill="#222D5A" />
      {Array.from({ length: 7 }, (_, row) => (
        <rect key={row} y={168 + row * 34} width="1600" height="16" fill={row % 2 ? "#2B3769" : "#26315F"} />
      ))}
      <g opacity="0.55">
        {crowd.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="4.5" fill={p.c} />
        ))}
      </g>
      <rect y="128" width="1600" height="26" fill="#131A38" />
      {/* Light towers */}
      {[180, 1420].map((x) => (
        <g key={x}>
          <rect x={x - 6} y="40" width="12" height="120" fill="#131A38" />
          <circle cx={x} cy="52" r="150" fill={`url(#${id}lamp)`} className={animated ? "amb-flicker" : undefined} />
          <rect x={x - 70} y="20" width="140" height="62" rx="8" fill="#1B2A4E" stroke="#3B4B75" strokeWidth="4" />
          {Array.from({ length: 8 }, (_, i) => (
            <rect
              key={i}
              x={x - 60 + (i % 4) * 31}
              y={28 + Math.floor(i / 4) * 26}
              width="24"
              height="20"
              rx="4"
              fill="#FFF8DE"
            />
          ))}
        </g>
      ))}
      <g className={animated ? "amb-flicker" : undefined}>
        <polygon points="120,80 240,80 760,900 -200,900" fill={`url(#${id}beam)`} opacity="0.55" />
        <polygon points="1360,80 1480,80 1800,900 840,900" fill={`url(#${id}beam)`} opacity="0.55" />
      </g>
      {/* Barrier wall */}
      <rect y="402" width="1600" height="46" fill="#1B2A4E" />
      <rect y="402" width="1600" height="6" fill="#F5C52B" />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={30 + i * 200} y="418" width="150" height="20" rx="4" fill="#26365F" />
      ))}
      {/* Field */}
      <rect y="448" width="1600" height="452" fill={`url(#${id}field)`} />
      {[
        [448, 478],
        [512, 556],
        [606, 668],
        [736, 820],
      ].map(([a, b]) => (
        <rect key={a} y={a} width="1600" height={b - a} fill="#4A9C63" opacity="0.55" />
      ))}
      <g fill="none" stroke="#FFFDF2" strokeWidth="6" strokeLinejoin="round" opacity="0.88">
        <polygon points="250,470 1350,470 1580,890 20,890" />
        <line x1="135" y1="640" x2="1465" y2="640" />
        <ellipse cx="800" cy="640" rx="190" ry="62" />
        <rect x="690" y="478" width="220" height="40" />
        <rect x="660" y="820" width="280" height="62" />
      </g>
      <ellipse cx="800" cy="640" rx="12" ry="5" fill="#FFFDF2" />
    </Frame>
  );
}

export function SceneArt({ scene, animated }: { scene: SceneId; animated: boolean }) {
  switch (scene) {
    case "forest":
      return <Forest animated={animated} />;
    case "beach":
      return <Beach animated={animated} />;
    case "cave":
      return <Cave animated={animated} />;
    case "arena":
      return <Arena animated={animated} />;
    default:
      return <RegionScene scene={scene} animated={animated} />;
  }
}
