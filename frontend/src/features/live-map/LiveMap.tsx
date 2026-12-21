import { useState } from 'react'
import { AlertFeed } from '../alerts/AlertFeed'
import { TiltedMap } from '../map-3d/TiltedMap'
import { useTruckSimulation } from '../simulation/useTruckSimulation'
import { TelemetryFeed } from '../telemetry/TelemetryFeed'
import { FleetMap } from './FleetMap'
import './live-map.css'

const VIEWS = [
  { id: 'truck', label: 'Seguir o caminhão' },
  { id: 'city', label: 'Cidade' },
] as const

type View = (typeof VIEWS)[number]['id']

export function LiveMap() {
  // Relógio 3x mais rápido para o movimento aparecer com o mapa aproximado.
  const { truckRef, readings, alerts } = useTruckSimulation(3)
  const [view, setView] = useState<View>('truck')

  return (
    <div className="live">
      <section className="live-stage" aria-label="Mapa">
        {view === 'truck' ? (
          <TiltedMap truckRef={truckRef} camera="chase" />
        ) : (
          <div className="city">
            <p className="live-note">Aqui entram os veículos reais quando o back-end começar a publicar.</p>
            <FleetMap />
          </div>
        )}
        <div className="live-views">
          {VIEWS.map((item) => (
            <button type="button" key={item.id} aria-pressed={view === item.id} onClick={() => setView(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
      </section>

      <div className="dock">
        <TelemetryFeed readings={readings} />
        <AlertFeed alerts={alerts} />
      </div>
    </div>
  )
}
