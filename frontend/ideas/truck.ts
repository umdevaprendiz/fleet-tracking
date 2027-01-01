// Cavalo mecânico de cabine avançada puxando uma carreta-tanque.
// Frente para +X, rodas no chão. A origem das duas partes é o pino-rei, onde a carreta se apoia.
import { extrude, identity, lathe, Mesh, multiply, rotationX, rotationZ, roundedBox, scaling, translation, type Mat4, type Shape } from './engine3d'

export const WHEEL_RADIUS = 0.5
export const FRONT_AXLE = 3
export const TRAILER_AXLE = 6.7

type Spot = [number, number]
const dual = (x: number): Spot[] => [[x, 0.92], [x, 0.57], [x, -0.57], [x, -0.92]]
export const TRACTOR_WHEELS: Spot[] = [[FRONT_AXLE, 0.9], [FRONT_AXLE, -0.9], ...dual(0.57), ...dual(-0.57)]
export const TRAILER_WHEELS: Spot[] = [-5.6, -6.7, -7.8].flatMap(dual)

const PAINT = '#ffbc0a'
const COBALT = '#2a44e6'
const WHITE = '#f5f6fd'
const DARK = '#15182e'
const TRIM = '#2a2f52'
const GLASS = '#101a42'
const CHROME = '#d3d8ee'
const LIGHT = '#fffbe6'
const RED = '#e22732'
const AMBER = '#ff8f00'
/** brilho acima de 1.5 é metal polido; entre 1.15 e 1.5 é vidro */
const METAL = 2
const PANE = 1.3

function parts() {
  const mesh = new Mesh()
  const box = (w: number, h: number, d: number, color: string, x: number, y: number, z = 0, gloss = 0.15, radius = 0.02, turn: Mat4 = identity()) =>
    mesh.add(roundedBox(w, h, d, radius, radius > 0.045 ? 4 : 1), color, gloss, multiply(translation(x, y, z), turn))
  const sides = (draw: (side: number) => void) => [1, -1].forEach(draw)
  /** peça de revolução deitada no eixo X */
  const roll = (profile: [number, number][], color: string, gloss: number, x: number, y: number, z = 0) =>
    mesh.add(lathe(profile, 24), color, gloss, multiply(translation(x, y, z), rotationZ(-Math.PI / 2)))
  /** para-lama em arco sobre uma roda */
  const arch = (x: number, z: number, width: number, radius: number) =>
    mesh.add(lathe([[-width / 2, radius], [-width / 2, radius + 0.07], [width / 2, radius + 0.07], [width / 2, radius]], 18, Math.PI, Math.PI), DARK, 0.3, multiply(translation(x, WHEEL_RADIUS, z), rotationX(Math.PI / 2)))
  return { mesh, box, sides, roll, arch }
}

/** A cabine vista de lado, com a caixa da roda recortada embaixo. */
const CAB: [number, number][] = [
  [1.62, 0.98],
  ...Array.from({ length: 9 }, (_, i) => {
    const a = ((133 - i * 10.75) * Math.PI) / 180
    return [FRONT_AXLE + 0.66 * Math.cos(a), 0.5 + 0.66 * Math.sin(a)] as [number, number]
  }),
  [3.66, 0.98], [3.74, 1.1], [3.75, 1.95], [3.62, 2.98], [3.5, 3.14], [3.28, 3.26], [2.7, 3.33], [1.74, 3.34], [1.62, 3.22],
]

