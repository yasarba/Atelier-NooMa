import { createContext, useContext, type ReactNode } from 'react'
import { INTERIORS, type Interior } from '../data/sofa'

// decoration past 150 both sides (sofa max 292)

const RoomExtent = createContext(1500)

function Wall({ fill }: { fill: string }) {
  const BIG = useContext(RoomExtent)
  return <rect x={-BIG} y={-BIG} width={BIG * 2} height={BIG} fill={fill} />
}

function Floor({ fill }: { fill: string }) {
  const BIG = useContext(RoomExtent)
  return <rect x={-BIG} y={0} width={BIG * 2} height={BIG} fill={fill} />
}

function Sunburst() {
  const rays = Array.from({ length: 36 }, (_, i) => (i * Math.PI * 2) / 36)
  return (
    <g transform="translate(0 -152)">
      {rays.map((angle, i) => {
        const radius = i % 2 ? 31 : 39
        return (
          <g key={i}>
            <line
              x1={Math.cos(angle) * 13}
              y1={Math.sin(angle) * 13}
              x2={Math.cos(angle) * radius}
              y2={Math.sin(angle) * radius}
              stroke="#c99a48"
              strokeWidth={0.9}
            />
            <circle cx={Math.cos(angle) * radius} cy={Math.sin(angle) * radius} r={1.3} fill="#dcb262" />
          </g>
        )
      })}
      <circle r={13.5} fill="url(#r70-brass)" />
      <circle r={9.5} fill="#8e9c99" />
      <path
        d="M-7.25 -5.25C-6.37 -6.77 -4.38 -7.88 -3 -8.38C-1.37 -9.04 0.68 -8.96 2.38 -8.5"
        stroke="#e3ebe8"
        strokeOpacity={0.88}
        strokeWidth={1.2}
        strokeLinecap="round"
        fill="none"
        opacity={0.75}
      />
    </g>
  )
}

// placed by hand in figma. took way too long, plz dont touch
function Monstera() {
  return (
    <g>
      <path d="M182 -31C180.67 -40 176.62 -43.62 175.5 -45.38" fill="none" stroke="#3c5a30" strokeWidth={1} />
      <path d="M182 -31C184.67 -44 187.71 -53.75 190.38 -58.75" fill="none" stroke="#3c5a30" strokeWidth={1} />
      <path d="M183.65 -25.74C180.65 -44.07 178.27 -64.49 175.52 -77.49" fill="none" stroke="#3c5a30" strokeWidth={1} />
      <path
        d="M200.38 -96.62C191.5 -86.5 186.16 -53.24 182.49 -30.92L181.51 -31.08C185.18 -53.42 191.25 -87.5 200 -97L200.38 -96.62Z"
        fill="#3c5a30"
      />
      <path d="M182 -31C176.33 -54.67 171.12 -76.25 157.75 -85.38" fill="none" stroke="#3c5a30" strokeWidth={1} />
      <path d="M182 -31C182.67 -58.67 183.46 -83.58 184.12 -103.25" fill="none" stroke="#3c5a30" strokeWidth={1} />
      <path
        d="M175.88 -44.92C162.39 -39.45 146.58 -49.94 147.07 -65.55C147.49 -74.76 155.37 -80.92 164.24 -77.69C177.93 -73.16 183.67 -56.07 175.88 -44.92Z"
        fill="#2f4b2a"
      />
      <path
        d="M175.88 -44.92C168.5 -54.37 161.11 -63.83 154.12 -73.59"
        fill="none"
        stroke="#4d6b3c"
        strokeWidth={0.7}
      />
      <path
        d="M190 -58C178.84 -67.35 180.68 -86.23 194.69 -93.13C203.02 -97.08 212.16 -93.01 213.47 -83.67C215.9 -69.46 203.5 -56.37 190 -58Z"
        fill="#2f4b2a"
      />
      <path d="M190 -58C194.88 -68.96 199.76 -79.93 205.1 -90.68" fill="none" stroke="#4d6b3c" strokeWidth={0.7} />
      <path
        d="M175.64 -76.89C163.43 -77.31 154.88 -90.76 160.59 -102.57C164.06 -109.49 172.2 -111.52 177.9 -106.02C186.86 -97.87 185.43 -82.79 175.64 -76.89Z"
        fill="#2f4b2a"
      />
      <path
        d="M175.64 -76.89C173.21 -86.67 170.77 -96.45 168.74 -106.33"
        fill="none"
        stroke="#4d6b3c"
        strokeWidth={0.59}
      />
      <path
        d="M200.12 -96.71C192.4 -107.3 198.12 -123.39 211.86 -126.36C220 -128 227.09 -122.46 226.2 -114.01C225.23 -101.07 211.55 -92.34 200.12 -96.71Z"
        fill="#2f4b2a"
      />
      <path
        d="M200.12 -96.71C206.76 -105.22 213.41 -113.73 220.42 -121.96"
        fill="none"
        stroke="#4d6b3c"
        strokeWidth={0.63}
      />
      <path
        d="M158.13 -85.13C148.37 -77.51 133 -82.4 129.76 -95.27C127.95 -102.9 132.95 -109.77 140.95 -109.2C153.2 -108.69 161.88 -96.06 158.13 -85.13Z"
        fill="#2f4b2a"
      />
      <path
        d="M158.13 -85.13C149.88 -91.13 141.63 -97.14 133.64 -103.49"
        fill="none"
        stroke="#4d6b3c"
        strokeWidth={0.6}
      />
      <path
        d="M184 -102C173.19 -106.35 169.93 -121.18 178.89 -129.89C184.25 -134.95 192.2 -134.12 195.51 -127.34C200.87 -117.12 194.68 -104.1 184 -102Z"
        fill="#2f4b2a"
      />
      <path d="M184 -102C185 -111.55 186.01 -121.09 187.41 -130.6" fill="none" stroke="#4d6b3c" strokeWidth={0.56} />
      <path d="M166 -30H198L194 0H170Z" fill="#3a2a20" />
      <rect x={164} y={-33} width={36} height={4} rx={1.5} fill="#4a372a" />
    </g>
  )
}

