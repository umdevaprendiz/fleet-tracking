import type { FleetAlert } from '../simulation/types'

export function AlertFeed({ alerts }: { alerts: FleetAlert[] }) {
  return (
    <section className="log">
      <h2>Avisos</h2>
      {alerts.length === 0 ? (
        <p>Nenhum aviso até agora.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Hora</th>
              <th>Aviso</th>
              <th>Detalhe</th>
            </tr>
          </thead>
          <tbody aria-live="polite">
            {alerts.map((alert) => (
              <tr key={alert.id} data-severity={alert.severity}>
                <td>{alert.time}</td>
                <td>{alert.title}</td>
                <td>{alert.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
