import type { ReactNode } from 'react'
import type { TruckShape } from './catalog'
import { oval, type Point } from './geometry'
import { Axle, BLACK, Cab, FRAME, Fender, Frame, ReflectiveTape, Ribs, Rigid, SideGuard, STEEL, Tail, Tractor, TrailerBase } from './parts'
import { Box, Drum, Panel, Side, Solid, Tube } from './shapes'
import './trucks.css'

/* ---------- baús ---------- */

type VanProps = { x: number; z: number; l: number; h: number; w?: number }

/** Baú de alumínio: chapas rebitadas, faixa da frota na lateral e portas atrás. */
function Van({ x, z, l, h, w = 16 }: VanProps) {
  const end = x + l
  const stripe = (from: number, width: number) =>
    `M${end - from} ${z + 1.6}L${end - from + 6} ${z + h - 1.2}H${end - from + 6 + width}L${end - from + width} ${z + 1.6}Z`

  const side = (
    <>
      <Ribs from={x + 3.4} to={end - 1} z={z + 1.6} h={h - 2.8} step={3.4} />
      <path d={stripe(15, 5)} fill="var(--cab)" />
      <path d={stripe(17.4, 1.2)} fill="var(--cab)" opacity={0.55} />
      <path d={`M${x} ${z + h - 0.6}H${end}M${x} ${z + 0.8}H${end}`} stroke="#9fa8af" strokeWidth={1.4} />
      <path d={`M${x + 0.4} ${z}V${z + h}M${end - 0.4} ${z}V${z + h}`} stroke="#b9c1c7" strokeWidth={0.8} />
      <ReflectiveTape from={x + 1} to={end - 1} z={z + 0.8} />
    </>
  )
  const doors = (
    <>
      <rect x={0.4} y={0.4} width={h - 0.8} height={w - 0.8} fill="none" stroke="#9fa8af" strokeWidth={0.8} />
      <path d={`M0.8 ${w / 2}H${h - 0.8}`} stroke="#3a4046" strokeWidth={0.35} />
      {[0.22, 0.4, 0.6, 0.78].map((v) => (
        <path key={v} d={`M1 ${w * v}H${h - 1}`} stroke="#7e878f" strokeWidth={0.45} />
      ))}
      {[0.3, 0.52, 0.7].map((v) => (
        <rect key={v} x={h * 0.36} y={w * v - 0.8} width={0.7} height={1.6} rx={0.2} fill="#5d656d" />
      ))}
    </>
  )

  return (
    <Solid
      profile={[[x, z], [x, z + h], [end, z + h], [end, z]]}
      w={w}
      c="var(--cargo)"
      side={side}
      panels={{ 0: { art: doors }, 1: { art: <Ribs from={3.4} to={l - 1} z={0} h={w} step={3.4} opacity={0.12} /> } }}
    />
  )
}

/** Aparelho de refrigeração na frente do baú. */
function Cooler({ x, z }: { x: number; z: number }) {
  return (
    <Solid
      profile={[[x, z], [x, z + 4.6], [x + 1.6, z + 4.6], [x + 2.4, z + 3.6], [x + 2.4, z]]}
      w={10}
      c="#e3e7ea"
      panels={{ 3: { art: <Ribs from={0.6} to={3.2} z={1.4} h={7.2} step={0.7} width={0.35} opacity={0.6} /> } }}
    />
  )
}

function BoxTruck() {
  return (
    <Rigid rear={-23} axles={[-18.4, -11]}>
      <Fender from={-21} to={-8.2} />
      <Van x={-23} z={8} l={31} h={17.4} />
      <Cooler x={8} z={20} />
    </Rigid>
  )
}

function SemiTrailer() {
  return (
    <>
      <Tractor />
      <TrailerBase rear={-42} front={12} />
      <Van x={-42} z={8.4} l={66} h={17.6} />
    </>
  )
}

function CityTruck() {
  return (
    <>
      <Axle x={10.4} r={2.8} half={7} />
      <Axle x={-11.4} r={2.8} half={7} dual />
      <Frame from={-17} to={16} />
      <Tail x={-18} w={14} />
      <Cab rear={5.4} front={17} top={16.4} w={13.8} wheel={10.4} wheelRadius={2.8} />
      <Van x={-18} z={7} l={22.4} h={14.4} w={14.6} />
    </>
  )
}

