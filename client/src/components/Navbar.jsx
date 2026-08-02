import { Link, NavLink } from 'react-router-dom';
import { Cpu } from 'lucide-react';

import { cn } from '@/lib/utils.js';

const LINKS = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/catalogo', label: 'Catálogo' },
];

/**
 * Barra superior sticky.
 *
 * Es uno de los dos únicos lugares con glassmorphism (el otro es el drawer del
 * carrito): el efecto funciona porque es puntual. `supports-[backdrop-filter]`
 * deja un fondo sólido en los navegadores que no soportan el blur, para que el
 * texto nunca quede ilegible sobre el contenido que pasa por detrás.
 */
function Navbar({ actions }) {
  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b',
        'bg-glass/90 supports-[backdrop-filter]:bg-glass/70 supports-[backdrop-filter]:backdrop-blur-xl'
      )}
    >
      <div className="container flex h-16 items-center gap-8">
        <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <Cpu className="size-5 text-primary" aria-hidden="true" />
          <span>Tienda de PC</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm sm:flex">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                cn(
                  'transition-colors hover:text-foreground',
                  isActive ? 'text-foreground' : 'text-muted-foreground'
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Slot para buscador (Fase 4), carrito (Fase 5) y tema (cierre). */}
        <div className="ml-auto flex items-center gap-2">{actions}</div>
      </div>
    </header>
  );
}

export default Navbar;
