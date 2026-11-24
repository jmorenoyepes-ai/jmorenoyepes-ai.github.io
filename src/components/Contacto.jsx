"use client";
/**
 * ✉️ CONTACTO con formulario que te llega al correo.
 * =====================================================================
 * GitHub Pages no tiene servidor (backend) propio, así que no podemos enviar
 * correos nosotros. Usamos Web3Forms: un servicio gratuito al que le mandamos
 * los datos del formulario con fetch() y él te los reenvía a tu correo.
 *
 * Estados del formulario (guardados con useState):
 *   "inicial" → "enviando" → "enviado" | "error"
 * Según el estado, el botón y los mensajes cambian.
 * =====================================================================
 */
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import TituloSeccion from "./ui/TituloSeccion";
import Aparecer from "./ui/Aparecer";
import { perfil } from "@/data/perfil";
import { Mail, MapPin } from "lucide-react";
import { IconoGithub, IconoLinkedin } from "./ui/IconosMarca";

// process.env.NEXT_PUBLIC_... se reemplaza por su valor real AL COMPILAR
const CLAVE_WEB3FORMS = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;

export default function Contacto() {
  const [estado, setEstado] = useState("inicial");

  async function enviar(evento) {
    evento.preventDefault(); // evita que el navegador recargue la página
    const formulario = evento.currentTarget;
    const datos = new FormData(formulario);

    // Si todavía no hay clave configurada, abrimos el correo del visitante como respaldo
    if (!CLAVE_WEB3FORMS) {
      const asunto = encodeURIComponent(datos.get("asunto") || "Contacto desde tu portafolio");
      const cuerpo = encodeURIComponent(`${datos.get("mensaje")}\n\n— ${datos.get("nombre")} (${datos.get("correo")})`);
      window.location.href = `mailto:${perfil.correo}?subject=${asunto}&body=${cuerpo}`;
      return;
    }

    datos.append("access_key", CLAVE_WEB3FORMS);
    datos.append("subject", `Portafolio: ${datos.get("asunto") || "Nuevo mensaje"}`);
    datos.append("from_name", "Portafolio Alejo");

    setEstado("enviando");
    try {
      // fetch() hace una petición HTTP. await espera la respuesta sin bloquear la página.
      const respuesta = await fetch("https://api.web3forms.com/submit", { method: "POST", body: datos });
      const json = await respuesta.json();
      if (json.success) {
        setEstado("enviado");
        formulario.reset();
      } else {
        setEstado("error");
      }
    } catch {
      setEstado("error");
    }
  }

  return (
    <section id="contacto" className="relative overflow-hidden py-28 md:py-36">
      <div className="pointer-events-none absolute -bottom-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-verde/10 blur-[140px]" />
      <div className="relative mx-auto max-w-6xl px-5">
        <TituloSeccion numero="05" etiqueta="Contacto" titulo={<>¿Trabajamos juntos?</>}>
          Si tienes un proyecto, una oportunidad o solo quieres saludar, escríbeme. Respondo lo más pronto posible.
        </TituloSeccion>

        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          <Aparecer className="space-y-4">
            <CanalContacto icono={<Mail size={20} />} titulo="Correo" valor={perfil.correo} href={`mailto:${perfil.correo}`} />
            <CanalContacto icono={<IconoGithub size={20} />} titulo="GitHub" valor="jmorenoyepes-ai" href={perfil.github} />
            {perfil.linkedin && <CanalContacto icono={<IconoLinkedin size={20} />} titulo="LinkedIn" valor="Ver perfil" href={perfil.linkedin} />}
            <CanalContacto icono={<MapPin size={20} />} titulo="Ubicación" valor={perfil.ciudad} />
          </Aparecer>

          <Aparecer retraso={0.1}>
            <form onSubmit={enviar} className="rounded-3xl border border-borde bg-tarjeta/80 p-6 sm:p-8">
              <div className="grid gap-5 sm:grid-cols-2">
                <Campo etiqueta="Nombre" name="nombre" required placeholder="¿Cómo te llamas?" />
                <Campo etiqueta="Correo" name="correo" type="email" required placeholder="tu@correo.com" />
              </div>
              <div className="mt-5">
                <Campo etiqueta="Asunto" name="asunto" placeholder="Oportunidad, proyecto, saludo..." />
              </div>
              <label className="mt-5 block">
                <span className="mb-2 block font-mono text-xs uppercase tracking-wider text-suave">Mensaje *</span>
                <textarea
                  name="mensaje"
                  required
                  rows={5}
                  placeholder="Cuéntame..."
                  className="w-full resize-none rounded-xl border border-borde bg-fondo/60 px-4 py-3 text-texto outline-none transition-colors placeholder:text-suave/50 focus:border-verde/60"
                />
              </label>
              {/* Campo trampa anti-spam: los humanos no lo ven, los bots sí lo llenan */}
              <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />

              <button
                type="submit"
                disabled={estado === "enviando"}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-verde px-6 py-3.5 font-semibold text-fondo transition-all hover:bg-white disabled:opacity-60 sm:w-auto"
              >
                {estado === "enviando" ? "Enviando..." : "Enviar mensaje →"}
              </button>

              <AnimatePresence>
                {estado === "enviado" && (
                  <Aviso key="ok" color="text-verde">
                    ¡Mensaje enviado! Te responderé pronto.
                  </Aviso>
                )}
                {estado === "error" && (
                  <Aviso key="error" color="text-ambar">
                    Algo falló al enviar. Escríbeme directo a {perfil.correo}.
                  </Aviso>
                )}
              </AnimatePresence>
            </form>
          </Aparecer>
        </div>
      </div>
    </section>
  );
}

function Campo({ etiqueta, required, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block font-mono text-xs uppercase tracking-wider text-suave">
        {etiqueta} {required && "*"}
      </span>
      <input
        required={required}
        className="w-full rounded-xl border border-borde bg-fondo/60 px-4 py-3 text-texto outline-none transition-colors placeholder:text-suave/50 focus:border-verde/60"
        {...props}
      />
    </label>
  );
}

function CanalContacto({ icono, titulo, valor, href }) {
  // Si hay href es un enlace <a>; si no, un <div> normal
  const Etiqueta = href ? "a" : "div";
  return (
    <Etiqueta
      href={href}
      target={href?.startsWith("http") ? "_blank" : undefined}
      rel="noopener noreferrer"
      className="group flex items-center gap-4 rounded-2xl border border-borde bg-tarjeta/60 p-5 transition-colors hover:border-verde/40"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-verde/10 text-verde">{icono}</span>
      <span className="min-w-0">
        <span className="block font-mono text-xs uppercase tracking-wider text-suave">{titulo}</span>
        <span className="block truncate text-texto transition-colors group-hover:text-verde">{valor}</span>
      </span>
    </Etiqueta>
  );
}

function Aviso({ children, color }) {
  return (
    <motion.p
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className={`mt-5 text-sm font-medium ${color}`}
    >
      {children}
    </motion.p>
  );
}
