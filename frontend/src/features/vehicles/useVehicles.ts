import { useCallback, useEffect, useState } from 'react'
import type { Vehicle } from './types'

const KEY = 'fleet-vehicles'

function load(): Vehicle[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(data) ? (data as Vehicle[]) : []
  } catch {
    return []
  }
}

/**
 * Ainda não há endpoint no back-end, então os caminhões ficam guardados no
 * navegador. Quando o endpoint existir, as chamadas entram aqui.
 */
export function useVehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(vehicles))
  }, [vehicles])

  const register = useCallback((vehicle: Vehicle) => {
    setVehicles((list) => [...list, vehicle])
  }, [])

  const toggleActive = useCallback((id: string) => {
    setVehicles((list) => list.map((item) => (item.id === id ? { ...item, active: !item.active } : item)))
  }, [])

  return { vehicles, register, toggleActive }
}
