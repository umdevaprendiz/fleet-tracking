import { ListChecks, Map as MapIcon, Target, Truck } from 'lucide-react'

/** Telas do sistema, na ordem em que aparecem no trilho. */
export const TABS = [
  { id: 'objetivo', label: 'Objetivo', icon: Target },
  { id: 'cadastro', label: 'Cadastro', icon: Truck },
  { id: 'mapa', label: 'Mapa ao vivo', icon: MapIcon },
  { id: 'funcionalidades', label: 'Funcionalidades', icon: ListChecks },
] as const

export type Tab = (typeof TABS)[number]['id']
