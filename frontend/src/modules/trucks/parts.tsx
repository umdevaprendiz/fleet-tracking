import { useId, type ReactNode } from 'react'
import { oval, type Point } from './geometry'
import { Box, Panel, Side, Solid, Tube } from './shapes'

/* Peças que se repetem nos caminhões: eixo, cabine, chassi, para-choque e lanternas. */

export const BLACK = '#17191c'
export const FRAME = '#24282d'
export const STEEL = '#aeb6bd'
const RUBBER = '#1b1d20'
const GLASS = '#22313d'
const GLASS_LIGHT = '#7d9bb0'
const RED = '#c9302f'
const AMBER = '#f0962b'

const range = (from: number, to: number, step: number) =>
  Array.from({ length: Math.floor((to - from) / step + 1e-6) + 1 }, (_, i) => from + i * step)

/* ---------- rodas ---------- */

type AxleProps = { x: number; r?: number; half?: number; dual?: boolean }

/** Um eixo: a roda de cada lado e a borracha em volta. As tiras de cima ficam escondidas pela carroceria. */
export function Axle({ x, r = 3.4, half = 7.8, dual = false }: AxleProps) {
  const tire = dual ? 4.6 : 2.7
  const rim: Point[] = oval(x, r, r * 1.03, r * 1.03)
  const tread = `linear-gradient(to bottom, ${RUBBER} ${tire}px, transparent ${tire}px calc(100% - ${tire}px), ${RUBBER} calc(100% - ${tire}px))`

  return (
    <>
      {rim.map((from, i) => {
        const to = rim[(i + 1) % rim.length]
        const hidden = from[1] > r * 1.6 && to[1] > r * 1.6
        return hidden ? null : <Panel key={i} from={from} to={to} w={half * 2 - 0.2} c={tread} flat />
      })}
      {[-half, half].map((y) => (
        <Side key={y} y={y} box={[x - r, 0, r * 2, r * 2]} path={`M${x - r} ${r}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0z`} c={RUBBER}>
          <circle cx={x} cy={r} r={r * 0.82} fill="none" stroke="#34383d" strokeWidth={r * 0.06} />
          <circle cx={x} cy={r} r={r * 0.6} fill="#c9ced3" />
          <circle cx={x} cy={r} r={r * 0.46} fill={dual ? '#4d545b' : '#a4acb3'} />
          <circle cx={x} cy={r} r={r * 0.5} fill="none" stroke="#5b636a" strokeWidth={r * 0.09} strokeDasharray={`${r * 0.08} ${r * 0.313}`} />
          <circle cx={x} cy={r} r={r * 0.2} fill={dual ? '#9aa2a9' : '#dfe3e6'} />
        </Side>
      ))}
    </>
  )
}

/** Para-lama reto por cima de um grupo de eixos. */
export function Fender({ from, to, w = 15.8 }: { from: number; to: number; w?: number }) {
  return (
    <>
      <Panel from={[from - 1.6, 4.6]} to={[from, 7.4]} w={w} c={BLACK} />
      <Panel from={[from, 7.4]} to={[to, 7.4]} w={w} c={BLACK} />
      <Panel from={[to, 7.4]} to={[to + 1.6, 4.6]} w={w} c={BLACK} />
    </>
  )
}

/* ---------- cabine ---------- */

type CabProps = {
  rear: number
  front: number
  /** altura do teto */
  top: number
  w?: number
  /** centro da roda da frente */
  wheel: number
  wheelRadius?: number
  /** janela da cama, atrás da porta */
  sleeper?: boolean
}

