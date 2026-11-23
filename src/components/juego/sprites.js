/**
 * 👾 SPRITES EN PIXEL ART
 * =====================================================================
 * Cada sprite es un arreglo de strings. Cada letra es un píxel de un color
 * (ver PALETA) y el punto "." es transparente. ¡Es como dibujar en Excel!
 *
 * Alejo pixelado: pelo oscuro, camiseta a rayas verde/blanco, pantaloneta
 * negra, medias negras y guayos blancos. Mira hacia la derecha; para mirar a
 * la izquierda lo volteamos al dibujar.
 * =====================================================================
 */

const PALETA = {
  h: "#1a120e", // pelo
  s: "#d39a76", // piel
  e: "#120c09", // ojos
  g: "#139a52", // verde camiseta
  w: "#eef6f1", // blanco camiseta
  k: "#151a18", // pantaloneta
  n: "#0c0f0e", // medias
  o: "#f1f5f2", // guayos
};

// Parte de arriba (cabeza y torso), igual en todos los cuadros
const ARRIBA = [
  "....hhhhh...",
  "...hhhhhhh..",
  "...hhhhhhhh.",
  "...hssssss..",
  "...sssesse..",
  "...ssssssss.",
  "....sssss...",
  "...gwgwgw...",
  "..sgwgwgws..",
  "..sgwgwgws..",
  "..sgwgwgws..",
  "...gwgwgw...",
  "...kkkkkk...",
  "...kkkkkk...",
];

// Piernas de cada cuadro de animación
const PIERNAS = {
  quieto: ["...ss..ss...", "...nn..nn...", "...nn..nn...", "..ooo..ooo.."],
  paso1: ["...ss...ss..", "..nn....nn..", "..nn.....nn.", ".ooo.....ooo"],
  paso2: ["....ssss....", "....nnnn....", "....nnnn....", "...oooooo..."],
  salto: ["...ssss.....", "..nn..nn....", ".nn....nn...", ".oo.....oo.."],
};

/** Convierte un arreglo de strings en un <canvas> pequeñito (se dibuja 1 sola vez) */
function pintarSprite(filas) {
  const c = document.createElement("canvas");
  c.width = filas[0].length;
  c.height = filas.length;
  const ctx = c.getContext("2d");
  filas.forEach((fila, y) => {
    [...fila].forEach((letra, x) => {
      if (letra === ".") return;
      ctx.fillStyle = PALETA[letra];
      ctx.fillRect(x, y, 1, 1);
    });
  });
  return c;
}

/** Crea todos los cuadros de animación de Alejo */
export function crearSprites() {
  const jugador = {};
  for (const [nombre, piernas] of Object.entries(PIERNAS)) {
    jugador[nombre] = pintarSprite([...ARRIBA, ...piernas]);
  }
  return { jugador };
}

/** Dibuja un sprite; si `voltear` es true lo refleja horizontalmente */
export function dibujarSprite(ctx, sprite, x, y, voltear = false) {
  if (!voltear) {
    ctx.drawImage(sprite, Math.round(x), Math.round(y));
    return;
  }
  ctx.save();
  ctx.translate(Math.round(x) + sprite.width, Math.round(y));
  ctx.scale(-1, 1);
  ctx.drawImage(sprite, 0, 0);
  ctx.restore();
}
