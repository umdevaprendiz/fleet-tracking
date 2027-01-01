import { ArrowDown, ArrowRight, Gauge, MapPin, Timer, WifiOff } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { ROUTE } from '../src/modules/simulation/route'
import { shapeInfo, TRUCK_SHAPES, type TruckShape } from '../src/modules/trucks/catalog'
import { TruckModel } from '../src/modules/trucks/TruckModel'
import { calm, Num, Sign } from './shared'
import type { Screen } from './main'
import './entrada.css'

type Open = (screen?: Screen) => void

const LIMIT = 60
const YAW = 130
const PITCH = 62

const clamp = (v: number) => Math.max(0, Math.min(1, v))
const ease = (t: number) => 1 - (1 - t) ** 3
const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })

function useWidth(ref: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(600)
  useEffect(() => {
    const watcher = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    watcher.observe(ref.current!)
    return () => watcher.disconnect()
  }, [ref])
  return width
}

/** A cena só se mexe enquanto está à vista. */
function useOnScreen(ref: RefObject<HTMLElement | null>) {
  const [on, setOn] = useState(true)
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setOn(entry.isIntersecting))
    watcher.observe(ref.current!)
    return () => watcher.disconnect()
  }, [ref])
  return on
}

const Button = ({ children, ghost, onClick }: { children: ReactNode; ghost?: boolean; onClick: () => void }) => (
  <button className={ghost ? 'btn ghost' : 'btn'} onClick={onClick}>
    {children}
    {!ghost && <ArrowRight size={17} />}
  </button>
)

const truckStyle = (shape: TruckShape, length: number, cab = '#ffd60a', cargo = '#ffffff') => {
  const { rear, front } = shapeInfo(shape)
  const size = length / Math.max(front - rear, 52)
  return { transform: `scale3d(${size}, ${size}, ${size}) translateX(${-(rear + front) / 2}px)`, '--cab': cab, '--cargo': cargo } as CSSProperties
}

/* ------------------------------------------------------------------ abertura */

type BlockProps = { y: number; w: number; d: number; h: number }

const BLOCKS: (BlockProps & { at: number })[] = [
  { y: 270, w: 210, d: 170, h: 250, at: 0.0 },
  { y: 560, w: 260, d: 220, h: 470, at: 0.11 },
  { y: 300, w: 240, d: 160, h: 160, at: 0.22 },
  { y: 720, w: 220, d: 200, h: 360, at: 0.33 },
  { y: 280, w: 180, d: 180, h: 330, at: 0.45 },
  { y: 600, w: 300, d: 220, h: 230, at: 0.57 },
  { y: 320, w: 260, d: 180, h: 200, at: 0.68 },
  { y: 760, w: 240, d: 220, h: 520, at: 0.79 },
  { y: 280, w: 200, d: 170, h: 280, at: 0.89 },
  { y: -780, w: 280, d: 200, h: 90, at: 0.16 },
  { y: -720, w: 240, d: 180, h: 60, at: 0.5 },
  { y: -860, w: 320, d: 220, h: 120, at: 0.82 },
]

function Block({ y, w, d, h }: BlockProps) {
  return (
    <>
      <i className="roof" style={{ width: w, height: d, transform: `translate3d(0, ${y}px, ${h}px)` }} />
      <i className="wall" style={{ width: w, height: h, transform: `translate3d(0, ${y}px, ${h}px) rotateX(-90deg)` }} />
      <i className="wall" style={{ width: w, height: h, transform: `translate3d(0, ${y + d}px, ${h}px) rotateX(-90deg)` }} />
      <i className="wall side" style={{ width: d, height: h, transform: `translate3d(0, ${y}px, ${h}px) rotateZ(90deg) rotateX(-90deg)` }} />
      <i className="wall side" style={{ width: d, height: h, transform: `translate3d(${w}px, ${y}px, ${h}px) rotateZ(90deg) rotateX(-90deg)` }} />
    </>
  )
}

const passing = (at: number): CSSProperties => ({ transform: `translateX(${1900 - at * 3800}px)`, animationDelay: `${-at * 9}s` })