/** Cabine avançada: para-brisa inclinado, grade, para-choque com faróis, portas e retrovisores. */
export function Cab({ rear, front, top, w = 15.4, wheel, wheelRadius = 3.4, sleeper = false }: CabProps) {
  const clip = useId()
  const sill = 11.8 // altura da base do vidro
  const arch = wheelRadius + 0.9
  const reach = Math.sqrt(arch ** 2 - (wheelRadius - 2.6) ** 2)

  const profile: Point[] = [
    [rear, 4.6],
    [rear, top - 1],
    [rear + 1, top],
    [front - 4.4, top + 0.3],
    [front - 3, top - 0.6],
    [front - 0.9, sill],
    [front - 0.1, sill - 1],
    [front, 6.6],
    [front - 0.1, 3.4],
    [front - 0.7, 2.6],
  ]
  const outline =
    `M${profile.map((p) => p.join(' ')).join('L')}` +
    `L${wheel + reach} 2.6A${arch} ${arch} 0 1 1 ${wheel - reach} 2.6L${rear} 2.6Z`

  const doorRear = sleeper ? rear + 5 : rear + 2
  const pillar = front - 2.5 - (top - sill) * 0.12

  const side = (
    <g clipPath={`url(#${clip})`}>
      <clipPath id={clip}>
        <path d={outline} />
      </clipPath>
      {/* saia preta, degraus e caixa de roda */}
      <rect x={rear} y={2} width={front - rear} height={2.5} fill="#2a2e33" />
      <path d={`M${front - 1.9} 2V6.6H${front + 1}V2Z`} fill="#2a2e33" />
      <circle cx={wheel} cy={wheelRadius} r={arch + 0.5} fill={BLACK} />
      {/* vinco e brilho da lata */}
      <path d={`M${rear} ${sill - 1.3}H${front}`} stroke="#000" strokeOpacity={0.22} strokeWidth={0.3} />
      <path d={`M${rear} ${sill - 1}H${front}`} stroke="#fff" strokeOpacity={0.35} strokeWidth={0.25} />
      {/* porta */}
      <path
        d={`M${doorRear} 5.2V${top - 1.3}H${front - 4}L${front - 1.8} ${sill}V8.6L${wheel + arch - 0.4} 8L${wheel} ${wheelRadius + arch + 0.7}H${doorRear}`}
        fill="none"
        stroke="#000"
        strokeOpacity={0.45}
        strokeWidth={0.28}
      />
      <path d={`M${doorRear + 0.8} ${sill}V${top - 2}H${pillar}L${front - 2.4} ${sill}Z`} fill={GLASS} stroke={BLACK} strokeWidth={0.45} strokeLinejoin="round" />
      <path d={`M${doorRear + 1.6} ${sill + 0.4}L${doorRear + 4} ${top - 2.4}H${doorRear + 5.8}L${doorRear + 3.4} ${sill + 0.4}Z`} fill={GLASS_LIGHT} opacity={0.45} />
      <rect x={doorRear + 0.7} y={sill - 2.5} width={1.8} height={0.5} rx={0.2} fill={BLACK} />
      {sleeper && <rect x={rear + 1.2} y={sill + 1} width={2.6} height={top - sill - 3.4} rx={0.4} fill={GLASS} stroke={BLACK} strokeWidth={0.3} />}
      <rect x={front - 1.6} y={8.4} width={1} height={0.7} rx={0.2} fill={AMBER} />
    </g>
  )

  const windshield = (length: number) => (
    <>
      <rect x={0.3} y={0.5} width={length - 0.4} height={w - 1} rx={0.9} fill={BLACK} />
      <rect x={0.8} y={1} width={length - 1.5} height={w - 2} rx={0.6} fill={GLASS} />
      <path d={`M0.8 ${w * 0.18}L${length - 0.7} ${w * 0.32}V${w * 0.5}L0.8 ${w * 0.36}Z`} fill={GLASS_LIGHT} opacity={0.5} />
      <path d={`M0.8 ${w * 0.42}L${length - 0.7} ${w * 0.56}V${w * 0.6}L0.8 ${w * 0.46}Z`} fill={GLASS_LIGHT} opacity={0.35} />
      <path d={`M${length - 0.8} ${w * 0.24}L${length - 2} ${w * 0.46}M${length - 0.8} ${w * 0.56}L${length - 2} ${w * 0.78}`} stroke="#0b0d0f" strokeWidth={0.28} />
    </>
  )
  const grille = (
    <>
      <rect x={0.2} y={2.4} width={3.9} height={w - 4.8} rx={0.6} fill={BLACK} />
      {[0.9, 1.8, 2.7, 3.6].map((u) => (
        <path key={u} d={`M${u} 2.8V${w - 2.8}`} stroke="#4a5158" strokeWidth={0.28} />
      ))}
      <circle cx={1.8} cy={w / 2} r={1} fill="#d9dee2" />
      <circle cx={1.8} cy={w / 2} r={0.6} fill="#7e878f" />
    </>
  )
  const bumper = (
    <>
      {[0, w - 4.3].map((v) => (
        <g key={v} transform={`translate(0 ${v})`}>
          <rect x={0.35} y={0.4} width={1.7} height={3.5} rx={0.5} fill={BLACK} />
          <rect x={0.55} y={0.6} width={1.3} height={3.1} rx={0.4} fill="#cfdde6" />
          <circle cx={1.2} cy={1.4} r={0.5} fill="#fff" />
          <circle cx={1.2} cy={2.8} r={0.5} fill="#fff" />
        </g>
      ))}
      <rect x={0.6} y={w / 2 - 2} width={1.4} height={4} rx={0.15} fill="#f4f6f7" />
      <rect x={0.6} y={w / 2 - 2} width={0.4} height={4} fill="#1f4fa3" />
      <rect x={2.5} y={1} width={0.6} height={w - 2} rx={0.2} fill={BLACK} />
    </>
  )
  const roof = (length: number) => (
    <>
      <rect x={length * 0.25} y={w / 2 - 2.2} width={3.2} height={4.4} rx={0.5} fill="#000" opacity={0.16} />
      {[-4.4, 0, 4.4].map((v) => (
        <rect key={v} x={length - 0.9} y={w / 2 + v - 0.5} width={0.5} height={1} rx={0.2} fill={AMBER} />
      ))}
    </>
  )

  const glassLength = Math.hypot(2.1, top - 0.6 - sill)
  return (
    <>
      <Solid
        profile={profile}
        path={outline}
        w={w}
        c="var(--cab)"
        side={side}
        panels={{
          2: { art: roof(front - rear - 5.4) },
          4: { art: windshield(glassLength) },
          5: { c: BLACK },
          6: { art: grille },
          7: { c: '#2a2e33', art: bumper },
          8: { c: BLACK },
        }}
      />
      {/* quebra-sol e retrovisores */}
      <Panel from={[front - 3.1, top + 0.2]} to={[front - 1.5, top - 1.1]} w={w - 1.6} c={BLACK} />
      {[-1, 1].map((sign) => (
        <Box key={sign} x={front - 2.7} z={sill + 0.6} l={0.8} w={1.5} h={3.8} y={sign * (w / 2 + 1.1)} c={BLACK} />
      ))}
    </>
  )
}

