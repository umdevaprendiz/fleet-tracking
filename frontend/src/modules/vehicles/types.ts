import type { TruckShape } from '../trucks/catalog'

/** Mesmos campos da entidade Vehicle do back-end, mais o que só a tela usa. */
export type Vehicle = {
  /** Mesmo formato do vehicleId da telemetria, ex.: V-001. */
  id: string
  plate: string
  model: string | null
  /** Nulo significa usar o limite padrão global. */
  speedLimitKmh: number | null
  active: boolean
  createdAt: string
  /** Desenho 3D do caminhão. O back-end ainda não tem esse campo. */
  shape: TruckShape
  /** Só existe na tela: em qual vaga do pátio o caminhão aparece. */
  slot: number
}
