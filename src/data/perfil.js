/**
 * 📇 DATOS DEL PORTAFOLIO
 * =====================================================================
 * Aquí está TODO el contenido (textos, proyectos, habilidades...).
 * Los componentes de React solo "leen" estos datos y los pintan.
 *
 * ¿Por qué separarlo así? Es una buena práctica: separar los DATOS de la
 * PRESENTACIÓN. Si mañana quieres agregar un proyecto, solo agregas un objeto
 * al arreglo `proyectos` y la página se actualiza sola. No tocas ningún diseño.
 *
 * Es JavaScript normal: objetos { clave: valor } y arreglos [ ... ].
 * Los exportamos con `export const` para poder importarlos en otros archivos:
 *    import { perfil } from "@/data/perfil";
 * =====================================================================
 */

// Las imágenes se IMPORTAN como si fueran código. Next.js las procesa y nos da
// su ruta final, su ancho y su alto (sirve para el componente <Image />).
import retrato from "@/assets/fotos/retrato.jpeg";
import intshotDashboard from "@/assets/proyectos/intshot/dashboard.png";
import intshotInicio from "@/assets/proyectos/intshot/inicio.png";
import intshotProductos from "@/assets/proyectos/intshot/productos.png";
import intshotCatalogo from "@/assets/proyectos/intshot/catalogo.png";
import intshotDetalle from "@/assets/proyectos/intshot/detalle.png";
import intshotMovimientos from "@/assets/proyectos/intshot/movimientos.png";
import kanchaInicio from "@/assets/proyectos/kancha/inicio.webp";
import kanchaTienda from "@/assets/proyectos/kancha/tienda.webp";
import kanchaPersonaliza from "@/assets/proyectos/kancha/personaliza.webp";

export const perfil = {
  nombre: "Juan Alejandro Moreno Yepes",
  apodo: "Alejo",
  rol: "Desarrollador de Software",
  enfoque: "Backend",
  lema: "Disciplina en cada línea de código.",
  ciudad: "Medellín, Antioquia · Colombia",
  pueblo: "Sabanalarga, Antioquia",
  correo: "jmorenoyepes@gmail.com",
  github: "https://github.com/jmorenoyepes-ai",
  linkedin: "", // cuando crees tu LinkedIn, pega aquí el enlace y aparecerá solo
  disponible: "Aprendiz en etapa práctica · Tecnoparque SENA",
  fotos: { retrato },
  // Avatar 3D: null = el muñequito hecho con código (AvatarEstilizado.jsx).
  // Para usar un modelo .glb, guárdalo en /public/models/ y pon aquí su ruta.
  modeloAvatar: null,
  valores: ["Dedicación", "Responsabilidad", "Compromiso", "Disciplina"],
  idiomas: [
    { idioma: "Español", nivel: "Nativo" },
    { idioma: "Inglés", nivel: "Intermedio (B1)" },
  ],
  // Textos de la sección "Sobre mí" (cada string es un párrafo)
  sobreMi: [
    "Soy Alejo, el de Sabanalarga Antioquia que llegó a la ciudad de Medellín buscando cumplir un sueño como Desarrollador de Software. Me formé como Tecnólogo en Análisis y Desarrollo de Software en el SENA, donde aprendí a construir aplicaciones completas: desde el análisis de requisitos y el diseño de la base de datos hasta el despliegue.",
    "En el desarrollo de software lo que más disfruto es el backend,  en donde puedo modelar datos, crear APIs y lograr que la lógica funcione bien detrás de cámaras. Antes del código empecé con el hardware, armando, reparando y formateando computadores en la media técnica.",
    "Hoy hago mis prácticas en Tecnoparque SENA, desarrollando software para proyectos reales. Soy de pocas palabras, pero me tomo en serio cada tarea que asumo.",
  ],
};

/**
 * 🃏 Carta de jugador: tus "stats" como si fueras un futbolista.
 * Son números honestos para alguien que está empezando y que va a crecer.
 */
export const cartaJugador = {
  posicion: "BACK",
  dorsal: 10,
  stats: [
    { sigla: "BCK", nombre: "Backend", valor: 80 },
    { sigla: "BDD", nombre: "Bases de datos", valor: 76 },
    { sigla: "FRT", nombre: "Frontend", valor: 70 },
    { sigla: "UXI", nombre: "Diseño UI (Figma)", valor: 72 },
    { sigla: "OPS", nombre: "Git y Docker", valor: 64 },
    { sigla: "DSC", nombre: "Disciplina", valor: 95 },
  ],
};

/**
 * 🧰 Tecnologías agrupadas por "posición" en la cancha.
 */
