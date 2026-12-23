import { useEffect, useState, type RefObject } from 'react'
import type { TruckState } from './types'

/** segundos entre uma medição e outra */
const STEP = 0.25

/**
 * Resume a viagem desde que a página abriu: distância, velocidade máxima e tempo em movimento.
 *
 * @param timeScale o mesmo valor passado para `useTruckSimulation`
 */
export function useTrip(truckRef: RefObject<TruckState>, timeScale: number) {
  const [trip, setTrip] = useState({ speed: 0, online: true, km: 0, max: 0, movingShare: 0 })

  useEffect(() => {
    let km = 0
    let max = 0
    let moving = 0
    let total = 0

    const timer = setInterval(() => {
      // com a aba escondida a simulação para, e a conta para junto
      if (document.hidden) return
      const { speed, online } = truckRef.current
      total++
      if (speed > 3) moving++
      km += (speed / 3600) * STEP * timeScale
      max = Math.max(max, speed)

      // sem sinal ficam os últimos números recebidos, como no sistema de verdade
      setTrip((last) =>
        online ? { speed, online, km, max, movingShare: Math.round((moving / total) * 100) } : { ...last, online },
      )
    }, STEP * 1000)

    return () => clearInterval(timer)
  }, [truckRef, timeScale])

  return trip
}
