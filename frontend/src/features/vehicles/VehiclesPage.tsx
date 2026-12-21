import { useState } from 'react'
import type { Vehicle } from './types'
import { useVehicles } from './useVehicles'
import { VehicleDetails } from './VehicleDetails'
import { VehicleForm } from './VehicleForm'
import { Yard } from './Yard'
import './vehicles.css'

export function VehiclesPage() {
  const { vehicles, register, toggleActive } = useVehicles()
  const [selected, setSelected] = useState<number | null>(null)
  const current = vehicles.find((vehicle) => vehicle.slot === selected)

  const openFirstFreeSlot = () => {
    let slot = 0
    while (vehicles.some((vehicle) => vehicle.slot === slot)) slot++
    setSelected(slot)
  }

  const save = (vehicle: Vehicle) => {
    register(vehicle)
    setSelected(vehicle.slot)
  }

  return (
    <div className="vehicles">
      <div className="yard-area">
        <div className="yard-head">
          <h1>Pátio</h1>
          <span>
            {vehicles.length} {vehicles.length === 1 ? 'caminhão cadastrado' : 'caminhões cadastrados'}
          </span>
        </div>
        <Yard vehicles={vehicles} selected={selected} onSelect={setSelected} />
      </div>

      <aside className="vehicle-panel">
        {selected === null ? (
          <div>
            <h2>Cadastro de caminhão</h2>
            <p>Clique numa vaga livre para cadastrar. Clique num caminhão para ver os dados.</p>
            <div className="panel-actions">
              <button type="button" className="btn primary" onClick={openFirstFreeSlot}>
                Novo caminhão
              </button>
            </div>
          </div>
        ) : current ? (
          <VehicleDetails vehicle={current} onToggleActive={toggleActive} onClose={() => setSelected(null)} />
        ) : (
          <VehicleForm key={selected} slot={selected} vehicles={vehicles} onSave={save} onCancel={() => setSelected(null)} />
        )}
        <p className="local-note">Sem back-end ainda: o cadastro fica salvo só neste navegador.</p>
      </aside>
    </div>
  )
}
