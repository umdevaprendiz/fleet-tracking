// A paisagem: ilha, estrada em curvas, árvores, pátio e placa.
import { egg, lathe, Mesh, multiply, rotationY, rotationZ, roundedBox, translation, type Mat4, type Shape } from './engine3d'

const INK = '#1a1f55'
const COBALT = '#3148f0'
const YELLOW = '#ffc400'
const WHITE = '#fbfbff'

export const LANE = 1.25

/* ---------------------------------------------------------------- estrada */

const CONTROL = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2
  const r = 18 + 3.6 * Math.sin(3 * a + 0.6) + 2.2 * Math.cos(2 * a)
  return [Math.cos(a) * r, Math.sin(a) * r]
})

const POINTS = CONTROL.flatMap((p1, i) => {
  const [p0, p2, p3] = [CONTROL[(i + 11) % 12], CONTROL[(i + 1) % 12], CONTROL[(i + 2) % 12]]
  return Array.from({ length: 48 }, (_, s) => {
    const t = s / 48
    return [0, 1].map(
      (k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t),
    )
  })
})

const LENGTHS = POINTS.reduce<number[]>((all, p, i) => {
  const next = POINTS[(i + 1) % POINTS.length]
  all.push(all[i] + Math.hypot(next[0] - p[0], next[1] - p[1]))
  return all
}, [0])

export const LOOP = LENGTHS[POINTS.length]

export type Pose = { x: number; z: number; heading: number }

/** Onde fica, e para onde aponta, quem andou `s` unidades na estrada (deslocado `side` para a direita). */
export function poseAt(s: number, side = 0): Pose {
  const d = ((s % LOOP) + LOOP) % LOOP
  let low = 0
  let high = POINTS.length - 1
  while (low < high) {
    const mid = (low + high + 1) >> 1
    if (LENGTHS[mid] <= d) low = mid
    else high = mid - 1
  }
  const a = POINTS[low]
  const b = POINTS[(low + 1) % POINTS.length]
  const t = (d - LENGTHS[low]) / (LENGTHS[low + 1] - LENGTHS[low])
  const heading = Math.atan2(b[1] - a[1], b[0] - a[0])
  return { x: a[0] + (b[0] - a[0]) * t - Math.sin(heading) * side, z: a[1] + (b[1] - a[1]) * t + Math.cos(heading) * side, heading }
}

/** Faixa lisa que acompanha a estrada. `dash` deixa só um trecho de cada tantos. */
function ribbon(from: number, to: number, side: number, width: number, y: number, dash = 0): Shape {
  const out: Shape = []
  const step = 0.35
  for (let s = from, i = 0; s < to; s += step, i++) {
    if (dash && i % dash >= dash / 2) continue
    const end = Math.min(to, s + step)
    const corners = [poseAt(s, side - width / 2), poseAt(s, side + width / 2), poseAt(end, side + width / 2), poseAt(end, side - width / 2)]
    for (const k of [0, 1, 2, 0, 2, 3]) out.push(corners[k].x, y, corners[k].z, 0, 1, 0)
  }
  return out
}

/* ---------------------------------------------------------------- mundo */

export const YARD_S = LOOP * 0.04
export const TRIP = LOOP * 0.78
export const ZONE_S = YARD_S - 2 + TRIP * 0.5

const yardPose = poseAt(YARD_S, 8.2)

const disc = (radius: number, height: number, round: number): Shape =>
  lathe([[0, 0], [0, radius - round], [round * 0.3, radius - round * 0.3], [height - round * 0.3, radius - round * 0.3], [height, radius - round], [height, 0]], 64)

const at = (x: number, y: number, z: number, turn = 0): Mat4 => multiply(translation(x, y, z), rotationY(-turn))

/** Sorteio repetível: a paisagem é a mesma toda vez. */
const random = (() => {
  let seed = 7
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
})()

function sign(mesh: Mesh) {
  const pose = poseAt(ZONE_S - 9, 4.1)
  // a placa olha para quem vem
  const place = at(pose.x, 0, pose.z, pose.heading + Math.PI * 1.22)
  const face = (shape: Shape, color: string, x: number, y: number, z: number) => mesh.add(shape, color, 0.15, multiply(place, multiply(translation(x, y, z), rotationZ(-Math.PI / 2))))
  mesh.add(lathe([[0, 0], [0, 0.13], [2.4, 0.13], [2.4, 0]], 16), '#b9bfe8', 0.4, place)
  face(disc(1.25, 0.06, 0.02), '#7d84ad', -0.06, 3.3, 0)
  face(disc(1.25, 0.18, 0.07), '#e0202a', 0, 3.3, 0)
  face(disc(0.96, 0.18, 0.05), WHITE, 0.05, 3.3, 0)
  // "60" em traços redondos
  const dot = (y: number, z: number) => mesh.add(egg(0.085, 0.085, 8), '#0b0c1c', 0, multiply(place, translation(0.24, 3.3 + y, z)))
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2
    dot(Math.sin(a) * 0.43, -0.34 + Math.cos(a) * 0.22)
    dot(-0.18 + Math.sin(a) * 0.25, 0.34 + Math.cos(a) * 0.23)
  }
  for (let i = 0; i <= 16; i++) {
    const a = Math.PI * (0.2 + (i / 16) * 0.8)
    dot(-0.15 + Math.sin(a) * 0.58, 0.34 - Math.cos(a) * 0.23)
  }
}