/* ---------- chassi ---------- */

/** Tanque de combustível de alumínio, pendurado dos dois lados. */
export function FuelTanks({ x, l }: { x: number; l: number }) {
  return [-5.7, 5.7].map((y) => (
    <Tube
      key={y}
      section={oval(y, 4.9, 1.9, 2, 8)}
      x={x}
      l={l}
      c={STEEL}
      cap="#8d969e"
      art={(_, size) => [l * 0.22, l * 0.74].map((u) => <rect key={u} x={u} width={0.6} height={size} fill={FRAME} />)}
    />
  ))
}

/** Proteção lateral entre os eixos: duas barras de cada lado. */
export function SideGuard({ from, to }: { from: number; to: number }) {
  const bar = (z: number) => `M${from} ${z}H${to}V${z + 0.8}H${from}Z`
  return [-7.7, 7.7].map((y) => (
    <Side key={y} y={y} box={[from, 3, to - from, 4]} path={`${bar(3.2)}${bar(5.4)}`} c="#c3c9ce" />
  ))
}

/** Traseira: para-choque zebrado, lanternas, placa e para-barros. */
export function Tail({ x, w = 15.4 }: { x: number; w?: number }) {
  return (
    <>
      <Panel
        from={[x, 2.8]}
        to={[x, 4.4]}
        w={w}
        c={`repeating-linear-gradient(135deg, ${RED} 0 1.6px, #eceff1 1.6px 3.2px)`}
      />
      <Panel from={[x + 0.1, 5]} to={[x + 0.1, 7]} w={w} c={FRAME}>
        {[0.4, w - 3.8].map((v) => (
          <g key={v} transform={`translate(0.3 ${v})`}>
            <rect width={1.4} height={3.4} rx={0.3} fill={RED} />
            <rect y={1.2} width={1.4} height={1} fill={AMBER} />
          </g>
        ))}
        <rect x={0.4} y={w / 2 - 1.9} width={1.3} height={3.8} rx={0.15} fill="#f4f6f7" />
      </Panel>
    </>
  )
}

