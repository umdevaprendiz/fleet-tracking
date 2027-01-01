import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { shapeInfo, TRUCK_SHAPES, type TruckShape } from '../src/modules/trucks/catalog'
import { TruckModel } from '../src/modules/trucks/TruckModel'
import { calm, Num, Sign } from './shared'
import './inicio.css'

const LIMIT = 60
const YAW = 152 // o caminhão vem na direção de quem olha, para a esquerda
const PITCH = 63

const ease = (t: number) => 1 - (1 - t) ** 3

/** Escala das cenas 3D conforme a janela. */
function useScale(measure: (w: number, h: number) => number) {
  const [k, setK] = useState(() => measure(innerWidth, innerHeight))
  useEffect(() => {
    const resize = () => setK(measure(innerWidth, innerHeight))
    addEventListener('resize', resize)
    return () => removeEventListener('resize', resize)
  }, [measure])
  return k
}

const heroScale = (w: number, h: number) => Math.max(0.44, w < h ? w / 1250 : Math.min(w / 1440, h / 900))
const benchScale = (w: number) => Math.min(1, Math.max(0.42, w / 1200))

/** A cena só se mexe enquanto está à vista: fora dela não gasta a máquina. */
function useOnScreen(ref: RefObject<HTMLElement | null>) {
  const [on, setOn] = useState(true)
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setOn(entry.isIntersecting))
    watcher.observe(ref.current!)
    return () => watcher.disconnect()
  }, [ref])
  return on
}

type BlockProps = { y: number; w: number; d: number; h: number }

const BLOCKS: (BlockProps & { at: number })[] = [
  { y: 330, w: 300, d: 200, h: 120, at: 0.02 },
  { y: 640, w: 420, d: 260, h: 70, at: 0.2 },
  { y: 300, w: 220, d: 180, h: 60, at: 0.44 },
  { y: 760, w: 260, d: 220, h: 190, at: 0.62 },
  { y: 360, w: 360, d: 200, h: 90, at: 0.8 },
  { y: -860, w: 360, d: 240, h: 130, at: 0.12 },
  { y: -700, w: 240, d: 180, h: 60, at: 0.42 },
  { y: -960, w: 420, d: 260, h: 170, at: 0.74 },
]

/** Um prédio: teto e quatro paredes, cada um no seu lugar no espaço. */
function Block({ y, w, d, h }: BlockProps) {
  return (
    <>
      <i className="roof" style={{ width: w, height: d, transform: `translate3d(0, ${y}px, ${h}px)` }} />
      <i className="wall" style={{ width: w, height: h, transform: `translate3d(0, ${y}px, ${h}px) rotateX(-90deg)` }} />
      <i className="wall" style={{ width: w, height: h, transform: `translate3d(0, ${y + d}px, ${h}px) rotateX(-90deg)` }} />
      <i className="wall dark" style={{ width: d, height: h, transform: `translate3d(0, ${y}px, ${h}px) rotateZ(90deg) rotateX(-90deg)` }} />
      <i className="wall dark" style={{ width: d, height: h, transform: `translate3d(${w}px, ${y}px, ${h}px) rotateZ(90deg) rotateX(-90deg)` }} />
    </>
  )
}

/** Algo que fica para trás na estrada, em laço. */
const passing = (at: number): CSSProperties => ({ transform: `translateX(${1900 - at * 3800}px)`, animationDelay: `${-at * 7}s` })

/** Um objeto em pé, virado para quem olha. */
const standing = (y: number) => ({ transform: `translate3d(0, ${y}px, 0) rotateZ(${-YAW}deg) rotateX(-90deg)` })

