"use client";
/**
 * 🧭 Barra de navegación fija.
 *
 * useEffect: hook para ejecutar código DESPUÉS de que el componente aparece en
 * pantalla. Aquí lo usamos para "escuchar" el scroll de la ventana.
 * La función que retorna (el "cleanup") se ejecuta cuando el componente
 * desaparece: quita el listener para no dejar basura en memoria.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import monograma from "@/assets/logo/monograma.png";
import { Gamepad2, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Arreglo de enlaces → con .map() generamos un <a> por cada uno (ver abajo)
const enlaces = [
  { href: "#sobre-mi", texto: "Sobre mí" },
  { href: "#habilidades", texto: "Habilidades" },
  { href: "#trayectoria", texto: "Trayectoria" },
  { href: "#proyectos", texto: "Proyectos" },
  { href: "#contacto", texto: "Contacto" },
];

export default function Navbar() {
  const [conScroll, setConScroll] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);

  useEffect(() => {
    const alHacerScroll = () => setConScroll(window.scrollY > 30);
    alHacerScroll();
    window.addEventListener("scroll", alHacerScroll, { passive: true });
    return () => window.removeEventListener("scroll", alHacerScroll);
  }, []); // [] = ejecutar solo una vez, al montar

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        conScroll ? "border-b border-borde bg-fondo/75 backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <a href="#inicio" className="group flex items-center gap-2 font-display text-xl font-bold">
          {/* Tu logo (monograma JA MY) */}
          <Image
            src={monograma}
            alt="Logo de Juan Alejandro Moreno Yepes"
            width={36}
            height={36}
            priority
            className="h-9 w-9 rounded-[10px] ring-1 ring-white/10 transition-transform duration-300 group-hover:scale-105"
          />
          <span>
            alejo<span className="text-verde transition-colors group-hover:text-white">.</span>
          </span>
        </a>

        {/* Enlaces de escritorio (ocultos en celular: hidden md:flex) */}
        <ul className="hidden items-center gap-1 md:flex">
          {enlaces.map((e) => (
            // "key" es obligatorio en listas: ayuda a React a saber qué elemento es cuál
            <li key={e.href}>
              <a href={e.href} className="rounded-full px-4 py-2 text-sm text-suave transition-colors hover:text-texto">
                {e.texto}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {/* <Link> de Next navega entre páginas SIN recargar todo el sitio */}
          <Link
            href="/jugar"
            className="hidden items-center gap-2 rounded-full border border-verde/40 bg-verde/10 px-4 py-2 text-sm font-semibold text-verde transition-colors hover:bg-verde hover:text-fondo sm:inline-flex"
          >
            <Gamepad2 size={17} /> Jugar mi historia
          </Link>
          <button
            onClick={() => setMenuAbierto(!menuAbierto)}
            className="grid h-10 w-10 place-items-center rounded-full border border-borde md:hidden"
            aria-label="Abrir menú"
          >
            {menuAbierto ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Menú del celular. AnimatePresence permite animar cuando algo DESAPARECE */}
      <AnimatePresence>
        {menuAbierto && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-borde bg-fondo/95 backdrop-blur-xl md:hidden"
          >
            {enlaces.map((e) => (
              <li key={e.href}>
                <a href={e.href} onClick={() => setMenuAbierto(false)} className="block px-6 py-4 text-suave">
                  {e.texto}
                </a>
              </li>
            ))}
            <li>
              <Link href="/jugar" className="block px-6 py-4 font-semibold text-verde">
                <span className="inline-flex items-center gap-2"><Gamepad2 size={17} /> Jugar mi historia</span>
              </Link>
            </li>
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