export function buildTractor() {
  const { mesh, box, sides, roll, arch } = parts()
  const slab = (outline: [number, number][], depth: number, color: string, gloss: number, z: number) =>
    mesh.add(extrude(outline, depth, depth * 0.3), color, gloss, translation(0, 0, z))
  const rake = rotationZ(0.126)

  mesh.add(extrude(CAB, 2.1, 0.14), PAINT, 0.75)
  // defletor de ar no teto
  mesh.add(extrude([[1.66, 3.28], [3.08, 3.28], [3.08, 3.37], [1.92, 3.84], [1.72, 3.84], [1.66, 3.74]], 1.86, 0.1), PAINT, 0.75)
  // para-brisa, limpadores e quebra-sol
  box(0.05, 0.98, 1.88, DARK, 3.668, 2.5, 0, 0.3, 0.02, rake)
  box(0.06, 0.86, 1.8, GLASS, 3.682, 2.5, 0, PANE, 0.02, rake)
  sides((s) => box(0.025, 0.035, 0.7, DARK, 3.752, 2.13, s * 0.38, 0.2, 0.01, rotationX(s * 0.17)))
  box(0.34, 0.07, 1.98, DARK, 3.69, 3.04, 0, 0.6, 0.03, rotationZ(-0.16))
  // grade
  box(0.05, 0.74, 1.56, DARK, 3.752, 1.5, 0, 0.3)
  for (const y of [1.24, 1.41, 1.58]) box(0.04, 0.055, 1.42, CHROME, 3.785, y, 0, METAL, 0.015)
  box(0.04, 0.05, 0.9, CHROME, 3.785, 1.75, 0, METAL, 0.015)
  // para-choque, faróis e placa
  box(0.36, 0.5, 2.16, TRIM, 3.68, 0.74, 0, 0.55, 0.13)
  box(0.04, 0.13, 0.82, DARK, 3.862, 0.65, 0)
  box(0.02, 0.15, 0.44, WHITE, 3.868, 0.84, 0, 0.5)
  box(0.022, 0.04, 0.44, COBALT, 3.869, 0.895, 0, 0.5)
  sides((s) => {
    box(0.06, 0.25, 0.54, DARK, 3.848, 0.82, s * 0.73, 0.5, 0.04)
    box(0.06, 0.13, 0.42, LIGHT, 3.876, 0.85, s * 0.73, 1, 0.045)
    box(0.05, 0.035, 0.42, '#bcd4ff', 3.882, 0.735, s * 0.73, 1, 0.012)
    box(0.05, 0.13, 0.08, AMBER, 3.86, 0.85, s * 1.02, 1)

    // porta: vidro, frisos, maçaneta e faixa
    slab([[2.52, 2.08], [3.54, 2.08], [3.48, 2.88], [3.31, 3.02], [2.63, 3.02], [2.52, 2.91]], 0.02, DARK, 0.3, s * 1.052)
    slab([[2.58, 2.14], [3.47, 2.14], [3.42, 2.85], [3.28, 2.96], [2.66, 2.96], [2.58, 2.88]], 0.02, GLASS, PANE, s * 1.064)
    box(0.018, 1.75, 0.012, TRIM, 2.46, 2.14, s * 1.052)
    box(1.08, 0.018, 0.012, TRIM, 3.0, 1.28, s * 1.052)
    box(0.018, 0.72, 0.012, TRIM, 3.55, 1.64, s * 1.052)
    box(0.24, 0.055, 0.04, CHROME, 2.74, 1.9, s * 1.07, METAL)
    slab([[1.66, 1.42], [3.6, 1.42], [3.6, 1.66], [1.66, 1.66]], 0.014, COBALT, 0.7, s * 1.056)
    slab([[1.66, 1.72], [3.6, 1.72], [3.6, 1.78], [1.66, 1.78]], 0.014, COBALT, 0.7, s * 1.056)
    box(0.1, 0.06, 0.03, AMBER, 1.82, 1.14, s * 1.06, 1)
    box(0.08, 0.07, 0.16, AMBER, 3.3, 3.29, s * 0.74, 1)

    // retrovisores
    box(0.05, 0.05, 0.42, DARK, 3.56, 2.92, s * 1.22)
    box(0.05, 0.05, 0.42, DARK, 3.56, 1.94, s * 1.22)
    box(0.045, 1.02, 0.045, DARK, 3.56, 2.43, s * 1.41)
    box(0.13, 0.58, 0.2, DARK, 3.62, 2.52, s * 1.44, 0.7, 0.06)
    box(0.12, 0.18, 0.2, DARK, 3.62, 2.06, s * 1.44, 0.7, 0.05)

    // degraus e para-lama da frente
    box(0.4, 0.55, 0.08, DARK, 2.28, 0.68, s * 0.9)
    box(0.34, 0.06, 0.2, CHROME, 2.28, 0.46, s * 0.97, METAL, 0.015)
    box(0.34, 0.06, 0.2, CHROME, 2.28, 0.72, s * 0.98, METAL, 0.015)
    arch(FRONT_AXLE, s * 0.9, 0.42, 0.56)

    // tanque de combustível com cintas
    roll([[-0.52, 0], [-0.52, 0.28], [-0.48, 0.33], [0.48, 0.33], [0.52, 0.28], [0.52, 0]], CHROME, METAL, 1.55, 0.66, s * 0.74)
    for (const x of [1.26, 1.84]) roll([[-0.035, 0.33], [-0.03, 0.348], [0.03, 0.348], [0.035, 0.33]], DARK, 0.3, x, 0.66, s * 0.74)

    // traseira do cavalo
    for (const x of [0.57, -0.57]) arch(x, s * 0.745, 0.72, 0.55)
    box(0.04, 0.52, 0.66, DARK, -1.24, 0.46, s * 0.745)
    box(4.5, 0.24, 0.12, TRIM, 1.0, 0.8, s * 0.34)
  })
  box(0.9, 0.1, 1.0, TRIM, 0, 1.02, 0, 0.4)
  box(0.3, 0.2, 0.8, TRIM, -1.15, 0.8, 0)
  mesh.add(lathe([[0, 0], [0, 0.1], [1.9, 0.1], [1.9, 0]], 16), CHROME, METAL, translation(1.48, 1.0, -0.8))
  return mesh.data
}

