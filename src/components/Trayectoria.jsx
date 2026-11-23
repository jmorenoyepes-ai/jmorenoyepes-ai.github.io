"use client";
/**
 * 🗓️ TRAYECTORIA — línea de tiempo que se "llena" de verde mientras haces scroll.
 *
 * useScroll mide cuánto has avanzado dentro de la sección (0 a 1), y
 * useTransform lo convierte en la altura de la línea verde (0% a 100%).
 */
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import TituloSeccion from "./ui/TituloSeccion";
import Aparecer from "./ui/Aparecer";
import { trayectoria } from "@/data/perfil";

export default function Trayectoria() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const altura = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section id="trayectoria" className="mx-auto max-w-6xl px-5 py-28 md:py-36">
      <TituloSeccion numero="03" etiqueta="Trayectoria" titulo="Mi camino hasta aquí.">
        De Sabanalarga a Medellín: cada etapa sumó algo distinto.
      </TituloSeccion>

      <div ref={ref} className="relative ml-3 md:ml-0">
        {/* Línea gris de fondo + línea verde que crece */}
        <div className="absolute left-0 top-0 h-full w-px bg-borde md:left-1/2" />
        <motion.div style={{ height: altura }} className="absolute left-0 top-0 w-px bg-gradient-to-b from-verde to-verde-2 md:left-1/2" />

        <ol className="space-y-14">
          {trayectoria.map((item, i) => {
            const derecha = i % 2 === 0; // en escritorio alternamos lados
            return (
              <li key={item.titulo} className="relative md:grid md:grid-cols-2 md:gap-16">
                {/* Punto en la línea */}
                <span className="absolute left-0 top-2 -translate-x-1/2 md:left-1/2">
                  <span className={`block h-4 w-4 rounded-full border-2 ${item.actual ? "border-verde bg-verde" : "border-verde bg-fondo"}`} />
                  {item.actual && <span className="absolute inset-0 animate-ping rounded-full bg-verde/60" />}
                </span>

                <Aparecer
                  desde={20}
                  className={`pl-8 md:pl-0 ${derecha ? "md:col-start-2" : "md:col-start-1 md:row-start-1 md:text-right"}`}
                >
                  <p className="font-mono text-sm text-verde">{item.periodo}</p>
                  <h3 className="mt-2 font-display text-2xl font-bold">{item.titulo}</h3>
                  <p className="mt-1 text-sm text-texto/80">{item.lugar}</p>
                  <p className="mt-3 leading-relaxed text-suave">{item.descripcion}</p>
                  <div className={`mt-4 flex flex-wrap gap-2 ${derecha ? "" : "md:justify-end"}`}>
                    {item.etiquetas.map((e) => (
                      <span key={e} className="rounded-md bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-suave">
                        {e}
                      </span>
                    ))}
                    {item.actual && (
                      <span className="rounded-md bg-verde/15 px-2.5 py-1 font-mono text-[11px] text-verde">● En curso</span>
                    )}
                  </div>
                </Aparecer>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
