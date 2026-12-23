import type { ReactNode } from 'react'
import type { TruckShape } from './catalog'
import { Box, Cylinder } from './shapes'
import './trucks.css'

/** Um par de rodas (esquerda e direita) para cada posição. */
function Wheels({ at }: { at: number[] }) {
  return at.map((x) => [
    <Box key={`${x}l`} className="wheel" x={x} y={-10} />,
    <Box key={`${x}r`} className="wheel" x={x} y={7} />,
  ])
}

function Cab({ x, l = 13, w = 17, h = 15, z = 7 }: { x: number; l?: number; w?: number; h?: number; z?: number }) {
  return <Box className="cab cabin" x={x} l={l} w={w} h={h} z={z} />
}

/** Cavalo mecânico das carretas; o reboque de cada modelo apoia na traseira dele. */
function Tractor({ deflector = true }: { deflector?: boolean }) {
  return (
    <>
      <Wheels at={[31, 17, 8]} />
      <Box className="chassis" x={6} l={35} />
      <Cab x={28} h={18} z={6} />
      {deflector && <Box x={28} l={8} w={15} h={4} z={24} c="var(--cab)" />}
    </>
  )
}

/** Caminhão de chassi único, com a cabine na frente. */
function Rigid({ rear, axles }: { rear: number; axles: number[] }) {
  return (
    <>
      <Wheels at={axles} />
      <Box className="chassis" x={rear} l={22 - rear} />
      <Cab x={10} />
    </>
  )
}

function BoxTruck() {
  return (
    <>
      <Box className="wheel w1" />
      <Box className="wheel w2" />
      <Box className="wheel w3" />
      <Box className="wheel w4" />
      <Box className="wheel w5" />
      <Box className="wheel w6" />
      <Box className="chassis" />
      <Box className="cargo" />
      <Box className="cab" />
    </>
  )
}

function SemiTrailer() {
  return (
    <>
      <Tractor />
      <Wheels at={[-40, -31, -22]} />
      <Box className="stripe lights" x={-42} l={66} w={18} h={20} z={10} c="#e9edf0" />
    </>
  )
}

function Container() {
  return (
    <>
      <Tractor />
      <Wheels at={[-40, -31, -22]} />
      <Box x={-42} l={66} w={16} h={3} z={8} c="#2b2f36" />
      <Box className="ribbed lights" x={-40} l={60} w={18} h={20} z={11} c="#c4553a" />
    </>
  )
}

function Hopper({ x }: { x: number }) {
  return (
    <>
      <Box x={x + 5} l={7} w={12} h={5} z={7} c="#39424e" />
      <Box x={x + 20} l={7} w={12} h={5} z={7} c="#39424e" />
      <Box className="ribbed lights" x={x} l={32} w={18} h={14} z={12} c="#8b98a8" />
      <Box x={x + 1} l={30} w={16} h={4} z={26} c="var(--cab)" />
    </>
  )
}

function RoadTrain() {
  return (
    <>
      <Tractor />
      <Wheels at={[-42, -33, -18, -7, 2]} />
      <Box x={-13} l={6} w={4} h={2} z={8} c="#2b2f36" />
      <Hopper x={-44} />
      <Hopper x={-8} />
    </>
  )
}

function SmallCar({ x, z, c }: { x: number; z: number; c: string }) {
  return (
    <>
      <Box x={x + 2} l={3} w={13} h={3} z={z - 2} c="#16181d" />
      <Box x={x + 11} l={3} w={13} h={3} z={z - 2} c="#16181d" />
      <Box x={x} l={16} w={12} h={4} z={z} c={c} />
      <Box className="windows" x={x + 3} l={8} w={11} h={4} z={z + 4} c={c} />
    </>
  )
}

function CarCarrier() {
  return (
    <>
      <Tractor deflector={false} />
      <Wheels at={[-40, -31, -22]} />
      <Box x={-44} l={68} w={18} h={2} z={9} c="#aeb7c2" />
      {[-44, -23, -3, 18].map((x) => [
        <Box key={`${x}l`} x={x} y={-9.5} l={1.5} w={1.5} h={15} z={11} c="#aeb7c2" />,
        <Box key={`${x}r`} x={x} y={8} l={1.5} w={1.5} h={15} z={11} c="#aeb7c2" />,
      ])}
      <SmallCar x={-42} z={13} c="#e5484d" />
      <SmallCar x={-21} z={13} c="#eef1f4" />
      <SmallCar x={0} z={13} c="#3d8bfc" />
      <Box x={-44} l={84} w={18} h={2} z={25} c="#aeb7c2" />
      <SmallCar x={-41} z={29} c="#eef1f4" />
      <SmallCar x={-21} z={29} c="#ffc933" />
      <SmallCar x={-1} z={29} c="#e5484d" />
      <SmallCar x={20} z={29} c="#3d8bfc" />
    </>
  )
}

