import { useEffect, useRef, type RefObject } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { ROUTE } from '../simulation/route'
import { ZONES } from '../simulation/geo'
import type { TruckState } from '../simulation/types'
import { pageShape } from '../trucks/pageShape'
import { Truck } from './Truck'
import './map-3d.css'

/** overview: câmera parada; follow: segue o caminhão; chase: segue e gira junto. */
export type Camera = 'overview' | 'follow' | 'chase'

const shortestTurn = (degrees: number) => ((((degrees + 180) % 360) + 360) % 360) - 180

type Props = {
  truckRef: RefObject<TruckState>
  camera: Camera
}

export function TiltedMap({ truckRef, camera }: Props) {
  const sceneRef = useRef<HTMLDivElement>(null)
  const surfaceRef = useRef<HTMLDivElement>(null)
  const truckElRef = useRef<HTMLDivElement>(null)
  const bubbleRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const scene = sceneRef.current
    const surface = surfaceRef.current
    const truckEl = truckElRef.current
    const bubble = bubbleRef.current
    if (!scene || !surface || !truckEl || !bubble) return

    const map = L.map(surface, {
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      touchZoom: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
      zoomSnap: 0,
      zoomAnimation: false,
      fadeAnimation: false,
    })
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map)

    const renderer = L.svg({ padding: 0.5 })
    L.polyline(ROUTE, { renderer, className: 'route-line', interactive: false }).addTo(map)
    for (const zone of ZONES) {
      L.circle(zone.center, { renderer, radius: zone.radius, className: `zone zone-${zone.kind}`, interactive: false }).addTo(map)
    }

    const bounds = L.latLngBounds(ROUTE)
    const frameCamera = () => {
      map.invalidateSize({ animate: false })
      if (camera === 'overview') {
        // A superfície é bem maior que a cena; o padding faz a rota caber na parte visível.
        const x = Math.max(0, (surface.clientWidth - scene.clientWidth * 0.82) / 2)
        const y = Math.max(0, (surface.clientHeight - scene.clientHeight * 0.82) / 2)
        map.fitBounds(bounds, { padding: [x, y], animate: false })
      } else {
        const { lat, lon } = truckRef.current
        map.setView([lat, lon], camera === 'chase' ? 17 : 16.3, { animate: false })
      }
    }
    frameCamera()
    const observer = new ResizeObserver(frameCamera)
    observer.observe(scene)

    let frame = 0
    let last = performance.now()
    let heading: number | null = null
    let spin: number | null = null

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      const truck = truckRef.current
      const position = L.latLng(truck.lat, truck.lon)

      if (camera !== 'overview') {
        const offset = map.latLngToContainerPoint(position).subtract(map.getSize().divideBy(2)).round()
        if (offset.x || offset.y) map.panBy(offset, { animate: false })
      }

      const point = map.latLngToContainerPoint(position)
      const a = map.project(truck.from)
      const b = map.project(truck.to)
      const target = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
      heading = heading === null ? target : heading + shortestTurn(target - heading) * Math.min(1, dt * 8)

      truckEl.style.transform = `translate3d(${point.x}px, ${point.y}px, 0)`
      truckEl.style.setProperty('--heading', `${heading}deg`)
      truckEl.dataset.state = !truck.online ? 'offline' : truck.status === 'STOPPED' ? 'stopped' : 'moving'
      bubble.textContent = truck.online
        ? `V-001 · ${truck.lat.toFixed(5)}, ${truck.lon.toFixed(5)} · ${Math.round(truck.speed)} km/h`
        : 'V-001 · sem sinal'

      if (camera === 'chase') {
        // Gira o mapa para o caminhão apontar sempre para o fundo da tela.
        const wanted = -112 - heading // um pouco de lado, para mostrar a lateral
        spin = spin === null ? wanted : spin + shortestTurn(wanted - spin) * Math.min(1, dt * 2)
        scene.style.setProperty('--spin', `${spin}deg`)
      }

      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      scene.style.removeProperty('--spin')
      map.remove()
    }
  }, [camera, truckRef])

  return (
    <div className={`scene scene-${camera}`} ref={sceneRef}>
      <div className="plane">
        <div className="surface" ref={surfaceRef} />
        <Truck ref={truckElRef} bubbleRef={bubbleRef} shape={pageShape} />
      </div>
      <span className="scene-badge">Simulação</span>
      <a className="scene-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
        © OpenStreetMap contributors
      </a>
    </div>
  )
}
