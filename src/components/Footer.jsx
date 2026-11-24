import Link from "next/link";
import Image from "next/image";
import monograma from "@/assets/logo/monograma.png";
import { Gamepad2 } from "lucide-react";
import { perfil } from "@/data/perfil";

export default function Footer() {
  // Este código corre al compilar (componente de servidor): el año queda "congelado" en el HTML
  const anio = new Date().getFullYear();
  return (
    <footer className="border-t border-borde">
      <div className="rayas h-1 opacity-60" />
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-5 py-10 text-sm text-suave md:flex-row">
        <div className="flex flex-col items-center gap-3 text-center md:flex-row md:text-left">
          <Image src={monograma} alt="Logo de Juan Alejandro Moreno Yepes" width={48} height={48} className="h-12 w-12 rounded-xl" />
          <div>
            <p className="font-display text-lg font-bold text-texto">
              alejo<span className="text-verde">.</span>
            </p>
            <p className="mt-1 font-mono text-xs">{perfil.lema}</p>
          </div>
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
          <Link href="/jugar" className="inline-flex items-center gap-1.5 text-verde hover:text-white">
            <Gamepad2 size={16} /> Jugar
          </Link>
        </div>
      </div>
    </footer>
  );
}
