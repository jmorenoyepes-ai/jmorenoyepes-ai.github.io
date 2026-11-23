/**
 * 🧱 LAYOUT RAÍZ (App Router de Next.js)
 * =====================================================================
 * En Next.js (App Router) las rutas se crean con CARPETAS dentro de /src/app:
 *
 *   src/app/page.js         →  "/"        (portafolio profesional)
 *   src/app/jugar/page.js   →  "/jugar"   (modo carrera, el juego)
 *
 * Este archivo, layout.js, ENVUELVE a todas las páginas. Lo que pongas aquí
 * (el <html>, el <body>, las fuentes, los metadatos) se comparte en todas.
 * La página actual llega como la prop `children`.
 *
 * Este es un "Server Component" (el valor por defecto en Next): se ejecuta
 * al compilar, no en el navegador. Por eso aquí NO usamos useState ni eventos.
 * =====================================================================
 */
import { Bricolage_Grotesque, Inter, JetBrains_Mono, Press_Start_2P } from "next/font/google";
import "./globals.css";

// next/font descarga las fuentes de Google AL COMPILAR y las sirve desde nuestro
// propio sitio: más rápido y sin saltos de diseño al cargar.
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });
const pixel = Press_Start_2P({ subsets: ["latin"], weight: "400", variable: "--font-pixel" });

// "metadata" es especial en Next: con esto se generan el <title>, la descripción
// y las etiquetas para cuando compartes el enlace (WhatsApp, LinkedIn, etc.)
export const metadata = {
  title: "Alejo Moreno · Desarrollador de Software",
  description:
    "Portafolio de Juan Alejandro Moreno Yepes (Alejo), desarrollador de software enfocado en backend. Medellín, Colombia.",
  openGraph: {
    title: "Alejo Moreno · Desarrollador de Software",
    description: "Disciplina en cada línea de código. Conoce mis proyectos y juega mi historia.",
    locale: "es_CO",
    type: "website",
  },
};

export const viewport = {
  themeColor: "#050b08",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="es"
      className={`${bricolage.variable} ${inter.variable} ${jetbrains.variable} ${pixel.variable}`}
    >
      <body className="ruido min-h-screen overflow-x-hidden">{children}</body>
    </html>
  );
}
