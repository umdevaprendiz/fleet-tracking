import type { Ref } from 'react'

/** Bloco 3D: topo e quatro lados. Tamanho e posição vêm do CSS. */
function Box({ className }: { className: string }) {
  return (
    <div className={`box ${className}`}>
      <i className="top" />
      <i className="north" />
      <i className="south" />
      <i className="west" />
      <i className="east" />
    </div>
  )
}

type TruckProps = {
  ref: Ref<HTMLDivElement>
  bubbleRef: Ref<HTMLDivElement>
}

export function Truck({ ref, bubbleRef }: TruckProps) {
  return (
    <div className="truck" ref={ref}>
      <div className="truck-ping" />
      <div className="truck-body">
        <div className="truck-shadow" />
        <Box className="wheel w1" />
        <Box className="wheel w2" />
        <Box className="wheel w3" />
        <Box className="wheel w4" />
        <Box className="wheel w5" />
        <Box className="wheel w6" />
        <Box className="chassis" />
        <Box className="cargo" />
        <Box className="cab" />
      </div>
      <div className="truck-bubble" ref={bubbleRef} />
    </div>
  )
}
