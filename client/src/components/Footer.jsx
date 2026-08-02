import { Link } from 'react-router-dom';
import { Cpu } from 'lucide-react';

import { CATEGORY_LABELS } from '@/lib/format.js';

// Categorías destacadas en el pie; el resto vive en el catálogo.
const FOOTER_CATEGORIES = ['cpu', 'gpu', 'ram', 'motherboard', 'psu', 'storage'];

function Footer() {
  return (
    <footer className="border-t">
      <div className="container grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <Cpu className="size-5 text-primary" aria-hidden="true" />
            <span>Tienda de PC</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            Componentes para armar, actualizar o reparar tu equipo. Proyecto de portfolio
            construido con React, Express y MongoDB.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold tracking-tight">Categorías</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {FOOTER_CATEGORIES.map((category) => (
              <li key={category}>
                <Link
                  to={`/catalogo?category=${category}`}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  {CATEGORY_LABELS[category]}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold tracking-tight">Proyecto</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>
              <Link to="/catalogo" className="transition-colors hover:text-foreground">
                Ver catálogo
              </Link>
            </li>
            <li>Envíos a todo el país</li>
            <li>Garantía oficial</li>
          </ul>
        </div>
      </div>

      <div className="border-t py-6">
        <p className="container text-center text-sm text-muted-foreground">
          Proyecto de portfolio · React + Express + MongoDB
        </p>
      </div>
    </footer>
  );
}

export default Footer;