/* ---------- contêiner ---------- */

function Container() {
  const [x, z, l, h] = [-41, 9, 64, 16.4]
  const paint = '#b1492f'
  const posts = [x + 0.7, x + l - 0.7]
  const doors = (
    <>
      <path d={`M0 8H${h}`} stroke="#000" strokeOpacity={0.5} strokeWidth={0.4} />
      {[2.6, 5.6, 10.4, 13.4].map((v) => (
        <path key={v} d={`M0.8 ${v}H${h - 0.8}`} stroke="#d9dee2" strokeWidth={0.45} />
      ))}
      <rect x={0.4} y={0.4} width={h - 0.8} height={15.2} fill="none" stroke="#7d2f1c" strokeWidth={0.8} />
    </>
  )
  return (
    <>
      <Tractor />
      <TrailerBase rear={-42} front={22} />
      <Box x={-42} z={7} l={66} w={14} h={2} c={FRAME} />
      <Solid
        profile={[[x, z], [x, z + h], [x + l, z + h], [x + l, z]]}
        w={16}
        c={paint}
        side={
          <>
            <Ribs from={x + 2.2} to={x + l - 1.6} z={z + 1} h={h - 2} step={2} width={0.75} opacity={0.3} />
            <Ribs from={x + 2.9} to={x + l - 1.6} z={z + 1} h={h - 2} step={2} width={0.3} color="#fff" opacity={0.18} />
            <path d={posts.map((p) => `M${p} ${z}v${h}`).join('')} stroke="#7d2f1c" strokeWidth={1.4} />
            <path d={`M${x} ${z + 0.5}h${l}M${x} ${z + h - 0.5}h${l}`} stroke="#8a3621" strokeWidth={1} />
            <rect x={x + l - 17} y={z + 9.4} width={12} height={4} fill="#f1ece6" opacity={0.92} />
            <path d={`M${x + l - 15.8} ${z + 12}h9.6M${x + l - 15.8} ${z + 10.7}h6`} stroke={paint} strokeWidth={0.7} />
          </>
        }
        panels={{
          0: { art: doors },
          1: { art: <Ribs from={1.6} to={l - 1} z={0.8} h={14.4} step={2} width={0.7} opacity={0.2} /> },
        }}
      />
    </>
  )
}

/* ---------- lona, usada no graneleiro e na carroceria de madeira ---------- */

type TarpProps = { x: number; l: number; z: number; w: number; h: number; c: string }

/** Lona esticada sobre a carga, com as cordas. */
function Tarp({ x, l, z, w, h, c }: TarpProps) {
  const half = w / 2
  const arch: Point[] = [
    [-half, z],
    [-half, z + h * 0.35],
    [-half * 0.62, z + h * 0.82],
    [0, z + h],
    [half * 0.62, z + h * 0.82],
    [half, z + h * 0.35],
    [half, z],
  ]
  return (
    <Tube
      section={arch}
      x={x}
      l={l}
      c={c}
      closed={false}
      cap={c}
      art={(_, size) => <Ribs from={2.6} to={l - 1} z={0} h={size} step={5.2} width={0.35} opacity={0.4} />}
    />
  )
}

/* ---------- bitrem ---------- */

const TARP_BLUE = '#2f5d86'

/** Caçamba graneleira: chapa embaixo, grade em cima e lona por cima de tudo. */
function GrainBody({ x, l }: { x: number; l: number }) {
  const [z, h] = [8.4, 13]
  return (
    <>
      <Solid
        profile={[[x, z], [x, z + h], [x + l, z + h], [x + l, z]]}
        w={16}
        c="#c8ced3"
        side={
          <>
            <rect x={x} y={z + 7} width={l} height={h - 7} fill="#a9b1b8" />
            <path d={`M${x} ${z + 9}h${l}M${x} ${z + 11}h${l}`} stroke="#5d656d" strokeWidth={0.4} />
            <path d={`M${x} ${z + 3.6}h${l}`} stroke="var(--cab)" strokeWidth={2.2} />
            <Ribs from={x + 0.4} to={x + l} z={z} h={h} step={(l - 0.8) / 6} width={0.8} color="#6c757d" opacity={1} />
            <ReflectiveTape from={x + 0.8} to={x + l - 0.8} z={z + 0.7} />
          </>
        }
        panels={{
          0: { art: <Ribs from={3} to={h - 1} z={0.6} h={14.8} step={2.4} width={0.4} opacity={0.3} /> },
          1: { c: TARP_BLUE },
        }}
      />
      <Tarp x={x} l={l} z={z + h - 0.2} w={16} h={3.6} c={TARP_BLUE} />
    </>
  )
}

