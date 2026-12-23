import { useTruckSimulation } from '../simulation/useTruckSimulation'
import { CompletingPhrase } from './CompletingPhrase'
import { MapBackdrop } from './MapBackdrop'
import { TachographDisc } from './TachographDisc'
import { TopicBands } from './TopicBands'
import './objective.css'

export function ObjectivePage({ onRegister }: { onRegister: () => void }) {
  const { truckRef } = useTruckSimulation(3)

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

      <figure className="objective-disc">
        <TachographDisc truckRef={truckRef} />
        <figcaption>
          Disco de tacógrafo simulado. Cada volta é um dia, acelerado para 2 minutos.
          <span>
            Linha branca: velocidade. Preta: acima de 60 km/h. Faixa grossa: em movimento. Zigue-zague:
            distância.
          </span>
        </figcaption>
      </figure>

      <TopicBands onRegister={onRegister} />
    </div>
  )
}
