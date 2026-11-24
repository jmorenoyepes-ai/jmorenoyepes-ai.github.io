"use client";
/**
 * 🕹️ COMPONENTE DEL JUEGO (React)
 * =====================================================================
 * React se encarga de la INTERFAZ: pantalla de inicio, carteles de diálogo,
 * marcador, botones táctiles y pantalla final. El juego en sí (física y
 * dibujo) lo hace motor.js dentro del <canvas>.
 *
 * Cómo se conectan:
 *   1. useRef guarda el <canvas> y la instancia del motor.
 *   2. useEffect crea el motor UNA vez al montar el componente, y lo
 *      destruye al salir de la página (cleanup).
 *   3. El motor avisa cosas con eventos (alCartel, alRecoger...) y React
 *      actualiza su estado con setState → la interfaz se vuelve a pintar.
 * =====================================================================
 */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { crearJuego } from "./motor";
import { ANCHO, ALTO, HABILIDADES } from "./mundo";

// Qué tecla del teclado corresponde a qué acción del juego
const MAPA_TECLAS = {
  ArrowLeft: ["izq"],
  KeyA: ["izq"],
  ArrowRight: ["der"],
  KeyD: ["der"],
  ArrowUp: ["saltar", "arriba"],
  KeyW: ["saltar", "arriba"],
  Space: ["saltar"],
  ArrowDown: ["abajo"],
  KeyS: ["abajo"],
};

