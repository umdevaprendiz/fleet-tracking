import { useEffect, useRef, useState } from 'react'
import { ZONES, distanceAlongRoute, distanceMeters, pointAt } from './geo'
import type { AlertSeverity, AlertType, FleetAlert, Reading, TruckState } from './types'

export const SPEED_LIMIT = 60

// Começa um pouco antes da zona escolar para os avisos aparecerem logo.
const START = distanceAlongRoute([-7.11851, -34.86848])

const clockTime = () => new Date().toLocaleTimeString('pt-BR')
const random = (min: number, max: number) => min + Math.random() * (max - min)

/**
 * Simula um caminhão: anda na rota, emite uma leitura por segundo e sorteia
 * situações que viram alerta. Tudo no navegador, sem back-end.
 *
 * @param timeScale quantas vezes o relógio da simulação é acelerado na tela
 */
export function useTruckSimulation(timeScale: number) {
  const truckRef = useRef<TruckState>({ ...pointAt(START), speed: 40, status: 'MOVING', online: true })
  const nextId = useRef(0)
  const [readings, setReadings] = useState<Reading[]>([])
  const [alerts, setAlerts] = useState<FleetAlert[]>([])

  useEffect(() => {
    let frame = 0
    let last = performance.now()
    let clock = 0
    let travelled = START
    let speed = 40
    let target = 72
    let nextTarget = 6
    let nextReading = 0
    let stopUntil = 0
    let nextStop = 24
    let offlineUntil = 0
    let nextOffline = 40
    let stopReported = true
    let speeding = false
    const inside = new Set<string>()

    const raise = (type: AlertType, severity: AlertSeverity, title: string, detail: string) => {
      const alert = { id: ++nextId.current, time: clockTime(), type, severity, title, detail }
      setAlerts((list) => [alert, ...list].slice(0, 4))
    }

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      clock += dt

      if (clock > nextTarget) {
        target = random(34, 80)
        nextTarget = clock + random(4, 8)
      }
      if (clock > nextStop) {
        stopUntil = clock + 6
        nextStop = clock + random(32, 46)
        stopReported = false
      }
      if (clock > nextOffline) {
        offlineUntil = clock + 5
        nextOffline = clock + random(36, 54)
        raise('SIGNAL_LOST', speed > SPEED_LIMIT ? 'CRITICAL' : 'WARNING', 'Sinal perdido', 'V-001 parou de enviar posição')
      }

      const stopped = clock < stopUntil
      speed += ((stopped ? 0 : target) - speed) * Math.min(1, dt * 1.4)
      travelled += (speed / 3.6) * dt * timeScale

      const point = pointAt(travelled)
      const online = clock >= offlineUntil
      truckRef.current = {
        ...point,
        speed,
        status: speed < 3 ? 'STOPPED' : 'MOVING',
        online,
      }

      if (!stopReported && speed < 3) {
        stopReported = true
        raise('PROLONGED_STOP', 'WARNING', 'Parada prolongada', 'Veículo parado fora da garagem')
      }

      // Sem sinal, o sistema não recebe nada: nem leitura nem regra.
      if (online) {
        if (!speeding && speed > SPEED_LIMIT + 1) {
          speeding = true
          const critical = speed > SPEED_LIMIT * 1.2
          raise('OVERSPEED', critical ? 'CRITICAL' : 'WARNING', 'Excesso de velocidade', `${Math.round(speed)} km/h em via de ${SPEED_LIMIT} km/h`)
        } else if (speeding && speed < SPEED_LIMIT - 3) {
          speeding = false
        }

        for (const zone of ZONES) {
          const isInside = distanceMeters([point.lat, point.lon], zone.center) < zone.radius
          if (isInside && !inside.has(zone.id)) {
            inside.add(zone.id)
            raise('GEOFENCE_ENTER', zone.kind === 'restricted' ? 'CRITICAL' : 'INFO', 'Entrou na cerca', zone.name)
          } else if (!isInside && inside.has(zone.id)) {
            inside.delete(zone.id)
            raise('GEOFENCE_EXIT', 'INFO', 'Saiu da cerca', zone.name)
          }
        }

        if (clock >= nextReading) {
          nextReading = clock + 1
          const reading = {
            id: ++nextId.current,
            time: clockTime(),
            lat: point.lat + random(-0.00003, 0.00003),
            lon: point.lon + random(-0.00003, 0.00003),
            speed: Math.round(speed),
          }
          setReadings((list) => [reading, ...list].slice(0, 6))
        }
      }

      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [timeScale])

  return { truckRef, readings, alerts }
}
