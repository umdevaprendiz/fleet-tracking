import type { ReactNode } from 'react'

/** Placa no padrão Mercosul. O conteúdo é o texto ou o campo de digitação. */
export function LicensePlate({ children }: { children: ReactNode }) {
  return (
    <div className="plate">
      <span className="plate-band">BRASIL</span>
      <div className="plate-code">{children}</div>
    </div>
  )
}
