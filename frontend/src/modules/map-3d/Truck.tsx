import type { CSSProperties, Ref } from 'react'
import { shapeInfo, type TruckShape } from '../trucks/catalog'
import { TruckModel } from '../trucks/TruckModel'

type TruckProps = {
  ref: Ref<HTMLDivElement>
  bubbleRef: Ref<HTMLDivElement>
  shape?: TruckShape
}

/** O caminhão no mapa: sombra, pulso de sinal, desenho e balão. */
export function Truck({ ref, bubbleRef, shape = 'bau' }: TruckProps) {
  const { rear, front, scale } = shapeInfo(shape)

  return (
    <div className="truck" ref={ref} style={{ '--model-scale': scale } as CSSProperties}>
      <div className="truck-ping" />
      <div className="truck-body">
        <div className="truck-shadow" style={{ left: rear - 3, width: front - rear + 6 }} />
        <TruckModel shape={shape} />
      </div>
      <div className="truck-bubble" ref={bubbleRef} />
    </div>
  )
}