function Tanker() {
  return (
    <>
      <Rigid rear={-25} axles={[-21, -11, 13]} />
      <Box x={-21} l={4} w={12} h={4} z={7} c="#2b2f36" />
      <Box x={0} l={4} w={12} h={4} z={7} c="#2b2f36" />
      <Cylinder className="bands" x={-25} l={33} r={9.5} z={19} c="#d9dfe5" cap="#c3cad2" />
      <Box x={-18} l={5} w={6} h={2} z={28} c="#8b95a1" />
      <Box x={-5} l={5} w={6} h={2} z={28} c="#8b95a1" />
    </>
  )
}

function DumpTruck() {
  return (
    <>
      <Rigid rear={-24} axles={[-20, -10, 13]} />
      <Box x={-25} l={32} w={19} h={2} z={8} c="#59636f" />
      <Box x={-23} l={28} w={17} h={8} z={10} c="#d2a05f" />
      <Box x={-19} l={19} w={12} h={4} z={18} c="#dcae6e" />
      <Box x={-15} l={10} w={7} h={3} z={22} c="#e6bb7c" />
      <Box x={-25} y={-10} l={32} w={1.5} h={11} z={10} c="#7d8894" />
      <Box x={-25} y={8.5} l={32} w={1.5} h={11} z={10} c="#7d8894" />
      <Box x={-25} l={1.5} w={20} h={11} z={10} c="#7d8894" />
      <Box x={6} l={2} w={20} h={15} z={10} c="#7d8894" />
    </>
  )
}

function Mixer() {
  return (
    <>
      <Rigid rear={-26} axles={[-20, -10, 13]} />
      <Box x={-22} l={4} w={14} h={7} z={7} c="#2b2f36" />
      <Box x={-31} l={8} w={4} h={1.5} z={13} c="#8b95a1" />
      <div className="drum">
        <Cylinder className="spiral" x={-25} l={6} r={6} z={20} c="#e9edf0" cap="#59636f" />
        <Cylinder className="spiral" x={-19} l={15} r={10.5} z={20} c="#e9edf0" />
        <Cylinder className="spiral" x={-4} l={10} r={8} z={20} c="#e9edf0" />
      </div>
    </>
  )
}

const LOGS = [
  { y: -6, z: 10 },
  { y: 0, z: 10 },
  { y: 6, z: 10 },
  { y: -3, z: 15.5 },
  { y: 3, z: 15.5 },
  { y: 0, z: 21 },
]

function LogTruck() {
  return (
    <>
      <Rigid rear={-34} axles={[-30, -20, 13]} />
      {LOGS.map(({ y, z }) => (
        <Cylinder key={`${y}:${z}`} x={-34} l={41} r={3} y={y} z={z} c="#8f5f3b" cap="#e0bb86" sides={8} />
      ))}
      {[-30, -13, 4].map((x) => [
        <Box key={`${x}l`} x={x} y={-10.8} l={2} w={1.8} h={18} z={7} c="var(--cab)" />,
        <Box key={`${x}r`} x={x} y={9} l={2} w={1.8} h={18} z={7} c="var(--cab)" />,
      ])}
    </>
  )
}

const SACKS = [
  ...[-24.5, -16.5, -8.5, -0.5].flatMap((x) => [
    { x, y: -8.6, z: 10, h: 6 },
    { x, y: 0.6, z: 10, h: 6 },
  ]),
  ...[-20.5, -12.5, -4.5].map((x) => ({ x, y: -4, z: 16, h: 5 })),
]

function WoodenBed() {
  return (
    <>
      <Rigid rear={-24} axles={[-20, -10, 13]} />
      <Box x={-26} l={34} w={20} h={2} z={8} c="#8a5a36" />
      {SACKS.map((sack) => (
        <Box key={`${sack.x}:${sack.y}:${sack.z}`} className="sack" {...sack} l={7.4} w={8} c="#e9dfc4" />
      ))}
      <Box className="slats sides" x={-26} y={-10.4} l={33} w={1.2} h={11} z={10} c="#b07c4f" />
      <Box className="slats sides" x={-26} y={9.2} l={33} w={1.2} h={11} z={10} c="#b07c4f" />
      <Box className="slats ends" x={-26} l={1.2} w={20} h={11} z={10} c="#b07c4f" />
      <Box x={7} l={1.5} w={20} h={15} z={10} c="#b07c4f" />
    </>
  )
}

function CityTruck() {
  return (
    <>
      <Wheels at={[-13, 8]} />
      <Box className="chassis" x={-17} l={33} />
      <Cab x={6} l={11} w={15} h={14} />
      <Box className="stripe lights" x={-18} l={23} w={16} h={15} z={8} c="#eef1f4" />
    </>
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

/** Desenha o caminhão. Quem usa define --cab (cor da cabine) e --cargo (cor do baú). */
export function TruckModel({ shape }: { shape: TruckShape }) {
  const Model = MODELS[shape] ?? BoxTruck
  return <Model />
}
