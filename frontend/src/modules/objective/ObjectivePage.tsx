import { useTruckSimulation } from '../simulation/useTruckSimulation'
import { CompletingPhrase } from './CompletingPhrase'
import { MapBackdrop } from './MapBackdrop'
import { TopicBands } from './TopicBands'
import { TruckGauge } from './TruckGauge'
import './objective.css'

/** quantas vezes a simulação anda mais rápido que o relógio */
const TIME_SCALE = 3

export function ObjectivePage({ onRegister }: { onRegister: () => void }) {
  const { truckRef } = useTruckSimulation(TIME_SCALE)

  return (
    <div className="objective">
      <MapBackdrop truckRef={truckRef} />

      <header className="objective-hero">
        <h1>
          Sua frota <br />
          organizada
        </h1>
        <CompletingPhrase />
      </header>

      <figure className="objective-truck">
        <TruckGauge truckRef={truckRef} timeScale={TIME_SCALE} />
        <figcaption>Caminhão simulado. Os números contam desde que você abriu a página.</figcaption>
      </figure>

      <TopicBands onRegister={onRegister} />
    </div>
  )
}