export function buildTrailer() {
  const { mesh, box, sides } = parts()
  const [CX, CY, HALF] = [-3.72, 2.12, 4.68]
  /** peça do tanque: a seção é uma elipse, como nas carretas de verdade */
  const oval = (profile: [number, number][], color: string, gloss: number, x: number) =>
    mesh.add(lathe(profile, 56), color, gloss, multiply(translation(x, CY, 0), multiply(scaling(1, 0.9, 1.06), rotationZ(-Math.PI / 2))))

  const dome: [number, number][] = [[0, 0], [0.03, 0.4], [0.1, 0.7], [0.22, 0.9], [0.44, 1]]
  oval([...dome.map(([a, r]) => [a - HALF, r] as [number, number]), ...dome.map(([a, r]) => [HALF - a, r] as [number, number]).reverse()], '#e6e9f7', 1.8, CX)
  for (const x of [-6.45, CX, -1.0]) oval([[-0.09, 1], [-0.07, 1.028], [0.07, 1.028], [0.09, 1]], COBALT, 0.85, x)
  sides((s) => {
    box(8.5, 0.2, 0.02, COBALT, CX, 2.02, s * 1.056, 0.7)
    box(8.5, 0.06, 0.02, PAINT, CX, 1.83, s * 1.01, 0.7)
  })

  // passarela, bocais e corrimão
  box(7.4, 0.05, 0.56, TRIM, -3.8, 3.04, 0, 0.3)
  for (const x of [-6.45, CX, -1.0]) mesh.add(lathe([[0, 0.27], [0.1, 0.27], [0.16, 0.2], [0.18, 0]], 20), CHROME, METAL, translation(x, 3.05, 0))
  sides((s) => {
    box(7.4, 0.035, 0.035, CHROME, -3.8, 3.34, s * 0.31, METAL, 0.01)
    for (let x = -7.45; x < 0; x += 1.22) box(0.035, 0.3, 0.035, CHROME, x, 3.19, s * 0.31, METAL, 0.01)
  })
  // escada traseira
  for (const z of [0.28, 0.62]) box(0.05, 2.3, 0.05, CHROME, -8.47, 2.1, z, METAL, 0.01)
  for (let i = 0; i < 8; i++) box(0.04, 0.035, 0.34, CHROME, -8.47, 1.1 + i * 0.29, 0.45, METAL, 0.01)

  // chassi, berços e apoios
  box(1.7, 0.13, 1.3, TRIM, 0, 1.15, 0, 0.3)
  for (const x of [-7.9, -6.2, -4.3, -2.3, -0.4]) box(0.22, 0.28, 1.3, TRIM, x, 1.27, 0, 0.2, 0.05)
  box(0.08, 0.08, 1.3, TRIM, -2.2, 0.75, 0)
  sides((s) => {
    box(5.4, 0.22, 0.14, TRIM, -5.8, 1.04, s * 0.48, 0.3)
    box(0.13, 0.9, 0.13, TRIM, -2.2, 0.8, s * 0.66, 0.4)
    box(0.32, 0.07, 0.28, DARK, -2.2, 0.34, s * 0.66)
    // protetor lateral e painel de segurança
    for (const y of [0.52, 0.82]) box(2.3, 0.09, 0.05, CHROME, -3.85, y, s * 1.02, METAL, 0.015)
    for (const x of [-2.85, -3.85, -4.85]) box(0.07, 0.62, 0.07, TRIM, x, 0.78, s * 0.96)
    box(0.5, 0.32, 0.03, DARK, -3.85, 0.67, s * 1.05)
    box(0.44, 0.26, 0.035, AMBER, -3.85, 0.67, s * 1.056, 0.4)
    box(0.9, 0.46, 0.5, DARK, -4.4, 0.74, s * 0.56, 0.35, 0.08)
    // para-lamas, lameiros e faixas refletivas
    box(3.35, 0.07, 0.74, TRIM, -6.7, 1.06, s * 0.745, 0.35)
    for (const x of [-5.02, -8.38]) box(0.07, 0.28, 0.74, TRIM, x, 0.94, s * 0.745, 0.35)
    box(0.04, 0.52, 0.66, DARK, -8.46, 0.46, s * 0.745)
    for (let i = 0; i < 10; i++) box(0.22, 0.07, 0.02, i % 2 ? WHITE : RED, -8.1 + i * 0.5, 1.04, s * 0.558, 1, 0.008)
    // lanternas
    box(0.07, 0.17, 0.4, DARK, -8.57, 0.86, s * 0.8, 0.4)
    box(0.04, 0.12, 0.22, RED, -8.61, 0.86, s * 0.86, 1)
    box(0.04, 0.12, 0.1, AMBER, -8.61, 0.86, s * 0.68, 1)
    box(0.35, 0.09, 0.09, TRIM, -8.52, 0.55, s * 0.5)
  })
  // traseira: para-choque listrado, placa e painel
  box(0.14, 0.3, 2.0, TRIM, -8.48, 0.92, 0, 0.3)
  for (let i = 0; i < 6; i++) box(0.1, 0.17, 0.35, i % 2 ? WHITE : RED, -8.68, 0.48, -0.875 + i * 0.35, 0.6)
  box(0.02, 0.18, 0.5, WHITE, -8.56, 0.88, 0, 0.5)
  box(0.022, 0.05, 0.5, COBALT, -8.563, 0.945, 0, 0.5)
  box(0.03, 0.3, 0.46, DARK, -8.43, 1.72, -0.4)
  box(0.035, 0.26, 0.42, AMBER, -8.437, 1.72, -0.4, 0.4)
  return mesh.data
}

