import type { RefObject } from 'react'
import { TiltedMap } from '../map-3d/TiltedMap'
import type { TruckState } from '../simulation/types'

/** Mapa 3D ao fundo da página: desfocado em tudo, menos em volta do caminhão. */
export function MapBackdrop({ truckRef }: { truckRef: RefObject<TruckState> }) {
  return (
    <div className="backdrop">
      <div className="backdrop-map" aria-hidden="true">
        <TiltedMap truckRef={truckRef} camera="chase" />
      </div>
      <div className="backdrop-veil" />
      <a className="backdrop-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
        Simulação. © OpenStreetMap contributors
      </a>
    </div>
  )
}
