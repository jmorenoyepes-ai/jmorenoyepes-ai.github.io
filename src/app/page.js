/**
 * 🏠 PÁGINA PRINCIPAL  →  ruta "/"
 * =====================================================================
 * En Next.js, el archivo page.js dentro de /app es la página de esa ruta.
 * Aquí solo "armamos" la página juntando componentes, como piezas de LEGO.
 * Cada componente vive en su propio archivo dentro de /src/components.
 * =====================================================================
 */
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import SobreMi from "@/components/SobreMi";
import Habilidades from "@/components/Habilidades";
import Trayectoria from "@/components/Trayectoria";
import Proyectos from "@/components/Proyectos";
import Contacto from "@/components/Contacto";
import Footer from "@/components/Footer";
import ScrollSuave from "@/components/ui/ScrollSuave";

export default function Inicio() {
  return (
    <ScrollSuave>
      <Navbar />
      <main>
        <Hero />
        <SobreMi />
        <Habilidades />
        <Trayectoria />
        <Proyectos />
        <Contacto />
      </main>
      <Footer />
    </ScrollSuave>
  );
}