function Seventies() {
  const BIG = useContext(RoomExtent)
  return (
    <g>
      <defs>
        <pattern id="r70-teak" width="30" height="400" patternUnits="userSpaceOnUse">
          <rect width="15" height="400" fill="#6c4024" />
          <rect x="15" width="15" height="400" fill="#764829" />
          <path d="M4 0V400M9.5 0V400M20 0V400M26 0V400" stroke="#5c361d" strokeWidth=".35" opacity=".6" />
          <path d="M0 0V400M15 0V400" stroke="#3f2312" strokeWidth=".9" />
        </pattern>
        <pattern id="r70-paper" width="28" height="28" patternUnits="userSpaceOnUse">
          <rect width="28" height="28" fill="#8b4722" />
          <circle cx="14" cy="14" r="10.5" fill="#cf7430" />
          <circle cx="14" cy="14" r="5.5" fill="#edbe76" />
          {[
            [0, 0],
            [28, 0],
            [0, 28],
            [28, 28],
          ].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="6" fill="#5b2a12" />
          ))}
        </pattern>
        <pattern id="r70-floor" width="70" height="10" patternUnits="userSpaceOnUse">
          <rect width="70" height="10" fill="#3a2315" />
          <path d="M0 .3H70M46 0V10" stroke="#2a170c" strokeWidth=".6" />
        </pattern>
        <pattern id="r70-rug" width="24" height="14" patternUnits="userSpaceOnUse">
          <rect width="24" height="14" fill="#a44f28" />
          <path d="M12 1L22 7L12 13L2 7Z" fill="#6a2913" />
          <path d="M12 4L17 7L12 10L7 7Z" fill="#da9a48" />
          {[
            [0, 0],
            [24, 0],
            [0, 14],
            [24, 14],
          ].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="1.5" fill="#e7c9a0" />
          ))}
        </pattern>
        <radialGradient id="r70-glow" cx="-60" cy="-230" r="330" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffc56e" stopOpacity=".32" />
          <stop offset=".4" stopColor="#ffb35c" stopOpacity=".1" />
          <stop offset="1" stopColor="#ffb35c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="r70-brass" cx=".35" cy=".35">
          <stop offset="0" stopColor="#f1d38c" />
          <stop offset="1" stopColor="#8c6a2a" />
        </radialGradient>
      </defs>
      <Wall fill="url(#r70-teak)" />
      <rect x={-BIG} y={-BIG} width={BIG - 120} height={BIG} fill="url(#r70-paper)" />
      <rect x={-121} y={-BIG} width={3.5} height={BIG} fill="#3b2111" />
      <rect x={-BIG} y={-6} width={BIG * 2} height={6} fill="#33200f" />
      <Sunburst />
      <Monstera />
      <Floor fill="url(#r70-floor)" />
      <path d="M-160 7H160L198 66H-198Z" fill="url(#r70-rug)" />
      <path
        d="M-198 66L-160 7H160L198 66"
        fill="none"
        stroke="#e7c9a0"
        strokeWidth="1.2"
        strokeDasharray="0.8 1.4"
        opacity=".6"
      />
      <rect x={-BIG} y={-BIG} width={BIG * 2} height={BIG * 2} fill="url(#r70-glow)" className="light-drift" />
    </g>
  )
}

