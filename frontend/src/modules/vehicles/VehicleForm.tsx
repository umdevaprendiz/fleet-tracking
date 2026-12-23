import { useState, type FormEvent } from 'react'
import { SPEED_LIMIT } from '../simulation/useTruckSimulation'
import type { TruckShape } from '../trucks/catalog'
import { TruckPicker } from '../trucks/TruckPicker'
import { LicensePlate } from './LicensePlate'
import { isValidPlate, normalizePlate } from './plateFormat'
import type { Vehicle } from './types'

type Props = {
  slot: number
  vehicles: Vehicle[]
  onSave: (vehicle: Vehicle) => void
  onCancel: () => void
}

function nextCode(vehicles: Vehicle[]) {
  let number = 1
  const code = () => `V-${String(number).padStart(3, '0')}`
  while (vehicles.some((vehicle) => vehicle.id === code())) number++
  return code()
}

export function VehicleForm({ slot, vehicles, onSave, onCancel }: Props) {
  const [plate, setPlate] = useState('')
  const [code, setCode] = useState(() => nextCode(vehicles))
  const [model, setModel] = useState('')
  const [limit, setLimit] = useState('')
  const [shape, setShape] = useState<TruckShape>('bau')

  const samePlate = vehicles.find((vehicle) => vehicle.plate === plate)
  const sameCode = vehicles.find((vehicle) => vehicle.id === code.trim())
  const plateOk = isValidPlate(plate) && !samePlate
  const limitOk = limit === '' || (Number.isInteger(Number(limit)) && Number(limit) >= 1 && Number(limit) <= 200)
  const canSave = plateOk && code.trim() !== '' && !sameCode && limitOk

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!canSave) return
    onSave({
      id: code.trim(),
      plate,
      model: model.trim() || null,
      speedLimitKmh: limit === '' ? null : Number(limit),
      active: true,
      createdAt: new Date().toISOString(),
      shape,
      slot,
    })
  }

  return (
    <form onSubmit={submit} noValidate>
      <h2>Novo caminhão, vaga {slot + 1}</h2>

      <label className="plate-label" htmlFor="plate">
        Comece pela placa
      </label>
      <LicensePlate>
        <input
          id="plate"
          value={plate}
          onChange={(event) => setPlate(normalizePlate(event.target.value))}
          placeholder="ABC1D23"
          autoComplete="off"
          spellCheck={false}
          autoFocus
        />
      </LicensePlate>
      {plate.length === 7 && !isValidPlate(plate) && (
        <p className="error">Placa fora do formato. Use ABC1D23 ou ABC1234.</p>
      )}
      {samePlate && <p className="error">Essa placa já está na vaga {samePlate.slot + 1}.</p>}

      {plateOk && (
        <>
          <label className="field">
            Código
            <input value={code} maxLength={16} onChange={(event) => setCode(event.target.value.toUpperCase())} />
          </label>
          {sameCode && <p className="error">Esse código já é de outro caminhão.</p>}

          <label className="field">
            Modelo (opcional)
            <input value={model} maxLength={60} onChange={(event) => setModel(event.target.value)} placeholder="Volvo FH 460" />
          </label>

          <label className="field">
            Limite de velocidade em km/h (opcional)
            <input value={limit} inputMode="numeric" onChange={(event) => setLimit(event.target.value)} placeholder={`${SPEED_LIMIT} (padrão)`} />
          </label>
          {!limitOk && <p className="error">Informe um número inteiro de 1 a 200.</p>}

          <TruckPicker value={shape} onChange={setShape} />
        </>
      )}

      <div className="panel-actions">
        {plateOk && (
          <button type="submit" className="btn primary" disabled={!canSave}>
            Estacionar na vaga
          </button>
        )}
        <button type="button" className="btn" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  )
}
