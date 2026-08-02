import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';

import App from './App.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { CompareProvider } from './context/CompareContext.jsx';
import './index.css';

// LazyMotion + domAnimation carga solo el subconjunto de features que usamos
// (animaciones, gestos y exit), en vez del bundle completo de Framer Motion.
// `strict` obliga a importar `m` en lugar de `motion`, que es lo que hace que
// el ahorro sea real: usar `motion.div` lanza un error en desarrollo.
//
// MotionConfig reducedMotion="user" respeta prefers-reduced-motion en todo el
// árbol: descarta los transforms y deja solo el fade.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <CartProvider>
            <CompareProvider>
              <App />
            </CompareProvider>
          </CartProvider>
        </MotionConfig>
      </LazyMotion>
    </BrowserRouter>
  </React.StrictMode>
);
