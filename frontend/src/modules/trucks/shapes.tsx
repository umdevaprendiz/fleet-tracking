import type { CSSProperties, ReactNode } from 'react'
import { bounds, darkness, type Point } from './geometry'

/*
 * Peças 3D em CSS. Unidades em px do caminhão: x para a frente, y para o lado (0 é o meio), z para cima.
 * Cada face é um elemento só; quando tem detalhe (vidro, porta, farol), ela é um SVG.
 */

const px = (value: number) => `${Number(value.toFixed(2))}px`
const at = (x: number, y: number, z: number) => `translate3d(${px(x)}, ${px(y)}, ${px(z)})`

type FaceProps = {
  width: number
  height: number
  transform: string
  dark: number
  c: string
  className?: string
  style?: CSSProperties
  /** desenho da face, em SVG, medido a partir do canto dela */
  children?: ReactNode
}

function Face({ width, height, transform, dark, c, className = '', style, children }: FaceProps) {
  if (!children) {
    const shade = `rgb(0 0 0 / ${dark})`
    return (
      <i
        className={`face ${className}`}
        style={{ width, height, transform, background: `linear-gradient(${shade}, ${shade}), ${c}`, ...style }}
      />
    )
  }
  return (
    <svg className={`face ${className}`} viewBox={`0 0 ${width} ${height}`} style={{ width, height, transform, ...style }}>
      <rect width={width} height={height} fill={c} />
      {children}
      <rect width={width} height={height} opacity={dark} />
    </svg>
  )
}

type PanelProps = {
  from: Point
  to: Point
  w: number
  y?: number
  c: string
  /** sem sombra, para chapas com partes transparentes */
  flat?: boolean
  children?: ReactNode
}

/**
 * Chapa atravessada no caminhão, de um lado ao outro, entre dois pontos [x, z].
 * No desenho, o primeiro eixo vai de `from` a `to` e o segundo vai da esquerda para a direita.
 */
export function Panel({ from, to, w, y = 0, c, flat = false, children }: PanelProps) {
  const [dx, dz] = [to[0] - from[0], to[1] - from[1]]
  const length = Math.hypot(dx, dz)
  return (
    <Face
      width={length + 0.1}
      height={w}
      transform={`${at(from[0], y - w / 2, from[1])} rotateY(${(-Math.atan2(dz, dx)).toFixed(4)}rad)`}
      dark={flat ? 0 : darkness(-dz / length, 0, dx / length)}
      c={c}
    >
      {children}
    </Face>
  )
}

type SideProps = { y: number; path: string; box: [number, number, number, number]; c: string; children?: ReactNode }

/** Lateral do caminhão com contorno livre. O desenho usa direto as coordenadas [x, z]. */
export function Side({ y, path, box: [x, z, width, height], c, children }: SideProps) {
  return (
    <svg
      className="face"
      viewBox={`${x} ${z} ${width} ${height}`}
      style={{ width, height, transform: `${at(x, y, z)} rotateX(90deg)` }}
    >
      <path d={path} fill={c} />
      {children}
      <path d={path} opacity={darkness(0, Math.sign(y), 0)} />
    </svg>
  )
}

type SolidProps = {
  /** contorno visto de lado, começando atrás embaixo e subindo; o fundo fica aberto */
  profile: Point[]
  w: number
  y?: number
  c: string
  /** contorno da lateral, quando não é o próprio perfil */
  path?: string
  side?: ReactNode
  /** desenho ou cor de cada chapa, na ordem do perfil */
  panels?: Record<number, { c?: string; art?: ReactNode }>
}

/** Peça com o mesmo perfil de um lado ao outro: cabine, baú, caçamba, carro. */
export function Solid({ profile, w, y = 0, c, path, side, panels = {} }: SolidProps) {
  const outline = path ?? `M${profile.map((p) => p.join(' ')).join('L')}Z`
  const box = bounds(profile)
  return (
    <>
      {[-1, 1].map((sign) => (
        <Side key={sign} y={y + (sign * w) / 2} path={outline} box={box} c={c}>
          {side}
        </Side>
      ))}
      {profile.slice(1).map((to, i) => (
        <Panel key={i} from={profile[i]} to={to} w={w} y={y} c={panels[i]?.c ?? c}>
          {panels[i]?.art}
        </Panel>
      ))}
    </>
  )
}

type BoxProps = { x: number; z: number; l: number; w: number; h: number; y?: number; c: string; side?: ReactNode }

