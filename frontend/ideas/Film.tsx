// Abertura e viagem numa cena só: a rolagem leva a câmera atrás do caminhão.
import { Gauge } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createRenderer, lookAt, multiply, ortho, perspective, rotationY, rotationZ, translation, type Vec3 } from './engine3d'
import { calm, Num } from './shared'
import { buildTractor, buildTrailer, buildWheel, FRONT_AXLE, TRACTOR_WHEELS, TRAILER_AXLE, TRAILER_WHEELS, WHEEL_RADIUS } from './truck'
import { buildLandscape, buildTrail, LANE, LOOP, poseAt, TRIP, YARD_S, type Pose } from './world'

const LIMIT = 60

const clamp = (v: number) => Math.max(0, Math.min(1, v))
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const wrap = (v: number, period: number) => ((((v + period / 2) % period) + period) % period) - period / 2
const turnTo = (a: number, b: number, t: number) => a + wrap(b - a, Math.PI * 2) * t

/** Posições da câmera ao longo da rolagem. az 0 é de frente para o caminhão. */
const SHOTS = [
  { at: 0, az: 0.7, pitch: 0.23, dist: 27, shift: 0.43, whole: 0 },
  { at: 0.24, az: 1.9, pitch: 0.3, dist: 30, shift: 0.3, whole: 0 },
  { at: 0.56, az: 1.05, pitch: 0.24, dist: 27, shift: 0.34, whole: 0 },
  { at: 0.9, az: 0.9, pitch: 0.82, dist: 118, shift: 0.26, whole: 1 },
  { at: 1, az: 0.9, pitch: 0.82, dist: 118, shift: 0.26, whole: 1 },
]

const shotAt = (p: number) => {
  const next = Math.max(1, SHOTS.findIndex((s) => s.at >= p))
  const [a, b] = [SHOTS[next - 1], SHOTS[next]]
  const t = smooth(a.at, b.at, p)
  return { az: mix(a.az, b.az, t), pitch: mix(a.pitch, b.pitch, t), dist: mix(a.dist, b.dist, t), shift: mix(a.shift, b.shift, t), whole: mix(a.whole, b.whole, t) }
}

const STEPS = [
  { time: '08:10', title: 'O caminhão sai do pátio', text: 'A posição e a velocidade começam a chegar, leitura por leitura, e o mapa acompanha.' },
  { time: '08:42', title: 'Passa do limite', text: '74 km/h numa via de 60. Até 20% acima é atenção. Aqui já passou disso, então é crítico.' },
  { time: '08:43', title: 'Você é avisado', text: 'O aviso guarda o pico, a duração e o local. Alguém confirma que viu e depois ele é resolvido.' },
]