/** Longarinas do chassi, de `from` até `to`. */
export function Frame({ from, to }: { from: number; to: number }) {
  return <Box x={from} z={4.4} l={to - from} w={8} h={2.4} c={FRAME} />
}

/** Faixa refletiva vermelha e branca, para desenhar numa lateral. */
export function ReflectiveTape({ from, to, z }: { from: number; to: number; z: number }) {
  return (
    <g strokeWidth={0.7}>
      <path d={`M${from} ${z}H${to}`} stroke="#f1f3f4" strokeDasharray="3.4 2.6" />
      <path d={`M${from} ${z}H${to}`} stroke={RED} strokeDasharray="1.7 4.3" />
    </g>
  )
}

/** Riscos verticais repetidos, para chapas onduladas, tábuas e emendas. */
export function Ribs({ from, to, z, h, step, width = 0.3, color = '#000', opacity = 0.18 }: { from: number; to: number; z: number; h: number; step: number; width?: number; color?: string; opacity?: number }) {
  return (
    <path
      d={range(from, to, step).map((x) => `M${x.toFixed(2)} ${z}v${h}`).join('')}
      stroke={color}
      strokeOpacity={opacity}
      strokeWidth={width}
    />
  )
}

/* ---------- conjuntos ---------- */

/** Caminhão de chassi único. A frente fica sempre em x = 23. */
export function Rigid({ rear, axles, children }: { rear: number; axles: number[]; children: ReactNode }) {
  const last = Math.max(...axles)
  return (
    <>
      <Axle x={15.2} />
      {axles.map((x) => (
        <Axle key={x} x={x} dual />
      ))}
      <Frame from={rear + 0.5} to={21} />
      <FuelTanks x={last + 5} l={6} />
      <Tail x={rear} />
      <Cab rear={9.4} front={23} top={18.6} wheel={15.2} />
      {children}
    </>
  )
}

/** Cavalo mecânico das carretas; a frente fica em x = 41 e o reboque apoia em x = 13. */
export function Tractor({ high = true }: { high?: boolean }) {
  return (
    <>
      <Axle x={33} />
      <Axle x={16} dual />
      <Axle x={8.6} dual />
      <Frame from={4.5} to={39} />
      <Fender from={6} to={18.6} />
      <FuelTanks x={21} l={7} />
      <Cab rear={25.6} front={41} top={high ? 21 : 19.4} wheel={33} sleeper />
      {high && (
        <Solid
          profile={[[26, 20.8], [26, 25.4], [28, 25.6], [36, 21.4]]}
          w={14}
          c="var(--cab)"
          side={<path d="M26 21.2H36" stroke="#000" strokeOpacity={0.3} strokeWidth={0.3} />}
        />
      )}
    </>
  )
}

/** Base das carretas: três eixos, pés de apoio, proteção lateral e traseira. */
export function TrailerBase({ rear, front }: { rear: number; front: number }) {
  return (
    <>
      {[4, 11.4, 18.8].map((offset) => (
        <Axle key={offset} x={rear + offset} dual />
      ))}
      <Frame from={rear + 0.5} to={front} />
      <SideGuard from={rear + 24.5} to={-1.5} />
      <Box x={0.2} z={1.6} l={1.4} w={11} h={5} c="#5d656d" />
      <Tail x={rear} />
    </>
  )
}
