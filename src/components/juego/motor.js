/**
 * 🎮 MOTOR DEL JUEGO (JavaScript puro, sin React)
 * =====================================================================
 * Un juego funciona con un "game loop" (bucle de juego) que se repite
 * unas 60 veces por segundo:
 *
 *    1. ACTUALIZAR  → mover al jugador, aplicar gravedad, detectar choques
 *    2. DIBUJAR     → borrar el canvas y pintar todo en su nueva posición
 *
 * requestAnimationFrame(fn) le pide al navegador que ejecute fn justo antes
 * del próximo repintado de la pantalla.
 *
 * El motor NO sabe nada de React. Se comunica con el componente Juego.jsx
 * mediante "eventos" (funciones que React le pasa), por ejemplo:
 *    eventos.alCartel(cartel)  → React muestra el cuadro de diálogo
 * Esto se llama separar responsabilidades: React = interfaz, motor = juego.
 * =====================================================================
 */
import { ANCHO, ALTO, SUELO_Y, ANCHO_MUNDO, ZONAS, CARTELES, HABILIDADES, PLATAFORMAS } from "./mundo";
import { crearSprites, dibujarSprite } from "./sprites";

// ---------- Constantes de física ----------
const GRAVEDAD = 760; // px/s² hacia abajo
const SALTO = -270; // velocidad inicial del salto (negativa = hacia arriba)
const VELOCIDAD = 95; // px/s caminando
const JUG_W = 10; // tamaño de la "caja" del jugador para choques
const JUG_H = 18;
// El canvas se dibuja 4 veces más grande por dentro (1280x720) para que los textos
// se vean nítidos; todo el código sigue pensando en "píxeles del juego" de 320x180.
const ESCALA = 4;

// ---------- Utilidades ----------
/** Número pseudoaleatorio "fijo" para un índice (siempre da lo mismo → el paisaje no cambia) */
const rnd = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (a, b, t) => a + (b - a) * t;
const hexARgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mezclarColor = (a, b, t) => {
  const [r1, g1, b1] = hexARgb(a);
  const [r2, g2, b2] = hexARgb(b);
  return `rgb(${lerp(r1, r2, t) | 0},${lerp(g1, g2, t) | 0},${lerp(b1, b2, t) | 0})`;
};
const suavizar = (t) => t * t * (3 - 2 * t); // "smoothstep": transición suave

