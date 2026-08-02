import {
  Cpu,
  Fan,
  Gpu,
  HardDrive,
  MemoryStick,
  Mouse,
  PcCase,
  Server,
  Zap,
} from 'lucide-react';

// Ícono por categoría. Se comparte entre el bento de la home, el panel de
// filtros y el comparador, para que una categoría se vea siempre igual.
export const CATEGORY_ICONS = {
  cpu: Cpu,
  gpu: Gpu,
  ram: MemoryStick,
  motherboard: Server,
  psu: Zap,
  case: PcCase,
  storage: HardDrive,
  cooling: Fan,
  peripheral: Mouse,
};

/** Devuelve el ícono de una categoría, con Cpu como fallback. */
export function categoryIcon(category) {
  return CATEGORY_ICONS[category] || Cpu;
}
