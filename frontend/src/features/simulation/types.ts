// Mesmos nomes dos enums do back-end (VehicleStatus, AlertType, AlertSeverity).
export type VehicleStatus = 'MOVING' | 'IDLE' | 'STOPPED' | 'OFFLINE'

export type AlertType =
  | 'OVERSPEED'
  | 'GEOFENCE_ENTER'
  | 'GEOFENCE_EXIT'
  | 'PROLONGED_STOP'
  | 'SIGNAL_LOST'

export type AlertSeverity = 'INFO' | 'WARNING' | 'CRITICAL'

export type TruckState = {
  lat: number
  lon: number
  /** Trecho da rota em que o caminhão está, para calcular a direção. */
  from: [number, number]
  to: [number, number]
  speed: number
  status: VehicleStatus
  online: boolean
}

export type Reading = {
  id: number
  time: string
  lat: number
  lon: number
  speed: number
}

export type FleetAlert = {
  id: number
  time: string
  type: AlertType
  severity: AlertSeverity
  title: string
  detail: string
}