function Hero({ open }: { open: () => void }) {
  const world = useRef<HTMLDivElement>(null)
  const rig = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const leftAt = useRef(0)
  const section = useRef<HTMLElement>(null)
  const born = useRef(0)
  const visible = useOnScreen(section)
  const [speed, setSpeed] = useState(54)
  const [leaving, setLeaving] = useState(false)
  const k = useScale(heroScale)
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
      yaw += (YAW + pointer.current.x * 12 - yaw) * 0.05
      pitch += (PITCH - pointer.current.y * 8 - pitch) * 0.05
      world.current!.style.transform = `rotateX(${pitch - (1 - enter) * 30}deg) rotateZ(${yaw + (1 - enter) * 34}deg)`
      // chega de longe na entrada e arranca quando o painel é aberto
      const out = leftAt.current ? 2600 * Math.min(1, (now - leftAt.current) / 750) ** 2 : 0
      rig.current!.style.transform = `translateX(${out - 1500 * (1 - enter)}px)`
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

  const { rear, front } = shapeInfo('carreta-bau')
  const size = 730 / (front - rear)

  return (
    <section
      ref={section}
      className={`hero3d${leaving ? ' leaving' : ''}${visible ? '' : ' asleep'}`}
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect()
        pointer.current = { x: (e.clientX - box.left) / box.width - 0.5, y: (e.clientY - box.top) / box.height - 0.5 }
      }}
    >
      <div className="sky" />
      <div className="anchor" style={{ transform: `scale(${k})` }} aria-hidden="true">
        <div className="world" ref={world}>
          <div className="road">
            <div className="dashes" />
          </div>
          {BLOCKS.map(({ at, ...block }) => (
            <div className="pass" style={passing(at)} key={at}>
              <Block {...block} />
            </div>
          ))}
          <div className="pass" style={passing(0.3)}>
            <div className="stand" style={standing(210)}>
              <span className="post" />
              <Sign value={LIMIT} size={120} />
            </div>
          </div>
          {[0.05, 0.55].map((at) => (
            <div className="pass" style={passing(at)} key={at}>
              <div className="stand lamp" style={standing(-410)}>
                <span className="post" />
              </div>
            </div>
          ))}
          <div className="rig" ref={rig}>
            <div className="rig-shadow" />
            <div
              className="rig-truck"
              style={{ transform: `scale3d(${size}, ${size}, ${size}) translateX(${-(rear + front) / 2}px)`, '--cab': '#ffc400', '--cargo': '#ffffff' } as CSSProperties}
            >
              <TruckModel shape="carreta-bau" />
            </div>
          </div>
        </div>
      </div>
      <div className="shade" />

      <header>
        <b className="brand">frota</b>
        <button className="ghost" onClick={leave}>Abrir o painel</button>
      </header>

      <div className="pitch">
        <h1>Saiba onde está cada caminhão.</h1>
        <p>Posição, velocidade e avisos da sua frota no mapa, enquanto ela roda.</p>
        <div className="actions">
          <button className="go" onClick={leave}>Abrir o painel</button>
          <button className="ghost" onClick={() => document.getElementById('tipos')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })}>
            Ver como funciona
          </button>
        </div>
      </div>

      <div className="tag-spot">
        <div style={{ transform: `translate(${60 * k}px, ${-400 * k}px)` }}>
          <div className={over ? 'tag over' : 'tag'}>
            <span className="tag-id">
              <strong>QFB4E21</strong>
              <small>{over ? 'Acima do limite' : 'Em movimento'}</small>
            </span>
            <span className="tag-speed">
              <b><Num value={speed} ms={240} /></b>
              <small>km/h</small>
            </span>
          </div>
        </div>
      </div>

      <p className={over ? 'notice show' : 'notice'} role="status">
        {over ? `Aviso aberto: QFB4E21 passou de ${LIMIT} km/h.` : ''}
      </p>
    </section>
  )
}

function Showroom() {
  const [picked, setPicked] = useState<TruckShape>('carreta-bau')
  const section = useRef<HTMLElement>(null)
  const spinner = useRef<HTMLDivElement>(null)
  const angle = useRef(24)
  const grab = useRef<number | null>(null)
  const visible = useOnScreen(section)
  const k = useScale(benchScale)
  const shape = shapeInfo(picked)
  const size = 560 / Math.max(shape.front - shape.rear, 52)

  const turn = (degrees: number) => {
    angle.current += degrees
    spinner.current!.style.transform = `rotateZ(${angle.current}deg)`
  }

  // gira sozinho enquanto está na tela e ninguém está segurando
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
    <section className="showroom" id="tipos" ref={section}>
      <h2>Onze tipos de caminhão, cada um com o próprio formato</h2>
      <div
        className="bench"
        style={{ height: 560 * k }}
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
              <div className="bench-shadow" style={{ width: (shape.front - shape.rear) * size + 60, marginLeft: -((shape.front - shape.rear) * size + 60) / 2 }} />
              <div
                key={picked}
                className="bench-truck"
                style={{ transform: `scale3d(${size}, ${size}, ${size}) translateX(${-(shape.rear + shape.front) / 2}px)`, '--cab': '#ffc400', '--cargo': '#eef0f6' } as CSSProperties}
              >
                <TruckModel shape={picked} />
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="bench-name">{shape.name}</p>
      <p className="bench-hint">Arraste o caminhão para girar</p>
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
  ['Velocidade', 'Até 20% acima do limite é atenção. Mais que isso é crítico.'],
  ['Áreas', 'Entrar em área restrita ou sair da área de operação é crítico.'],
  ['Parada', 'Parada fora do normal vira aviso, com o local e há quanto tempo dura.'],
  ['Sinal', 'Caminhão que some em alta velocidade é tratado como crítico.'],
]

export function Inicio({ open }: { open: () => void }) {
  return (
    <div className="inicio">
      <Hero open={open} />
      <Showroom />
      <section className="rules">
        <div>
          <h2>Você é avisado quando algo foge do normal</h2>
          <p>Todo aviso nasce aberto, alguém confirma que viu e depois ele é resolvido.</p>
        </div>
        <dl>
          {RULES.map(([name, text]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <footer>
        <h2>Veja sua frota agora</h2>
        <button className="go" onClick={open}>Abrir o painel</button>
      </footer>
    </div>
  )
}
