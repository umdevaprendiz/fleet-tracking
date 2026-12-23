import { SPEED_LIMIT } from '../simulation/useTruckSimulation'
import { LicensePlate } from './LicensePlate'
import type { Vehicle } from './types'

type Props = {
  vehicle: Vehicle
  onToggleActive: (id: string) => void
  onClose: () => void
}

export function VehicleDetails({ vehicle, onToggleActive, onClose }: Props) {
  return (
    <div>
      <h2>Vaga {vehicle.slot + 1}</h2>
      <LicensePlate>{vehicle.plate}</LicensePlate>

      <dl className="vehicle-data">
        <dt>Código</dt>
        <dd>{vehicle.id}</dd>
        <dt>Modelo</dt>
        <dd>{vehicle.model ?? 'não informado'}</dd>
        <dt>Limite de velocidade</dt>
        <dd>{vehicle.speedLimitKmh ? `${vehicle.speedLimitKmh} km/h` : `${SPEED_LIMIT} km/h (padrão)`}</dd>
        <dt>Cadastrado em</dt>
        <dd>{new Date(vehicle.createdAt).toLocaleString('pt-BR')}</dd>
        <dt>Situação</dt>
        <dd>{vehicle.active ? 'Em operação' : 'Fora de operação'}</dd>
      </dl>

      <div className="panel-actions">
        <button type="button" className="btn" onClick={() => onToggleActive(vehicle.id)}>
          {vehicle.active ? 'Tirar de operação' : 'Voltar à operação'}
        </button>
        <button type="button" className="btn" onClick={onClose}>
          Fechar
        </button>
      </div>
    </div>
  )
}