export const habilidades = [
  {
    grupo: "Backend",
    icono: "servidor",
    items: ["Python", "Django", "Django REST Framework", "Node.js", "Express", "APIs REST", "Swagger / OpenAPI"],
  },
  {
    grupo: "Bases de datos",
    icono: "datos",
    items: ["SQL", "MySQL", "SQLite", "MongoDB", "Mongoose", "phpMyAdmin", "MySQL Workbench", "DBeaver"],
  },
  {
    grupo: "Frontend",
    icono: "interfaz",
    items: ["HTML", "CSS", "JavaScript", "Bootstrap", "EJS", "React", "Next.js"],
  },
  {
    grupo: "Móvil",
    icono: "movil",
    items: ["Flutter", "Dart", "Apps Android / iOS"],
  },
  {
    grupo: "Herramientas",
    icono: "herramientas",
    items: ["Git", "GitHub", "Docker", "Postman", "Figma", "Scrum"],
  },
];

export const habilidadesBlandas = [
  "Trabajo en equipo",
  "Resolución de problemas",
  "Adaptabilidad",
  "Organización",
  "Iniciativa",
  "Aprendizaje continuo",
];

/**
 * 🗓️ Trayectoria (de lo más reciente a lo más antiguo).
 */
export const trayectoria = [
  {
    periodo: "2026 · Actualidad",
    titulo: "Etapa práctica — Desarrollo de software",
    lugar: "Tecnoparque SENA · Nodo Medellín",
    descripcion:
      "Cedido por el SENA a Tecnoparque, una red que acompaña proyectos de base tecnológica de emprendedores y empresas hasta convertirlos en prototipos y productos. Participo en el desarrollo de software para esos proyectos.",
    etiquetas: ["Proyectos reales", "Trabajo en equipo"],
    actual: true,
  },
  {
    periodo: "2026",
    titulo: "Curso complementario en Bases de Datos",
    lugar: "SENA",
    descripcion:
      "Curso complementario realizado durante mi formación como tecnólogo, para reforzar el diseño, el modelado y la consulta de bases de datos.",
    etiquetas: ["SQL", "Modelado de datos"],
  },
  {
    periodo: "2025 · 2026",
    titulo: "Tecnólogo en Análisis y Desarrollo de Software",
    lugar: "SENA · Itagüí",
    descripcion:
      "Etapa lectiva completada. Análisis de requisitos (IEEE 830), diseño de bases de datos, UML, metodologías ágiles (Scrum), desarrollo backend, frontend y móvil con Flutter, pruebas y despliegue. Proyecto final: INTSHOT (web y app móvil).",
    etiquetas: ["Python", "Django", "JavaScript", "Flutter", "SQL", "Scrum"],
  },
  {
    periodo: "2023",
    titulo: "Bachiller Académico + Media Técnica en Sistemas",
    lugar: "I.E. San José · Sabanalarga, Antioquia (con el SENA)",
    descripcion:
      "Mi primer contacto con la tecnología: mantenimiento de computadores, ensamble y desensamble de hardware, instalación y formateo de sistemas operativos.",
    etiquetas: ["Hardware", "Mantenimiento", "Sistemas operativos"],
  },
];

/**
 * 💼 Proyectos. Los que tienen `destacado: true` aparecen grandes, con galería
 * (en el orden de este arreglo). `dominio` es lo que se ve en la barra del navegador falso.
 */