export default function Juego() {
  const canvasRef = useRef(null);
  const motorRef = useRef(null);

  // Estado de la interfaz
  const [fase, setFase] = useState("intro"); // "intro" | "jugando" | "penal"
  const [cartel, setCartel] = useState(null);
  const [zona, setZona] = useState("");
  const [recogidas, setRecogidas] = useState(0);
  const [aviso, setAviso] = useState(null); // "+Python"
  const [penal, setPenal] = useState({ intento: 1, goles: 0, resultado: null });

  // Guardamos "cartel" y "fase" también en refs para leerlos dentro de los
  // listeners de teclado (que se crean una sola vez y si no verían valores viejos)
  const cartelRef = useRef(null);
  const faseRef = useRef("intro");
  cartelRef.current = cartel;
  faseRef.current = fase;

  // ---------- Crear el motor (una sola vez) ----------
  useEffect(() => {
    const motor = crearJuego(canvasRef.current, {
      alCambiarZona: (z) => setZona(z.nombre),
      alCartel: (c) => setCartel(c),
      alRecoger: (nombre, total) => {
        setRecogidas(total);
        setAviso(nombre);
      },
      alResultadoPenal: (r) => setPenal((p) => ({ ...p, goles: r.goles, resultado: r })),
      alNuevoIntento: (n) => setPenal((p) => ({ ...p, intento: n, resultado: null })),
    });
    motorRef.current = motor;
    motor.iniciar();
    return () => motor.detener();
  }, []);

  // El aviso "+Python" desaparece solo después de 1.5 s
  useEffect(() => {
    if (!aviso) return;
    const id = setTimeout(() => setAviso(null), 1500);
    return () => clearTimeout(id);
  }, [aviso]);

  // ---------- Teclado ----------
  useEffect(() => {
    function abajo(e) {
      const motor = motorRef.current;
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();

      if (faseRef.current === "intro" && (e.code === "Enter" || e.code === "Space")) return empezar();
      if (cartelRef.current && (e.code === "Enter" || e.code === "Space" || e.code === "KeyE")) return cerrarCartel();
      if (faseRef.current === "penal" && (e.code === "Space" || e.code === "Enter")) return motor.disparar();
      if (e.code === "KeyE" && faseRef.current === "jugando") {
        const c = motor.cartelCercano();
        if (c) {
          motor.pausar(true);
          setCartel(c);
        }
        return;
      }
      MAPA_TECLAS[e.code]?.forEach((t) => motor.tecla(t, true));
    }
    function arriba(e) {
      MAPA_TECLAS[e.code]?.forEach((t) => motorRef.current.tecla(t, false));
    }
    window.addEventListener("keydown", abajo);
    window.addEventListener("keyup", arriba);
    return () => {
      window.removeEventListener("keydown", abajo);
      window.removeEventListener("keyup", arriba);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function empezar() {
    setFase("jugando");
    motorRef.current.pausar(false);
  }

  function cerrarCartel() {
    const c = cartelRef.current;
    setCartel(null);
    if (c?.final) {
      setFase("penal");
      motorRef.current.iniciarPenal();
    } else {
      motorRef.current.pausar(false);
    }
  }

  function reiniciar() {
    setFase("jugando");
    setRecogidas(0);
    setPenal({ intento: 1, goles: 0, resultado: null });
    motorRef.current.reiniciar();
  }

  // ---------- Mouse / toque en el canvas (para apuntar el penal) ----------
  function aCoordenadasJuego(e) {
    const r = canvasRef.current.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * ANCHO, ((e.clientY - r.top) / r.height) * ALTO];
  }

  const terminado = penal.resultado?.terminado;
  const gano = terminado && penal.resultado?.gol;

  return (
    <main className="relative flex h-[100svh] w-full select-none items-center justify-center overflow-hidden bg-black">
      {/* El canvas mantiene proporción 16:9 y se agranda lo máximo posible */}
      <div className="relative aspect-video w-full max-w-[calc(100svh*16/9)]">
        <canvas
          ref={canvasRef}
          className="pixelado absolute inset-0 h-full w-full"
          onPointerMove={(e) => fase === "penal" && motorRef.current.apuntar(...aCoordenadasJuego(e))}
          onPointerDown={(e) => {
            if (fase !== "penal") return;
            motorRef.current.apuntar(...aCoordenadasJuego(e));
            motorRef.current.disparar();
          }}
        />

        {/* ---------- HUD (marcador superior) ---------- */}
        {fase !== "intro" && (
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3 font-pixel text-[9px] text-white sm:p-5 sm:text-[11px]">
            <Link href="/" className="pointer-events-auto rounded bg-black/60 px-3 py-2 hover:text-verde">
              ← Portafolio
            </Link>
            {fase === "jugando" && <span className="rounded bg-black/60 px-3 py-2">{zona}</span>}
            {fase === "penal" && (
              <span className="rounded bg-black/60 px-3 py-2">
                Intento {Math.min(penal.intento, 3)}/3 · Goles {penal.goles}
              </span>
            )}
            <span className="flex items-center gap-2 rounded bg-black/60 px-3 py-2 text-verde">
              <BalonPixel /> {recogidas}/{HABILIDADES.length}
            </span>
          </div>
        )}

        {/* Aviso al recoger una habilidad */}
        <AnimatePresence>
          {aviso && (
            <motion.div
              key={aviso + recogidas}
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              className="pointer-events-none absolute left-1/2 top-16 -translate-x-1/2 rounded border-2 border-verde bg-black/80 px-4 py-2 font-pixel text-[10px] text-verde sm:top-20"
            >
              +1 Habilidad: {aviso}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Instrucción del penal */}
        {fase === "penal" && !penal.resultado && (
          <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center font-pixel text-[8px] text-white/80 sm:text-[10px]">
            Apunta con el mouse (o flechas) y haz clic (o Espacio) para patear
          </p>
        )}

        {/* ---------- Pantalla de inicio ---------- */}
        <AnimatePresence>
          {fase === "intro" && (
            <motion.div
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 p-6 text-center backdrop-blur-[2px]"
            >
              <motion.p
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="font-pixel text-[10px] text-verde sm:text-xs"
              >
                MODO CARRERA
              </motion.p>
              <motion.h1
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.15 }}
                className="mt-4 font-pixel text-lg leading-relaxed text-white sm:text-3xl"
              >
                De Sabanalarga
                <br />
                al estadio
              </motion.h1>
              <p className="mt-5 max-w-md font-pixel text-[8px] leading-loose text-white/70 sm:text-[10px]">
                Recorre mi historia, recoge habilidades y cobra el penal final.
              </p>
              <button
                onClick={empezar}
                className="mt-8 animate-pulse rounded border-2 border-verde bg-verde px-6 py-3 font-pixel text-xs text-fondo hover:bg-white sm:text-sm"
              >
                ▶ JUGAR
              </button>
              <p className="mt-6 hidden font-pixel text-[8px] leading-loose text-white/50 sm:block">
                ← → mover · ↑ / Espacio saltar · E leer cartel · Enter continuar
              </p>
              <Link href="/" className="mt-4 font-pixel text-[8px] text-white/50 hover:text-verde sm:text-[10px]">
                ← volver al portafolio
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ---------- Cartel de diálogo ---------- */}
        <AnimatePresence>
          {cartel && (
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="absolute inset-x-3 bottom-3 rounded-md border-4 border-white bg-[#0a1a12]/95 p-4 shadow-[0_0_0_4px_#000] sm:inset-x-10 sm:bottom-6 sm:p-6"
            >
              <p className="font-pixel text-[10px] text-verde sm:text-sm">{cartel.titulo}</p>
              <p className="mt-3 font-pixel text-[8px] leading-loose text-white sm:text-[11px] sm:leading-loose">
                {cartel.texto}
              </p>
              <button
                onClick={cerrarCartel}
                className="mt-3 float-right animate-pulse font-pixel text-[9px] text-verde hover:text-white sm:text-xs"
              >
                {cartel.final ? "¡A cobrar! ▶" : "Continuar ▶"}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ---------- Final del penal ---------- */}
        <AnimatePresence>
          {terminado && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 p-6 text-center"
            >
              <p className="font-pixel text-2xl text-verde sm:text-4xl">{gano ? "¡GOLAZO!" : "¡Casi!"}</p>
              <p className="mt-5 max-w-md font-pixel text-[9px] leading-loose text-white sm:text-[11px]">
                {gano
                  ? `Terminaste mi historia con ${recogidas}/${HABILIDADES.length} habilidades. ¡Contacto desbloqueado!`
                  : "El arquero ganó esta vez, pero igual puedes escribirme."}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/#contacto"
                  className="rounded border-2 border-verde bg-verde px-5 py-3 font-pixel text-[10px] text-fondo hover:bg-white"
                >
                  Contactar a Alejo
                </Link>
                <button
                  onClick={reiniciar}
                  className="rounded border-2 border-white/60 px-5 py-3 font-pixel text-[10px] text-white hover:border-verde hover:text-verde"
                >
                  Jugar otra vez
                </button>
                <Link
                  href="/"
                  className="rounded border-2 border-white/60 px-5 py-3 font-pixel text-[10px] text-white hover:border-verde hover:text-verde"
                >
                  Ver portafolio
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ---------- Controles táctiles (solo pantallas táctiles) ---------- */}
      {fase === "jugando" && !cartel && <ControlesTactiles motor={motorRef} />}
    </main>
  );
}

function ControlesTactiles({ motor }) {
  // Al tocar se presiona la tecla, al soltar se suelta
  const boton = (accion, etiqueta, extra = "") => (
    <button
      onPointerDown={(e) => {
        e.preventDefault();
        motor.current.tecla(accion, true);
      }}
      onPointerUp={() => motor.current.tecla(accion, false)}
      onPointerLeave={() => motor.current.tecla(accion, false)}
      className={`grid h-16 w-16 place-items-center rounded-full border-2 border-white/40 bg-white/10 font-pixel text-lg text-white active:bg-verde/40 ${extra}`}
    >
      {etiqueta}
    </button>
  );
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-between px-6 [@media(hover:hover)]:hidden">
      <div className="pointer-events-auto flex gap-3">
        {boton("izq", "◀")}
        {boton("der", "▶")}
      </div>
      <div className="pointer-events-auto">{boton("saltar", "▲", "h-20 w-20 border-verde/70")}</div>
    </div>
  );
}

/** Balón en pixel art (8x8) con SVG: "#" = píxel blanco, "X" = píxel negro, "." = vacío */
const BALON = ["..####..", ".##XX##.", "#X#XX#X#", "##X##X##", "#X####X#", "##X##X##", ".##XX##.", "..####.."];

function BalonPixel() {
  return (
    <svg width="12" height="12" viewBox="0 0 8 8" aria-hidden shapeRendering="crispEdges">
      {BALON.flatMap((fila, y) =>
        [...fila].map((c, x) =>
          c === "." ? null : <rect key={x + "-" + y} x={x} y={y} width="1" height="1" fill={c === "X" ? "#111" : "#fff"} />
        )
      )}
    </svg>
  );
}
