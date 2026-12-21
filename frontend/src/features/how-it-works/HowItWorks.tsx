import { AlertFeed } from '../alerts/AlertFeed'
import { TiltedMap } from '../map-3d/TiltedMap'
import { useTruckSimulation } from '../simulation/useTruckSimulation'
import { TelemetryFeed } from '../telemetry/TelemetryFeed'
import { GOALS } from './content'
import './how-it-works.css'

export function HowItWorks() {
  // Relógio 3x mais rápido para o movimento aparecer com o mapa aproximado.
  const { truckRef, readings, alerts } = useTruckSimulation(3)

  return (
    <div className="how">
      <aside className="about">
        <h1>Como funciona</h1>
        <p>
          Cada veículo envia a própria posição. O sistema confere a leitura, aplica as regras e
          avisa quando algo sai do esperado.
        </p>

        <h2>Objetivos</h2>
        <dl>
          {GOALS.map((goal) => (
            <div key={goal.title}>
              <dt>{goal.title}</dt>
              <dd>{goal.text}</dd>
            </div>
          ))}
        </dl>

        <h2>Caminho do dado</h2>
        <p>
          O caminhão publica a posição no Kafka. O processador valida e aplica as regras. O Redis
          guarda a posição atual, o PostGIS guarda o histórico, e o WebSocket leva as novidades até
          o mapa.
        </p>
      </aside>

      <div className="stage">
        <section className="stage-map" aria-label="Mapa 3D com um caminhão em movimento">
          <TiltedMap truckRef={truckRef} camera="chase" />
        </section>
        <div className="dock">
          <TelemetryFeed readings={readings} />
          <AlertFeed alerts={alerts} />
        </div>
      </div>
    </div>
  )
}
