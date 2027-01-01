/* eslint-disable react-refresh/only-export-components */
import { memo, useEffect, useRef, useState, type CSSProperties } from 'react'
import { shapeInfo, type TruckShape } from '../src/modules/trucks/catalog'
import { TruckModel } from '../src/modules/trucks/TruckModel'

export type Status = 'mov' | 'espera' | 'parado' | 'sinal'

export const STATUS: Record<Status, [string, string]> = {
  mov: ['Em movimento', '#00a35c'],
  espera: ['Em espera', '#2f6bff'],
  parado: ['Parado', '#e89200'],
  sinal: ['Sem sinal', '#e5252a'],
}

export type Vehicle = {
  plate: string
  shape: TruckShape
  model: string
  status: Status
  speed: number
  limit: number
  seen: string
  cab: string
}

export const FLEET: Vehicle[] = [
  { plate: 'QFB4E21', shape: 'conteiner', model: 'Porta-contêiner', status: 'mov', speed: 54, limit: 60, seen: 'agora', cab: '#ff4f00' },
  { plate: 'RLM9H13', shape: 'carreta-bau', model: 'Carreta baú', status: 'mov', speed: 74, limit: 60, seen: 'agora', cab: '#d7262d' },
  { plate: 'OFZ7C08', shape: 'tanque', model: 'Tanque', status: 'mov', speed: 47, limit: 60, seen: 'agora', cab: '#1f6feb' },
  { plate: 'PBX2A90', shape: 'basculante', model: 'Basculante', status: 'parado', speed: 0, limit: 50, seen: 'há 38 min', cab: '#e89200' },
  { plate: 'NQE5D47', shape: 'cegonha', model: 'Cegonha', status: 'espera', speed: 0, limit: 60, seen: 'há 6 min', cab: '#0f9d58' },
  { plate: 'KJT3F66', shape: 'betoneira', model: 'Betoneira', status: 'sinal', speed: 0, limit: 50, seen: 'há 21 min', cab: '#5b4bdb' },
]

export const ALERTS = [
  { title: 'Acima do limite', who: 'RLM9H13', detail: '74 km/h em via de 60', at: '16:52', color: '#e5252a' },
  { title: 'Parada fora do normal', who: 'PBX2A90', detail: '38 min no mesmo lugar', at: '16:41', color: '#e89200' },
  { title: 'Sem sinal', who: 'KJT3F66', detail: 'Última leitura a 48 km/h', at: '16:31', color: '#e89200' },
]

/** Número que corre até o valor novo, em vez de saltar. */
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

export function Num({ value, ms = 900, decimals = 0 }: { value: number; ms?: number; decimals?: number }) {
  const [shown, setShown] = useState(0)
  const from = useRef(0)
  useEffect(() => {
    const start = from.current
    const t0 = performance.now()
    let frame = requestAnimationFrame(function step(now) {
      const t = calm ? 1 : Math.min(1, (now - t0) / ms)
      from.current = start + (value - start) * (1 - (1 - t) ** 3)
      setShown(from.current)
      if (t < 1) frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [value, ms])
  return <>{shown.toFixed(decimals).replace('.', ',')}</>
}

/** Posição na fila, para as entradas em sequência. */
export const order = (i: number) => ({ '--i': i }) as CSSProperties

export const countBy = (status: Status) => FLEET.filter((v) => v.status === status).length

type Truck3DProps = { shape: TruckShape; width: number; cab?: string; cargo?: string; angle?: number; spin?: boolean }

/** O seu caminhão 3D num palco: parado num ângulo ou girando devagar. */
export const Truck3D = memo(function Truck3D({ shape, width, cab = '#ff4f00', cargo = '#e8ecee', angle = 24, spin = false }: Truck3DProps) {
  const { rear, front } = shapeInfo(shape)
  const zoom = width / (Math.max(front - rear, 52) * 1.12)
  return (
    <div className="t3d" style={{ width, height: width * 0.6, perspective: width * 2.4 }} aria-hidden="true">
      <div className="t3d-floor" style={{ transform: `rotateX(68deg) scale3d(${zoom}, ${zoom}, ${zoom})` }}>
        <div className={spin ? 't3d-turn spin' : 't3d-turn'} style={spin ? undefined : { transform: `rotateZ(${angle}deg)` }}>
          <div className="t3d-shadow" style={{ left: -(front - rear) / 2 - 4, width: front - rear + 8 }} />
          <div className="t3d-truck" style={{ transform: `translateX(${-(rear + front) / 2}px)`, '--cab': cab, '--cargo': cargo } as CSSProperties}>
            <TruckModel shape={shape} />
          </div>
        </div>
      </div>
    </div>
  )
})

/** Placa de velocidade máxima das estradas brasileiras. */
export const Sign = ({ value, size = 72 }: { value: number; size?: number }) => (
  <span className="sign" style={{ width: size, height: size, borderWidth: size * 0.11, fontSize: size * 0.42 }} title={`Limite de ${value} km/h`}>
    {value}
  </span>
)

export const Dot = ({ status }: { status: Status }) => (
  <span className="dot" style={{ '--c': STATUS[status][1] } as CSSProperties}>
    {STATUS[status][0]}
  </span>
)
