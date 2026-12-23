import type { CSSProperties } from 'react'
import { shapeInfo, TRUCK_SHAPES, type TruckShape } from './catalog'
import { TruckModel } from './TruckModel'
import './picker.css'

/** Miniatura 3D vista um pouco de lado. A escala é igual para todos, para dar para comparar os tamanhos. */
function Thumb({ shape }: { shape: TruckShape }) {
  const { rear, front } = shapeInfo(shape)

  return (
    <div className="thumb" aria-hidden="true">
      <div className="thumb-floor">
        <div className="thumb-truck" style={{ '--center': `${-(rear + front) / 2}px` } as CSSProperties}>
          <TruckModel shape={shape} />
        </div>
      </div>
    </div>
  )
}

type Props = {
  value: TruckShape
  onChange: (shape: TruckShape) => void
}

export function TruckPicker({ value, onChange }: Props) {
  return (
    <fieldset className="truck-picker">
      <legend>Tipo de caminhão</legend>
      <div className="truck-options">
        {TRUCK_SHAPES.map((item) => (
          <label key={item.id}>
            <input type="radio" name="shape" checked={value === item.id} onChange={() => onChange(item.id)} />
            <Thumb shape={item.id} />
            <span>{item.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