function Hero({ open }: { open: Open }) {
  const panel = useRef<HTMLDivElement>(null)
  const world = useRef<HTMLDivElement>(null)
  const rig = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const leftAt = useRef(0)
  const born = useRef(0)
  const [speed, setSpeed] = useState(54)
  const [leaving, setLeaving] = useState(false)
  const visible = useOnScreen(panel)
  const k = useWidth(panel) / 880
  const over = speed > LIMIT

  useEffect(() => {
    if (calm) {
      world.current!.style.transform = `rotateX(${PITCH}deg) rotateZ(${YAW}deg)`
      return
    }
    if (!visible) return
    born.current ||= performance.now()
    let frame = 0
    let told = 0
    let yaw = YAW
    let pitch = PITCH
    const tick = (now: number) => {
      const time = now - born.current
      const enter = ease(Math.min(1, time / 2400))
      yaw += (YAW + pointer.current.x * 14 - yaw) * 0.05
      pitch += (PITCH - pointer.current.y * 8 - pitch) * 0.05
      world.current!.style.transform = `rotateX(${pitch - (1 - enter) * 34}deg) rotateZ(${yaw + (1 - enter) * 30}deg)`
      const out = leftAt.current ? 2400 * Math.min(1, (now - leftAt.current) / 750) ** 2 : 0
      rig.current!.style.transform = `translateX(${out - 1300 * (1 - enter)}px)`
      if (now - told > 250) {
        told = now
        setSpeed(Math.round(57 + 11 * Math.sin(time / 2600 - 1.4)))
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [visible])

  const leave = () => {
    if (calm) return open()
    leftAt.current = performance.now()
    setLeaving(true)
    setTimeout(open, 700)
  }

  return (
    <section className={`opening${leaving ? ' leaving' : ''}${visible ? '' : ' asleep'}`}>
      <div className="copy">
        <h1>
          Saiba onde está
          <br />
          cada caminhão,
          <br />
          <mark>em tempo real.</mark>
        </h1>
        <p>Cada caminhão envia posição e velocidade. Você vê a frota no mapa e é avisado quando algo foge do normal.</p>
        <div className="actions">
          <Button onClick={leave}>Abrir o painel</Button>
          <Button ghost onClick={() => go('viagem')}>Ver como funciona</Button>
        </div>
        <small>11 tipos de caminhão · avisos na hora · trajeto gravado</small>
        <div className="follows">
          <span>O que o painel acompanha</span>
          <ul>
            <li><Gauge size={18} />Velocidade</li>
            <li><MapPin size={18} />Áreas no mapa</li>
            <li><WifiOff size={18} />Sinal e paradas</li>
          </ul>
        </div>
      </div>

      <div
        className="scene"
        ref={panel}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect()
          pointer.current = { x: (e.clientX - box.left) / box.width - 0.5, y: (e.clientY - box.top) / box.height - 0.5 }
        }}
      >
        <div className="anchor" style={{ transform: `scale(${k})` }} aria-hidden="true">
          <div className="world" ref={world}>
            <div className="ground" />
            <div className="road">
              <div className="dashes" />
            </div>
            {BLOCKS.map(({ at, ...block }) => (
              <div className="pass" style={passing(at)} key={`${at}${block.y}`}>
                <Block {...block} />
              </div>
            ))}
            <div className="pass" style={passing(0.3)}>
              <div className="stand" style={{ transform: `translate3d(0, 200px, 0) rotateZ(${-YAW}deg) rotateX(-90deg)` }}>
                <span className="post" />
                <Sign value={LIMIT} size={116} />
              </div>
            </div>
            <div className="rig" ref={rig}>
              <div className="rig-shadow" />
              <div className="rig-truck" style={truckStyle('carreta-bau', 640)}>
                <TruckModel shape="carreta-bau" />
              </div>
            </div>
          </div>
        </div>

        <div className={over ? 'live over' : 'live'}>
          <span className="chip">{over ? 'Acima do limite' : 'Ao vivo'}</span>
          <div className="card">
            <strong>QFB4E21</strong>
            <b><Num value={speed} ms={240} /></b>
            <small>km/h</small>
          </div>
        </div>
        <p className={over ? 'toast show' : 'toast'} role="status">
          {over && <><i />Aviso aberto: passou de {LIMIT} km/h</>}
        </p>
        <button className="scroll-hint" onClick={() => go('viagem')}>
          <i><ArrowDown size={16} /></i>
          Role e acompanhe uma viagem
        </button>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ viagem */

const MAP = (() => {
  const lats = ROUTE.map((p) => p[0])
  const lons = ROUTE.map((p) => p[1])
  const [top, bottom, left, right] = [Math.max(...lats), Math.min(...lats), Math.min(...lons), Math.max(...lons)]
  const scale = Math.min(520 / (right - left), 300 / (top - bottom))
  const dx = (600 - (right - left) * scale) / 2
  const dy = (380 - (top - bottom) * scale) / 2
  const points = ROUTE.map(([lat, lon]) => `${(dx + (lon - left) * scale).toFixed(1)} ${(dy + (top - lat) * scale).toFixed(1)}`)
  return `M ${points.join(' L ')}`
})()

const STEPS = [
  { time: '08:10', label: 'Sai do pátio', title: 'O caminhão sai do pátio.', text: 'A posição e a velocidade começam a chegar, leitura por leitura, e o mapa acompanha.' },
  { time: '08:42', label: 'Passa do limite', title: 'Passa do limite.', text: '74 km/h numa via de 60. Até 20% acima é atenção. Aqui já passou disso, então é crítico.' },
  { time: '08:43', label: 'Você é avisado', title: 'Você é avisado.', text: 'O aviso guarda o pico, a duração e o local. Alguém confirma que viu e depois ele é resolvido.' },
]

function useScrollProgress(ref: RefObject<HTMLElement | null>) {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const section = ref.current!
    const scroller = section.closest('.entrada')!
    const read = () => {
      const box = section.getBoundingClientRect()
      setProgress(Math.round(clamp(-box.top / (box.height - innerHeight)) * 500) / 500)
    }
    read()
    scroller.addEventListener('scroll', read, { passive: true })
    addEventListener('resize', read)
    return () => {
      scroller.removeEventListener('scroll', read)
      removeEventListener('resize', read)
    }
  }, [ref])
  return progress
}

function Trip() {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const route = useRef<SVGPathElement>(null)
  const marker = useRef<SVGGElement>(null)
  const progress = useScrollProgress(section)
  const k = Math.min(1.1, useWidth(stage) / 700)
  const step = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2
  const speed = Math.round(progress < 0.34 ? 140 * progress : progress < 0.68 ? 48 + 26 * clamp((progress - 0.34) / 0.16) : 74 - 22 * clamp((progress - 0.68) / 0.2))
  const along = 0.04 + progress * 0.7

  useEffect(() => {
    const path = route.current!
    const p = path.getPointAtLength(path.getTotalLength() * along)
    marker.current!.setAttribute('transform', `translate(${p.x} ${p.y})`)
  }, [along])

  return (
    <section className="trip" id="viagem" ref={section}>
      <div className="sticky">
        <div className="story">
          <span className="count">{String(step + 1).padStart(2, '0')} <em>/ 03 · uma viagem</em></span>
          <span className="time">{STEPS[step].time}</span>
          <div className="say" key={step}>
            <h2>{STEPS[step].title}</h2>
            <p>{STEPS[step].text}</p>
          </div>
          <div className="bar"><i style={{ width: `${progress * 100}%` }} /></div>
          <ol>
            {STEPS.map((s, i) => (
              <li key={s.time} className={i <= step ? 'on' : ''}>{s.time} {s.label}</li>
            ))}
          </ol>
        </div>

        <div className="device-stage" ref={stage}>
          <div className="rigging" style={{ transform: `translate(-50%, -50%) scale(${k})` }}>
            <div className="device" style={{ transform: `rotateY(${-24 + progress * 20}deg) rotateX(${11 - progress * 7}deg)` }}>
              <div className="screen">
                <header><b>frota</b><span>Ao vivo</span></header>
                <svg viewBox="0 0 600 380" role="img" aria-label="Trajeto do caminhão no mapa">
                  <g className="streets">
                    {Array.from({ length: 16 }, (_, i) => <path key={`h${i}`} d={`M -20 ${i * 30 - 20} L 620 ${i * 30 + 40}`} />)}
                    {Array.from({ length: 20 }, (_, i) => <path key={`v${i}`} d={`M ${i * 38 - 20} -20 L ${i * 38 - 70} 400`} />)}
                  </g>
                  <path className="park" d="M 40 40 h 130 l 20 80 -120 30 z M 400 250 h 120 v 80 h -140 z" />
                  <path className="planned" d={MAP} />
                  <path className="done" ref={route} d={MAP} pathLength={1} strokeDasharray={`${along} 1`} />
                  <g ref={marker}>
                    <circle r="17" className={step === 1 ? 'halo hot' : 'halo'} />
                    <circle r="8" className={step === 1 ? 'spot hot' : 'spot'} />
                  </g>
                </svg>
                <footer>
                  <span><strong>QFB4E21</strong>Carreta baú</span>
                  <span className={speed > LIMIT ? 'speed hot' : 'speed'}><b>{speed}</b>km/h</span>
                </footer>
              </div>
              <div className={step === 0 ? 'pop a show' : 'pop a'}>
                <span className="chip">08:10</span>
                <strong>Saiu do pátio</strong>
                <small>Primeira leitura recebida</small>
              </div>
              <div className={step === 1 ? 'pop b show' : 'pop b'}>
                <span className="chip">08:42</span>
                <strong className="red">74 km/h</strong>
                <small>Em via de 60</small>
              </div>
              <div className={step === 2 ? 'pop c show' : 'pop c'}>
                <span className="chip">08:43</span>
                <strong>Aviso crítico</strong>
                <small>Aberto, aguardando confirmação</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ tipos */

function Types() {
  const [picked, setPicked] = useState<TruckShape>('carreta-bau')
  const bench = useRef<HTMLDivElement>(null)
  const spinner = useRef<HTMLDivElement>(null)
  const angle = useRef(28)
  const grab = useRef<number | null>(null)
  const visible = useOnScreen(bench)
  const k = useWidth(bench) / 860
  const shape = shapeInfo(picked)

  const turn = (degrees: number) => {
    angle.current += degrees
    spinner.current!.style.transform = `rotateZ(${angle.current}deg)`
  }

  useEffect(() => {
    turn(0)
    if (calm || !visible) return
    let frame = requestAnimationFrame(function step() {
      if (grab.current === null) turn(0.22)
      frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [visible])

  return (
    <section className="types" id="tipos">
      <div className="types-copy">
        <h2>Onze tipos de caminhão.</h2>
        <p>Cada um aparece com o próprio formato, para você reconhecer no mapa sem ler a placa.</p>
        <ul>
          {TRUCK_SHAPES.map((item) => (
            <li key={item.id}>
              <button className={item.id === picked ? 'on' : ''} aria-pressed={item.id === picked} onClick={() => setPicked(item.id)}>{item.name}</button>
            </li>
          ))}
        </ul>
      </div>
      <div
        className="bench"
        ref={bench}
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
        <div className="bench-anchor" style={{ transform: `scale(${k})` }} aria-hidden="true">
          <div className="floor">
            <div className="turntable" />
            <div className="spinner" ref={spinner}>
              <div className="bench-shadow" />
              <div key={picked} className="bench-truck" style={truckStyle(picked, 540)}>
                <TruckModel shape={picked} />
              </div>
            </div>
          </div>
        </div>
        <span className="chip">{shape.name}</span>
        <small>Arraste para girar</small>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ avisos */

const RULES = [
  { Icon: Gauge, title: 'Velocidade', text: 'Até 20% acima do limite é atenção. Mais que isso é crítico.' },
  { Icon: MapPin, title: 'Áreas', text: 'Entrar em área restrita ou sair da área de operação é crítico.' },
  { Icon: Timer, title: 'Parada', text: 'Parada fora do normal vira aviso, com o local e há quanto tempo dura.' },
  { Icon: WifiOff, title: 'Sinal', text: 'Caminhão que some em alta velocidade é tratado como crítico.' },
]

function Alerts() {
  return (
    <section className="alerts" id="avisos">
      <div>
        <h2>Algo fugiu do normal.<br />Você fica sabendo.</h2>
        <p>Todo aviso nasce aberto, alguém confirma que viu e depois ele é resolvido.</p>
        <ul>
          {RULES.map(({ Icon, title, text }) => (
            <li key={title}>
              <i><Icon size={18} /></i>
              <strong>{title}</strong>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="monument" aria-hidden="true">
        <div className="coin">
          {Array.from({ length: 18 }, (_, i) => <i key={i} style={{ transform: `translateZ(${-18 * 3 + i * 3}px)` }} />)}
          <b>60</b>
        </div>
        <span className="pole" />
        <div className="tag one"><small>Atenção</small>até 72 km/h</div>
        <div className="tag two"><small>Crítico</small>acima de 72 km/h</div>
        <div className="tag three"><small>Zona escolar</small>limite próprio</div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ fim */

function Ending({ open }: { open: Open }) {
  return (
    <div className="ending">
      <section>
        <svg viewBox="0 0 600 380" preserveAspectRatio="none" aria-hidden="true">
          <path d={MAP} vectorEffect="non-scaling-stroke" />
        </svg>
        <h2>Abra o painel e veja<br />onde cada um está.</h2>
        <div className="actions">
          <Button onClick={() => open()}>Abrir o painel</Button>
          <Button ghost onClick={() => go('viagem')}>Ver como funciona</Button>
        </div>
      </section>
      <footer>
        <div>
          <b className="brand">frota</b>
          <p>Rastreamento e telemetria da sua frota.</p>
        </div>
        <nav>
          <span>Painel</span>
          <button onClick={() => open('hoje')}>Hoje</button>
          <button onClick={() => open('mapa')}>Ao vivo</button>
          <button onClick={() => open('frota')}>Frota</button>
        </nav>
        <nav>
          <span>Nesta página</span>
          <button onClick={() => go('viagem')}>Como funciona</button>
          <button onClick={() => go('tipos')}>Caminhões</button>
          <button onClick={() => go('avisos')}>Avisos</button>
        </nav>
      </footer>
    </div>
  )
}

export function Entrada({ open }: { open: Open }) {
  return (
    <div className="entrada">
      <header className="top">
        <b className="brand">frota</b>
        <nav>
          <button onClick={() => go('viagem')}>Como funciona</button>
          <button onClick={() => go('tipos')}>Caminhões</button>
          <button onClick={() => go('avisos')}>Avisos</button>
        </nav>
        <Button onClick={() => open()}>Abrir o painel</Button>
      </header>
      <Hero open={open} />
      <Trip />
      <Types />
      <Alerts />
      <Ending open={open} />
    </div>
  )
}
