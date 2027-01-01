import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Map as GLMap, Marker, setWorkerUrl, type LayerSpecification, type StyleSpecification } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { pointAt, ROUTE_LENGTH, ZONES } from '../src/modules/simulation/geo'
import { ROUTE } from '../src/modules/simulation/route'
import { shapeInfo } from '../src/modules/trucks/catalog'
import { TruckModel } from '../src/modules/trucks/TruckModel'
import { calm, FLEET, STATUS, type Vehicle } from './shared'

setWorkerUrl(workerUrl)

export type Palette = {
  land: string; building: string; park: string; water: string; street: string
  highway: string; edge: string; route: string; text: string; halo: string
}

const line = ROUTE.map(([lat, lon]) => [lon, lat])

const ring = ([lat, lon]: [number, number], radius: number) =>
  Array.from({ length: 65 }, (_, i) => {
    const a = (i / 64) * Math.PI * 2
    return [lon + (radius * Math.cos(a)) / (111320 * Math.cos((lat * Math.PI) / 180)), lat + (radius * Math.sin(a)) / 110540]
  })

function styleOf(c: Palette): StyleSpecification {
  const roads: [string, string[], number, string][] = [
    ['small', ['minor', 'service'], 0.9, c.street],
    ['medium', ['secondary', 'tertiary'], 1.5, c.street],
    ['large', ['primary', 'trunk', 'motorway'], 2.2, c.highway],
  ]
  const width = (size: number) => ['interpolate', ['exponential', 1.55], ['zoom'], 12, size * 0.5, 17, size * 13] as never
  const road = (id: string, classes: string[], color: string, size: number): LayerSpecification => ({
    id, type: 'line', source: 'city', 'source-layer': 'transportation',
    filter: ['match', ['get', 'class'], classes, true, false],
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': color, 'line-width': width(size) },
  })
  return {
    version: 8,
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: {
      city: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
      route: { type: 'geojson', lineMetrics: true, data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: line } } },
      zones: {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: ZONES.map((z) => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring(z.center, z.radius)] } })) },
      },
    },
    layers: [
      { id: 'land', type: 'background', paint: { 'background-color': c.land } },
      { id: 'park', type: 'fill', source: 'city', 'source-layer': 'park', paint: { 'fill-color': c.park } },
      { id: 'green', type: 'fill', source: 'city', 'source-layer': 'landcover', filter: ['match', ['get', 'class'], ['grass', 'wood'], true, false], paint: { 'fill-color': c.park } },
      { id: 'water', type: 'fill', source: 'city', 'source-layer': 'water', paint: { 'fill-color': c.water } },
      ...roads.map(([id, classes, size]) => road(`${id}-edge`, classes, c.edge, size * 1.28)),
      ...roads.map(([id, classes, size, color]) => road(id, classes, color, size)),
      { id: 'zone-fill', type: 'fill', source: 'zones', paint: { 'fill-color': '#e89200', 'fill-opacity': 0.14 } },
      { id: 'zone-edge', type: 'line', source: 'zones', paint: { 'line-color': '#e89200', 'line-width': 2, 'line-dasharray': [2, 2] } },
      { id: 'route-edge', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffffff', 'line-width': 11 } },
      { id: 'route', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': c.route, 'line-width': 6.5 } },
      { id: 'buildings', type: 'fill-extrusion', source: 'city', 'source-layer': 'building', minzoom: 15, paint: { 'fill-extrusion-color': c.building, 'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 6], 'fill-extrusion-opacity': 0.75 } },
      {
        id: 'names', type: 'symbol', source: 'city', 'source-layer': 'transportation_name', minzoom: 14,
        layout: { 'symbol-placement': 'line', 'text-field': ['coalesce', ['get', 'name:latin'], ['get', 'name']], 'text-font': ['Noto Sans Regular'], 'text-size': 12 },
        paint: { 'text-color': c.text, 'text-halo-color': c.halo, 'text-halo-width': 1.6 },
      },
    ],
  }
}

export type Live = { speed: number; km: number }

type Props = {
  palette: Palette
  /** follow: a câmera anda atrás do caminhão; overview: a frota inteira parada. */
  mode: 'follow' | 'overview'
  vehicle?: Vehicle
  padding?: { left?: number; top?: number; right?: number; bottom?: number }
  onLive?: (live: Live) => void
}

const shortest = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180

export function CityMap({ palette, mode, vehicle = FLEET[0], padding, onLive }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const floor = useRef<HTMLDivElement>(null)
  const turn = useRef<HTMLDivElement>(null)
  const [heroEl] = useState(() => Object.assign(document.createElement('div'), { className: 'hero' }))
  const live = useRef(onLive)
  useEffect(() => {
    live.current = onLive
  }, [onLive])

  useEffect(() => {
    const pad = { left: 0, top: 0, right: 0, bottom: 0, ...padding }
    const lons = line.map((p) => p[0])
    const lats = line.map((p) => p[1])
    const start = pointAt(ROUTE_LENGTH * 0.18)
    const map = new GLMap({
      container: box.current!,
      style: styleOf(palette),
      center: [start.lon, start.lat],
      zoom: mode === 'follow' ? 14.2 : 16,
      pitch: 0,
      attributionControl: { compact: true },
    })
    map.setPadding(pad)
    if (mode === 'overview') {
      map.fitBounds([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], {
        padding: { left: pad.left + 60, top: pad.top + 60, right: pad.right + 60, bottom: pad.bottom + 60 }, animate: false,
      })
    }

    const markers: Marker[] = []
    if (mode === 'overview') {
      FLEET.forEach((v, i) => {
        const p = pointAt(ROUTE_LENGTH * (0.06 + i * 0.165))
        const el = document.createElement('div')
        const tag = el.appendChild(document.createElement('span'))
        tag.className = 'pin'
        tag.style.setProperty('--c', STATUS[v.status][1])
        tag.style.setProperty('--i', String(i))
        tag.textContent = v.plate
        markers.push(new Marker({ element: el, anchor: 'bottom' }).setLngLat([p.lon, p.lat]).addTo(map))
      })
    }

    let frame = 0
    if (mode === 'overview') {
      // a rota se desenha quando o mapa abre
      map.once('load', () => {
        const t0 = performance.now()
        const draw = (now: number) => {
          const t = calm ? 1 : Math.max(0.001, Math.min(1, (now - t0) / 2200))
          for (const [id, color] of [['route-edge', '#ffffff'], ['route', palette.route]]) {
            map.setPaintProperty(id, 'line-gradient', ['step', ['line-progress'], color, t, 'rgba(0,0,0,0)'])
          }
          if (t < 1) frame = requestAnimationFrame(draw)
        }
        frame = requestAnimationFrame(draw)
      })
    }
    if (mode === 'follow') {
      const hero = new Marker({ element: heroEl }).setLngLat([start.lon, start.lat]).addTo(map)
      markers.push(hero)
      let distance = ROUTE_LENGTH * 0.18
      let bearing: number | null = null
      let last = performance.now()
      let told = 0
      let km = 38.4
      let born = Infinity
      map.once('load', () => (born = performance.now()))
      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000)
        last = now
        const speed = 53 + 17 * Math.sin(now / 4200) + 4 * Math.sin(now / 1700)
        distance += (speed / 3.6) * dt
        km += (speed / 3600) * dt
        const p = pointAt(distance)
        const heading = (Math.atan2((p.to[1] - p.from[1]) * Math.cos((p.lat * Math.PI) / 180), p.to[0] - p.from[0]) * 180) / Math.PI
        // 32 graus de lado: visto bem de trás o caminhão vira um baú
        const target = heading - 32
        bearing = bearing === null ? target : bearing + shortest(target - bearing) * Math.min(1, dt * 1.6)
        hero.setLngLat([p.lon, p.lat])
        // a câmera mergulha do alto até ficar atrás do caminhão
        const enter = calm ? 1 : 1 - (1 - Math.max(0, Math.min(1, (now - born) / 2600))) ** 3
        map.jumpTo({ center: [p.lon, p.lat], bearing, padding: pad, zoom: 14.2 + 2.3 * enter, pitch: 58 * enter })
        if (floor.current) floor.current.style.transform = `rotateX(${map.getPitch()}deg)`
        if (turn.current) turn.current.style.transform = `rotateZ(${heading - bearing - 90}deg)`
        if (now - told > 250) {
          told = now
          live.current?.({ speed: Math.round(speed), km })
        }
        frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }

    return () => {
      cancelAnimationFrame(frame)
      markers.forEach((m) => m.remove())
      map.remove()
    }
    // O mapa é montado uma vez por tela; paleta, modo e margens não mudam depois.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const { rear, front } = shapeInfo(vehicle.shape)
  const size = 215 / (front - rear)

  return (
    <>
      <div ref={box} className="citymap" />
      {mode === 'follow' &&
        createPortal(
          <div className="hero-floor" ref={floor}>
            <div className="hero-halo" style={{ borderColor: palette.route }} />
            <div className="hero-turn" ref={turn}>
              <div
                className="hero-truck"
                style={{ transform: `scale3d(${size}, ${size}, ${size}) translateX(${-(rear + front) / 2}px)`, '--cab': vehicle.cab, '--cargo': '#f1f3f4' } as CSSProperties}
              >
                <TruckModel shape={vehicle.shape} />
              </div>
            </div>
          </div>,
          heroEl,
        )}
    </>
  )
}
