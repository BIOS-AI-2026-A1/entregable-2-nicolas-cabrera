// Presets de animación del sitio.
//
// REGLA DURA: existen 3 patrones y nada más. Ningún componente define
// transiciones inline. Consistencia > variedad — muchos efectos distintos
// se leen como ruido visual.
//
//   1. reveal → entrada de secciones y tarjetas al hacer scroll
//   2. lift   → feedback de hover/tap en elementos interactivos
//   3. layer  → overlays y cambios de ruta (drawer, modal, página)
//
// Presupuesto de performance:
//   - Solo se animan transform, opacity y filter (propiedades de GPU).
//   - Ninguna duración supera los 420ms (tope acordado: 500ms).
//   - prefers-reduced-motion lo resuelve <MotionConfig reducedMotion="user">
//     en main.jsx: Framer descarta los transforms y deja solo el fade.

/** Easing único de todo el sitio (out-expo suave). */
export const EASE = [0.22, 1, 0.36, 1];

export const DURATION = {
  fast: 0.2,
  base: 0.3,
  slow: 0.42,
};

/** Config de viewport para los reveals: se dispara una sola vez. */
export const VIEWPORT = { once: true, amount: 0.2, margin: '0px 0px -80px 0px' };

// --- 1. reveal ---------------------------------------------------------------

export const reveal = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.slow, ease: EASE },
  },
};

/**
 * Contenedor que escalona los hijos con `reveal`.
 * El stagger se topea para que una grilla larga no arrastre el scroll:
 * a partir del 6º item todos entran juntos.
 */
export const revealStagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.04, delayChildren: 0.02 },
  },
};

/** Tope de items a escalonar; el resto entra sin delay. */
export const STAGGER_LIMIT = 6;

// --- 2. lift -----------------------------------------------------------------

export const lift = {
  rest: { scale: 1 },
  hover: { scale: 1.02, transition: { duration: DURATION.fast, ease: EASE } },
  tap: { scale: 0.985, transition: { duration: 0.12, ease: EASE } },
};

// --- 3. layer ----------------------------------------------------------------

/** Fondo oscuro de overlays. */
export const layerOverlay = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: DURATION.fast, ease: EASE } },
  exit: { opacity: 0, transition: { duration: 0.15, ease: EASE } },
};

/** Panel que entra desde la derecha (drawer del carrito). */
export const layerPanel = {
  hidden: { opacity: 0, x: 24 },
  visible: { opacity: 1, x: 0, transition: { duration: DURATION.base, ease: EASE } },
  exit: { opacity: 0, x: 24, transition: { duration: DURATION.fast, ease: EASE } },
};

/** Transición entre rutas. */
export const layerPage = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE } },
  exit: { opacity: 0, transition: { duration: 0.15, ease: EASE } },
};
