/**
 * 🗺️ DATOS DEL MUNDO DEL JUEGO
 * =====================================================================
 * Todo lo que hay en el nivel: zonas, carteles, habilidades para recoger
 * y plataformas. El motor (motor.js) lee esto y lo dibuja.
 * Igual que con perfil.js: datos separados de la lógica.
 *
 * Medidas en "píxeles del juego": la pantalla mide 320 x 180 y luego se
 * agranda para llenar tu monitor (por eso se ve pixelado, ¡a propósito!).
 * =====================================================================
 */

export const ANCHO = 320; // ancho de la pantalla del juego
export const ALTO = 180; // alto
export const SUELO_Y = 152; // altura del piso
export const ANCHO_MUNDO = 2080; // largo total del nivel

/** Cada zona tiene su rango en X y los colores del cielo (arriba, abajo) */
export const ZONAS = [
  { id: "pueblo", nombre: "Nivel 1 · Sabanalarga", inicio: 0, fin: 560, cielo: ["#3d6b8f", "#f7b267"], noche: 0 },
  { id: "sena", nombre: "Nivel 2 · SENA", inicio: 560, fin: 1120, cielo: ["#3b82c4", "#a8dcf0"], noche: 0 },
  { id: "medellin", nombre: "Nivel 3 · Medellín", inicio: 1120, fin: 1720, cielo: ["#141b3d", "#5b3f86"], noche: 0.7 },
  { id: "estadio", nombre: "Final · Estadio", inicio: 1720, fin: 2080, cielo: ["#03060d", "#10263f"], noche: 1 },
];

/** Carteles: al pasar por primera vez se abren solos. `final` lleva al penal. */
export const CARTELES = [
  {
    x: 70,
    titulo: "¡Bienvenido a mi historia!",
    texto:
      "Soy Alejo. Muévete con ← → (o A / D) y salta con ↑ o Espacio. Recoge los balones de habilidades y lee los carteles. Al final te espera un penal en el estadio.",
  },
  {
    x: 280,
    titulo: "Sabanalarga, Antioquia",
    texto: "Aquí crecí. Estudié en la I.E. San José y me gradué como bachiller en 2023. Siempre que puedo, vuelvo.",
  },
  {
    x: 470,
    titulo: "Media técnica en sistemas",
    texto:
      "En el colegio, con el SENA, aprendí a armar y desarmar computadores, hacerles mantenimiento y formatearlos. Mi primer contacto con la tecnología.",
  },
  {
    x: 690,
    titulo: "Tecnología ADSO · SENA",
    texto:
      "Análisis y Desarrollo de Software: requisitos, bases de datos, UML, Scrum, backend y frontend. Un amigo me mostró lo que estudiaba... y me quedé. Etapa lectiva completada.",
  },
  {
    x: 960,
    titulo: "Proyecto final: INTSHOT",
    texto:
      "Un sistema de inventario hecho con Django y una API REST: roles, dashboard, compras, pedidos y contabilidad. ¡Está publicado en internet!",
  },
  {
    x: 1250,
    titulo: "Medellín",
    texto: "Hoy vivo en Medellín, la ciudad de la eterna primavera.",
  },
  {
    x: 1500,
    titulo: "Tecnoparque SENA",
    texto:
      "Mi etapa práctica: desarrollo software para proyectos de base tecnológica de emprendedores y empresas. Aprendiendo con proyectos reales.",
  },
  {
    x: 1660,
    titulo: "Siguiente nivel",
    texto:
      "Sigo entrenando: React, Next.js y Docker (con ellos hice este portafolio) y MundoBarrista, mi proyecto personal de fútbol.",
  },
  {
    x: 1990,
    final: true,
    titulo: "¡Llegaste al estadio!",
    texto: "El estadio está lleno y la hinchada canta. Cobra el penal: si haces el gol, desbloqueas mi contacto.",
  },
];

/** Habilidades para recoger (y = altura donde flotan) */
export const HABILIDADES = [
  { x: 190, y: 138, nombre: "HTML/CSS" },
  { x: 360, y: 100, nombre: "Python" },
  { x: 560, y: 138, nombre: "SQL" },
  { x: 844, y: 94, nombre: "Django" },
  { x: 1036, y: 102, nombre: "JavaScript" },
  { x: 1180, y: 138, nombre: "Node.js" },
  { x: 1364, y: 92, nombre: "MongoDB" },
  { x: 1430, y: 138, nombre: "Git" },
  { x: 1580, y: 98, nombre: "Docker" },
  { x: 1800, y: 138, nombre: "React" },
];

/** Plataformas (se puede saltar encima; se atraviesan desde abajo) */
export const PLATAFORMAS = [
  { x: 340, y: 118, w: 40 },
  { x: 820, y: 112, w: 48 },
  { x: 1020, y: 120, w: 32 },
  { x: 1340, y: 110, w: 48 },
  { x: 1560, y: 116, w: 40 },
];
