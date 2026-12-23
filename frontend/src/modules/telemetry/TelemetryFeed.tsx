import type { Reading } from '../simulation/types'

export function TelemetryFeed({ readings }: { readings: Reading[] }) {
  return (
    <section className="log">
      <h2>Posições recebidas</h2>
      <table>
        <thead>
          <tr>
            <th>Hora</th>
            <th>Latitude</th>
            <th>Longitude</th>
            <th className="num">km/h</th>
          </tr>
        </thead>
        <tbody>
          {readings.map((reading) => (
            <tr key={reading.id}>
              <td>{reading.time}</td>
              <td>{reading.lat.toFixed(5)}</td>
              <td>{reading.lon.toFixed(5)}</td>
              <td className="num">{reading.speed}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
