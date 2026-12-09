"use client";
/**
 * 💼 PROYECTOS
 * - Los proyectos destacados (KANCHA e INTSHOT) se muestran grandes, con una galería de
 *   capturas dentro de un "navegador" falso que cambia de imagen sola cada 4 segundos.
 * - Los demás van en una cuadrícula de tarjetas con un brillo que sigue al mouse.
 */
import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Hammer, Star } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import TituloSeccion from "./ui/TituloSeccion";
import Aparecer from "./ui/Aparecer";
import { proyectos } from "@/data/perfil";

export default function Proyectos() {
  // .filter() devuelve todos los elementos que cumplen la condición
  const destacados = proyectos.filter((p) => p.destacado);
  const otros = proyectos.filter((p) => !p.destacado);

  return (
    <section id="proyectos" className="relative border-t border-borde bg-fondo-2 py-28 md:py-36">
      <div className="mx-auto max-w-6xl px-5">
        <TituloSeccion numero="04" etiqueta="Proyectos" titulo="Lo que he construido.">
          Proyectos de formación y personales donde puse en práctica lo que aprendí.
        </TituloSeccion>

        <div className="space-y-8">
          {destacados.map((p) => (
            <ProyectoDestacado key={p.id} p={p} />
          ))}
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {otros.map((p, i) => (
            <TarjetaProyecto key={p.id} p={p} retraso={i * 0.08} />
          ))}
        </div>

        <Aparecer className="mt-12 text-center">
          <a
            href="https://github.com/jmorenoyepes-ai"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-mono text-sm text-suave transition-colors hover:text-verde"
          >
            Ver todo en GitHub <ArrowUpRight size={15} />
          </a>
        </Aparecer>
      </div>
    </section>
  );
}

