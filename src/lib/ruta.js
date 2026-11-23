/**
 * Agrega el basePath a rutas de archivos de /public.
 * En local: ruta("/models/avatar.glb") → "/models/avatar.glb"
 * En GitHub Pages: → "/portafolio/models/avatar.glb"
 *
 * (Las imágenes que IMPORTAMOS no lo necesitan: Next ya lo hace por nosotros.
 *  Esto es solo para archivos que pedimos "a mano" con un string.)
 */
export function ruta(camino) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH || ""}${camino}`;
}
