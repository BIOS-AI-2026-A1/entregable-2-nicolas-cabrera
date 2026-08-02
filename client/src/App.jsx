import { lazy, Suspense } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';

import Home from './pages/Home.jsx';
import Catalog from './pages/Catalog.jsx';
import NotFound from './pages/NotFound.jsx';
import { layerPage } from './lib/motion.js';

// Rutas secundarias en carga diferida: no entran al bundle inicial.
const ProductDetail = lazy(() => import('./pages/ProductDetail.jsx'));

// Envuelve cada ruta con el patrón `layer` para la transición de página.
function Page({ children }) {
  return (
    <m.div variants={layerPage} initial="hidden" animate="visible" exit="exit">
      {children}
    </m.div>
  );
}

function App() {
  const location = useLocation();

  return (
    <div className="flex min-h-screen flex-col">
      {/* Navbar definitiva (sticky + glass) llega en la Fase 2. */}
      <header className="border-b">
        <div className="container flex items-center justify-between py-4">
          <Link to="/" className="text-lg font-semibold tracking-tight">
            Tienda de PC
          </Link>
          <nav className="flex items-center gap-6 text-sm">
            <Link to="/catalogo" className="text-muted-foreground hover:text-foreground">
              Catálogo
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Suspense fallback={<div className="container py-20" />}>
          {/* `mode="wait"` evita que dos páginas se superpongan al navegar. */}
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route
                path="/"
                element={
                  <Page>
                    <Home />
                  </Page>
                }
              />
              <Route
                path="/catalogo"
                element={
                  <Page>
                    <Catalog />
                  </Page>
                }
              />
              <Route
                path="/producto/:id"
                element={
                  <Page>
                    <ProductDetail />
                  </Page>
                }
              />
              <Route
                path="*"
                element={
                  <Page>
                    <NotFound />
                  </Page>
                }
              />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </main>

      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        Proyecto de portfolio · React + Express + MongoDB
      </footer>
    </div>
  );
}

export default App;
