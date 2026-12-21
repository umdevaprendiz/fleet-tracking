import { ROUTE } from './route'

type Point = [number, number]

export function distanceMeters(a: Point, b: Point): number {
  const rad = Math.PI / 180
  const dLat = (b[0] - a[0]) * rad
  const dLon = (b[1] - a[1]) * rad
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2
  return 2 * 6_371_000 * Math.asin(Math.sqrt(h))
}

// Pontos repetidos gerariam trechos de tamanho zero, sem direção.
const path = ROUTE.filter((p, i) => i === 0 || distanceMeters(ROUTE[i - 1], p) > 0.5)

const cumulative = path.reduce<number[]>((acc, p, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + distanceMeters(path[i - 1], p))
  return acc
}, [])

export const ROUTE_LENGTH = cumulative[cumulative.length - 1]

export function pointAt(distance: number) {
  const d = ((distance % ROUTE_LENGTH) + ROUTE_LENGTH) % ROUTE_LENGTH
  let low = 0
  let high = cumulative.length - 1
  while (high - low > 1) {
    const mid = (low + high) >> 1
    if (cumulative[mid] <= d) low = mid
    else high = mid
  }
  const from = path[low]
  const to = path[high]
  const t = (d - cumulative[low]) / (cumulative[high] - cumulative[low])
  return {
    lat: from[0] + (to[0] - from[0]) * t,
    lon: from[1] + (to[1] - from[1]) * t,
    from,
    to,
  }
}

/** Distância percorrida na rota até o ponto mais próximo de `target`. */
export function distanceAlongRoute(target: Point): number {
  let best = 0
  for (let i = 1; i < path.length; i++) {
    if (distanceMeters(path[i], target) < distanceMeters(path[best], target)) best = i
  }
  return cumulative[best]
}

export type Zone = {
  id: string
  name: string
  kind: 'school' | 'restricted'
  center: Point
  radius: number
}

export const ZONES: Zone[] = [
  { id: 'escola', name: 'Zona escolar', kind: 'school', center: [-7.11762, -34.8601], radius: 190 },
  { id: 'restrita', name: 'Área restrita', kind: 'restricted', center: [-7.11048, -34.8547], radius: 170 },
]