function ProyectoDestacado({ p }) {
  const [actual, setActual] = useState(0);
  const [pausado, setPausado] = useState(false);

  // Cambia de imagen cada 4 s. Se reinicia si cambia "actual" o "pausado".
  useEffect(() => {
    if (pausado) return;
    const id = setTimeout(() => setActual((a) => (a + 1) % p.imagenes.length), 4000);
    return () => clearTimeout(id); // limpieza: cancelar el temporizador anterior
  }, [actual, pausado, p.imagenes.length]);

  return (
    <Aparecer className="overflow-hidden rounded-3xl border border-borde bg-tarjeta/80">
      <div className="grid lg:grid-cols-[1.25fr_1fr]">
        {/* Galería */}
        <div
          className="relative flex flex-col justify-center border-b border-borde bg-gradient-to-br from-verde/10 to-transparent p-4 sm:p-8 lg:border-b-0 lg:border-r"
          onMouseEnter={() => setPausado(true)}
          onMouseLeave={() => setPausado(false)}
        >
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0b0f0d] shadow-2xl shadow-black/50">
            {/* Barra del "navegador" */}
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-verde/70" />
              <span className="ml-3 truncate rounded-md bg-white/5 px-3 py-0.5 font-mono text-[11px] text-suave">
                {p.dominio}
              </span>
            </div>
            <div className="relative aspect-[16/10]">
              {/* AnimatePresence + key: cuando cambia la imagen, la vieja sale y la nueva entra */}
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={actual}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                  className="absolute inset-0"
                >
                  <Image
                    src={p.imagenes[actual].src}
                    alt={p.imagenes[actual].alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 640px"
                    className="object-cover object-top"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
          {/* Puntos para elegir imagen */}
          <div className="mt-5 flex justify-center gap-2">
            {p.imagenes.map((img, i) => (
              <button
                key={i}
                onClick={() => setActual(i)}
                aria-label={`Ver captura: ${img.alt}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${i === actual ? "w-8 bg-verde" : "w-3 bg-white/20 hover:bg-white/40"}`}
              />
            ))}
          </div>
        </div>

        {/* Información */}
        <div className="flex flex-col p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-verde px-3 py-1 font-mono text-[11px] font-semibold text-fondo"><Star size={11} className="mr-1 inline -translate-y-px fill-current" />{p.etiqueta ?? "Destacado"}</span>
            <span className="rounded-full border border-borde px-3 py-1 font-mono text-[11px] text-suave">{p.tipo}</span>
            <span className="font-mono text-[11px] text-suave">{p.anio}</span>
          </div>
          <h3 className="mt-5 font-display text-4xl font-extrabold tracking-tight">{p.nombre}</h3>
          <p className="mt-1 text-verde">{p.subtitulo}</p>
          <p className="mt-4 leading-relaxed text-suave">{p.descripcion}</p>
          <ul className="mt-5 space-y-2 text-sm">
            {p.puntos.map((punto) => (
              <li key={punto} className="flex gap-2 text-texto/90">
                <span className="text-verde">▸</span>
                {punto}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-2">
            {p.tecnologias.map((t) => (
              <span key={t} className="rounded-md border border-borde px-2.5 py-1 font-mono text-[11px] text-suave">
                {t}
              </span>
            ))}
          </div>
          <div className="mt-auto flex flex-wrap gap-3 pt-8">
            {p.enlaces.demo && (
              <a
                href={p.enlaces.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-verde px-5 py-2.5 text-sm font-semibold text-fondo transition-colors hover:bg-white"
              >
                Ver en vivo <ArrowUpRight size={15} className="inline" />
              </a>
            )}
            <a
              href={p.enlaces.codigo}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-borde px-5 py-2.5 text-sm font-semibold transition-colors hover:border-verde/60 hover:text-verde"
            >
              Código
            </a>
          </div>
        </div>
      </div>
    </Aparecer>
  );
}

function TarjetaProyecto({ p, retraso }) {
  // Guardamos dónde está el mouse dentro de la tarjeta para mover el brillo
  const [pos, setPos] = useState({ x: 50, y: 50 });

  return (
    <Aparecer retraso={retraso} className="h-full">
      <article
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-borde bg-tarjeta/70 p-7 transition-all duration-300 hover:-translate-y-1 hover:border-verde/40"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: `radial-gradient(400px circle at ${pos.x}% ${pos.y}%, rgba(46,230,127,0.09), transparent 60%)` }}
        />
        <div className="relative flex items-center justify-between">
          <span
            className={`rounded-full px-3 py-1 font-mono text-[11px] ${
              p.enDesarrollo ? "bg-ambar/15 text-ambar" : "border border-borde text-suave"
            }`}
          >
            {p.enDesarrollo && <Hammer size={11} className="mr-1 inline -translate-y-px" />}
            {p.tipo}
          </span>
          <span className="font-mono text-[11px] text-suave">{p.anio}</span>
        </div>
        <h3 className="relative mt-5 font-display text-2xl font-bold">{p.nombre}</h3>
        <p className="relative text-sm text-verde">{p.subtitulo}</p>
        <p className="relative mt-3 flex-1 text-sm leading-relaxed text-suave">{p.descripcion}</p>
        <div className="relative mt-5 flex flex-wrap gap-1.5">
          {p.tecnologias.map((t) => (
            <span key={t} className="rounded bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-suave">
              {t}
            </span>
          ))}
        </div>
        <div className="relative mt-6 flex gap-4 text-sm font-semibold">
          <a href={p.enlaces.codigo} target="_blank" rel="noopener noreferrer" className="text-texto hover:text-verde">
            <span className="inline-flex items-center gap-1">Código <ArrowUpRight size={14} /></span>
          </a>
          {p.enlaces.extra && (
            <a href={p.enlaces.extra.url} target="_blank" rel="noopener noreferrer" className="text-suave hover:text-verde">
              <span className="inline-flex items-center gap-1">{p.enlaces.extra.texto} <ArrowUpRight size={14} /></span>
            </a>
          )}
        </div>
      </article>
    </Aparecer>
  );
}
