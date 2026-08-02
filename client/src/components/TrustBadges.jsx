import { CreditCard, RotateCcw, ShieldCheck, Truck } from 'lucide-react';

import { cn } from '@/lib/utils.js';

const BADGES = [
  { icon: Truck, title: 'Envío a todo el país', detail: 'Gratis en compras desde $200' },
  { icon: ShieldCheck, title: 'Garantía oficial', detail: '12 meses en todos los componentes' },
  { icon: CreditCard, title: 'Pago seguro', detail: 'Tarjeta, transferencia o efectivo' },
  { icon: RotateCcw, title: 'Devolución simple', detail: '30 días para cambiar de opinión' },
];

/**
 * Franja de señales de confianza.
 * Va cerca de los CTA (home y detalle de producto), que es donde el usuario
 * decide: son las dudas que frenan una compra.
 */
function TrustBadges({ className, compact = false }) {
  return (
    <ul
      className={cn(
        'grid gap-6 sm:grid-cols-2',
        compact ? 'lg:grid-cols-2' : 'lg:grid-cols-4',
        className
      )}
    >
      {BADGES.map(({ icon: Icon, title, detail }) => (
        <li key={title} className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <Icon className="size-4 text-primary" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-sm font-medium">{title}</span>
            <span className="block text-sm text-muted-foreground">{detail}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export default TrustBadges;
