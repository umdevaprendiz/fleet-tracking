/**
 * Os desenhos 3D de caminhão. O `id` é o que será salvo junto do veículo; `rear` e `front`
 * são a traseira e a frente do desenho, e `scale` encolhe os compridos.
 */
export const TRUCK_SHAPES = [
  { id: 'bau', name: 'Baú', rear: -23, front: 23, scale: 1 },
  { id: 'carreta-bau', name: 'Carreta baú', rear: -42, front: 41, scale: 0.85 },
  { id: 'conteiner', name: 'Porta-contêiner', rear: -42, front: 41, scale: 0.85 },
  { id: 'bitrem', name: 'Bitrem graneleiro', rear: -44, front: 41, scale: 0.82 },
  { id: 'cegonha', name: 'Cegonha', rear: -44, front: 41, scale: 0.82 },
  { id: 'tanque', name: 'Tanque', rear: -25, front: 23, scale: 1 },
  { id: 'basculante', name: 'Basculante', rear: -26, front: 23, scale: 1 },
  { id: 'betoneira', name: 'Betoneira', rear: -31, front: 23, scale: 1 },
  { id: 'florestal', name: 'Florestal', rear: -34, front: 23, scale: 0.95 },
  { id: 'carroceria', name: 'Carroceria de madeira', rear: -26, front: 23, scale: 1 },
  { id: 'vuc', name: 'VUC urbano', rear: -18, front: 17, scale: 1.15 },
] as const

export type TruckShape = (typeof TRUCK_SHAPES)[number]['id']

export const shapeInfo = (shape: TruckShape) =>
  TRUCK_SHAPES.find((item) => item.id === shape) ?? TRUCK_SHAPES[0]