/** Bloco reto. */
export function Box({ x, z, l, w, h, y = 0, c, side }: BoxProps) {
  return <Solid profile={[[x, z], [x, z + h], [x + l, z + h], [x + l, z]]} w={w} y={y} c={c} side={side} />
}

type TubeProps = {
  /** corte visto de trás, em pontos [y, z] */
  section: Point[]
  x: number
  l: number
  c: string
  closed?: boolean
  /** desenho de cada tira, medido em [x, largura da tira] */
  art?: (index: number, width: number) => ReactNode
  /** cor ou desenho das pontas; sem isto elas ficam abertas */
  cap?: string
  capArt?: ReactNode
}

/** Peça comprida com o mesmo corte da traseira à frente: tanque, lona, tora. */
export function Tube({ section, x, l, c, closed = true, art, cap, capArt }: TubeProps) {
  const [minY, minZ, width, height] = bounds(section)
  const [midY, midZ] = [minY + width / 2, minZ + height / 2]
  const ends = closed ? [...section.slice(1), section[0]] : section.slice(1)
  return (
    <>
      {ends.map(([y2, z2], i) => {
        const [y1, z1] = section[i]
        const [dy, dz] = [y2 - y1, z2 - z1]
        const size = Math.hypot(dy, dz)
        const outward = Math.sign(((y1 + y2) / 2 - midY) * dz - ((z1 + z2) / 2 - midZ) * dy) || 1
        return (
          <Face
            key={i}
            width={l}
            height={size + 0.4}
            /* passa um pouco dos dois lados para a emenda não aparecer */
            transform={`${at(x, y1, z1)} rotateX(${Math.atan2(dz, dy).toFixed(4)}rad) translateY(-0.2px)`}
            dark={darkness(0, (outward * dz) / size, (-outward * dy) / size)}
            c={c}
          >
            {art?.(i, size + 0.4)}
          </Face>
        )
      })}
      {cap &&
        [x, x + l].map((end, i) => (
          <svg
            key={end}
            className="face"
            viewBox={`${minZ} ${minY} ${height} ${width}`}
            style={{ width: height, height: width, transform: `${at(end, minY, minZ)} rotateY(-90deg)` }}
          >
            <path d={`M${section.map(([y, z]) => `${z} ${y}`).join('L')}Z`} fill={cap} />
            {capArt}
            <path d={`M${section.map(([y, z]) => `${z} ${y}`).join('L')}Z`} opacity={darkness(i ? 1 : -1, 0, 0)} />
          </svg>
        ))}
    </>
  )
}

type DrumProps = { x: number; z: number; rings: [number, number][]; c: string; sides?: number }

/** Tambor com raio diferente em cada anel [distância, raio], com o eixo no sentido do caminhão. */
export function Drum({ x, z, rings, c, sides = 12 }: DrumProps) {
  const step = (2 * Math.PI) / sides
  const wide = 2 * Math.tan(step / 2)
  return rings.slice(1).map(([end, r2], ring) => {
    const [start, r1] = rings[ring]
    const length = Math.hypot(end - start, r2 - r1)
    const tilt = Math.atan2(r2 - r1, end - start)
    const height = wide * Math.max(r1, r2) + 0.15
    const inset = (r: number) => `${(50 - ((wide * r + 0.15) / height) * 50).toFixed(2)}%`
    const far = (r: number) => `${(50 + ((wide * r + 0.15) / height) * 50).toFixed(2)}%`
    return Array.from({ length: sides }, (_, i) => {
      const angle = i * step
      const [ny, nz] = [-Math.sin(angle), Math.cos(angle)]
      const flat = Math.cos(tilt)
      const dark = darkness(-Math.sin(tilt), ny * flat, nz * flat)
      const shade = `rgb(0 0 0 / ${dark})`
      return (
        <Face
          key={`${ring}:${i}`}
          className="drum-strip"
          width={length + 0.1}
          height={height}
          transform={`${at(x + start, 0, z)} rotateX(${angle.toFixed(4)}rad) translateZ(${px(r1)}) rotateY(${(-tilt).toFixed(4)}rad) translateY(-50%)`}
          dark={dark}
          c={c}
          style={
            {
              '--i': i,
              background: `linear-gradient(${shade}, ${shade}), linear-gradient(to right, ${c} 64%, var(--cab) 64%) 0 0 / 11px 100%`,
              clipPath: `polygon(0 ${inset(r1)}, 100% ${inset(r2)}, 100% ${far(r2)}, 0 ${far(r1)})`,
            } as CSSProperties
          }
        />
      )
    })
  })
}
