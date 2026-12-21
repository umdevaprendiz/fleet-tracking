/** Mesmos campos da entidade Vehicle do back-end. */
export type Vehicle = {
  /** Mesmo formato do vehicleId da telemetria, ex.: V-001. */
  id: string
  plate: string
  model: string | null
  /** Nulo significa usar o limite padrão global. */
  speedLimitKmh: number | null
  active: boolean
  createdAt: string
  /** Só existe na tela: em qual vaga do pátio o caminhão aparece. */
  slot: number
}