function RoadTrain() {
  return (
    <>
      <Tractor />
      {[-39.4, -32, -9, -1.6].map((x) => (
        <Axle key={x} x={x} dual />
      ))}
      <Frame from={-43.5} to={12} />
      <SideGuard from={-26} to={-14.5} />
      <Tail x={-44} />
      <GrainBody x={-44} l={33} />
      <GrainBody x={-9.4} l={33} />
    </>
  )
}

/* ---------- cegonha ---------- */

const CAR_COLORS = { red: '#b3282d', white: '#e8ebed', blue: '#2a5fa8', silver: '#a9b1b8', black: '#2c3035' }

/** Carro de passeio visto de lado, com vidros e rodas. */
function Car({ x, z, c }: { x: number; z: number; c: string }) {
  const p = (dx: number, dz: number): Point => [x + dx, z + dz]
  const profile = [p(0, 1.2), p(0.2, 3.6), p(1.4, 4.1), p(4.6, 6.3), p(9.6, 6.4), p(13, 4.2), p(17.6, 3.5), p(18.6, 2.6), p(18.6, 1.2)]
  const wheels = [3.9, 14.6]
  const glass = '#1f2a33'
  return (
    <Solid
      profile={profile}
      path={`M${profile.map((q) => q.join(' ')).join('L')}V${z + 0.4}H${x}Z`}
      w={10.6}
      c={c}
      side={
        <>
          <path d={`M${x + 2.9} ${z + 4.1}L${x + 5} ${z + 5.7}H${x + 9.3}L${x + 11.8} ${z + 4.1}Z`} fill={glass} />
          <path d={`M${x + 7.4} ${z + 1.2}V${z + 5.9}M${x + 3.6} ${z + 3.9}V${z + 2.6}M${x + 11.7} ${z + 4}V${z + 1.2}`} stroke="#000" strokeOpacity={0.4} strokeWidth={0.25} />
          {wheels.map((wheel) => (
            <g key={wheel}>
              <circle cx={x + wheel} cy={z + 1.6} r={1.9} fill={BLACK} />
              <circle cx={x + wheel} cy={z + 1.6} r={1.05} fill="#c3c9ce" />
            </g>
          ))}
        </>
      }
      panels={{
        0: { art: <path d="M1 0.4V2.6M1 8V10.2" stroke="#d33a36" strokeWidth={1} /> },
        2: { c: glass },
        4: { c: glass },
        6: { art: <path d="M0.6 0.5V2.6M0.6 8V10.1" stroke="#f4f6f7" strokeWidth={0.8} /> },
      }}
    />
  )
}

function CarCarrier() {
  const deck = '#8f989f'
  const posts = [-43.4, -23.6, -3.4, 17]
  return (
    <>
      <Tractor high={false} />
      <TrailerBase rear={-44} front={12} />
      <Box x={-44} z={7.6} l={67} w={15.4} h={1.2} c={deck} />
      <Box x={-44} z={20.2} l={84} w={15.4} h={0.9} c={deck} />
      {[-7.8, 7.8].map((y) => (
        <Side
          key={y}
          y={y}
          box={[-44, 7, 84, 16]}
          path={`${posts.map((x) => `M${x} 8h1.4v13h-1.4z`).join('')}M-43 9l19.6 11h-1.6l-19-10.6zM-23 20l19.6 -11h1.6l-19.6 11zM-44 20.2h84v1h-84zM-44 7.6h67v1.2h-67zM-44 22h84v0.5h-84z`}
          c="#c9302f"
        />
      ))}
      <Car x={-42.6} z={8.8} c={CAR_COLORS.red} />
      <Car x={-21.8} z={8.8} c={CAR_COLORS.white} />
      <Car x={-1.4} z={8.8} c={CAR_COLORS.blue} />
      <Car x={-43} z={21.1} c={CAR_COLORS.white} />
      <Car x={-22.4} z={21.1} c={CAR_COLORS.silver} />
      <Car x={-1.8} z={21.1} c={CAR_COLORS.red} />
      <Car x={19.4} z={21.1} c={CAR_COLORS.black} />
    </>
  )
}

