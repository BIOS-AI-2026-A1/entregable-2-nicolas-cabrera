import { lazy, Suspense } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';

import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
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
      <Navbar />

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

      <Footer />
    </div>
  );
}

export default App;
