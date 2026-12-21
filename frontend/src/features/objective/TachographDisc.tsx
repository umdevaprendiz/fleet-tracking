import { useEffect, useRef, type RefObject } from 'react'
import { SPEED_LIMIT } from '../simulation/useTruckSimulation'
import type { TruckState } from '../simulation/types'

const C = 200
/** Segundos de tela para uma volta, que no disco vale um dia. */
const DAY = 120
const SAMPLE = 0.25
/** Um dia em 2 minutos: cada segundo de tela são 12 minutos de estrada. */
const KM_PER_KMH = 0.2

type Sample = { angle: number; speed: number; km: number }

const speedRadius = (speed: number) => 80 + Math.min(speed, 100) * 0.92
/** Zigue-zague da distância, como no disco de verdade: um vai e volta a cada 25 km. */
const distanceRadius = (km: number) => 54 + Math.abs(((km / 25) % 1) * 2 - 1) * 8

function at(angle: number, radius: number) {
  const rad = (angle * Math.PI) / 180
  return `${(C + radius * Math.sin(rad)).toFixed(1)} ${(C - radius * Math.cos(rad)).toFixed(1)}`
}

/** Inventa o começo do dia para o disco não aparecer em branco. */
function earlierToday(): (Sample | null)[] {
  const samples: Sample[] = []
  let speed = 0
  let target = 0
  let hold = 4
  let km = 0
  for (let angle = -250; angle < 0; angle += (SAMPLE / DAY) * 360) {
    hold -= SAMPLE
    if (hold <= 0) {
      target = Math.random() < 0.2 ? 0 : 34 + Math.random() * 44
      hold = 3 + Math.random() * 7
    }
    speed += (target - speed) * 0.3
    km += speed * SAMPLE * KM_PER_KMH
    samples.push({ angle, speed: Math.max(0, speed + Math.random() * 3 - 1.5), km })
  }
  return samples
}

const HOURS = Array.from({ length: 24 }, (_, index) => index + 1)
const TICKS = Array.from({ length: 96 }, (_, index) => index * 3.75)
const RINGS = [0, 20, 40, 60, 80, 100]

export function TachographDisc({ truckRef }: { truckRef: RefObject<TruckState> }) {
  const paperRef = useRef<SVGGElement>(null)
  const normalRef = useRef<SVGPathElement>(null)
  const overRef = useRef<SVGPathElement>(null)
  const driveRef = useRef<SVGPathElement>(null)
  const restRef = useRef<SVGPathElement>(null)
  const distanceRef = useRef<SVGPathElement>(null)
  const speedRef = useRef<SVGTextElement>(null)
  const kmRef = useRef<SVGTextElement>(null)

  useEffect(() => {
    const samples = earlierToday()
    let km = samples.at(-1)?.km ?? 0
    let clock = 0
    let since = SAMPLE
    let last = performance.now()
    let frame = 0

    const draw = () => {
      let normal = ''
      let over = ''
      let drive = ''
      let rest = ''
      let distance = ''
      for (let i = 1; i < samples.length; i++) {
        const a = samples[i - 1]
        const b = samples[i]
        if (!a || !b) continue // sem sinal: fica um buraco no traço
        const trace = `M${at(a.angle, speedRadius(a.speed))}L${at(b.angle, speedRadius(b.speed))}`
        if (b.speed > SPEED_LIMIT) over += trace
        else normal += trace
        const band = `M${at(a.angle, 70)}L${at(b.angle, 70)}`
        if (b.speed > 3) drive += band
        else rest += band
        distance += `M${at(a.angle, distanceRadius(a.km))}L${at(b.angle, distanceRadius(b.km))}`
      }
      normalRef.current?.setAttribute('d', normal)
      overRef.current?.setAttribute('d', over)
      driveRef.current?.setAttribute('d', drive)
      restRef.current?.setAttribute('d', rest)
      distanceRef.current?.setAttribute('d', distance)
    }

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      clock += dt
      since += dt
      const angle = (clock / DAY) * 360
      // O papel gira e a agulha fica parada no alto, como no aparelho.
      paperRef.current?.setAttribute('transform', `rotate(${-angle} ${C} ${C})`)

      if (since >= SAMPLE) {
        const truck = truckRef.current
        km += truck.speed * since * KM_PER_KMH
        since = 0
        samples.push(truck.online ? { angle, speed: Math.max(0, truck.speed + Math.random() * 3 - 1.5), km } : null)
        // o que ficou a quase uma volta atrás é apagado
        while (samples.length && (!samples[0] || samples[0].angle < angle - 330)) samples.shift()
        draw()
        if (speedRef.current) speedRef.current.textContent = truck.online ? String(Math.round(truck.speed)) : '--'
        if (kmRef.current) kmRef.current.textContent = `${Math.round(km)} km`
      }
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [truckRef])

  return (
    <svg className="tacho" viewBox="0 0 400 400" role="img" aria-label="Disco de tacógrafo com a velocidade do caminhão V-001">
      <circle cx={C} cy={C} r="197" className="tacho-paper" />
      <g ref={paperRef}>
        {TICKS.map((angle) => (
          <line key={angle} className="tacho-print" x1={C} y1="12" x2={C} y2={angle % 15 === 0 ? 24 : 19} transform={`rotate(${angle} ${C} ${C})`} />
        ))}
        {HOURS.map((hour) => (
          <text key={hour} className="tacho-hour" x={C} y="11" transform={`rotate(${hour * 15} ${C} ${C})`}>
            {hour}
          </text>
        ))}
        {RINGS.map((speed) => (
          <circle key={speed} cx={C} cy={C} r={speedRadius(speed)} className={speed === SPEED_LIMIT ? 'tacho-limit' : 'tacho-print'} />
        ))}
        {[0, 120, 240].map((angle) => (
          <g key={angle} transform={`rotate(${angle} ${C} ${C})`}>
            {RINGS.slice(1).map((speed) => (
              <text key={speed} className="tacho-scale" x={C} y={C - speedRadius(speed) - 1}>
                {speed}
              </text>
            ))}
          </g>
        ))}
        <path ref={normalRef} className="tacho-trace" />
        <path ref={overRef} className="tacho-trace tacho-over" />
        <path ref={driveRef} className="tacho-drive" />
        <path ref={restRef} className="tacho-rest" />
        <path ref={distanceRef} className="tacho-distance" />
      </g>

      {/* centro do disco: os dados que o motorista preenche */}
      <circle cx={C} cy={C} r="47" className="tacho-hub" />
      <text x={C} y="176" className="tacho-field">V-001</text>
      <text x={C} y="206" className="tacho-speed" ref={speedRef}>--</text>
      <text x={C} y="219" className="tacho-field">km/h</text>
      <text x={C} y="235" className="tacho-field" ref={kmRef} />

      <path d="M192 1h16l-8 13z" className="tacho-stylus" />
    </svg>
  )
}
