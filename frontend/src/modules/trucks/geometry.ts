/** Ponto de um contorno: [x, z] visto de lado, ou [y, z] visto de trás. */
export type Point = [number, number]

/** Claridade de cada direção. A luz é fixa e vem de cima, um pouco pela frente e pela esquerda. */
const LIGHT = { front: 0.94, back: 0.66, left: 0.86, right: 0.72, up: 1, down: 0.45 }

/** Quanto escurecer uma face que aponta para (nx, ny, nz). */
export function darkness(nx: number, ny: number, nz: number) {
  const light =
    nx * nx * (nx > 0 ? LIGHT.front : LIGHT.back) +
    ny * ny * (ny < 0 ? LIGHT.left : LIGHT.right) +
    nz * nz * (nz > 0 ? LIGHT.up : LIGHT.down)
  return Number((1 - light).toFixed(3))
}

/** Retângulo que cabe em volta dos pontos: [início, início, tamanho, tamanho]. */
export const bounds = (points: Point[]): [number, number, number, number] => {
  const [xs, zs] = [points.map((p) => p[0]), points.map((p) => p[1])]
  const [x, z] = [Math.min(...xs), Math.min(...zs)]
  return [x, z, Math.max(...xs) - x, Math.max(...zs) - z]
}

/** Corte oval (ou redondo) para o `Tube`. */
export function oval(y: number, z: number, ry: number, rz: number, sides = 12): Point[] {
  return Array.from({ length: sides }, (_, i) => {
    const angle = ((i + 0.5) / sides) * 2 * Math.PI
    return [y + ry * Math.cos(angle), z + rz * Math.sin(angle)]
  })
}
