/**
 * 🧰 HABILIDADES: carta de jugador + tecnologías agrupadas
 */
import TituloSeccion from "./ui/TituloSeccion";
import Aparecer from "./ui/Aparecer";
import CartaJugador from "./CartaJugador";
import { habilidades, habilidadesBlandas } from "@/data/perfil";
import { Check, Database, LayoutTemplate, Server, Smartphone, Wrench } from "lucide-react";

// Cada grupo de perfil.js dice qué ícono usar; aquí traducimos el nombre al ícono real
const ICONOS = {
  servidor: <Server size={19} />,
  datos: <Database size={19} />,
  interfaz: <LayoutTemplate size={19} />,
  movil: <Smartphone size={19} />,
  herramientas: <Wrench size={19} />,
};

// Si hay un número IMPAR de grupos, la tarjeta de habilidades blandas ocupa
// solo una columna para llenar el espacio que queda libre en la cuadrícula.
const blandasAncho = habilidades.length % 2 === 0 ? "sm:col-span-2" : "";

export default function Habilidades() {
  return (
    <section id="habilidades" className="relative overflow-hidden border-y border-borde bg-fondo-2 py-28 md:py-36">
      <div className="pointer-events-none absolute right-0 top-1/3 h-96 w-96 rounded-full bg-verde/[0.07] blur-[100px]" />
      <div className="mx-auto max-w-6xl px-5">
        <TituloSeccion numero="02" etiqueta="Habilidades" titulo="Mi alineación técnica.">
          Las herramientas con las que juego cada día, organizadas por posición.
        </TituloSeccion>

        <div className="grid items-center gap-14 lg:grid-cols-[340px_1fr]">
          <Aparecer>
            <CartaJugador />
          </Aparecer>

          <div className="grid gap-4 sm:grid-cols-2">
            {habilidades.map((g, i) => (
              <Aparecer
                key={g.grupo}
                retraso={i * 0.08}
                className="group rounded-2xl border border-borde bg-tarjeta/70 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-verde/40"
              >
                <div className="mb-4 flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-verde/10 text-verde">{ICONOS[g.icono]}</span>
                  <h3 className="font-display text-lg font-semibold">{g.grupo}</h3>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {g.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-lg border border-borde bg-white/[0.02] px-3 py-1 font-mono text-xs text-suave transition-colors group-hover:text-texto"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </Aparecer>
            ))}

            <Aparecer retraso={0.35} className={`rounded-2xl border border-dashed border-verde/30 p-6 ${blandasAncho}`}>
              <h3 className="mb-3 font-display text-lg font-semibold">
                Habilidades blandas <span className="text-verde">·</span>{" "}
                <span className="font-sans text-sm font-normal text-suave">lo que llevo al equipo</span>
              </h3>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-suave">
                {habilidadesBlandas.map((h) => (
                  <span key={h}>
                    <Check size={15} className="inline -translate-y-px text-verde" /> {h}
                  </span>
                ))}
              </div>
            </Aparecer>
          </div>
        </div>
      </div>
    </section>
  );
}
