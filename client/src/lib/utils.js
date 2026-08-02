import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Une clases condicionales (clsx) y resuelve conflictos de Tailwind (twMerge),
// para que la última utilidad gane: cn('p-2', 'p-4') → 'p-4'.
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