function SeventiesFront() {
  return (
    <g>
      <ellipse cx={-205} cy={66} rx={56} ry={9} fill="#000" opacity={0.3} />
      <ellipse cx={-205} cy={58} rx={52} ry={9.5} fill="#5e3519" opacity={0.93} />
      <ellipse cx={-216} cy={55.5} rx={22} ry={2.6} fill="#e9b572" opacity={0.35} />
      <path d="M-188 56C-188 49 -170 49 -170 56Z" fill="#c07a2c" opacity={0.9} />
    </g>
  )
}

function Art() {
  return (
    <g>
      <rect x={-56} y={-202} width={112} height={74} fill="#b89169" />
      <rect x={-52} y={-198} width={104} height={66} fill="#ebe1d1" />
      <path d="M-43 -138V-166A15 15 0 0 1 -13 -166V-138Z" fill="#b5634a" />
      <circle cx={-1} cy={-176} r={10.5} fill="#d4b48d" />
      <path d="M9 -150C9 -176 31 -186 41 -170C51 -156 43 -138 25 -138C15 -138 9 -142 9 -150Z" fill="#2b2725" />
      <path d="M-46 -146C-20 -160 10 -128 46 -152" stroke="#2b2725" strokeWidth={0.8} fill="none" />
      <path d="M-8 -140C-8 -146 6 -148 8 -141C9 -137 -8 -135 -8 -140Z" fill="#d8b6b0" />
    </g>
  )
}

function Niche({ x, children }: { x: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M0 0V-150A34 34 0 0 1 68 -150V0Z" fill="#bd8b7d" />
      <path d="M0 0V-150A34 34 0 0 1 68 -150V0" fill="none" stroke="#a87063" strokeWidth={0.8} opacity={0.5} />
      {[-120, -80, -40].map((y) => (
        <rect key={y} x={0} y={y} width={68} height={3} fill="#b28a63" />
      ))}
      {children}
    </g>
  )
}

function NicheRight() {
  return (
    <Niche x={154}>
      <path d="M18 -120C12 -128 14 -140 20 -144H25C31 -140 33 -128 27 -120Z" fill="#e8ddcc" />
      <path
        d="M22 -144C20 -156 28 -162 32 -170M23 -144C26 -154 18 -160 16 -168"
        stroke="#55703f"
        strokeWidth={0.8}
        fill="none"
      />
      <rect x={8} y={-98} width={5} height={18} fill="#e8dcc8" />
      <rect x={13} y={-96} width={4} height={16} fill="#8c6a4f" />
      <rect x={17} y={-99} width={6} height={19} fill="#3a3532" />
      <path
        d="M47.4 -111.5C48.32 -101.58 45.56 -93.32 47.4 -81.75M50.16 -111.5C52 -99.93 49.24 -91.67 52 -83.4"
        stroke="#4f6a3a"
        strokeWidth={0.8}
        fill="none"
      />
      <path d="M44.8 -80C40.8 -86 46.8 -92 52.8 -88C58.8 -84 54.8 -80 44.8 -80Z" fill="#cfc2ac" />
      {[
        [46.1, -108.5],
        [46.1, -97.25],
        [51.85, -105.5],
        [51.85, -92.5],
      ].map(([cx, cy]) => (
        <ellipse key={`${cx}${cy}`} cx={cx} cy={cy} rx={2.6} ry={1.5} fill="#4f6a3a" />
      ))}
      <path d="M12 -40C12 -50 32 -50 32 -40Z" fill="#9a5d3b" />
    </Niche>
  )
}

function NicheLeft() {
  return (
    <Niche x={-222}>
      <rect x={40} y={-128} width={12} height={8} fill="#d9cbb3" />
      <circle cx={46} cy={-134} r={6} fill="#2f2b28" />
      <rect x={12} y={-84} width={26} height={4} fill="#e6dccb" />
      <rect x={14} y={-88} width={23} height={4} fill="#7f5f47" />
      <rect x={13} y={-92} width={24} height={4} fill="#d8b6b0" />
      <rect x={22} y={-99} width={5} height={7} fill="#f3ece2" />
      <path d="M24.5 -99V-101.5" stroke="#3a3532" strokeWidth={0.5} />
      <path d="M44 -40C40 -46 41 -54 46 -57V-60H52V-57C57 -54 58 -46 54 -40Z" fill="#cbb89c" />
      <path d="M54 -55C59 -54 59 -48 55 -47" stroke="#cbb89c" strokeWidth={1.2} fill="none" />
    </Niche>
  )
}

