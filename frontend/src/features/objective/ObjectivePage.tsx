import { useTruckSimulation } from '../simulation/useTruckSimulation'
import { GOALS } from './content'
import { TachographDisc } from './TachographDisc'
import './objective.css'

export function ObjectivePage({ onRegister }: { onRegister: () => void }) {
  const { truckRef } = useTruckSimulation(3)

  return (
    <div className="objective">
      <header className="objective-hero">
        <h1>
          Sua frota <br />
          organizada
        </h1>
        <p>
          Nosso objetivo é deixar sua frota mais organizada! Problemas como: localização, coordenadas, avisos,
          notificações, trajetos... Resolvidos! Faça parte desse projeto!
        </p>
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

      <div className="objective-next">
        <dl>
          {GOALS.map((goal) => (
            <div key={goal.title}>
              <dt>{goal.title}</dt>
              <dd>{goal.text}</dd>
            </div>
          ))}
        </dl>

        <div className="objective-flow">
          <div>
            <h2>Caminho do dado</h2>
            <p>
              O caminhão publica a posição no Kafka. O processador valida e aplica as regras. O Redis guarda a
              posição atual, o PostGIS guarda o histórico, e o WebSocket leva as novidades até o mapa.
            </p>
          </div>
          <button type="button" className="btn primary" onClick={onRegister}>
            Cadastrar caminhão
          </button>
        </div>
      </div>
    </div>
  )
}
