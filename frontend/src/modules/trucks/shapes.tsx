import type { CSSProperties } from 'react'

/* Unidades em px do caminhão: x para a frente, y para o lado (0 é o meio), z para cima. */

type BoxProps = {
  className?: string
  x?: number
  y?: number
  z?: number
  l?: number
  w?: number
  h?: number
  c?: string
}

/** Bloco 3D: topo e quatro lados. O que não vier por parâmetro vem da classe no CSS. */
export function Box({ className = '', x, y, z, l, w, h, c }: BoxProps) {
  const sizes = { x, y: y ?? (w === undefined ? undefined : -w / 2), z, l, w, h }
  const style: Record<string, string> = {}
  for (const [name, value] of Object.entries(sizes)) {
    if (value !== undefined) style[`--${name}`] = `${value}px`
  }
  if (c) style['--c'] = c

  return (
    <div className={`box ${className}`} style={style as CSSProperties}>
      <i className="top" />
      <i className="north" />
      <i className="south" />
      <i className="west" />
      <i className="east" />
    </div>
  )
}

type CylinderProps = {
  className?: string
  x: number
  l: number
  r: number
  y?: number
  z: number
  c: string
  cap?: string
  sides?: number
}

/** Cilindro deitado no sentido do caminhão, feito de tiras planas em volta do eixo. */
export function Cylinder({ className = '', x, l, r, y = 0, z, c, cap = c, sides = 12 }: CylinderProps) {
  const step = (2 * Math.PI) / sides
  const face = 2 * r * Math.tan(step / 2)
  const outer = r / Math.cos(step / 2)
  const points = Array.from({ length: sides }, (_, i) => {
    const angle = (i + 0.5) * step
    return `${50 + 50 * Math.cos(angle)}% ${50 + 50 * Math.sin(angle)}%`
  })

  return (
    <div className={`cyl ${className}`} style={{ '--c': c, '--cap': cap } as CSSProperties}>
      {Array.from({ length: sides }, (_, i) => (
        <i
          key={i}
          className="side"
          style={
            {
              '--i': i,
              left: x,
              top: y - face / 2,
              width: l,
              height: face + 0.4,
              transform: `translateZ(${z}px) rotateX(${i * step}rad) translateZ(${r}px)`,
              filter: `brightness(${0.775 + 0.225 * Math.cos(i * step) + 0.06 * Math.sin(i * step)})`,
            } as CSSProperties
          }
        />
      ))}
      {[x, x + l].map((end, i) => (
        <i
          key={end}
          className="cap"
          style={{
            left: end - outer,
            top: y - outer,
            width: 2 * outer,
            height: 2 * outer,
            transform: `translateZ(${z}px) rotateY(90deg)`,
            clipPath: `polygon(${points.join(', ')})`,
            filter: `brightness(${i ? 0.92 : 0.65})`,
          }}
        />
      ))}
    </div>
  )
}
