import type { ReactNode } from "react";

/* Original marker doodles of well-known meme formats. No copied images. */

type Mood = "flat" | "happy" | "sad" | "shock" | "smug";
const INK = "#1b1b1b";

function Blob({
  x,
  y,
  s = 1,
  fill = "#ffd34e",
  mood = "flat",
  look = 0,
}: {
  x: number;
  y: number;
  s?: number;
  fill?: string;
  mood?: Mood;
  look?: number;
}) {
  const mouth = {
    flat: "M-7 9H7",
    happy: "M-9 6Q0 17 9 6",
    sad: "M-8 12Q0 3 8 12",
    shock: "M0 6a4 5 0 1 0 .1 0",
    smug: "M-6 9Q4 12 9 4",
  }[mood];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M-19 52C-24 28-16 22 0 22S24 28 19 52Z" fill={fill} />
      <path d="M-22 0C-23-16-12-24 1-24S24-14 22 2 10 24-1 24-21 14-22 0Z" fill="#fff" />
      <circle cx={-8 + look * 4} cy={-4} r={2.2} fill={INK} />
      <circle cx={8 + look * 4} cy={-4} r={2.2} fill={INK} />
      <path d={mouth} fill={mood === "shock" ? INK : "none"} />
    </g>
  );
}

function T({ x, y, children, size = 13, anchor = "middle", fill = INK }: { x: number; y: number; children: ReactNode; size?: number; anchor?: "start" | "middle" | "end"; fill?: string }) {
  return (
    <text x={x} y={y} fontSize={size} textAnchor={anchor} fill={fill} className="doodle-text">
      {children}
    </text>
  );
}

const Flame = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className="flame">
      <path d="M-14 0C-22-18-6-24-8-44 6-34 8-26 9-20 12-24 12-28 12-30 22-16 18-4 13 0Z" fill="#ff7a1a" />
      <path d="M-7 0C-10-10-2-14-2-24 6-16 8-6 6 0Z" fill="#ffd34e" />
    </g>
  </g>
);

export type Meme = { id: string; format: string; alt: string; art: ReactNode };

