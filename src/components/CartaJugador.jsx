"use client";
/**
 * 🃏 CARTA DE JUGADOR — tus habilidades como stats de futbolista.
 * Se inclina en 3D siguiendo el mouse (efecto "tilt") y tiene un brillo
 * que se mueve encima. Diseño propio, no copiado de ningún videojuego.
 *
 * Aquí usamos useMotionValue/useSpring/useTransform de Motion:
 * valores animados que NO causan re-render de React (más eficiente que useState
 * para cosas que cambian muchísimas veces por segundo, como la posición del mouse).
 */
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { cartaJugador, perfil } from "@/data/perfil";

export default function CartaJugador() {
  const mx = useMotionValue(0.5); // posición del mouse sobre la carta (0 a 1)
  const my = useMotionValue(0.5);
  const rotY = useSpring(useTransform(mx, [0, 1], [-14, 14]), { stiffness: 150, damping: 18 });
  const rotX = useSpring(useTransform(my, [0, 1], [12, -12]), { stiffness: 150, damping: 18 });
  const brilloX = useTransform(mx, [0, 1], ["0%", "100%"]);
  const brilloY = useTransform(my, [0, 1], ["0%", "100%"]);
  const brillo = useTransform(
    [brilloX, brilloY],
    ([x, y]) => `radial-gradient(circle at ${x} ${y}, rgba(255,255,255,0.35), transparent 50%)`
  );

  // Promedio de los stats = "general" del jugador. reduce() suma todos los valores.
  const general = Math.round(cartaJugador.stats.reduce((suma, s) => suma + s.valor, 0) / cartaJugador.stats.length);

  return (
    <div className="[perspective:1000px]">
      <motion.div
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width);
          my.set((e.clientY - r.top) / r.height);
        }}
        onMouseLeave={() => {
          mx.set(0.5);
          my.set(0.5);
        }}
        style={{ rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }}
        className="relative mx-auto w-[300px] select-none"
      >
        {/* Cuerpo de la carta con forma de escudo (clip-path) */}
        <div
          className="relative overflow-hidden bg-gradient-to-b from-[#123d27] via-[#0b2617] to-[#06140c] p-[2px]"
          style={{ clipPath: "polygon(8% 0, 92% 0, 100% 6%, 100% 86%, 50% 100%, 0 86%, 0 6%)" }}
        >
          <div
            className="relative bg-gradient-to-b from-[#0f3a24] via-[#0a2216] to-[#05100a] px-6 pb-14 pt-6"
            style={{ clipPath: "polygon(8% 0, 92% 0, 100% 6%, 100% 86%, 50% 100%, 0 86%, 0 6%)" }}
          >
            {/* Rayas decorativas de fondo */}
            <div className="rayas absolute inset-0 opacity-[0.05]" />

            <div className="relative flex items-start justify-between">
              <div className="text-center leading-none">
                <p className="font-display text-5xl font-extrabold text-verde">{general}</p>
                <p className="mt-1 font-mono text-xs tracking-widest text-texto/80">{cartaJugador.posicion}</p>
                {/* Bandera de Colombia hecha con CSS (los emojis de bandera no se ven en Windows) */}
                <div className="mx-auto mt-3 flex h-4 w-6 flex-col overflow-hidden rounded-[2px]">
                  <span className="h-1/2 bg-[#FCD116]" />
                  <span className="h-1/4 bg-[#003893]" />
                  <span className="h-1/4 bg-[#CE1126]" />
                </div>
                <p className="mt-2 font-mono text-[10px] text-suave">#{cartaJugador.dorsal}</p>
              </div>
              <div className="relative h-36 w-36 overflow-hidden rounded-full border-2 border-verde/40" style={{ transform: "translateZ(40px)" }}>
                <Image
                  src={perfil.fotos.retrato}
                  alt="Foto de Alejo"
                  fill
                  sizes="144px"
                  className="object-cover object-top"
                />
              </div>
            </div>

            <p className="relative mt-4 text-center font-display text-2xl font-extrabold uppercase tracking-wide" style={{ transform: "translateZ(30px)" }}>
              {perfil.apodo} Moreno
            </p>
            <div className="mx-auto my-3 h-px w-3/4 bg-gradient-to-r from-transparent via-verde/50 to-transparent" />

            <div className="relative grid grid-cols-2 gap-x-6 gap-y-2" style={{ transform: "translateZ(20px)" }}>
              {cartaJugador.stats.map((s) => (
                <div key={s.sigla} className="flex items-baseline gap-2" title={s.nombre}>
                  <span className="font-display text-xl font-bold">{s.valor}</span>
                  <span className="font-mono text-xs tracking-wider text-suave">{s.sigla}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Brillo que sigue al mouse */}
        <motion.div
          className="pointer-events-none absolute inset-0 mix-blend-overlay"
          style={{
            clipPath: "polygon(8% 0, 92% 0, 100% 6%, 100% 86%, 50% 100%, 0 86%, 0 6%)",
            background: brillo,
          }}
        />
      </motion.div>
      <p className="mx-auto mt-6 max-w-[300px] text-center font-mono text-[11px] leading-relaxed text-suave/70">
        {cartaJugador.stats.map((s) => `${s.sigla} = ${s.nombre}`).join(" · ")}
      </p>
    </div>
  );
}
