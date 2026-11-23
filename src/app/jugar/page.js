/**
 * 🎮 PÁGINA "/jugar" — el modo carrera.
 * Solo por existir la carpeta app/jugar con este page.js, Next.js crea la ruta /jugar.
 * La página es de servidor (puede exportar metadata) y adentro usa el componente
 * <Juego />, que es de cliente porque necesita el canvas, el teclado, etc.
 */
import Juego from "@/components/juego/Juego";

export const metadata = {
  title: "Modo carrera · Alejo Moreno",
  description: "Juega la historia de Alejo: de Sabanalarga al estadio, con un penal al final.",
};

export default function PaginaJugar() {
  return <Juego />;
}