export function Film({ open, how }: { open: () => void; how: () => void }) {
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const tag = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const [hud, setHud] = useState({ step: -1, speed: 54 })
  const [flat, setFlat] = useState(false)
  const over = hud.speed > LIMIT

  useEffect(() => {
    const view = canvas.current!
    const renderer = createRenderer(view)
    if (!renderer) {
      setFlat(true)
      return
    }
    const land = renderer.upload(buildLandscape())
    const trail = renderer.upload(buildTrail())
    const tractorMesh = renderer.upload(buildTractor())
    const trailerMesh = renderer.upload(buildTrailer())
    const wheel = renderer.upload(buildWheel())
    const sun: Vec3 = [27, 47, 19]
    const light = multiply(ortho(38, 1, 130), lookAt(sun, [0, 0, 0]))

    let visible = true
    const watcher = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))
    watcher.observe(section.current!)

    let auto = YARD_S + 27
    let heading = poseAt(auto).heading
    let shown = 0
    let sharp = Math.min(1.25, devicePixelRatio)
    let slow = 0
    let last = performance.now()
    let told = 0
    const drift = { x: 0, y: 0 }
    const born = last
    let frame = requestAnimationFrame(function tick(now) {
      frame = requestAnimationFrame(tick)
      const elapsed = (now - last) / 1000
      const dt = Math.min(0.05, elapsed)
      last = now
      if (!visible) return

      // se a máquina não acompanha, desenha com menos pixels
      slow = elapsed > 0.024 && elapsed < 0.2 ? slow + 1 : Math.max(0, slow - 1)
      if (slow > 45 && sharp > 0.85) {
        sharp -= 0.2
        slow = 0
      }
      const dpr = sharp
      const [width, height] = [view.clientWidth, view.clientHeight]
      if (view.width !== Math.round(width * dpr) || view.height !== Math.round(height * dpr)) {
        view.width = Math.round(width * dpr)
        view.height = Math.round(height * dpr)
      }

      const box = section.current!.getBoundingClientRect()
      const target = clamp(-box.top / (box.height - innerHeight))
      // a câmera segue a rolagem com um pouco de inércia
      shown = calm ? target : shown + (target - shown) * Math.min(1, dt * 7)
      const p = shown
      const story = smooth(0.03, 0.18, p)
      const q = clamp((p - 0.16) / 0.74)
      if (!calm) auto += dt * 5
      const scripted = YARD_S - 2 + q * TRIP
      const s = auto + wrap(scripted - auto, LOOP) * story

      // cavalo e carreta dobram no pino-rei: cada um aponta conforme os próprios eixos
      const king = poseAt(s, LANE)
      const aim = (ahead: Pose, behind: Pose) => multiply(translation(king.x, 0, king.z), rotationY(-Math.atan2(ahead.z - behind.z, ahead.x - behind.x)))
      const tractor = aim(poseAt(s + FRONT_AXLE, LANE), king)
      const trailer = aim(king, poseAt(s - TRAILER_AXLE, LANE))
      const middle = poseAt(s - 1.8, LANE)
      heading = turnTo(heading, poseAt(s + 0.5).heading, Math.min(1, dt * 2.4))
      const spin = rotationZ(-s / WHEEL_RADIUS)
      const rolling = (base: Float32Array, wheels: [number, number][]) => wheels.map(([x, z]) => ({ mesh: wheel, model: multiply(base, multiply(translation(x, WHEEL_RADIUS, z), spin)) }))

      const shot = shotAt(p)
      drift.x += (pointer.current.x - drift.x) * 0.05
      drift.y += (pointer.current.y - drift.y) * 0.05
      const enter = calm ? 1 : 1 - (1 - clamp((now - born) / 2600)) ** 3
      const az = turnTo(heading - shot.az, 0.9, shot.whole) + drift.x * 0.35 + (1 - enter) * 0.9
      const pitch = shot.pitch + drift.y * 0.18 + (1 - enter) * 0.35
      const narrow = width / height < 1
      const dist = shot.dist * (narrow ? Math.max(1.45, 0.95 / (width / height)) : Math.max(1, 1.55 / (width / height))) + (1 - enter) * 28
      const look: Vec3 = [mix(middle.x, 0, shot.whole), mix(1.7, 0, shot.whole), mix(middle.z, 0, shot.whole)]
      const eye: Vec3 = [look[0] + Math.cos(az) * Math.cos(pitch) * dist, look[1] + Math.sin(pitch) * dist, look[2] + Math.sin(az) * Math.cos(pitch) * dist]
      const lens = perspective(0.56, width / height, 0.8, 400)
      // desloca a cena para o lado livre do texto
      lens[8] = narrow ? 0 : -shot.shift
      // no celular a cena desce para o título caber; na viagem ela sobe, acima do cartão
      lens[9] = narrow ? mix(0.34, -0.1, story) : 0.04
      const viewProj = multiply(lens, lookAt(eye, look))

      renderer.render(
        [
          { mesh: land },
          { mesh: tractorMesh, model: tractor },
          { mesh: trailerMesh, model: trailer },
          ...rolling(tractor, TRACTOR_WHEELS),
          ...rolling(trailer, TRAILER_WHEELS),
          { mesh: trail, count: trail.count * q, shadow: false },
        ],
        { viewProj, eye, light, fog: [0.925, 0.937, 1], fogRange: [dist + 22, dist + 95] },
      )

      // a etiqueta acompanha o caminhão na tela
      const roof = poseAt(s + 2.4, LANE)
      const top: Vec3 = [roof.x, 4.5, roof.z]
      const clip = [0, 1, 3].map((r) => viewProj[r] * top[0] + viewProj[4 + r] * top[1] + viewProj[8 + r] * top[2] + viewProj[12 + r])
      tag.current!.style.transform = `translate(${(clip[0] / clip[2] / 2 + 0.5) * width}px, ${(0.5 - clip[1] / clip[2] / 2) * height}px) translate(-50%, -100%)`
      tag.current!.style.opacity = String(enter > 0.9 ? 1 : 0)

      if (now - told > 160) {
        told = now
        const cruising = 53 + 13 * Math.sin((now - born) / 2600)
        const tripSpeed = q < 0.3 ? Math.min(48, q * 260) : q < 0.44 ? mix(48, 74, (q - 0.3) / 0.14) : q < 0.68 ? 74 : mix(74, 46, clamp((q - 0.68) / 0.14))
        const speed = Math.round(mix(cruising, tripSpeed, story))
        const step = p < 0.12 ? -1 : q < 0.34 ? 0 : q < 0.66 ? 1 : 2
        setHud((old) => (old.speed === speed && old.step === step ? old : { step, speed }))
      }
    })

    return () => {
      cancelAnimationFrame(frame)
      watcher.disconnect()
    }
  }, [])

  const intro = hud.step < 0
  const alerting = over || hud.step === 2

  return (
    <section className="film" ref={section}>
      <div
        className="screen3d"
        onPointerMove={(e) => (pointer.current = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 })}
      >
        <canvas ref={canvas} aria-label="Caminhão-tanque rodando numa estrada em curvas" role="img" />
        <div className={intro ? 'veil' : 'veil thin'} />
        {flat && <p className="no3d">Este navegador não desenha a cena 3D.</p>}

        <div ref={tag} className={over ? 'tag3d over' : 'tag3d'} style={{ opacity: 0 }}>
          <div>
            <span>QFB4E21</span>
            <b><Num value={hud.speed} ms={200} /></b>
            <small>km/h</small>
          </div>
        </div>

        <div className={intro ? 'intro' : 'intro gone'} inert={!intro}>
          <h1>
            Saiba onde está cada caminhão,{' '}
            <span className="swoosh">
              em tempo real
              <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 14 C 70 4, 190 2, 296 11" /></svg>
            </span>
          </h1>
          <p>Cada caminhão envia posição e velocidade. Você vê a frota no mapa e é avisado quando algo foge do normal.</p>
          <div className="actions">
            <button className="btn" onClick={open}>Abrir o painel</button>
            <button className="btn soft" onClick={how}>Ver como funciona</button>
          </div>
        </div>

        <div className={intro ? 'chapter gone' : 'chapter'} inert={intro}>
          <div key={hud.step}>
            <time>{STEPS[Math.max(0, hud.step)].time}</time>
            <h2>{STEPS[Math.max(0, hud.step)].title}</h2>
            <p>{STEPS[Math.max(0, hud.step)].text}</p>
          </div>
          <span className="segments">
            {STEPS.map((s, i) => (
              <i key={s.time} className={i <= hud.step ? 'on' : ''} />
            ))}
          </span>
        </div>

        <div className={alerting ? 'notify show' : 'notify'} role="status">
          <i><Gauge size={20} /></i>
          <span>
            <strong>Aviso crítico</strong>
            QFB4E21 passou de {LIMIT} km/h
          </span>
        </div>

        <span className={intro ? 'wheel-hint' : 'wheel-hint gone'} aria-hidden="true"><i /></span>
      </div>
    </section>
  )
}