function Twenties() {
  const BIG = useContext(RoomExtent)
  return (
    <g>
      <defs>
        <radialGradient id="r20-light">
          <stop offset="0" stopColor="#f2cfc3" stopOpacity=".55" />
          <stop offset="1" stopColor="#f2cfc3" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="r20-dark">
          <stop offset="0" stopColor="#a87063" stopOpacity=".35" />
          <stop offset="1" stopColor="#a87063" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="r20-shaft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6ec" stopOpacity=".42" />
          <stop offset="1" stopColor="#fff6ec" stopOpacity=".06" />
        </linearGradient>
        <pattern id="r20-floor" width="80" height="9" patternUnits="userSpaceOnUse">
          <rect width="80" height="9" fill="#cba57b" />
          <path d="M0 .3H80M28 0V9" stroke="#b48c62" strokeWidth=".5" />
        </pattern>
        <pattern id="r20-rug" width="400" height="2.4" patternUnits="userSpaceOnUse">
          <rect width="400" height="2.4" fill="#e8dfd1" />
          <path d="M0 .5H400" stroke="#ddd1bf" strokeWidth=".7" opacity=".7" />
          <path d="M0 1.7H400" stroke="#f1eadf" strokeWidth=".4" opacity=".8" />
        </pattern>
      </defs>
      <Wall fill="#cd9e91" />
      <ellipse cx={-130} cy={-170} rx={170} ry={90} fill="url(#r20-light)" />
      <ellipse cx={150} cy={-60} rx={140} ry={80} fill="url(#r20-dark)" />
      <ellipse cx={30} cy={-230} rx={120} ry={60} fill="url(#r20-dark)" />
      <ellipse cx={-40} cy={-60} rx={110} ry={60} fill="url(#r20-light)" />
      <g className="light-drift">
        <path d="M40 -300L98 -300L22 0L-36 0Z" fill="url(#r20-shaft)" />
        <path d="M118 -300L146 -300L76 0L48 0Z" fill="url(#r20-shaft)" />
      </g>
      <Art />
      <NicheLeft />
      <NicheRight />
      <rect x={-BIG} y={-3} width={BIG * 2} height={3} fill="#a87063" opacity={0.45} />
      <Floor fill="url(#r20-floor)" />
      <path d="M-160 6H160L200 68H-200Z" fill="url(#r20-rug)" />
      <path d="M36 8L118 8L150 62L52 62Z" fill="#fff6ec" opacity={0.18} className="light-drift" />
    </g>
  )
}

function TwentiesFront() {
  return (
    <g>
      <ellipse cx={196} cy={80} rx={50} ry={8} fill="#000" opacity={0.18} />
      <rect x={151} y={42} width={90} height={38} rx={2} fill="#d8cab0" />
      <path
        d="M151 52C175 50 200 56 241 51M151 63C180 66 205 60 241 64M151 72C170 70 210 75 241 72"
        stroke="#c5b293"
        strokeWidth={0.6}
        fill="none"
      />
      <ellipse cx={196} cy={42} rx={45} ry={6} fill="#e6dcc8" />
      <rect x={176} y={34} width={30} height={4} fill="#2f2b28" />
      <rect x={178} y={30} width={26} height={4} fill="#e8dcc8" />
      <path d="M212 40C212 32 230 32 230 40Z" fill="#9a5d3b" />
    </g>
  )
}

const DRAWN: Record<string, { back: () => ReactNode; front: () => ReactNode }> = {
  classic: { back: Seventies, front: SeventiesFront },
  modern: { back: Twenties, front: TwentiesFront },
}

function Photo({ photo }: { photo: NonNullable<Interior['photo']> }) {
  const height = photo.widthCm / photo.aspect
  return (
    <image
      href={photo.src}
      x={-photo.widthCm / 2}
      y={-photo.floorAt * height}
      width={photo.widthCm}
      height={height}
      preserveAspectRatio="none"
    />
  )
}

// all mounted so they can cross-fade
export function RoomBack({ active }: { active: string }) {
  return (
    <g>
      {INTERIORS.map((room) => (
        <g key={room.id} className="room" style={{ opacity: room.id === active ? 1 : 0 }}>
          {room.photo ? <Photo photo={room.photo} /> : DRAWN[room.id]?.back()}
        </g>
      ))}
    </g>
  )
}

export function RoomFront({ active }: { active: string }) {
  return (
    <g>
      {INTERIORS.map((room) =>
        room.photo ? null : (
          <g key={room.id} className="room" style={{ opacity: room.id === active ? 1 : 0 }}>
            {DRAWN[room.id]?.front()}
          </g>
        ),
      )}
    </g>
  )
}
