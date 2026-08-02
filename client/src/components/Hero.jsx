import { Link } from 'react-router-dom';
import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

import { Button } from '@/components/ui/button.jsx';
import { EASE } from '@/lib/motion.js';

/**
 * Hero de la home.
 *
 * El parallax se hace con useScroll + useTransform sobre `y` (translate), que
 * es una propiedad de GPU. Ojo: MotionConfig reducedMotion no alcanza acá,
 * porque un valor derivado del scroll no es una animación declarativa — por
 * eso se consulta useReducedMotion() a mano y se deja el rango en 0.
 */
function Hero() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const imageY = useTransform(scrollY, [0, 600], [0, shouldReduceMotion ? 0 : 70]);
  const glowY = useTransform(scrollY, [0, 600], [0, shouldReduceMotion ? 0 : 40]);

  return (
    <section className="relative overflow-hidden border-b">
      <div className="container grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16 lg:py-28">
        <m.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE }}
        >
          <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
            Componentes de PC
          </p>

          <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-tightest sm:text-6xl lg:text-7xl">
            Armá la máquina
            <br />
            que tenés en la cabeza.
          </h1>

          <p className="mt-6 max-w-md text-lg text-muted-foreground">
            Procesadores, placas de video, memorias y todo lo necesario para armar,
            actualizar o reparar tu equipo. Con garantía oficial.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="xl">
              <Link to="/catalogo">
                Ver catálogo
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="xl" variant="outline">
              <Link to="/catalogo?category=gpu">Placas de video</Link>
            </Button>
          </div>
        </m.div>

        <div className="relative">
          <m.span
            aria-hidden="true"
            style={{ y: glowY }}
            className="pointer-events-none absolute inset-0 -z-10 mx-auto size-64 rounded-full bg-accent-vivid/10 blur-3xl sm:size-96"
          />
          <m.img
            src="/img/products/gpu.svg"
            alt="Ilustración de una placa de video"
            width="400"
            height="300"
            decoding="async"
            style={{ y: imageY }}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.42, ease: EASE, delay: 0.08 }}
            className="mx-auto w-full max-w-lg"
          />
        </div>
      </div>
    </section>
  );
}

export default Hero;
