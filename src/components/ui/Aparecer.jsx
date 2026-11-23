"use client";
/**
 * ✨ <Aparecer> — anima a sus hijos cuando entran en pantalla al hacer scroll.
 *
 * "use client" (arriba del todo) le dice a Next.js: este componente corre en el
 * NAVEGADOR. Lo necesitamos porque las animaciones reaccionan al scroll del usuario,
 * y eso solo existe en el navegador (no al compilar en el servidor).
 *
 * Uso:
 *   <Aparecer retraso={0.2}>
 *     <h2>Hola</h2>
 *   </Aparecer>
 *
 * PROPS: son los "parámetros" de un componente. Aquí recibimos:
 *   - children: lo que va dentro de <Aparecer>...</Aparecer>
 *   - retraso:  segundos a esperar antes de animar (por defecto 0)
 *   - desde:    distancia en px desde donde sube (por defecto 30)
 *   - className: clases extra de Tailwind
 */
import { motion } from "motion/react";

// motion.div es un <div> con superpoderes de animación; motion.li un <li>, etc.
const etiquetas = { div: motion.div, li: motion.li, article: motion.article };

export default function Aparecer({ children, retraso = 0, desde = 30, className = "", como = "div" }) {
  const Etiqueta = etiquetas[como] || motion.div;
  return (
    <Etiqueta
      className={className}
      initial={{ opacity: 0, y: desde, filter: "blur(6px)" }} // estado inicial (invisible y abajo)
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }} // estado cuando se ve en pantalla
      viewport={{ once: true, margin: "-80px" }} // anima solo la primera vez
      transition={{ duration: 0.7, delay: retraso, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Etiqueta>
  );
}