export const proyectos = [
  {
    id: "kancha",
    nombre: "KANCHA",
    subtitulo: "Tienda online de fútbol con productos en 3D",
    destacado: true,
    etiqueta: "Más reciente",
    anio: "2026",
    tipo: "Proyecto personal",
    dominio: "kancha-iota.vercel.app",
    descripcion:
      "E-commerce full stack de una marca de fútbol colombiana: catálogo, carrito, cuentas, panel de administración y pasarela de pago simulada. Los productos se ven y se giran en 3D, la camiseta se diseña en vivo y dos minijuegos regalan cupones de descuento reales.",
    puntos: [
      "Productos en 3D con Three.js y personalizador de camisetas en vivo",
      "Carrito, checkout con pasarela simulada (tarjeta, PSE, Nequi) y cupones",
      "Autenticación con JWT, roles y panel de administración",
      "PostgreSQL con Prisma (15 tablas) y validación con Zod en cliente y servidor",
      "API pública /api/v1 pensada para la app móvil",
      "Pruebas con Vitest, Docker Compose y despliegue en Vercel + Supabase",
    ],
    tecnologias: ["Next.js 16", "React 19", "TypeScript", "Three.js", "GSAP", "PostgreSQL", "Prisma", "Zod", "Docker"],
    imagenes: [
      { src: kanchaInicio, alt: "Página de inicio de KANCHA con la cancha en 3D" },
      { src: kanchaTienda, alt: "Tienda de KANCHA con camisetas renderizadas en 3D" },
      { src: kanchaPersonaliza, alt: "Personalizador de camisetas de KANCHA" },
    ],
    enlaces: {
      demo: "https://kancha-iota.vercel.app",
      codigo: "https://github.com/jmorenoyepes-ai/Kancha",
    },
  },
  {
    id: "intshot",
    nombre: "INTSHOT",
    subtitulo: "Sistema de gestión inteligente de inventario",
    destacado: true,
    anio: "2026",
    tipo: "Proyecto formativo SENA",
    dominio: "intshot.pythonanywhere.com",
    descripcion:
      "Plataforma web para empresas textiles: controla insumos, prendas, compras a proveedores, pedidos de clientes, pagos y contabilidad. Tiene un panel administrativo con indicadores y una tienda con catálogo y carrito para los clientes.",
    puntos: [
      "Roles con permisos: administrador y cliente",
      "Dashboard con ventas, valor del inventario y stock bajo",
      "Movimientos de inventario automáticos (entradas y salidas)",
      "API REST documentada con Swagger y ReDoc",
      "App móvil desarrollada en Flutter",
      "Envío de correos y recuperación de contraseña",
      "Documentación completa: ERS IEEE 830, UML, MER, manuales y pruebas",
    ],
    tecnologias: ["Python", "Django", "Django REST Framework", "drf-spectacular", "SQLite / MySQL", "JavaScript", "Flutter"],
    imagenes: [
      { src: intshotDashboard, alt: "Panel de control de INTSHOT con indicadores y gráficas" },
      { src: intshotInicio, alt: "Página de inicio pública de INTSHOT" },
      { src: intshotProductos, alt: "Gestión de productos del inventario" },
      { src: intshotCatalogo, alt: "Catálogo de productos para clientes" },
      { src: intshotDetalle, alt: "Detalle de producto con ficha técnica" },
      { src: intshotMovimientos, alt: "Historial de movimientos de inventario" },
    ],
    enlaces: {
      // La app en PythonAnywhere está desactivada (las cuentas gratis vencen si no se renuevan).
      // Cuando la reactives, vuelve a poner: demo: "https://intshot.pythonanywhere.com/",
      demo: "",
      codigo: "https://github.com/jmorenoyepes-ai/INTSHOT-django",
    },
  },
  {
    id: "api-basica",
    nombre: "API REST de Clientes y Productos",
    subtitulo: "Backend con Node.js y MongoDB",
    anio: "2026",
    tipo: "Práctica",
    descripcion:
      "API REST con arquitectura MVC (modelos, controladores y rutas) para gestionar clientes, productos y servicios, con su propio frontend renderizado con EJS que consume la API.",
    tecnologias: ["Node.js", "Express", "MongoDB", "Mongoose", "EJS"],
    enlaces: {
      codigo: "https://github.com/jmorenoyepes-ai/apibasica344",
      extra: { texto: "Frontend", url: "https://github.com/jmorenoyepes-ai/apibasica344-frontend" },
    },
  },
  {
    id: "alquipc",
    nombre: "ALQUIPC",
    subtitulo: "Facturación de alquiler de equipos",
    anio: "2026",
    tipo: "Práctica",
    descripcion:
      "Sistema de facturación para una empresa que alquila portátiles: calcula días iniciales y adicionales, recargos por domicilio y descuentos, y genera el resumen para el cliente.",
    tecnologias: ["HTML", "CSS", "JavaScript"],
    enlaces: { codigo: "https://github.com/jmorenoyepes-ai/ALQUIPC" },
  },
  {
    id: "landing-intshot",
    nombre: "Landing Page INTSHOT",
    subtitulo: "Página de presentación del producto",
    anio: "2026",
    tipo: "Frontend",
    descripcion:
      "Página de aterrizaje para presentar INTSHOT, con fondo 3D animado en canvas, tipografías modernas y diseño oscuro.",
    tecnologias: ["HTML", "CSS", "JavaScript", "Canvas 3D"],
    enlaces: { codigo: "https://github.com/jmorenoyepes-ai/landing-page-INTSHOT" },
  },
  {
    id: "mundobarrista",
    nombre: "MundoBarrista",
    subtitulo: "Estadísticas del fútbol colombiano",
    anio: "2026",
    tipo: "En desarrollo",
    enDesarrollo: true,
    descripcion:
      "Plataforma informativa y estadística de la Liga colombiana. Proyecto personal para aprender Next.js, TypeScript, PostgreSQL y Docker uniendo dos cosas que me gustan: el código y el fútbol.",
    tecnologias: ["Next.js", "TypeScript", "Tailwind", "PostgreSQL", "Prisma", "Redis", "Docker"],
    enlaces: { codigo: "https://github.com/jmorenoyepes-ai/MundoBarrista" },
  },
];
