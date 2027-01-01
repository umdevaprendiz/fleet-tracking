import { Gauge, MapPin, Timer, WifiOff } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { shapeInfo, TRUCK_SHAPES, type TruckShape } from '../src/modules/trucks/catalog'
import { TruckModel } from '../src/modules/trucks/TruckModel'
import { Film } from './Film'
import type { Screen } from './main'
import { calm } from './shared'
import './pagina.css'

type Open = (screen?: Screen) => void

const go = (id: string, block: ScrollLogicalPosition = 'start') => document.getElementById(id)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block })

/** Rola até o primeiro capítulo da viagem. */
const showTrip = () => {
  const page = document.querySelector('.pagina')!
  page.scrollTo({ top: innerHeight * 0.9, behavior: calm ? 'auto' : 'smooth' })
}

function Types() {
  const [picked, setPicked] = useState<TruckShape>('betoneira')
  const bench = useRef<HTMLDivElement>(null)
  const spinner = useRef<HTMLDivElement>(null)
  const angle = useRef(28)
  const grab = useRef<number | null>(null)
  const [size, setSize] = useState({ k: 0.8, visible: false })
  const shape = shapeInfo(picked)
  const length = 520 / Math.max(shape.front - shape.rear, 52)

  const turn = (degrees: number) => {
    angle.current += degrees
    spinner.current!.style.transform = `rotateZ(${angle.current}deg)`
  }

  useEffect(() => {
    const resize = new ResizeObserver(([e]) => setSize((s) => ({ ...s, k: e.contentRect.width / 820 })))
    const seen = new IntersectionObserver(([e]) => setSize((s) => ({ ...s, visible: e.isIntersecting })))
    resize.observe(bench.current!)
    seen.observe(bench.current!)
    return () => {
      resize.disconnect()
      seen.disconnect()
    }
  }, [])

  useEffect(() => {
    turn(0)
    if (calm || !size.visible) return
    let frame = requestAnimationFrame(function step() {
      if (grab.current === null) turn(0.22)
      frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [size.visible])

  return (
    <section className="types" id="tipos">
      <h2>Onze tipos de caminhão</h2>
      <p>Cada um com o próprio formato. Arraste para girar.</p>
      <div
        className="bench"
        ref={bench}
        style={{ height: 500 * size.k }}
        onPointerDown={(e) => {
          grab.current = e.clientX
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (grab.current === null) return
          turn((grab.current - e.clientX) * 0.45)
          grab.current = e.clientX
        }}
        onPointerUp={() => (grab.current = null)}
        onPointerCancel={() => (grab.current = null)}
      >
        <div className="bench-anchor" style={{ transform: `scale(${size.k})` }} aria-hidden="true">
          <div className="floor">
            <div className="turntable" />
            <div className="spinner" ref={spinner}>
              <div className="bench-shadow" />
              <div
                key={picked}
                className="bench-truck"
                style={{ transform: `scale3d(${length}, ${length}, ${length}) translateX(${-(shape.rear + shape.front) / 2}px)`, '--cab': '#ffc400', '--cargo': '#f4f5ff' } as CSSProperties}
              >
                <TruckModel shape={picked} />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="choices">
        {TRUCK_SHAPES.map((item) => (
          <button key={item.id} className={item.id === picked ? 'on' : ''} aria-pressed={item.id === picked} onClick={() => setPicked(item.id)}>
            {item.name}
          </button>
        ))}
      </div>
    </section>
  )
}

const RULES = [
  { Icon: Gauge, title: 'Velocidade', text: 'Até 20% acima do limite é atenção. Mais que isso é crítico.' },
  { Icon: MapPin, title: 'Áreas', text: 'Entrar em área restrita ou sair da área de operação é crítico.' },
  { Icon: Timer, title: 'Parada', text: 'Parada fora do normal vira aviso, com o local e há quanto tempo dura.' },
  { Icon: WifiOff, title: 'Sinal', text: 'Caminhão que some em alta velocidade é tratado como crítico.' },
]

function Alerts() {
  return (
    <section className="rules" id="avisos">
      <h2>Quando algo foge do normal, você fica sabendo</h2>
      <p>Todo aviso nasce aberto, alguém confirma que viu e depois ele é resolvido.</p>
      <ul>
        {RULES.map(({ Icon, title, text }) => (
          <li key={title}>
            <i><Icon size={22} /></i>
            <strong>{title}</strong>
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Ending({ open }: { open: Open }) {
  return (
    <>
      <section className="ending">
        <svg viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true">
          <path d="M -20 340 C 200 420, 330 180, 560 250 S 860 390, 990 220 S 1130 20, 1230 60" vectorEffect="non-scaling-stroke" />
        </svg>
        <h2>Abra o painel e veja onde cada um está</h2>
        <button className="btn" onClick={() => open()}>Abrir o painel</button>
      </section>
      <footer className="base">
        <b className="brand">frota</b>
        <nav>
          <button onClick={() => open('hoje')}>Hoje</button>
          <button onClick={() => open('mapa')}>Ao vivo</button>
          <button onClick={() => open('frota')}>Frota</button>
        </nav>
        <span>Rastreamento e telemetria da sua frota</span>
      </footer>
    </>
  )
}

export function Pagina({ open }: { open: Open }) {
  return (
    <div className="pagina">
      <header className="top">
        <b className="brand">frota</b>
        <nav>
          <button onClick={showTrip}>Como funciona</button>
          <button onClick={() => go('tipos')}>Caminhões</button>
          <button onClick={() => go('avisos')}>Avisos</button>
        </nav>
        <button className="btn" onClick={() => open()}>Abrir o painel</button>
      </header>
      <Film open={() => open()} how={showTrip} />
      <Types />
      <Alerts />
      <Ending open={open} />
    </div>
  )
}
