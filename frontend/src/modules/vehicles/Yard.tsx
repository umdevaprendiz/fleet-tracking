import type { Vehicle } from './types'

const PER_ROW = 6

type Props = {
  vehicles: Vehicle[]
  selected: number | null
  onSelect: (slot: number) => void
}

/** O pátio: cada caminhão ocupa uma vaga; sempre sobra pelo menos uma livre. */
export function Yard({ vehicles, selected, onSelect }: Props) {
  const lastUsed = Math.max(-1, ...vehicles.map((vehicle) => vehicle.slot))
  const total = Math.max(PER_ROW * 2, Math.ceil((lastUsed + 2) / PER_ROW) * PER_ROW)

  return (
    <ul className="yard">
      {Array.from({ length: total }, (_, slot) => {
        const vehicle = vehicles.find((item) => item.slot === slot)
        const state = !vehicle ? 'free' : vehicle.active ? 'active' : 'inactive'
        return (
          <li key={slot}>
            <button
              type="button"
              className="slot"
              data-state={state}
              aria-pressed={selected === slot}
              aria-label={
                vehicle
                  ? `Vaga ${slot + 1}: ${vehicle.id}, placa ${vehicle.plate}`
                  : `Vaga ${slot + 1} livre, cadastrar caminhão`
              }
              onClick={() => onSelect(slot)}
            >
              <span className="slot-number">{String(slot + 1).padStart(2, '0')}</span>
              {vehicle ? (
                <>
                  <span className="rig" aria-hidden="true">
                    <span className="rig-cab" />
                    <span className="rig-box" />
                  </span>
                  <span className="mini-plate">{vehicle.plate}</span>
                  <span className="slot-code">{vehicle.id}</span>
                </>
              ) : (
                <span className="slot-free">livre</span>
              )}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
