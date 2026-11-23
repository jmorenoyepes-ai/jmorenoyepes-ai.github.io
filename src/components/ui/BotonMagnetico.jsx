"use client";
/**
 * 🧲 Botón "magnético": se mueve un poquito hacia el mouse cuando pasas cerca.
 *
 * Aquí aparecen dos HOOKS de React muy importantes:
 *  - useRef:   guarda una referencia a un elemento del DOM (el botón real) para
 *              poder medir su posición. No provoca re-render al cambiar.
 *  - useState: guarda un valor que, al cambiar, hace que React vuelva a pintar
 *              el componente (aquí, la posición {x, y} del botón).
 */
import { useRef, useState } from "react";
import { motion } from "motion/react";

export default function BotonMagnetico({ href, children, variante = "primario", className = "", ...resto }) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  function alMover(e) {
    const caja = ref.current.getBoundingClientRect();
    // Distancia del mouse al centro del botón, reducida al 25%
    const x = (e.clientX - (caja.left + caja.width / 2)) * 0.25;
    const y = (e.clientY - (caja.top + caja.height / 2)) * 0.25;
    setPos({ x, y });
  }

  const estilos = {
    primario: "bg-verde text-fondo hover:bg-white shadow-[0_0_40px_-8px] shadow-verde/60",
    secundario: "border border-borde bg-white/[0.03] text-texto hover:border-verde/60 hover:text-verde",
    juego: "border border-verde/40 bg-verde/10 text-verde hover:bg-verde hover:text-fondo",
  };

  return (
    <motion.a
      ref={ref}
      href={href}
      onMouseMove={alMover}
      onMouseLeave={() => setPos({ x: 0, y: 0 })}
      animate={pos}
      transition={{ type: "spring", stiffness: 200, damping: 15, mass: 0.4 }}
      className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-colors duration-300 ${estilos[variante]} ${className}`}
      {...resto}
    >
      {children}
    </motion.a>
  );
}