/* ---------- tanque ---------- */

function Tanker() {
  const [x, l] = [-25, 32.6]
  const straps = [4, 12.2, 20.4, 28.6]
  return (
    <Rigid rear={-25} axles={[-20, -12.6]}>
      <Fender from={-22.6} to={-9.8} />
      <Box x={-24} z={6.8} l={30} w={9} h={3} c={FRAME} />
      <Tube
        section={oval(0, 16.4, 7.9, 7.2, 16)}
        x={x}
        l={l}
        c="#d5dbe0"
        cap="#c3cad0"
        capArt={
          <>
            <ellipse cx={16.4} cy={0} rx={5.6} ry={6.2} fill="none" stroke="#000" strokeOpacity={0.18} strokeWidth={0.5} />
            <path d="M10 -5.6V-3.4M10 5.6V3.4" stroke="#c9302f" strokeWidth={1} />
          </>
        }
        art={(_, size) => (
          <>
            {straps.map((u) => (
              <rect key={u} x={u} width={0.7} height={size} fill="#929ba3" />
            ))}
            <rect x={14.2} width={4.4} height={size} fill="var(--cab)" />
          </>
        )}
      />
      {/* passarela, bocas de carga e escada */}
      <Box x={-22} z={23.4} l={26} w={3.6} h={0.5} c="#5d656d" />
      {[-17, -9, -1].map((mouth) => (
        <Tube key={mouth} section={oval(0, 24.4, 1.5, 0.9, 6)} x={mouth - 1.3} l={2.6} c={STEEL} cap="#8d969e" />
      ))}
      {/* painel de segurança e losango de produto perigoso */}
      {[-8.05, 8.05].map((y) => (
        <Side key={y} y={y} box={[-22, 13, 26, 6]} path="M-20.6 14.4h4.6v3.6h-4.6zM-1.6 13.4l2.6 2.6l-2.6 2.6l-2.6 -2.6z" c="#f08a1d">
          <path d="M-20.6 16.2h4.6" stroke={BLACK} strokeWidth={0.3} />
          <path d="M-1.6 13.4l2.6 2.6l-2.6 2.6l-2.6 -2.6z" fill="#c9302f" stroke="#fff" strokeWidth={0.3} />
        </Side>
      ))}
    </Rigid>
  )
}

/* ---------- basculante ---------- */

function DumpTruck() {
  const steel = '#9aa3ab'
  const bucket: Point[] = [[-24, 8.4], [-26, 11], [-25.4, 20], [7.4, 20], [6.6, 8.4]]
  const load: Point[] = [[-24.6, 19], [-20, 20.6], [-14, 23.4], [-9, 24.2], [-3, 23], [3, 20.8], [6.6, 19]]
  return (
    <Rigid rear={-24} axles={[-19, -11.6]}>
      <Fender from={-21.6} to={-8.8} />
      <Box x={-23} z={6.8} l={29} w={9} h={1.6} c={FRAME} />
      <Solid
        profile={bucket}
        w={16}
        c={steel}
        side={
          <>
            <Ribs from={-21} to={5} z={9} h={10.4} step={4.3} width={1.1} color="#6c757d" opacity={0.9} />
            <Ribs from={-20.3} to={5} z={9} h={10.4} step={4.3} width={0.35} color="#fff" opacity={0.35} />
            <path d="M-26 19.4H7.4" stroke="#6c757d" strokeWidth={1.2} />
            <path d="M-24.4 8.9H6.8" stroke="#6c757d" strokeWidth={1} />
            <ReflectiveTape from={-23} to={6} z={9} />
          </>
        }
        panels={{ 1: { art: <Ribs from={1.6} to={8} z={0.6} h={14.8} step={2.2} width={0.6} opacity={0.3} /> }, 2: { c: '#4b3a2a' } }}
      />
      {/* terra na caçamba */}
      <Solid
        profile={load}
        w={14.6}
        c="#7a5a3c"
        side={<path d="M-18 21l1.4 0.5M-11 22.6l1.6 -0.4M-4 21.6l1.2 0.6M-14 20.6l1 0.4M1 20.4l0.8 0.2" stroke="#4b3622" strokeWidth={0.5} />}
      />
      {/* aba que protege a cabine */}
      <Solid profile={[[6.4, 18.6], [6.4, 20.4], [13.6, 21.6], [13.6, 20.9]]} w={15} c={steel} />
    </Rigid>
  )
}