/** Pneu com sulco e aro de alumínio em prato; os furos deixam o giro visível. */
export function buildWheel() {
  const mesh = new Mesh()
  const flat = rotationX(Math.PI / 2)
  mesh.add(
    lathe([[-0.17, 0.31], [-0.17, 0.41], [-0.145, 0.47], [-0.1, 0.498], [-0.045, 0.5], [-0.035, 0.484], [-0.012, 0.484], [-0.002, 0.5], [0.1, 0.498], [0.145, 0.47], [0.17, 0.41], [0.17, 0.31]], 36),
    '#14162a',
    0.18,
    flat,
  )
  mesh.add(
    lathe([[-0.15, 0], [-0.175, 0.08], [-0.1, 0.11], [-0.09, 0.22], [-0.16, 0.28], [-0.166, 0.315], [0.166, 0.315], [0.16, 0.28], [0.09, 0.22], [0.1, 0.11], [0.175, 0.08], [0.15, 0]], 32),
    CHROME,
    METAL,
    flat,
  )
  const dot = (radius: number): Shape => lathe([[0, radius], [0.014, radius * 0.75], [0.014, 0]], 8)
  for (const side of [1, -1]) {
    const face = rotationX((side * Math.PI) / 2)
    const ring = (count: number, distance: number, depth: number, radius: number, color: string, gloss: number) => {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2
        mesh.add(dot(radius), color, gloss, multiply(translation(Math.cos(a) * distance, Math.sin(a) * distance, side * depth), face))
      }
    }
    ring(6, 0.167, 0.092, 0.042, DARK, 0.1)
    ring(8, 0.082, 0.135, 0.02, '#7b82ad', 0.6)
  }
  return mesh.data
}
