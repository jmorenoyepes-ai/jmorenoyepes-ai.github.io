"use client";
/**
 * 🖥️ HERO — lo primero que se ve al entrar.
 * =====================================================================
 * Idea: toda la presentación vive dentro de una "ventana de editor de código"
 * (como VS Code): pestañas arriba, números de línea a la izquierda, tu perfil
 * escrito como un objeto de JavaScript y una barra de estado abajo.
 * A la derecha, dentro de la misma ventana, está el avatar 3D.
 *
 * Al fondo: una cuadrícula de puntos y una luz verde que sigue al mouse.
 * =====================================================================
 */
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Gamepad2, MapPin } from "lucide-react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import BotonMagnetico from "./ui/BotonMagnetico";
import { perfil } from "@/data/perfil";

/**
 * dynamic(..., { ssr: false }) = "carga este componente SOLO en el navegador".
 * Three.js (3D) necesita WebGL, que solo existe en el navegador. Además así el
 * 3D (que pesa bastante) se descarga aparte y la página carga más rápido.
 */
const AvatarCanvas = dynamic(() => import("./avatar/AvatarCanvas"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center">
      <div className="h-16 w-16 animate-spin rounded-full border-2 border-verde/20 border-t-verde" />
    </div>
  ),
});

// Variantes: definimos los estados de animación una vez y los reutilizamos.
// El "padre" escalona (stagger) la aparición de cada "hijo".
const contenedor = { oculto: {}, visible: { transition: { staggerChildren: 0.1, delayChildren: 0.5 } } };
const hijo = {
  oculto: { opacity: 0, y: 20, filter: "blur(6px)" },
  visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

// Pestañas del "editor": cada una lleva a una sección de la página
const pestanas = [
  { nombre: "inicio.jsx", href: "#inicio", activa: true },
  { nombre: "sobre-mi.md", href: "#sobre-mi" },
  { nombre: "proyectos.json", href: "#proyectos" },
  { nombre: "contacto.js", href: "#contacto" },
];

export default function Hero() {
  return (
    <section id="inicio" className="relative flex min-h-[100svh] items-center overflow-hidden pb-10 pt-24">
      <FondoCuadricula />

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto w-full max-w-6xl px-4 sm:px-5"
      >
        {/* ================== Ventana del editor ================== */}
        <div className="overflow-hidden rounded-2xl border border-borde bg-[#06100b]/80 shadow-[0_40px_120px_-40px_rgba(46,230,127,0.25)] backdrop-blur-md">
          {/* Barra de título + pestañas */}
          <div className="flex items-center gap-4 border-b border-borde bg-tarjeta/70 px-4">
            <div className="flex shrink-0 gap-2 py-3.5">
              <span className="h-3 w-3 rounded-full bg-suave/25" />
              <span className="h-3 w-3 rounded-full bg-suave/25" />
              <span className="h-3 w-3 rounded-full bg-verde/80" />
            </div>
            <nav className="flex min-w-0 overflow-x-auto font-mono text-xs [scrollbar-width:none]">
              {pestanas.map((p) => (
                <a
                  key={p.nombre}
                  href={p.href}
                  className={`relative whitespace-nowrap px-4 py-3.5 transition-colors ${
                    p.activa ? "bg-[#06100b] text-texto" : "text-suave/70 hover:text-texto"
                  }`}
                >
                  {p.activa && <span className="absolute inset-x-0 top-0 h-0.5 bg-verde" />}
                  {p.nombre}
                </a>
              ))}
            </nav>
            <span className="ml-auto hidden shrink-0 font-mono text-xs text-suave/60 lg:block">alejo@medellin ~/portafolio</span>
          </div>

          {/* Cuerpo: código a la izquierda, avatar a la derecha */}
          <div className="grid grid-cols-1 md:grid-cols-[1.15fr_1fr]">
            <div className="flex min-w-0">
              {/* Números de línea (decorativos) */}
              <div
                aria-hidden
                className="hidden select-none flex-col border-r border-borde/60 px-4 py-8 text-right font-mono text-xs leading-[2.1] text-suave/25 sm:flex"
              >
                {Array.from({ length: 18 }, (_, i) => (
                  <span key={i}>{i + 1}</span>
                ))}
              </div>

              <motion.div
                variants={contenedor}
                initial="oculto"
                animate="visible"
                className="relative z-10 min-w-0 flex-1 px-5 py-8 sm:px-8 md:py-10"
              >
                <motion.p variants={hijo} className="font-mono text-sm text-suave/70">
                  <Escribir texto="// Hola, soy Alejo" retraso={600} />
                </motion.p>

                <motion.h1
                  variants={hijo}
                  className="mt-4 font-display text-[2.6rem] font-extrabold leading-[0.95] tracking-tight sm:text-6xl lg:text-[4.2rem]"
                >
                  Juan Alejandro
                  <br />
                  <span className="texto-degradado">Moreno Yepes</span>
                </motion.h1>

                {/* El perfil escrito como un objeto de JavaScript */}
                <motion.pre
                  variants={hijo}
                  className="mt-7 whitespace-pre-wrap font-mono text-[13px] leading-7 text-suave sm:text-sm"
                >
                  <span className="text-[#7fd6ff]">const</span> <span className="text-texto">alejo</span> = {"{"}
                  {"\n"}
                  {"  "}rol: <span className="text-ambar">&quot;{perfil.rol}&quot;</span>,{"\n"}
                  {"  "}enfoque: <span className="text-ambar">&quot;{perfil.enfoque}&quot;</span>,{"\n"}
                  {"  "}stack: [<span className="text-ambar">&quot;Python&quot;</span>, <span className="text-ambar">&quot;Django&quot;</span>,{" "}
                  <span className="text-ambar">&quot;Node.js&quot;</span>, <span className="text-ambar">&quot;SQL&quot;</span>],{"\n"}
                  {"  "}disponible: <span className="text-verde">true</span>,{"\n"}
                  {"}"};
                </motion.pre>

                <motion.p variants={hijo} className="mt-6 max-w-lg text-base text-suave sm:text-lg">
                  Construyo la lógica que no se ve: APIs, bases de datos y servicios que hacen que todo lo demás funcione.
                </motion.p>

                <motion.p variants={hijo} className="mt-4 flex items-center gap-3 font-mono text-sm text-verde/90">
                  <span className="h-px w-8 bg-verde/60" />
                  {perfil.lema}
                </motion.p>

                <motion.div variants={hijo} className="mt-8 flex flex-wrap items-center gap-3">
                  <BotonMagnetico href="#proyectos">Ver proyectos →</BotonMagnetico>
                  <BotonMagnetico href="#contacto" variante="secundario">
                    Contactar
                  </BotonMagnetico>
                  <Link
                    href="/jugar"
                    className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-verde transition-colors hover:text-white"
                  >
                    <Gamepad2 size={18} strokeWidth={2} /> Jugar mi historia
                  </Link>
                </motion.div>
              </motion.div>
            </div>

            {/* Avatar 3D */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.2, delay: 0.6 }}
              className="relative h-[380px] border-t border-borde/60 sm:h-[460px] md:h-auto md:min-h-[560px] md:border-l md:border-t-0"
            >
              {/* Cuadrícula tipo "piso" detrás del avatar */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(46,230,127,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(46,230,127,0.07)_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
              <div className="absolute inset-[18%] rounded-full bg-verde/15 blur-[90px]" />
              <AvatarCanvas />
              <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[11px] text-suave/60">
                mueve el mouse · haz clic para saludar
              </p>
            </motion.div>
          </div>

          {/* Barra de estado (como la de un editor) */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-borde bg-verde/[0.07] px-4 py-2 font-mono text-[11px] text-suave">
            <span className="flex items-center gap-2 text-verde">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-verde opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-verde" />
              </span>
              {perfil.disponible}
            </span>
            <span className="ml-auto hidden items-center gap-1.5 sm:inline-flex">
              <MapPin size={12} /> {perfil.ciudad}
            </span>
            <span className="hidden md:inline">JavaScript · UTF-8</span>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/**
 * Efecto de máquina de escribir: muestra el texto letra por letra.
 * useState guarda cuántas letras se ven; useEffect arranca un intervalo
 * que suma una letra cada 45 ms y lo limpia al terminar.
 */
function Escribir({ texto, retraso = 0 }) {
  const letras = Array.from(texto); // Array.from separa bien los emojis
  const [visibles, setVisibles] = useState(0);

  useEffect(() => {
    let intervalo;
    const inicio = setTimeout(() => {
      intervalo = setInterval(() => {
        setVisibles((v) => {
          if (v >= letras.length) {
            clearInterval(intervalo);
            return v;
          }
          return v + 1;
        });
      }, 45);
    }, retraso);
    // Limpieza: si el componente se desmonta, paramos los temporizadores
    return () => {
      clearTimeout(inicio);
      clearInterval(intervalo);
    };
  }, [letras.length, retraso]);

  return (
    <>
      {letras.slice(0, visibles).join("")}
      <span className="ml-0.5 inline-block h-4 w-[7px] translate-y-0.5 animate-pulse bg-verde/80" />
    </>
  );
}

/**
 * Fondo: cuadrícula de puntos + una luz verde que sigue al mouse.
 * useMotionValue guarda la posición sin re-renderizar React (más rápido),
 * useSpring la suaviza y useMotionTemplate arma el CSS con esos valores.
 */
function FondoCuadricula() {
  const x = useMotionValue(-1000);
  const y = useMotionValue(-1000);
  const sx = useSpring(x, { stiffness: 120, damping: 25 });
  const sy = useSpring(y, { stiffness: 120, damping: 25 });
  const luz = useMotionTemplate`radial-gradient(500px circle at ${sx}px ${sy}px, rgba(46,230,127,0.12), transparent 70%)`;

  useEffect(() => {
    const mover = (e) => {
      x.set(e.clientX);
      y.set(e.clientY + window.scrollY);
    };
    window.addEventListener("pointermove", mover);
    return () => window.removeEventListener("pointermove", mover);
  }, [x, y]);

  return (
    <div className="pointer-events-none absolute inset-0">
      <div className="absolute inset-0 bg-[radial-gradient(rgba(46,230,127,0.16)_1px,transparent_1px)] bg-[size:26px_26px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
      <motion.div className="absolute inset-0" style={{ background: luz }} />
      <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-verde/10 blur-[120px]" />
      <div className="absolute -right-20 bottom-0 h-[400px] w-[400px] rounded-full bg-verde-oscuro/30 blur-[120px]" />
    </div>
  );
}