/* ---------- betoneira ---------- */

function Mixer() {
  return (
    <Rigid rear={-26} axles={[-19, -11.6]}>
      <Fender from={-21.6} to={-8.8} />
      <Box x={-24} z={6.8} l={31} w={9} h={2} c={FRAME} />
      {/* apoios, caixa d'água, funil e calha */}
      <Solid profile={[[-22.6, 8.8], [-21, 17], [-18.6, 17], [-17.4, 8.8]]} w={9} c="#6c757d" />
      <Box x={4.6} z={8.8} l={3} w={10} h={7} c="#dfe4e8" />
      <div className="drum">
        <Drum x={-26} z={17.4} rings={[[0, 3.6], [5, 5.6], [14, 8.2], [23, 7.6], [31, 3.4]]} c="#e6eaed" />
      </div>
      <Solid profile={[[-28.4, 22], [-29.4, 26.6], [-24, 26.6], [-25.6, 21]]} w={6.4} c={STEEL} />
      <Solid profile={[[-31, 11], [-30.4, 12.6], [-25.4, 18.8], [-24.8, 17.4]]} w={3.6} c="#7e878f" />
    </Rigid>
  )
}

/* ---------- florestal ---------- */

const LOGS: { y: number; z: number; r: number; x: number; l: number; c: string }[] = [
  { y: -4.7, z: 11, r: 2.5, x: -33.4, l: 40, c: '#7b5638' },
  { y: 4.7, z: 11.1, r: 2.5, x: -34, l: 40.6, c: '#6d4b30' },
  { y: -4.8, z: 15.8, r: 2.4, x: -34, l: 40.4, c: '#86603f' },
  { y: 4.6, z: 15.9, r: 2.5, x: -33.2, l: 39.4, c: '#7b5638' },
  { y: -4.5, z: 20.4, r: 2.4, x: -33.6, l: 39.8, c: '#6d4b30' },
  { y: 0.1, z: 20.8, r: 2.5, x: -34, l: 40.2, c: '#8a6544' },
  { y: 4.7, z: 20.5, r: 2.3, x: -33.4, l: 39.6, c: '#77533a' },
  { y: -2.2, z: 24.4, r: 2.2, x: -33.2, l: 39, c: '#7f5a3b' },
  { y: 2.4, z: 24.5, r: 2.3, x: -34, l: 40, c: '#6f4d32' },
]

const HIDDEN_LOGS: Point[] = [[0, 11], [0, 15.8]]

/** Ponta de uma tora, com os anéis. Desenhada em [z, y]. */
function LogEnd({ y, z, r }: { y: number; z: number; r: number }) {
  return (
    <>
      <circle cx={z} cy={y} r={r} fill="#d6b27f" stroke="#5c3f28" strokeWidth={0.4} />
      <circle cx={z} cy={y} r={r * 0.62} fill="none" stroke="#b08a58" strokeWidth={0.25} />
      <circle cx={z} cy={y} r={r * 0.28} fill="#b98f5c" />
    </>
  )
}