export function buildLandscape() {
  const mesh = new Mesh()
  // a ilha, de borda redonda
  mesh.add(lathe([[-3, 0], [-3, 31], [-2.4, 33], [-1.2, 34], [-0.35, 33.6], [0, 32.4], [0, 0]], 128), '#e2e6fd')
  mesh.add(ribbon(0, LOOP, 0, 5.8, 0.03), '#c9cff7')
  mesh.add(ribbon(0, LOOP, 0, 5.1, 0.05), INK)
  mesh.add(ribbon(0, LOOP, -2.3, 0.12, 0.065), WHITE)
  mesh.add(ribbon(0, LOOP, 2.3, 0.12, 0.065), WHITE)
  mesh.add(ribbon(0, LOOP, 0, 0.14, 0.07, 10), YELLOW)

  // lago no meio, silos em volta
  mesh.add(disc(6.2, 0.12, 0.1), '#aebcff', 0.5, translation(-1, -0.1, 1))
  mesh.add(disc(3.4, 0.14, 0.1), '#aebcff', 0.5, translation(3.4, -0.105, 3.8))
  const silo = (x: number, z: number, radius: number, height: number, color: string) => {
    mesh.add(lathe([[0, 0], [0, radius], [height, radius], [height + radius * 0.55, radius * 0.82], [height + radius * 0.9, radius * 0.45], [height + radius, 0]], 32), color, 0.18, translation(x, 0, z))
    for (const y of [height * 0.35, height * 0.82])
      mesh.add(lathe([[y, radius], [y + 0.04, radius + 0.06], [y + 0.24, radius + 0.06], [y + 0.28, radius]], 32), COBALT, 0.3, translation(x, 0, z))
  }
  silo(6.5, -6, 1.5, 3.6, WHITE)
  silo(9.2, -4.4, 1.1, 2.6, '#c3cbff')
  silo(-8.5, -5.5, 1.3, 2.2, WHITE)
  silo(27, 9, 1.6, 4.4, WHITE)
  silo(-25, -12, 1.4, 3.2, '#c3cbff')

  // pátio: chão redondo e galpão de teto em arco
  const yard = at(yardPose.x, 0, yardPose.z, yardPose.heading)
  mesh.add(disc(4.6, 0.16, 0.12), WHITE, 0.1, yard)
  const hangar = multiply(yard, multiply(translation(0, 0.1, 1.2), rotationZ(Math.PI / 2)))
  mesh.add(lathe([[-2.6, 0], [-2.6, 2], [-2.45, 2.15], [2.45, 2.15], [2.6, 2], [2.6, 0]], 32, -Math.PI / 2, Math.PI), COBALT, 0.25, hangar)
  for (const x of [-1.5, 0, 1.5])
    mesh.add(lathe([[x - 0.12, 2.14], [x - 0.08, 2.21], [x + 0.08, 2.21], [x + 0.12, 2.14]], 32, -Math.PI / 2, Math.PI), '#dfe3ff', 0.3, hangar)
  for (const x of [-2.61, 2.61]) mesh.add(roundedBox(0.12, 1.5, 2.1, 0.06), WHITE, 0.3, multiply(yard, translation(x, 0.85, 1.2)))

  sign(mesh)

  // árvores arredondadas, longe da estrada, do lago e do pátio
  const road = Array.from({ length: 140 }, (_, i) => poseAt((i / 140) * LOOP))
  const greens = ['#a9b7ff', '#c8d1ff', '#93a4fb', '#dbe1ff']
  let planted = 0
  while (planted < 72) {
    const a = random() * Math.PI * 2
    const r = Math.sqrt(random()) * 31
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r]
    const near = (px: number, pz: number, d: number) => Math.hypot(x - px, z - pz) < d
    // do lado de fora fica a câmera: ali as árvores recuam mais
    if (road.some((p) => near(p.x, p.z, r > Math.hypot(p.x, p.z) ? 8.5 : 5.6)) || near(-1, 1, 7.4) || near(3.4, 3.8, 4.6) || near(yardPose.x, yardPose.z, 5.8)) continue
    const size = 0.5 + random() * 0.55
    const tall = random() > 0.6 ? 1.7 : 1
    mesh.add(lathe([[0, 0], [0, size * 0.14], [size, size * 0.1], [size, 0]], 8), '#8a90c4', 0, translation(x, 0, z))
    mesh.add(egg(size * (tall > 1 ? 0.72 : 0.95), size * tall, 14), greens[Math.floor(random() * greens.length)], 0, translation(x, size * (0.75 + tall * 0.85), z))
    planted++
  }
  return mesh.data
}

/** O caminho já percorrido, a partir do pátio: fica vermelho onde passou do limite. */
export function buildTrail() {
  const mesh = new Mesh()
  const part = (from: number, to: number, color: string) => mesh.add(ribbon(YARD_S - 2 + TRIP * from, YARD_S - 2 + TRIP * to, LANE, 0.5, 0.085), color)
  part(0, 0.365, '#5a7bff')
  part(0.365, 0.75, '#ff4d55')
  part(0.75, 1, '#5a7bff')
  return mesh.data
}
