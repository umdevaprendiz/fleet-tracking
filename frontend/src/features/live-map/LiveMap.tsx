import { FleetMap } from './FleetMap'
import './live-map.css'

export function LiveMap() {
  return (
    <div className="live-map">
      <p className="live-note">Aqui entram os veículos reais quando o back-end começar a publicar.</p>
      <FleetMap />
    </div>
  )
}