function LogTruck() {
  return (
    <Rigid rear={-33} axles={[-27, -19.6]}>
      <Fender from={-29.6} to={-16.8} />
      <Box x={-33} z={6.8} l={40} w={12} h={1.4} c={FRAME} />
      {LOGS.map((log) => (
        <Tube
          key={`${log.y}:${log.z}`}
          section={oval(log.y, log.z, log.r, log.r, 8)}
          x={log.x}
          l={log.l}
          c={log.c}
          cap="#d6b27f"
          capArt={<LogEnd y={log.y} z={log.z} r={log.r} />}
          art={(i, size) => (
            <path
              d={`M${2 + ((i * 7) % 5)} ${size * 0.4}h${11 + i}M${19 + ((i * 5) % 7)} ${size * 0.7}h${12 - (i % 4)}`}
              stroke="#3d2919"
              strokeOpacity={0.45}
              strokeWidth={0.4}
            />
          )}
        />
      ))}
      {HIDDEN_LOGS.map(([y, z]) => (
        <svg key={z} className="face" viewBox={`${z - 2.6} ${y - 2.6} 5.2 5.2`} style={{ width: 5.2, height: 5.2, transform: `translate3d(-33.4px, ${y - 2.6}px, ${z - 2.6}px) rotateY(-90deg)` }}>
          <LogEnd y={y} z={z} r={2.4} />
        </svg>
      ))}
      {/* fueiros que seguram a carga e a grade atrás da cabine */}
      {[-30, -15, 0].map((x) =>
        [-7.7, 7.7].map((y) => <Box key={`${x}:${y}`} x={x} z={7} l={1.3} w={0.9} h={18.4} y={y} c="#c9ced3" />),
      )}
      <Panel from={[7.6, 7]} to={[7.6, 25.4]} w={15.4} c={STEEL}>
        <Ribs from={1} to={18} z={0.6} h={14.2} step={2.1} width={1.2} opacity={0.55} />
      </Panel>
    </Rigid>
  )
}

/* ---------- carroceria de madeira ---------- */

function WoodenBed() {
  const wood = '#8a5a34'
  const planks = (x: number, z: number, l: number) => (
    <>
      <rect x={x} y={z + 2.4} width={l} height={2.2} fill="#9b683e" />
      <rect x={x} y={z + 4.8} width={l} height={2.2} fill="#80522e" />
      <path d={`M${x} ${z + 2.3}h${l}M${x} ${z + 4.7}h${l}`} stroke="#3d2714" strokeWidth={0.3} />
      <path d={`M${x + 1} ${z + 1.2}h${l - 2}M${x + 1} ${z + 5.9}h${l - 2}`} stroke="#e4b23c" strokeWidth={0.35} />
    </>
  )
  return (
    <Rigid rear={-25} axles={[-19, -11.6]}>
      <Fender from={-21.6} to={-8.8} />
      <Box x={-26} z={7} l={33.6} w={16} h={1.4} c="#5b3b21" />
      <Solid
        profile={[[-26, 8.2], [-26, 15.4], [7.6, 15.4], [7.6, 8.2]]}
        w={16}
        c={wood}
        side={
          <>
            {planks(-26, 8.2, 33.6)}
            <Ribs from={-25.4} to={7.4} z={8.2} h={7.2} step={6.5} width={0.9} color="#4f321b" opacity={1} />
            <ReflectiveTape from={-25} to={7} z={8.7} />
          </>
        }
        panels={{ 0: { art: <g transform="translate(-8.2 0)"><Ribs from={10.4} to={15} z={0} h={16} step={2.3} width={0.35} opacity={0.6} /></g> } }}
      />
      <Tarp x={-25.6} l={32.8} z={15.2} w={15.6} h={8.6} c="#c98a2b" />
      <Panel from={[7.6, 8]} to={[7.6, 22]} w={15.4} c={wood}>
        <Ribs from={1.6} to={13} z={0} h={15.4} step={2.2} width={0.35} opacity={0.6} />
      </Panel>
    </Rigid>
  )
}

const MODELS: Record<TruckShape, () => ReactNode> = {
  bau: BoxTruck,
  'carreta-bau': SemiTrailer,
  conteiner: Container,
  bitrem: RoadTrain,
  cegonha: CarCarrier,
  tanque: Tanker,
  basculante: DumpTruck,
  betoneira: Mixer,
  florestal: LogTruck,
  carroceria: WoodenBed,
  vuc: CityTruck,
}

/** Desenha o caminhão. Quem usa define --cab (pintura da cabine) e --cargo (chapa do baú). */
export function TruckModel({ shape }: { shape: TruckShape }) {
  const Model = MODELS[shape] ?? BoxTruck
  return <Model />
}
