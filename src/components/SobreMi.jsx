/**
 * 🙋 SOBRE MÍ
 * Componente de SERVIDOR (sin "use client"): solo muestra datos, no tiene
 * interacción propia. Las animaciones vienen de <Aparecer>, que sí es de cliente.
 * Next.js permite mezclar los dos tipos sin problema.
 */
import { Gamepad2, Goal, House } from "lucide-react";
import TituloSeccion from "./ui/TituloSeccion";
import Aparecer from "./ui/Aparecer";
import { perfil } from "@/data/perfil";

const gustos = [
  { icono: <Goal size={22} />, titulo: "Fútbol", texto: "Jugarlo, verlo e ir al estadio de vez en cuando." },
  { icono: <Gamepad2 size={22} />, titulo: "Videojuegos", texto: "Por eso este portafolio tiene un modo carrera." },
  { icono: <House size={22} />, titulo: "Mi pueblo", texto: "Cada vez que puedo, vuelvo a Sabanalarga." },
];

/**
 * Ficha en formato JSON: cada fila es [clave, valor].
 * Si el valor es un arreglo, se pinta como lista ["a", "b"].
 */
const ficha = [
  ["nombre", perfil.nombre],
  ["rol", perfil.rol],
  ["enfoque", perfil.enfoque],
  ["formacion", "Tecnólogo ADSO · SENA"],
  ["estado", "Etapa práctica · Tecnoparque"],
  ["ubicacion", "Medellín, CO"],
  ["idiomas", perfil.idiomas.map((l) => `${l.idioma} ${l.nivel.replace(/[()]/g, "")}`)],
];

export default function SobreMi() {
  return (
    <section id="sobre-mi" className="relative mx-auto max-w-6xl px-5 py-28 md:py-36">
      <TituloSeccion numero="01" etiqueta="Sobre mí" titulo={<>Del pueblo al código.</>} />

      <div className="grid gap-12 md:grid-cols-[0.95fr_1.05fr] md:gap-16">
        {/* Ficha tipo terminal (en vez de una foto) */}
        <Aparecer className="w-full self-start">
          <div className="overflow-hidden rounded-2xl border border-borde bg-[#07110c] shadow-2xl shadow-black/40">
            {/* Barra superior de la ventana */}
            <div className="flex items-center gap-2 border-b border-borde bg-tarjeta/80 px-4 py-3">
              <span className="h-3 w-3 rounded-full bg-suave/30" />
              <span className="h-3 w-3 rounded-full bg-suave/30" />
              <span className="h-3 w-3 rounded-full bg-verde/70" />
              <span className="ml-3 font-mono text-xs text-suave">alejo@medellin: ~</span>
            </div>

            <div className="p-5 font-mono text-[13px] leading-7 sm:p-6 sm:text-sm">
              <p className="text-suave">
                <span className="text-verde">$</span> cat alejo.json
              </p>
              <p className="text-texto">{"{"}</p>
              {ficha.map(([clave, valor], i) => (
                <p key={clave} className="pl-5">
                  <span className="text-[#7fd6ff]">&quot;{clave}&quot;</span>
                  <span className="text-suave">: </span>
                  {Array.isArray(valor) ? (
                    <span className="text-suave">
                      [
                      {valor.map((v, j) => (
                        <span key={v}>
                          <span className="text-ambar">&quot;{v}&quot;</span>
                          {j < valor.length - 1 && ", "}
                        </span>
                      ))}
                      ]
                    </span>
                  ) : (
                    <span className="text-ambar">&quot;{valor}&quot;</span>
                  )}
                  {i < ficha.length - 1 && <span className="text-suave">,</span>}
                </p>
              ))}
              <p className="text-texto">{"}"}</p>
              <p className="mt-2 text-suave">
                <span className="text-verde">$</span> <span className="inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-verde" />
              </p>
            </div>
          </div>
        </Aparecer>

        <div>
          {/* .map() recorre el arreglo de párrafos y crea un <p> por cada uno */}
          {perfil.sobreMi.map((parrafo, i) => (
            <Aparecer key={i} retraso={i * 0.1}>
              <p className="mb-5 text-lg leading-relaxed text-suave first:text-texto">{parrafo}</p>
            </Aparecer>
          ))}

          <Aparecer retraso={0.3} className="mt-8 flex flex-wrap gap-2">
            {perfil.valores.map((v) => (
              <span key={v} className="rounded-full border border-verde/30 bg-verde/[0.06] px-4 py-1.5 text-sm text-verde">
                {v}
              </span>
            ))}
          </Aparecer>

          {/* Gustos: un detalle personal, pequeño y al final */}
          <Aparecer retraso={0.35}>
            <p className="mt-10 font-mono text-xs uppercase tracking-[0.25em] text-suave/70">Fuera del código</p>
          </Aparecer>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {gustos.map((g, i) => (
              <Aparecer
                key={g.titulo}
                retraso={0.4 + i * 0.1}
                className="group rounded-2xl border border-borde bg-tarjeta/60 p-5 transition-colors hover:border-verde/40"
              >
                <span className="inline-block text-verde transition-transform duration-300 group-hover:scale-125">{g.icono}</span>
                <p className="mt-3 font-display font-semibold">{g.titulo}</p>
                <p className="mt-1 text-sm text-suave">{g.texto}</p>
              </Aparecer>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
