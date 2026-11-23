/**
 * Título de cada sección, con un número estilo "dorsal" y una línea verde.
 * Este componente NO tiene "use client" porque no necesita interactividad:
 * es un componente de servidor, solo HTML. (Aparecer sí es de cliente, y se
 * puede usar dentro sin problema.)
 */
import Aparecer from "./Aparecer";

export default function TituloSeccion({ numero, etiqueta, titulo, children }) {
  return (
    <Aparecer className="mb-14 max-w-2xl">
      <p className="mb-4 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.3em] text-verde">
        <span className="grid h-7 w-7 place-items-center rounded-md border border-verde/40 text-[11px] tracking-normal">
          {numero}
        </span>
        {etiqueta}
        <span className="h-px w-16 bg-gradient-to-r from-verde/60 to-transparent" />
      </p>
      <h2 className="font-display text-4xl font-bold leading-tight tracking-tight md:text-5xl">{titulo}</h2>
      {children && <p className="mt-4 text-lg text-suave">{children}</p>}
    </Aparecer>
  );
}