export function crearJuego(canvas, eventos) {
  const ctx = canvas.getContext("2d");
  canvas.width = ANCHO * ESCALA;
  canvas.height = ALTO * ESCALA;

  // La fuente pixelada viene de next/font como variable CSS; el canvas necesita su nombre real
  const fuente = getComputedStyle(document.documentElement).getPropertyValue("--font-pixel").trim() || "monospace";
  const sprites = crearSprites();

  // ---------- ESTADO: todo lo que cambia mientras se juega ----------
  const teclas = new Set(); // teclas presionadas: "izq", "der", "saltar"
  let estado;
  function estadoInicial() {
    return {
      modo: "mundo", // "mundo" | "penal"
      pausado: true,
      t: 0,
      camX: 0,
      jugador: { x: 24, y: SUELO_Y - JUG_H, vx: 0, vy: 0, enSuelo: true, mira: 1, animT: 0 },
      cartelesVistos: new Set(),
      recogidas: new Set(),
      textos: [], // textos flotantes "+Python"
      zona: -1,
      penal: null,
      confeti: [],
    };
  }
  estado = estadoInicial();

  let idFrame = null;
  let ultimo = 0;

  // =====================================================================
  //  BUCLE PRINCIPAL
  // =====================================================================
  function bucle(ahora) {
    const dt = Math.min((ahora - ultimo) / 1000, 1 / 30); // segundos desde el frame anterior (máx 1/30)
    ultimo = ahora;
    if (!estado.pausado) {
      estado.t += dt;
      if (estado.modo === "mundo") actualizarMundo(dt);
      else actualizarPenal(dt);
    }
    actualizarConfeti(dt);
    ctx.setTransform(ESCALA, 0, 0, ESCALA, 0, 0); // 1 píxel del juego = 4 píxeles reales
    ctx.imageSmoothingEnabled = false; // que los sprites se vean pixelados, no borrosos
    if (estado.modo === "mundo") dibujarMundo();
    else dibujarPenal();
    idFrame = requestAnimationFrame(bucle);
  }

  // =====================================================================
  //  MUNDO: ACTUALIZAR
  // =====================================================================
  function actualizarMundo(dt) {
    const p = estado.jugador;
    const dir = (teclas.has("der") ? 1 : 0) - (teclas.has("izq") ? 1 : 0);
    p.vx = dir * VELOCIDAD;
    if (dir) p.mira = dir;

    if (teclas.has("saltar") && p.enSuelo) {
      p.vy = SALTO;
      p.enSuelo = false;
    }
    p.vy = Math.min(p.vy + GRAVEDAD * dt, 420);

    const yAntes = p.y;
    p.x = Math.max(0, Math.min(ANCHO_MUNDO - JUG_W, p.x + p.vx * dt));
    p.y += p.vy * dt;
    p.enSuelo = false;

    // Choque con el piso
    if (p.y + JUG_H >= SUELO_Y) {
      p.y = SUELO_Y - JUG_H;
      p.vy = 0;
      p.enSuelo = true;
    }
    // Choque con plataformas (solo si viene cayendo desde arriba)
    for (const pl of PLATAFORMAS) {
      const veniaArriba = yAntes + JUG_H <= pl.y + 1;
      const encima = p.x + JUG_W > pl.x && p.x < pl.x + pl.w;
      if (p.vy >= 0 && veniaArriba && encima && p.y + JUG_H >= pl.y) {
        p.y = pl.y - JUG_H;
        p.vy = 0;
        p.enSuelo = true;
      }
    }
    p.animT += dt;

    // Cámara: sigue al jugador suavemente, mirando un poco hacia adelante
    const objetivo = p.x - ANCHO / 2 + JUG_W / 2 + p.mira * 24;
    estado.camX = lerp(estado.camX, objetivo, 1 - Math.pow(0.02, dt));
    estado.camX = Math.max(0, Math.min(ANCHO_MUNDO - ANCHO, estado.camX));

    // ¿Cambió de zona?
    const z = ZONAS.findIndex((zona) => p.x + JUG_W / 2 < zona.fin);
    if (z !== estado.zona) {
      estado.zona = z;
      eventos.alCambiarZona?.(ZONAS[z]);
    }

    // Recoger habilidades (distancia menor a 11 px)
    HABILIDADES.forEach((h, i) => {
      if (estado.recogidas.has(i)) return;
      const dx = p.x + JUG_W / 2 - h.x;
      const dy = p.y + JUG_H / 2 - h.y;
      if (dx * dx + dy * dy < 121) {
        estado.recogidas.add(i);
        estado.textos.push({ x: h.x, y: h.y - 8, texto: `+${h.nombre}`, vida: 1.2 });
        eventos.alRecoger?.(h.nombre, estado.recogidas.size, HABILIDADES.length);
      }
    });

    // Carteles: se abren solos la primera vez que los pasas
    CARTELES.forEach((c, i) => {
      if (!estado.cartelesVistos.has(i) && p.x + JUG_W / 2 >= c.x) {
        estado.cartelesVistos.add(i);
        estado.pausado = true;
        teclas.clear();
        eventos.alCartel?.(c);
      }
    });

    // Textos flotantes suben y desaparecen
    estado.textos.forEach((t) => {
      t.y -= 18 * dt;
      t.vida -= dt;
    });
    estado.textos = estado.textos.filter((t) => t.vida > 0);
  }

  // =====================================================================
  //  MUNDO: DIBUJAR
  // =====================================================================
  /** Convierte una X del mundo a X de pantalla con efecto parallax (f < 1 = más lejos) */
  const px = (x, f) => (x - (estado.camX + ANCHO / 2)) * f + ANCHO / 2;

  /** Qué tanto estamos en cada zona (para mezclar colores del cielo entre zonas) */
  function mezclaZona() {
    const centro = estado.camX + ANCHO / 2;
    const centros = ZONAS.map((z) => (z.inicio + z.fin) / 2);
    if (centro <= centros[0]) return { i: 0, f: 0 };
    for (let i = 0; i < centros.length - 1; i++) {
      if (centro < centros[i + 1]) return { i, f: suavizar((centro - centros[i]) / (centros[i + 1] - centros[i])) };
    }
    return { i: ZONAS.length - 1, f: 0 };
  }

  function dibujarMundo() {
    const { i, f } = mezclaZona();
    const za = ZONAS[i];
    const zb = ZONAS[Math.min(i + 1, ZONAS.length - 1)];
    const noche = lerp(za.noche, zb.noche, f);

    // 1) Cielo (degradado que cambia de color entre zonas)
    const cielo = ctx.createLinearGradient(0, 0, 0, SUELO_Y);
    cielo.addColorStop(0, mezclarColor(za.cielo[0], zb.cielo[0], f));
    cielo.addColorStop(1, mezclarColor(za.cielo[1], zb.cielo[1], f));
    ctx.fillStyle = cielo;
    ctx.fillRect(0, 0, ANCHO, ALTO);

    // 2) Estrellas (solo de noche)
    if (noche > 0) {
      for (let s = 0; s < 60; s++) {
        const brillo = 0.5 + 0.5 * Math.sin(estado.t * 2 + s);
        ctx.fillStyle = `rgba(255,255,255,${noche * brillo * 0.8})`;
        const sx = (((rnd(s) * 700 - estado.camX * 0.05) % ANCHO) + ANCHO) % ANCHO;
        ctx.fillRect(sx | 0, (rnd(s + 99) * 90) | 0, 1, 1);
      }
    }

    // 3) Sol / luna
    ctx.fillStyle = noche > 0.5 ? "#f4f1de" : "#ffe9a8";
    ctx.beginPath();
    ctx.arc(250, 34 + noche * 6, noche > 0.5 ? 9 : 12, 0, Math.PI * 2);
    ctx.fill();

    // 4) Montañas lejanas (parallax 0.15) — con lucecitas en Medellín
    dibujarMontanas(0.15, 92, 30, mezclarColor("#2c5a46", "#151d33", noche), noche, true);
    // 5) Montañas medias (parallax 0.35)
    dibujarMontanas(0.35, 112, 22, mezclarColor("#2f7a4c", "#1a2440", noche), noche, false);

    // 6) Ciudad de Medellín al fondo (parallax 0.5)
    dibujarCiudad();

    // 7) Escenario de cada zona (parallax 1 = se mueve con el jugador)
    ctx.save();
    ctx.translate(-Math.round(estado.camX), 0);
    dibujarPueblo();
    dibujarSena();
    dibujarMedellin();
    dibujarEstadio();
    dibujarSuelo();
    PLATAFORMAS.forEach(dibujarPlataforma);
    CARTELES.forEach(dibujarCartel);
    HABILIDADES.forEach(dibujarHabilidad);
    dibujarJugador();
    dibujarTextos();
    ctx.restore();
  }

  function dibujarMontanas(f, base, alto, color, noche, conLuces) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, SUELO_Y);
    for (let sx = 0; sx <= ANCHO; sx += 4) {
      const u = (sx - ANCHO / 2) / f + estado.camX + ANCHO / 2; // posición "en el mundo" de esa columna
      const y = base - Math.abs(Math.sin(u * 0.004)) * alto - Math.sin(u * 0.011) * alto * 0.4;
      ctx.lineTo(sx, y);
    }
    ctx.lineTo(ANCHO, SUELO_Y);
    ctx.fill();
    // Lucecitas de las comunas en las montañas de Medellín
    if (conLuces && noche > 0.3) {
      for (let k = 0; k < 140; k++) {
        const u = 1000 + rnd(k) * 1100;
        const sx = px(u, f);
        if (sx < 0 || sx > ANCHO) continue;
        const y = base + 4 + rnd(k + 7) * 40;
        ctx.fillStyle = `rgba(255,210,120,${noche * (0.5 + 0.5 * Math.sin(estado.t * 3 + k))})`;
        ctx.fillRect(sx | 0, y | 0, 1, 1);
      }
    }
  }

  function dibujarCiudad() {
    for (let k = 0; k < 34; k++) {
      const u = 1100 + k * 20;
      const sx = px(u, 0.5);
      if (sx < -20 || sx > ANCHO + 20) continue;
      const h = 30 + rnd(k) * 55;
      const w = 14 + rnd(k + 3) * 8;
      ctx.fillStyle = "#1b2238";
      ctx.fillRect(sx | 0, (SUELO_Y - h) | 0, w | 0, h | 0);
      // Ventanas encendidas
      for (let wy = SUELO_Y - h + 4; wy < SUELO_Y - 4; wy += 5) {
        for (let wx = 3; wx < w - 3; wx += 4) {
          if (rnd(k * 100 + wy * 3 + wx) > 0.55) {
            ctx.fillStyle = "#ffd36b";
            ctx.fillRect((sx + wx) | 0, wy | 0, 1, 2);
          }
        }
      }
    }
    // Metrocable: un cable y cabinas que suben y bajan
    const x1 = px(1180, 0.6);
    const x2 = px(1480, 0.6);
    if (x2 > 0 && x1 < ANCHO) {
      const y1 = 120;
      const y2 = 52;
      ctx.strokeStyle = "#0b0f1c";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      for (let c = 0; c < 4; c++) {
        const t = (estado.t * 0.05 + c / 4) % 1;
        const cx = lerp(x1, x2, t);
        const cy = lerp(y1, y2, t);
        ctx.fillStyle = "#0b0f1c";
        ctx.fillRect(cx | 0, cy | 0, 1, 3);
        ctx.fillStyle = c % 2 ? "#e8e8e8" : "#ffd36b";
        ctx.fillRect((cx - 3) | 0, (cy + 3) | 0, 7, 5);
      }
    }
  }

  /** ¿Está este rango del mundo dentro de la pantalla? (para no dibujar lo que no se ve) */
  const visible = (x, w) => x + w > estado.camX - 10 && x < estado.camX + ANCHO + 10;

  function texto(t, x, y, color = "#fff", tam = 8, alineacion = "center") {
    ctx.font = `${tam}px ${fuente}`;
    ctx.textAlign = alineacion;
    ctx.textBaseline = "top";
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillText(t, x + 1, y + 1);
    ctx.fillStyle = color;
    ctx.fillText(t, x, y);
  }

  // ---------- Nivel 1: Sabanalarga ----------
  function casa(x, w, h, puerta) {
    if (!visible(x, w)) return;
    const y = SUELO_Y - h;
    ctx.fillStyle = "#f3ead8";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#a0522d"; // techo de teja de barro
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 2);
    ctx.lineTo(x + w / 2, y - 12);
    ctx.lineTo(x + w + 4, y + 2);
    ctx.fill();
    ctx.fillStyle = puerta; // puerta y ventanas de colores, como en los pueblos antioqueños
    ctx.fillRect(x + 4, SUELO_Y - 16, 8, 16);
    ctx.fillRect(x + w - 14, y + 8, 9, 8);
    ctx.fillStyle = "#3b2a1e";
    ctx.fillRect(x + w - 15, y + 16, 11, 1); // balcón
  }
  function iglesia(x) {
    if (!visible(x, 70)) return;
    ctx.fillStyle = "#f7f4ee";
    ctx.fillRect(x, SUELO_Y - 54, 60, 54);
    ctx.fillRect(x + 22, SUELO_Y - 90, 16, 40); // torre
    ctx.beginPath();
    ctx.moveTo(x + 20, SUELO_Y - 90);
    ctx.lineTo(x + 30, SUELO_Y - 106);
    ctx.lineTo(x + 40, SUELO_Y - 90);
    ctx.fillStyle = "#cfc6b4";
    ctx.fill();
    ctx.fillStyle = "#3b2a1e";
    ctx.fillRect(x + 29, SUELO_Y - 114, 2, 8); // cruz
    ctx.fillRect(x + 27, SUELO_Y - 111, 6, 2);
    ctx.fillRect(x + 25, SUELO_Y - 22, 10, 22); // puerta
    ctx.fillStyle = "#6c5a46";
    ctx.beginPath();
    ctx.arc(x + 30, SUELO_Y - 76, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  function arbol(x, h = 22, color = "#2f8a3e") {
    if (!visible(x - 10, 20)) return;
    ctx.fillStyle = "#5b3b25";
    ctx.fillRect(x - 1, SUELO_Y - h, 3, h);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, SUELO_Y - h, 8, 0, Math.PI * 2);
    ctx.arc(x - 6, SUELO_Y - h + 4, 6, 0, Math.PI * 2);
    ctx.arc(x + 6, SUELO_Y - h + 4, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  function dibujarPueblo() {
    if (!visible(0, 600)) return;
    // Letrero de entrada
    ctx.fillStyle = "#5b3b25";
    ctx.fillRect(14, SUELO_Y - 26, 2, 26);
    ctx.fillRect(52, SUELO_Y - 26, 2, 26);
    ctx.fillStyle = "#1f6b3a";
    ctx.fillRect(8, SUELO_Y - 40, 52, 16);
    texto("SABANALARGA", 34, SUELO_Y - 35, "#fff", 5);
    arbol(100, 26);
    casa(120, 44, 34, "#2e7d32");
    casa(176, 38, 30, "#1565c0");
    iglesia(222);
    casa(300, 46, 36, "#f9a825");
    arbol(360, 30, "#3c9a4a");
    // Colegio I.E. San José
    if (visible(400, 120)) {
      ctx.fillStyle = "#e9e2cf";
      ctx.fillRect(400, SUELO_Y - 46, 110, 46);
      ctx.fillStyle = "#1f6b3a";
      ctx.fillRect(400, SUELO_Y - 50, 110, 6);
      for (let k = 0; k < 5; k++) {
        ctx.fillStyle = "#7fb3d5";
        ctx.fillRect(408 + k * 20, SUELO_Y - 36, 10, 10);
      }
      ctx.fillStyle = "#3b2a1e";
      ctx.fillRect(448, SUELO_Y - 20, 14, 20);
      texto("I.E. SAN JOSE", 455, SUELO_Y - 49, "#fff", 4);
      // Un computador desarmado en la puerta (¡la media técnica!)
      ctx.fillStyle = "#cfd8dc";
      ctx.fillRect(488, SUELO_Y - 12, 10, 12);
      ctx.fillStyle = "#2ee67f";
      ctx.fillRect(490, SUELO_Y - 9, 2, 1);
    }
    arbol(540, 24);
  }

  // ---------- Nivel 2: SENA ----------
  function dibujarSena() {
    if (!visible(560, 580)) return;
    arbol(590, 26, "#2e9a48");
    // Edificio principal
    const x = 620;
    ctx.fillStyle = "#eef1ef";
    ctx.fillRect(x, SUELO_Y - 72, 190, 72);
    ctx.fillStyle = "#39a935";
    ctx.fillRect(x, SUELO_Y - 78, 190, 8);
    texto("SENA", x + 95, SUELO_Y - 77, "#fff", 6);
    for (let fila = 0; fila < 3; fila++) {
      for (let k = 0; k < 8; k++) {
        ctx.fillStyle = "#5b8db8";
        ctx.fillRect(x + 8 + k * 23, SUELO_Y - 64 + fila * 18, 14, 10);
      }
    }
    ctx.fillStyle = "#8fb8d8";
    ctx.fillRect(x + 82, SUELO_Y - 22, 26, 22);
    texto("ADSO", x + 95, SUELO_Y - 30, "#1f6b3a", 5);
    arbol(840, 22);
    // Aula con computadores
    if (visible(880, 140)) {
      ctx.fillStyle = "#dfe6e2";
      ctx.fillRect(880, SUELO_Y - 50, 130, 50);
      ctx.fillStyle = "#39a935";
      ctx.fillRect(880, SUELO_Y - 54, 130, 5);
      for (let k = 0; k < 5; k++) {
        ctx.fillStyle = "#263238";
        ctx.fillRect(890 + k * 24, SUELO_Y - 30, 14, 10);
        ctx.fillStyle = k === 2 ? "#2ee67f" : "#4fc3f7";
        ctx.fillRect(892 + k * 24, SUELO_Y - 28, 10, 6);
        ctx.fillStyle = "#263238";
        ctx.fillRect(896 + k * 24, SUELO_Y - 20, 2, 4);
      }
      texto("INTSHOT", 945, SUELO_Y - 44, "#0b5c33", 5);
    }
    arbol(1060, 28, "#2e9a48");
    arbol(1100, 20);
  }

  // ---------- Nivel 3: Medellín ----------
  function dibujarMedellin() {
    if (!visible(1120, 600)) return;
    // Postes de luz
    for (let x = 1140; x < 1720; x += 90) {
      if (!visible(x, 10)) continue;
      ctx.fillStyle = "#3a4150";
      ctx.fillRect(x, SUELO_Y - 40, 2, 40);
      ctx.fillRect(x, SUELO_Y - 40, 8, 2);
      ctx.fillStyle = "rgba(255,220,140,0.25)";
      ctx.beginPath();
      ctx.moveTo(x + 7, SUELO_Y - 38);
      ctx.lineTo(x - 6, SUELO_Y);
      ctx.lineTo(x + 20, SUELO_Y);
      ctx.fill();
      ctx.fillStyle = "#ffe08a";
      ctx.fillRect(x + 6, SUELO_Y - 39, 3, 2);
    }
    // Tecnoparque: edificio moderno de vidrio
    const x = 1430;
    if (visible(x, 130)) {
      ctx.fillStyle = "#16324a";
      ctx.fillRect(x, SUELO_Y - 80, 120, 80);
      for (let fila = 0; fila < 6; fila++) {
        for (let k = 0; k < 6; k++) {
          ctx.fillStyle = rnd(fila * 10 + k) > 0.3 ? "#5fd4e8" : "#24506e";
          ctx.fillRect(x + 6 + k * 19, SUELO_Y - 74 + fila * 11, 14, 7);
        }
      }
      ctx.fillStyle = "#2ee67f";
      ctx.fillRect(x, SUELO_Y - 86, 120, 6);
      texto("TECNOPARQUE", x + 60, SUELO_Y - 85, "#05140c", 5);
    }
  }

  // ---------- Final: Estadio ----------
  function dibujarEstadio() {
    if (!visible(1720, 400)) return;
    const x = 1740;
    const w = 330;
    // Torres de iluminación
    [x + 6, x + w - 12].forEach((tx) => {
      ctx.fillStyle = "#59606c";
      ctx.fillRect(tx + 2, SUELO_Y - 130, 3, 130);
      ctx.fillStyle = "#fffbe0";
      ctx.fillRect(tx - 4, SUELO_Y - 138, 15, 8);
      ctx.fillStyle = "rgba(255,251,224,0.12)";
      ctx.beginPath();
      ctx.arc(tx + 3, SUELO_Y - 134, 26 + Math.sin(estado.t * 4) * 2, 0, Math.PI * 2);
      ctx.fill();
    });
    // Tribuna con la hinchada verde y blanca
    ctx.fillStyle = "#8a8f96";
    ctx.fillRect(x + 20, SUELO_Y - 96, w - 40, 96);
    for (let k = 0; k < 600; k++) {
      const hx = x + 24 + (k % 75) * 3.9;
      const hy = SUELO_Y - 92 + Math.floor(k / 75) * 4;
      const salto = Math.sin(estado.t * 8 + k) > 0.6 ? -1 : 0; // la hinchada salta
      ctx.fillStyle = rnd(k) > 0.5 ? "#18a957" : "#f2f7f4";
      ctx.fillRect(hx | 0, hy + salto, 2, 2);
    }
    // Muro con arcos
    ctx.fillStyle = "#b4b8bd";
    ctx.fillRect(x + 20, SUELO_Y - 58, w - 40, 58);
    for (let k = 0; k < 10; k++) {
      ctx.fillStyle = "#2a2e33";
      ctx.fillRect(x + 32 + k * 29, SUELO_Y - 40, 14, 40);
      ctx.beginPath();
      ctx.arc(x + 39 + k * 29, SUELO_Y - 40, 7, Math.PI, 0);
      ctx.fill();
    }
    ctx.fillStyle = "#0b5c33";
    ctx.fillRect(x + 110, SUELO_Y - 70, 110, 14);
    texto("ESTADIO", x + 165, SUELO_Y - 67, "#fff", 6);
  }

  function dibujarSuelo() {
    ZONAS.forEach((z, i) => {
      if (!visible(z.inicio, z.fin - z.inicio)) return;
      const w = z.fin - z.inicio;
      const estilos = [
        ["#3f9c3f", "#7a5230"], // pasto + tierra
        ["#a7b0ad", "#5f6764"], // andén
        ["#2b2f36", "#1b1e23"], // calle
        ["#1f8a44", "#176d35"], // cancha
      ][i];
      ctx.fillStyle = estilos[1];
      ctx.fillRect(z.inicio, SUELO_Y, w, ALTO - SUELO_Y);
      ctx.fillStyle = estilos[0];
      ctx.fillRect(z.inicio, SUELO_Y, w, 4);
      if (z.id === "medellin") {
        ctx.fillStyle = "#f5c542";
        for (let x = z.inicio; x < z.fin; x += 24) ctx.fillRect(x, SUELO_Y + 14, 12, 2);
      }
      if (z.id === "estadio") {
        for (let x = z.inicio; x < z.fin; x += 32) {
          ctx.fillStyle = "#23974b";
          ctx.fillRect(x, SUELO_Y, 16, ALTO - SUELO_Y);
        }
        ctx.fillStyle = "#e8f5ec";
        ctx.fillRect(z.inicio, SUELO_Y + 3, w, 1);
      }
      if (z.id === "pueblo") {
        for (let x = z.inicio; x < z.fin; x += 7) {
          ctx.fillStyle = "#5e3f25";
          ctx.fillRect(x + rnd(x) * 5, SUELO_Y + 8 + rnd(x + 1) * 18, 2, 1);
        }
      }
    });
  }

  function dibujarPlataforma(pl) {
    if (!visible(pl.x, pl.w)) return;
    ctx.fillStyle = "#6b4a2f";
    ctx.fillRect(pl.x, pl.y, pl.w, 6);
    ctx.fillStyle = "#2ee67f";
    ctx.fillRect(pl.x, pl.y, pl.w, 2);
    ctx.fillStyle = "#4a321f";
    for (let x = pl.x + 4; x < pl.x + pl.w; x += 8) ctx.fillRect(x, pl.y + 3, 4, 1);
  }

  function dibujarCartel(c, i) {
    if (!visible(c.x - 10, 20)) return;
    const visto = estado.cartelesVistos.has(i);
    ctx.fillStyle = "#5b3b25";
    ctx.fillRect(c.x - 1, SUELO_Y - 22, 2, 22);
    ctx.fillStyle = c.final ? "#2ee67f" : "#c8a26b";
    ctx.fillRect(c.x - 8, SUELO_Y - 32, 16, 12);
    ctx.fillStyle = "#3b2a1e";
    ctx.fillRect(c.x - 8, SUELO_Y - 21, 16, 1);
    if (!visto) {
      const sube = Math.sin(estado.t * 5) * 2;
      texto(c.final ? "⚽" : "!", c.x, SUELO_Y - 46 + sube, "#ffe066", 8);
    }
    texto(c.final ? "GOL" : "i", c.x, SUELO_Y - 29, "#2a1d12", 5);
  }

  function dibujarHabilidad(h, i) {
    if (estado.recogidas.has(i) || !visible(h.x - 8, 16)) return;
    const y = h.y + Math.sin(estado.t * 3 + i) * 2;
    // Brillo
    ctx.fillStyle = "rgba(46,230,127,0.25)";
    ctx.beginPath();
    ctx.arc(h.x, y, 8, 0, Math.PI * 2);
    ctx.fill();
    // Balón
    ctx.fillStyle = "#f4f4f4";
    ctx.beginPath();
    ctx.arc(h.x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#151515";
    ctx.fillRect(h.x - 1, y - 1, 2, 2);
    ctx.fillRect(h.x - 4, y - 2, 1, 2);
    ctx.fillRect(h.x + 3, y, 1, 2);
  }

  function dibujarJugador() {
    const p = estado.jugador;
    // Sombra
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.fillRect(p.x - 1, SUELO_Y - 1, 12, 2);
    let cuadro = "quieto";
    if (!p.enSuelo) cuadro = "salto";
    else if (p.vx !== 0) cuadro = Math.floor(p.animT / 0.12) % 2 ? "paso1" : "paso2";
    const respirar = cuadro === "quieto" && Math.floor(estado.t * 2) % 2 ? 1 : 0;
    dibujarSprite(ctx, sprites.jugador[cuadro], p.x - 1, p.y + respirar - (cuadro === "quieto" ? 1 : 0) + 1, p.mira < 0);
  }

  function dibujarTextos() {
    estado.textos.forEach((t) => texto(t.texto, t.x, t.y, `rgba(46,230,127,${Math.min(1, t.vida * 2)})`, 6));
  }

  // =====================================================================
  //  PENAL
  // =====================================================================
  const ARCO = { x1: 96, x2: 224, arriba: 40, abajo: 104 }; // dentro de la portería
  const POS_BALON = { x: 160, y: 158 };

  function iniciarPenal() {
    estado.modo = "penal";
    estado.pausado = false;
    estado.penal = {
      fase: "apuntar", // "apuntar" | "tiro" | "resultado"
      mira: { x: 160, y: 70 },
      balon: { ...POS_BALON, r: 6 },
      portero: { x: 160, dir: 0, objetivoX: 160, estirado: 0 },
      intentos: 0,
      goles: 0,
      t: 0,
      destino: null,
      mensaje: "",
    };
  }

  function apuntar(x, y) {
    const pe = estado.penal;
    if (!pe || pe.fase !== "apuntar") return;
    pe.mira.x = Math.max(70, Math.min(250, x));
    pe.mira.y = Math.max(24, Math.min(118, y));
  }

  function disparar() {
    const pe = estado.penal;
    if (!pe || pe.fase !== "apuntar") return;
    pe.fase = "tiro";
    pe.t = 0;
    pe.destino = { ...pe.mira };
    // El arquero adivina: 45% se tira hacia donde pateaste, si no al azar
    const ladoTiro = pe.destino.x < 140 ? -1 : pe.destino.x > 180 ? 1 : 0;
    const dir = Math.random() < 0.45 ? ladoTiro : [-1, 0, 1][Math.floor(Math.random() * 3)];
    pe.portero.dir = dir;
    pe.portero.objetivoX = 160 + dir * 40;
  }

  function actualizarPenal(dt) {
    const pe = estado.penal;
    // Mover la mira con el teclado
    if (pe.fase === "apuntar") {
      const vx = (teclas.has("der") ? 1 : 0) - (teclas.has("izq") ? 1 : 0);
      const vy = (teclas.has("abajo") ? 1 : 0) - (teclas.has("arriba") ? 1 : 0);
      apuntar(pe.mira.x + vx * 110 * dt, pe.mira.y + vy * 90 * dt);
      // El arquero se mueve de lado a lado esperando
      pe.portero.x = 160 + Math.sin(estado.t * 2.2) * 8;
    }
    if (pe.fase === "tiro") {
      pe.t += dt;
      const k = Math.min(1, pe.t / 0.5);
      const arco = Math.sin(k * Math.PI) * 24; // el balón sube un poco en su camino
      pe.balon.x = lerp(POS_BALON.x, pe.destino.x, k);
      pe.balon.y = lerp(POS_BALON.y, pe.destino.y, k) - arco;
      pe.balon.r = lerp(6, 3, k);
      const kp = Math.min(1, pe.t / 0.35);
      pe.portero.x = lerp(pe.portero.x, pe.portero.objetivoX, kp);
      pe.portero.estirado = pe.portero.dir !== 0 ? kp : 0;
      if (k >= 1) resolverTiro();
    }
    if (pe.fase === "resultado") {
      pe.t += dt;
      if (pe.t > 1.6 && !pe.terminado) siguienteIntento();
    }
  }

  function resolverTiro() {
    const pe = estado.penal;
    const d = pe.destino;
    const dentro = d.x > ARCO.x1 + 2 && d.x < ARCO.x2 - 2 && d.y > ARCO.arriba + 2 && d.y < ARCO.abajo;
    // "Caja" que cubre el arquero (más ancha si se lanzó)
    const anchoArquero = pe.portero.dir !== 0 ? 30 : 22;
    const atajada =
      Math.abs(d.x - pe.portero.x) < anchoArquero / 2 + 3 && d.y > (pe.portero.dir !== 0 ? 62 : 56) && d.y < 106;
    const gol = dentro && !atajada;
    pe.intentos += 1;
    if (gol) pe.goles += 1;
    pe.mensaje = gol ? "¡GOOOL!" : atajada ? "¡ATAJADA!" : "¡AFUERA!";
    pe.fase = "resultado";
    pe.t = 0;
    pe.terminado = gol || pe.intentos >= 3;
    if (gol) lanzarConfeti();
    eventos.alResultadoPenal?.({ gol, mensaje: pe.mensaje, goles: pe.goles, intentos: pe.intentos, terminado: pe.terminado });
  }

  function siguienteIntento() {
    const pe = estado.penal;
    pe.fase = "apuntar";
    pe.balon = { ...POS_BALON, r: 6 };
    pe.portero = { x: 160, dir: 0, objetivoX: 160, estirado: 0 };
    pe.mensaje = "";
    eventos.alNuevoIntento?.(pe.intentos + 1);
  }

  function dibujarPenal() {
    const pe = estado.penal;
    // Cielo nocturno
    const g = ctx.createLinearGradient(0, 0, 0, ALTO);
    g.addColorStop(0, "#03060d");
    g.addColorStop(1, "#0c2236");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, ANCHO, ALTO);
    // Tribunas con hinchada
    ctx.fillStyle = "#2c3036";
    ctx.fillRect(0, 8, ANCHO, 70);
    for (let k = 0; k < 1600; k++) {
      const hx = (k % 107) * 3;
      const hy = 10 + Math.floor(k / 107) * 4.4;
      const salto = Math.sin(estado.t * 7 + k * 0.7) > 0.7 ? -1 : 0;
      ctx.fillStyle = rnd(k) > 0.5 ? "#18a957" : "#eef6f1";
      ctx.fillRect(hx, (hy + salto) | 0, 2, 2);
    }
    // Luces del estadio
    ctx.fillStyle = "rgba(255,251,224,0.9)";
    [20, 300].forEach((lx) => ctx.fillRect(lx - 8, 2, 16, 5));
    // Cancha
    ctx.fillStyle = "#1c7f3f";
    ctx.fillRect(0, 78, ANCHO, ALTO - 78);
    for (let k = 0; k < 6; k++) {
      ctx.fillStyle = k % 2 ? "#1c7f3f" : "#219148";
      ctx.fillRect(0, 104 + k * 13, ANCHO, 13);
    }
    ctx.fillStyle = "#e8f5ec";
    ctx.fillRect(0, 104, ANCHO, 1); // línea de gol
    ctx.fillRect(60, 104, 1, 30); // área chica (perspectiva simple)
    ctx.fillRect(259, 104, 1, 30);
    ctx.fillRect(40, 134, 240, 1);
    ctx.fillRect(158, 157, 4, 2); // punto penal
    // Portería y red
    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.lineWidth = 1;
    for (let x = ARCO.x1; x <= ARCO.x2; x += 6) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, ARCO.arriba);
      ctx.lineTo(x + 0.5, ARCO.abajo);
      ctx.stroke();
    }
    for (let y = ARCO.arriba; y <= ARCO.abajo; y += 6) {
      ctx.beginPath();
      ctx.moveTo(ARCO.x1, y + 0.5);
      ctx.lineTo(ARCO.x2, y + 0.5);
      ctx.stroke();
    }
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(ARCO.x1 - 3, ARCO.arriba - 3, ARCO.x2 - ARCO.x1 + 6, 3);
    ctx.fillRect(ARCO.x1 - 3, ARCO.arriba - 3, 3, ARCO.abajo - ARCO.arriba + 3);
    ctx.fillRect(ARCO.x2, ARCO.arriba - 3, 3, ARCO.abajo - ARCO.arriba + 3);

    dibujarArquero(pe.portero);

    // Mira
    if (pe.fase === "apuntar") {
      const m = pe.mira;
      const pulso = 1 + Math.sin(estado.t * 8) * 0.15;
      ctx.strokeStyle = "#2ee67f";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(m.x, m.y, 6 * pulso, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#2ee67f";
      ctx.fillRect(m.x - 9, m.y, 4, 1);
      ctx.fillRect(m.x + 6, m.y, 4, 1);
      ctx.fillRect(m.x, m.y - 9, 1, 4);
      ctx.fillRect(m.x, m.y + 6, 1, 4);
    }

    // Balón (sombra + balón)
    const b = pe.balon;
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(b.x - b.r, Math.max(b.y + b.r - 1, b.y) | 0, b.r * 2, 2);
    ctx.fillStyle = "#f4f4f4";
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#151515";
    ctx.fillRect(b.x - b.r / 3, b.y - b.r / 3, Math.max(1, b.r / 1.5), Math.max(1, b.r / 1.5));

    // Pies de Alejo (vista de espaldas, abajo de la pantalla)
    if (pe.fase === "apuntar") {
      dibujarSprite(ctx, sprites.jugador.quieto, 136, 150, false);
    }

    if (pe.mensaje) {
      const escala = Math.min(1, pe.t * 6);
      texto(pe.mensaje, 160, 120 - escala * 4, pe.mensaje === "¡GOOOL!" ? "#2ee67f" : "#f5b942", 14);
    }

    dibujarConfeti();
  }

  function dibujarArquero(po) {
    const x = Math.round(po.x);
    const caida = po.estirado * 14; // al lanzarse, baja y se inclina
    ctx.save();
    ctx.translate(x, 84 + caida);
    ctx.rotate(po.dir * po.estirado * 1.1);
    // Cuerpo (uniforme morado oscuro)
    ctx.fillStyle = "#4b2a7b";
    ctx.fillRect(-6, -14, 12, 14);
    // Brazos abiertos
    ctx.fillRect(-14, -14, 8, 3);
    ctx.fillRect(6, -14, 8, 3);
    ctx.fillStyle = "#f5b942"; // guantes
    ctx.fillRect(-17, -16, 4, 5);
    ctx.fillRect(13, -16, 4, 5);
    // Cabeza
    ctx.fillStyle = "#c98f6b";
    ctx.fillRect(-4, -22, 8, 8);
    ctx.fillStyle = "#1a120e";
    ctx.fillRect(-4, -23, 8, 3);
    // Piernas
    ctx.fillStyle = "#111";
    ctx.fillRect(-5, 0, 4, 12);
    ctx.fillRect(1, 0, 4, 12);
    ctx.restore();
  }

  // ---------- Confeti cuando haces gol ----------
  function lanzarConfeti() {
    for (let k = 0; k < 120; k++) {
      estado.confeti.push({
        x: 160,
        y: 70,
        vx: (Math.random() - 0.5) * 260,
        vy: -Math.random() * 200 - 40,
        color: Math.random() > 0.5 ? "#2ee67f" : "#ffffff",
        vida: 2 + Math.random(),
      });
    }
  }
  function actualizarConfeti(dt) {
    estado.confeti.forEach((c) => {
      c.vy += 260 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vida -= dt;
    });
    estado.confeti = estado.confeti.filter((c) => c.vida > 0);
  }
  function dibujarConfeti() {
    estado.confeti.forEach((c) => {
      ctx.fillStyle = c.color;
      ctx.fillRect(c.x | 0, c.y | 0, 2, 2);
    });
  }

  // =====================================================================
  //  API PÚBLICA: lo que React puede pedirle al motor
  // =====================================================================
  return {
    iniciar() {
      ultimo = performance.now();
      idFrame = requestAnimationFrame(bucle);
    },
    detener() {
      cancelAnimationFrame(idFrame);
    },
    pausar(valor) {
      estado.pausado = valor;
      if (valor) teclas.clear();
    },
    tecla(nombre, presionada) {
      if (presionada) teclas.add(nombre);
      else teclas.delete(nombre);
    },
    apuntar,
    disparar,
    iniciarPenal,
    reiniciar() {
      estado = estadoInicial();
      estado.pausado = false;
    },
    /** Si hay un cartel cerca del jugador, lo devuelve (para volver a leerlo con E) */
    cartelCercano() {
      if (estado.modo !== "mundo") return null;
      const p = estado.jugador;
      return CARTELES.find((c) => Math.abs(c.x - (p.x + JUG_W / 2)) < 14 && !c.final) || null;
    },
    get modo() {
      return estado.modo;
    },
  };
}
