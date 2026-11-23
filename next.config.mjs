/**
 * ⚙️ CONFIGURACIÓN DE NEXT.JS
 *
 * Este archivo le dice a Next.js CÓMO construir el proyecto.
 *
 * - output: 'export'  → En vez de necesitar un servidor Node encendido, Next.js
 *   genera archivos HTML/CSS/JS "estáticos" en la carpeta /out. Eso es justo lo que
 *   necesita GitHub Pages (que solo sirve archivos, no ejecuta código de servidor).
 *   Y también es lo que nuestro contenedor Docker de producción sirve con Nginx.
 *
 * - basePath → En GitHub Pages la página vive en una "subcarpeta":
 *   https://jmorenoyepes-ai.github.io/portafolio/  ← "/portafolio" es el basePath.
 *   Lo leemos de una variable de entorno para que en local (y en Docker) quede vacío
 *   y en GitHub Pages se ponga solo (ver .github/workflows/deploy.yml).
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig = {
  output: "export",
  basePath,
  // Genera /jugar/index.html en vez de /jugar.html → funciona mejor en GitHub Pages y Nginx
  trailingSlash: true,
  images: {
    // La optimización de imágenes de Next necesita un servidor; en modo estático la apagamos
    unoptimized: true,
  },
  reactStrictMode: true,
};

export default nextConfig;
