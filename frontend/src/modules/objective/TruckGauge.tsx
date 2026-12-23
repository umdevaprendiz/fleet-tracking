import type { CSSProperties, RefObject } from 'react'
import type { TruckState } from '../simulation/types'
import { useTrip } from '../simulation/useTrip'
import { SPEED_LIMIT } from '../simulation/useTruckSimulation'
import { shapeInfo } from '../trucks/catalog'
import { pageShape } from '../trucks/pageShape'
import { TruckModel } from '../trucks/TruckModel'
import './truck-gauge.css'

const MAX_SPEED = 120
/** O arco vai de -130 a 130 graus, com o zero no alto. */
const SWEEP = 130
const C = { x: 150, y: 140 }

const angleOf = (speed: number) => (Math.min(speed, MAX_SPEED) / MAX_SPEED) * SWEEP * 2 - SWEEP

function pointOn(radius: number, angle: number) {
  const rad = (angle * Math.PI) / 180
  return `${(C.x + radius * Math.sin(rad)).toFixed(2)} ${(C.y - radius * Math.cos(rad)).toFixed(2)}`
}

const ARC = `M${pointOn(112, -SWEEP)}A112 112 0 1 1 ${pointOn(112, SWEEP)}`
const LIMIT_MARK = `M${pointOn(123, angleOf(SPEED_LIMIT))}L${pointOn(131, angleOf(SPEED_LIMIT))}`

const truck = shapeInfo(pageShape)
const length = truck.front - truck.rear
/** Aumenta os curtos e encolhe as carretas, para todos encherem o arco sem encostar nele ao girar. */
const fit = Math.min(1.1, 64 / length)

/* Fora do componente porque o desenho não muda: só os números são refeitos a cada medição. */
const TURNING_TRUCK = (
  <div className="gauge-stage" aria-hidden="true">
    <div className="gauge-floor">
      <div className="gauge-turn">
        <div
          className="gauge-truck"
          style={{ '--center': `${-(truck.rear + truck.front) / 2}px`, '--fit': fit } as CSSProperties}
        >
          <TruckModel shape={pageShape} />
        </div>
      </div>
    </div>
  </div>
)

const STATUS = {
  moving: 'Em movimento',
  over: 'Acima do limite',
  stopped: 'Parado',
  offline: 'Sem sinal',
}

const format = (value: number, digits = 0) =>
  value.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits })

type Props = { truckRef: RefObject<TruckState>; timeScale: number }

/** Velocímetro em arco com o caminhão girando no meio. */
export function TruckGauge({ truckRef, timeScale }: Props) {
  const { speed, online, km, max, movingShare } = useTrip(truckRef, timeScale)
  // arredonda antes de comparar, para não marcar excesso com "60" na tela
  const status = !online ? 'offline' : Math.round(speed) > SPEED_LIMIT ? 'over' : speed > 3 ? 'moving' : 'stopped'

  return (
    <div className={`gauge gauge-${status}`}>
      <div className="gauge-head">
        <strong>V-001, {truck.name}</strong>
        <span className="gauge-status">{STATUS[status]}</span>
      </div>

      <div className="gauge-dial">
        <svg
          viewBox="0 -8 300 244"
          role="img"
          aria-label={online ? `${format(speed)} km/h, limite de ${SPEED_LIMIT} km/h` : 'Sem sinal'}
        >
          <path d={ARC} className="gauge-track" />
          <path d={ARC} className="gauge-fill" pathLength={100} strokeDasharray={`${(Math.min(speed, MAX_SPEED) / MAX_SPEED) * 100} 100`} />
          <path d={LIMIT_MARK} className="gauge-limit" />
          <text x={C.x} y="4" className="gauge-note">
            limite {SPEED_LIMIT}
          </text>
          <text x="64" y="232" className="gauge-note">
            0
          </text>
          <text x="236" y="232" className="gauge-note">
            {MAX_SPEED}
          </text>
          <text x={C.x} y="212" className="gauge-speed">
            {online ? format(speed) : '--'}
          </text>
          <text x={C.x} y="232" className="gauge-note">
            km/h
          </text>
        </svg>
        {TURNING_TRUCK}
      </div>

      <dl className="gauge-numbers">
        <div>
          <dt>Distância</dt>
          <dd>{format(km, 1)} km</dd>
        </div>
        <div>
          <dt>Máxima</dt>
          <dd>{format(max)} km/h</dd>
        </div>
        <div>
          <dt>Em movimento</dt>
          <dd>{movingShare}%</dd>
        </div>
      </dl>
    </div>
  )
}