export const memes: Meme[] = [
  {
    id: "drakeposting",
    format: "Drakeposting",
    alt: "A figure rejects “one function that works”, then approves “14 agents that discuss the function”.",
    art: (
      <>
        <rect width="150" height="100" fill="#ff9d5c" />
        <rect y="100" width="150" height="100" fill="#ffc04d" />
        <path d="M150 0V200M0 100H300" stroke={INK} strokeWidth="2.5" />
        <Blob x={80} y={42} mood="sad" look={-1} fill="#d8482f" />
        <path d="M100 84Q128 84 126 52M116 50V34M122 48V28M129 48V29M135 51V36M115 50Q126 60 136 50" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <Blob x={70} y={142} mood="smug" look={1} fill="#d8482f" />
        <path d="M94 176Q116 172 128 150" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <T x={225} y={46} size={17}>one function</T>
        <T x={225} y={66} size={17}>that works</T>
        <T x={225} y={138} size={17}>14 agents that</T>
        <T x={225} y={158} size={17}>discuss the</T>
        <T x={225} y={178} size={17}>function</T>
      </>
    ),
  },
  {
    id: "this-is-fine",
    format: "This Is Fine",
    alt: "A figure sits in a burning room with a mug and says the retry loop is healthy.",
    art: (
      <>
        <rect width="300" height="200" fill="#ffe3a3" />
        <Flame x={30} y={200} s={2.2} />
        <Flame x={270} y={200} s={2.6} />
        <Flame x={225} y={200} s={1.4} />
        <Flame x={80} y={200} s={1.3} />
        <Blob x={130} y={112} mood="happy" fill="#a66a3a" s={1.15} />
        <path d="M84 168H216M100 168V200M200 168V200" stroke={INK} strokeWidth="3" />
        <path d="M168 150h16v18h-16zM184 154q8 4 0 9" fill="#fff" stroke={INK} strokeWidth="2.4" />
        <path d="M92 14H276V60H176L158 78 160 60H92Z" fill="#fff" stroke={INK} strokeWidth="2.4" />
        <T x={184} y={34} size={16}>the retry loop</T>
        <T x={184} y={52} size={16}>is healthy</T>
      </>
    ),
  },
  {
    id: "galaxy-brain",
    format: "Galaxy Brain",
    alt: "Four brains glow more and more: an if statement, a rules engine, a neural network, an agent that writes the if statement.",
    art: (
      <>
        <rect width="300" height="200" fill="#fff" />
        <rect x="190" width="110" height="200" fill="#1d1740" />
        {["an if statement", "a rules engine", "a neural network", "an agent that writes"].map((t, i) => (
          <g key={t}>
            <T x={95} y={i === 3 ? 170 : 30 + i * 50} size={16}>{t}</T>
            {i === 3 && <T x={95} y={188} size={16}>the if statement</T>}
            {i > 0 && <path d={`M0 ${i * 50}H300`} stroke={INK} strokeWidth="2.4" />}
            {Array.from({ length: i * 5 }).map((_, k) => {
              const a = (k / (i * 5)) * Math.PI * 2;
              return (
                <path
                  key={k}
                  d={`M${(245 + Math.cos(a) * 17).toFixed(1)} ${(25 + i * 50 + Math.sin(a) * 14).toFixed(1)}L${(245 + Math.cos(a) * (22 + i * 7)).toFixed(1)} ${(25 + i * 50 + Math.sin(a) * (17 + i * 2)).toFixed(1)}`}
                  stroke={["", "#7fd4ff", "#ff8be0", "#fff27a"][i]}
                  strokeWidth="2"
                />
              );
            })}
            <path
              transform={`translate(245 ${25 + i * 50}) scale(${0.55 + i * 0.13})`}
              d="M-20 6C-26-4-18-16-8-15-2-22 12-20 14-12 24-10 24 6 14 9 8 16-6 16-9 11-14 13-18 11-20 6ZM-8-15Q-4-6-10 0M14-12Q6-8 8 0M-9 11Q0 8 0-2"
              fill={["#8a86a5", "#8fc7ff", "#ff9be4", "#fff7b0"][i]}
              stroke={INK}
              strokeWidth="2"
            />
          </g>
        ))}
      </>
    ),
  },
  {
    id: "daily-struggle",
    format: "Two Buttons",
    alt: "A sweating figure must choose between two buttons: deploy on Friday, or have a weekend.",
    art: (
      <>
        <rect width="300" height="200" fill="#bfe3f2" />
        <path d="M14 26H286V104H14Z" fill="#e9e9e9" stroke={INK} strokeWidth="2.6" />
        <ellipse cx="84" cy="88" rx="26" ry="10" fill="#e5332a" stroke={INK} strokeWidth="2.4" />
        <ellipse cx="216" cy="88" rx="26" ry="10" fill="#e5332a" stroke={INK} strokeWidth="2.4" />
        <T x={84} y={50} size={16}>deploy</T>
        <T x={84} y={68} size={16}>on Friday</T>
        <T x={216} y={50} size={16}>have a</T>
        <T x={216} y={68} size={16}>weekend</T>
        <Blob x={150} y={146} mood="shock" fill="#3d6fd6" s={1.1} />
        <path d="M118 128q-5 8 0 10 5-2 0-10M184 122q-5 8 0 10 5-2 0-10M190 146q-4 7 0 9 4-2 0-9" fill="#4aa8ff" stroke={INK} strokeWidth="1.6" />
      </>
    ),
  },
  {
    id: "stonks",
    format: "Stonks",
    alt: "A figure in a suit stands in front of a line that goes up. The label is tokens.",
    art: (
      <>
        <rect width="300" height="200" fill="#17306b" />
        {[40, 80, 120, 160].map((y) => (
          <path key={y} d={`M0 ${y}H300`} stroke="#fff" strokeOpacity=".18" />
        ))}
        <path d="M100 176L140 138 166 152 206 92 228 106 276 30M252 36l25-8 4 27" fill="none" stroke="#ff8a1f" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" />
        <Blob x={66} y={106} s={1.7} mood="flat" fill="#24262e" look={1} />
        <path d="M66 146l-6 12 6 26 6-26z" fill="#e5332a" stroke={INK} strokeWidth="2" />
        <T x={196} y={186} size={34} fill="#fff">tokenz</T>
      </>
    ),
  },
  {
    id: "distracted-boyfriend",
    format: "Distracted Boyfriend",
    alt: "“Me” looks back at “a new framework” while “the one in production” looks shocked.",
    art: (
      <>
        <rect width="300" height="200" fill="#d9e8c6" />
        <path d="M0 150H300V200H0Z" fill="#c9bfae" />
        <Blob x={62} y={88} s={1.35} fill="#e5332a" mood="happy" look={-1} />
        <Blob x={158} y={84} s={1.35} fill="#4d86e0" mood="smug" look={-1} />
        <Blob x={244} y={90} s={1.35} fill="#8fd0ea" mood="shock" look={-1} />
        <T x={62} y={176} size={15}>a new</T>
        <T x={62} y={192} size={15}>framework</T>
        <T x={158} y={184} size={17}>me</T>
        <T x={244} y={176} size={15}>the one in</T>
        <T x={244} y={192} size={15}>production</T>
      </>
    ),
  },
  {
    id: "spider-man-pointing-at-spider-man",
    format: "Two Identical Figures Pointing",
    alt: "Two identical agents point at each other. Each one says: you had the context.",
    art: (
      <>
        <rect width="300" height="200" fill="#f3d9c9" />
        <path d="M0 160H300V200H0Z" fill="#b9a99a" />
        <Blob x={72} y={104} s={1.4} fill="#e5332a" mood="shock" look={1} />
        <Blob x={228} y={104} s={1.4} fill="#e5332a" mood="shock" look={-1} />
        <path d="M98 146L138 122M202 146L162 122" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        <T x={150} y={30} size={18}>“you had the context”</T>
        <T x={72} y={194} size={15}>planner</T>
        <T x={228} y={194} size={15}>executor</T>
      </>
    ),
  },
  {
    id: "wait-its-all-ohio-always-has-been",
    format: "Always Has Been",
    alt: "Two astronauts look at Earth. One says: wait, it’s all YAML? The other says: always has been.",
    art: (
      <>
        <rect width="300" height="200" fill="#0b0d1c" />
        {[[20, 90], [60, 24], [120, 60], [180, 20], [280, 70], [240, 110], [140, 150]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="1.5" fill="#fff" />
        ))}
        <circle cx="36" cy="180" r="62" fill="#3b8be0" stroke={INK} strokeWidth="2" />
        <path d="M10 146q20-12 34 4 6 16-12 20-24 0-22-24" fill="#5ca636" />
        <T x={42} y={186} size={18} fill="#fff">YAML</T>
        <circle cx="146" cy="104" r="33" fill="#dfe5ee" />
        <Blob x={146} y={106} s={1} fill="#dfe5ee" mood="shock" look={-1} />
        <circle cx="242" cy="94" r="37" fill="#dfe5ee" />
        <Blob x={242} y={96} s={1.15} fill="#dfe5ee" mood="flat" look={-1} />
        <T x={132} y={50} size={16} fill="#fff">wait, it’s all YAML?</T>
        <T x={222} y={184} size={16} fill="#fff">always has been</T>
      </>
    ),
  },
  {
    id: "iceberg-tiers-parodies",
    format: "Iceberg",
    alt: "An iceberg. The demo is above the water. Session state, retries, auth and tool timeouts are below.",
    art: (
      <>
        <rect width="300" height="62" fill="#cfeaf7" />
        <rect y="62" width="300" height="138" fill="#1b5f9e" />
        <path d="M112 62L136 18 158 30 176 14 200 62Z" fill="#fff" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M76 62H232L252 104 214 160 160 194 98 152 58 100Z" fill="#a9d8f0" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <T x={156} y={54} size={16}>the demo</T>
        <T x={154} y={88} size={16}>session state</T>
        <T x={154} y={110} size={16}>retries · auth</T>
        <T x={154} y={132} size={16}>tool timeouts</T>
        <T x={156} y={156} size={16}>YAML (again)</T>
      </>
    ),
  },
];

export function MemeArt({ meme }: { meme: Meme }) {
  return (
    <svg viewBox="0 0 300 200" role="img" aria-label={meme.alt} className="meme-art">
      {meme.art}
    </svg>
  );
}
