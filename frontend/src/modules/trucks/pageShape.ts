import { TRUCK_SHAPES, type TruckShape } from './catalog'

const KEY = 'fleet-truck-turn'

/** Passa para o modelo seguinte da lista e lembra qual foi. Na primeira visita, o baú. */
function takeTurn(): TruckShape {
  const last = TRUCK_SHAPES.findIndex((item) => item.id === localStorage.getItem(KEY))
  const next = TRUCK_SHAPES[(last + 1) % TRUCK_SHAPES.length].id
  localStorage.setItem(KEY, next)
  return next
}

/* Calculado uma vez por carregamento da página: o mapa ao vivo e o fundo do Objetivo mostram o mesmo. */
export const pageShape = takeTurn()
