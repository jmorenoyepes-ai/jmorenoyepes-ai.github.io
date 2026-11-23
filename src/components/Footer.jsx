import Link from "next/link";
import { perfil } from "@/data/perfil";

export default function Footer() {
  // Este código corre al compilar (componente de servidor): el año queda "congelado" en el HTML
  const anio = new Date().getFullYear();
  return (
    <footer className="border-t border-borde">
      <div className="rayas h-1 opacity-60" />
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-5 py-10 text-sm text-suave md:flex-row">
        <div className="text-center md:text-left">
          <p className="font-display text-lg font-bold text-texto">
            alejo<span className="text-verde">.</span>
          </p>
          <p className="mt-1 font-mono text-xs">{perfil.lema}</p>
        </div>
        <p className="text-center font-mono text-xs">
          Hecho con <span className="text-texto">Next.js</span> · <span className="text-texto">React</span> ·{" "}
          <span className="text-texto">Docker</span>
          <br />© {anio} {perfil.nombre}
        </p>
        <div className="flex items-center gap-4">
          <a href={perfil.github} target="_blank" rel="noopener noreferrer" className="hover:text-verde">
            GitHub
          </a>
          <a href={`mailto:${perfil.correo}`} className="hover:text-verde">
            Correo
          </a>
          <Link href="/jugar" className="text-verde hover:text-white">
            🎮 Jugar
          </Link>
        </div>
      </div>
    </footer>
  );
}
