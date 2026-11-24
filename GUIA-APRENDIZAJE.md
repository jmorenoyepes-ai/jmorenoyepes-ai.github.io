# 📘 Guía de aprendizaje: React + Next.js + Docker en mi portafolio

> Esta guía explica **cómo funciona este proyecto por dentro**, con ejemplos sacados del propio código.
> Léela con el código abierto al lado. Cada archivo también tiene comentarios explicando lo que hace.

---

## 0. El mapa del proyecto

```
Portafolio/
├── src/
│   ├── app/                    ← NEXT.JS: cada carpeta aquí es una RUTA (página)
│   │   ├── layout.js           ← "marco" común a todas las páginas (html, body, fuentes)
│   │   ├── page.js             ← la página "/" (portafolio profesional)
│   │   ├── globals.css         ← estilos globales + colores (Tailwind)
│   │   ├── icon.png            ← ícono de la pestaña (tu logo); apple-icon.png para iPhone
│   │   └── jugar/page.js       ← la página "/jugar" (modo carrera)
│   │
│   ├── components/             ← REACT: las piezas de la interfaz
│   │   ├── Navbar.jsx, Hero.jsx, SobreMi.jsx, Habilidades.jsx,
│   │   │   CartaJugador.jsx, Trayectoria.jsx, Proyectos.jsx,
│   │   │   Contacto.jsx, Footer.jsx
│   │   ├── ui/                 ← piezas pequeñas reutilizables (botones, animaciones)
│   │   ├── avatar/             ← el avatar 3D (React Three Fiber)
│   │   └── juego/              ← el videojuego (motor en JS + componente React)
│   │
│   ├── data/perfil.js          ← TODOS mis datos (textos, proyectos, habilidades)
│   ├── assets/                 ← fotos y capturas que se importan desde el código
│   └── lib/ruta.js             ← función de ayuda para rutas de archivos
│
├── public/                     ← archivos que se sirven tal cual (ej: models/avatar.glb)
├── Dockerfile                  ← DOCKER: cómo construir la imagen
├── docker-compose.yml          ← DOCKER: los servicios "web" (producción) y "dev"
├── nginx.conf                  ← configuración del servidor web dentro del contenedor
├── next.config.mjs             ← configuración de Next.js
├── package.json                ← dependencias y comandos (npm run ...)
└── .github/workflows/deploy.yml← publicación automática en GitHub Pages
```

**La idea más importante:** los *datos* (`src/data/perfil.js`) están separados de la *presentación* (`src/components/`).
Si quieres cambiar un texto o agregar un proyecto, casi siempre solo tocas `perfil.js`.

---

## 1. React: la librería para construir interfaces

### 1.1 ¿Qué es un componente?

Un componente es **una función de JavaScript que devuelve lo que se ve en pantalla**.
Se escribe con mayúscula inicial y se usa como si fuera una etiqueta HTML.

```jsx
// src/components/Footer.jsx (simplificado)
export default function Footer() {
  return <footer>Hecho con Next.js · React · Docker</footer>;
}

// y en otro archivo se usa así:
<Footer />
```

La página principal (`src/app/page.js`) es solo un montón de componentes juntos, como piezas de LEGO:

```jsx
<Navbar />
<Hero />
<SobreMi />
<Habilidades />
...
```

### 1.2 JSX: "HTML" dentro de JavaScript

Eso que parece HTML dentro de JavaScript se llama **JSX**. Diferencias clave con HTML:

| HTML              | JSX (React)                    | ¿Por qué?                                  |
|-------------------|--------------------------------|--------------------------------------------|
| `class="..."`     | `className="..."`              | `class` es palabra reservada en JS         |
| `onclick="..."`   | `onClick={funcion}`            | los eventos son funciones, en camelCase    |
| texto fijo        | `{variable}`                   | las llaves `{}` meten JavaScript en el JSX |

```jsx
// src/components/Hero.jsx
<p>Hola, soy <span>{perfil.apodo}</span> 👋</p>   // → "Hola, soy Alejo 👋"
```

### 1.3 Props: los parámetros de un componente

Las **props** son datos que le pasas a un componente desde afuera, como los parámetros de una función.

```jsx
// src/components/ui/TituloSeccion.jsx
export default function TituloSeccion({ numero, etiqueta, titulo, children }) { ... }

// se usa así (src/components/SobreMi.jsx):
<TituloSeccion numero="01" etiqueta="Sobre mí" titulo="Del pueblo al código." />
```

`children` es una prop especial: es lo que va **entre** la etiqueta de apertura y la de cierre.

### 1.4 Listas con `.map()` y la prop `key`

Para pintar una lista de cosas recorremos un arreglo con `.map()`:

```jsx
// src/components/SobreMi.jsx
{perfil.valores.map((v) => (
  <span key={v}>{v}</span>
))}
// → <span>Dedicación</span><span>Responsabilidad</span>...
```

`key` es obligatorio: un identificador único que ayuda a React a saber qué elemento es cuál cuando la lista cambia.

### 1.5 Estado con `useState`: datos que cambian

El **estado** es la "memoria" de un componente. Cuando el estado cambia, **React vuelve a pintar** el componente automáticamente.

```jsx
// src/components/Navbar.jsx
const [menuAbierto, setMenuAbierto] = useState(false);
//      ↑ valor actual   ↑ función para cambiarlo    ↑ valor inicial

<button onClick={() => setMenuAbierto(!menuAbierto)}>☰</button>
{menuAbierto && <ul>...menú...</ul>}   // solo se muestra si menuAbierto es true
```

Más ejemplos en el proyecto:
- `Proyectos.jsx` → `actual`: qué captura de INTSHOT se está mostrando.
- `Contacto.jsx` → `estado`: `"inicial" | "enviando" | "enviado" | "error"` del formulario.
- `juego/Juego.jsx` → `fase`, `cartel`, `recogidas`... de la interfaz del juego.

> ⚠️ Nunca cambies el estado directamente (`menuAbierto = true` ❌). Siempre usa la función `set...` ✅.

### 1.6 Efectos con `useEffect`: código que corre "después de pintar"

`useEffect` sirve para cosas que no son "pintar": escuchar eventos de la ventana, temporizadores, pedir datos, etc.

```jsx
// src/components/Navbar.jsx
useEffect(() => {
  const alHacerScroll = () => setConScroll(window.scrollY > 30);
  window.addEventListener("scroll", alHacerScroll);       // 1. al montar: empieza a escuchar
  return () => window.removeEventListener("scroll", alHacerScroll); // 2. al desmontar: limpia
}, []);  // 3. [] = ejecutar solo una vez
```

El arreglo del final (las **dependencias**) dice *cuándo* volver a ejecutar el efecto:
- `[]` → solo una vez, al aparecer.
- `[actual, pausado]` → cada vez que cambie `actual` o `pausado` (ver el carrusel en `Proyectos.jsx`).

### 1.7 Referencias con `useRef`

`useRef` guarda un valor que **no** provoca re-render al cambiar. Dos usos típicos, ambos en el proyecto:
1. **Apuntar a un elemento real del DOM**: `canvasRef` en `Juego.jsx` (el `<canvas>` donde se dibuja el juego).
2. **Guardar algo que cambia muy rápido** sin repintar: las partes del cuerpo del avatar en `AvatarEstilizado.jsx`.

### 1.8 Eventos

```jsx
<form onSubmit={enviar}>               // Contacto.jsx
<button onClick={empezar}>             // Juego.jsx
<div onMouseMove={(e) => ...}>         // CartaJugador.jsx (la carta que se inclina)
```

---

## 2. Next.js: el "framework" encima de React

React solo se encarga de los componentes. **Next.js** agrega todo lo demás para hacer un sitio completo:
rutas, optimización de imágenes y fuentes, metadatos (SEO), compilación para producción, etc.

### 2.1 Rutas por carpetas (App Router)

No hay que configurar rutas: **la estructura de carpetas dentro de `src/app` ES el sistema de rutas.**

| Archivo                    | URL         |
|----------------------------|-------------|
| `src/app/page.js`          | `/`         |
| `src/app/jugar/page.js`    | `/jugar`    |
| `src/app/layout.js`        | envuelve a todas las páginas |

Si mañana creas `src/app/blog/page.js`, automáticamente existe `/blog`.

### 2.2 `layout.js`

Es el "marco" de todas las páginas: tiene el `<html>`, el `<body>`, carga las fuentes y define los metadatos.
La página actual llega como `children`.

### 2.3 Server Components vs Client Components (¡importante!)

En Next.js hay dos tipos de componentes:

| | **Server Component** (por defecto) | **Client Component** (`"use client"`) |
|---|---|---|
| ¿Dónde corre? | Al compilar / en el servidor | En el navegador del visitante |
| ¿Puede usar `useState`, `useEffect`, eventos? | ❌ No | ✅ Sí |
| ¿Manda JavaScript al navegador? | No (solo HTML) → más rápido | Sí |
| Ejemplos en el proyecto | `layout.js`, `page.js`, `SobreMi.jsx`, `Habilidades.jsx`, `Footer.jsx` | `Navbar.jsx`, `Hero.jsx`, `Contacto.jsx`, `Juego.jsx`, todo el avatar |

La regla: **si necesita interactividad, lleva `"use client"` en la primera línea.** Si solo muestra datos, no.
Se pueden mezclar: `SobreMi.jsx` (servidor) usa `<Aparecer>` (cliente) sin problema.

### 2.4 Componentes especiales de Next que usamos

- **`next/image`** (`<Image />`): carga imágenes optimizadas, evita saltos en el diseño. Ver `SobreMi.jsx`.
- **`next/font`**: descarga las fuentes de Google al compilar y las sirve desde nuestro sitio. Ver `layout.js`.
- **`next/link`** (`<Link />`): navega entre páginas **sin recargar** todo el sitio. Ver el botón "Jugar mi historia".
- **`next/dynamic`**: carga un componente solo en el navegador y por separado. Lo usamos para el avatar 3D
  (`Hero.jsx`), porque Three.js necesita WebGL (solo existe en el navegador) y pesa bastante.
- **`metadata`**: exportar un objeto `metadata` en un `page.js`/`layout.js` genera el `<title>` y la descripción.

### 2.5 Exportación estática (`output: "export"`)

En `next.config.mjs` pusimos `output: "export"`. Eso hace que `npm run build` genere una carpeta **`out/`** con
HTML, CSS y JS listos, **sin necesitar un servidor Node encendido**. Esa carpeta es la que:
- sirve **Nginx** dentro del contenedor Docker, y
- se publica en **GitHub Pages**.

`basePath` existe porque en GitHub Pages el sitio vive en una subcarpeta (`usuario.github.io/portafolio/`).

---

## 3. Librerías extra (para las animaciones y el 3D)

| Librería | Para qué | Dónde verla |
|---|---|---|
| **Tailwind CSS** | Estilos con clases: `text-verde`, `rounded-xl`, `md:grid-cols-2`... | En todos los componentes; colores en `globals.css` (`@theme`) |
| **Motion** (antes Framer Motion) | Animaciones: aparecer al hacer scroll, botones magnéticos, línea de tiempo | `ui/Aparecer.jsx`, `Trayectoria.jsx`, `CartaJugador.jsx` |
| **Three.js + React Three Fiber + Drei** | El avatar 3D | `components/avatar/` |
| **Lenis** | Scroll suave | `ui/ScrollSuave.jsx` |

**Tailwind en 30 segundos:** `md:` = "desde pantallas medianas", `hover:` = "al pasar el mouse",
`bg-verde/10` = fondo verde con 10% de opacidad, `px-5` = padding horizontal, `gap-4` = espacio entre hijos.

**React Three Fiber en 30 segundos:** en vez de `new THREE.Mesh(...)` escribes `<mesh>`. El hook `useFrame`
se ejecuta ~60 veces por segundo y ahí movemos la cabeza del avatar hacia el mouse.

**El avatar (`AvatarEstilizado.jsx`):** es un muñeco armado con figuras básicas (esferas, cápsulas, cajas).
Las partes que se mueven (cabeza, brazo, ojos) se guardan con `useRef` y se animan en `useFrame`.
El panel de código y los símbolos que flotan están en `ElementosFlotantes.jsx`.

**Opcional, modelo .glb (`AvatarGLB.jsx`):** si algún día quieres un modelo 3D realista (por ejemplo de Avaturn),
guárdalo en `public/models/` y pon su ruta en `modeloAvatar` (en `perfil.js`). Ese componente baja los brazos,
saluda y sigue el mouse moviendo los **huesos** del esqueleto con código (`apuntar()` y `girar()`).

---

## 4. El videojuego: React + JavaScript puro trabajando juntos

```
 juego/mundo.js     → DATOS: zonas, carteles, habilidades, plataformas
 juego/sprites.js   → DIBUJOS: Alejo en pixel art (arreglos de strings)
 juego/motor.js     → LÓGICA: game loop, gravedad, choques, cámara, dibujo en canvas (sin React)
 juego/Juego.jsx    → INTERFAZ (React): pantalla de inicio, carteles, marcador, botones, final
```

El motor avisa a React con **eventos** (`alCartel`, `alRecoger`, `alResultadoPenal`...) y React le da órdenes al
motor (`pausar`, `iniciarPenal`, `reiniciar`). Cada uno hace lo que mejor sabe hacer.

El **game loop** (`motor.js → bucle`) se repite ~60 veces por segundo: **actualizar** (física) → **dibujar**.

---

## 5. Docker: empaquetar todo en un contenedor

### 5.1 El Dockerfile (multi-etapa)

```
 ┌────────────┐   ┌──────────────┐   ┌──────────────────────┐
 │ 1. deps    │ → │ 2. builder   │ → │ 3. runner (FINAL)    │
 │ npm ci     │   │ npm run build│   │ nginx + carpeta /out │
 │ (node)     │   │ → crea /out  │   │ ~50 MB, sin Node     │
 └────────────┘   └──────────────┘   └──────────────────────┘
                         ↓
                 (etapa "dev": next dev con hot reload)
```

Cada `FROM` empieza una etapa nueva. La imagen final solo copia lo necesario (`COPY --from=builder /app/out ...`),
así queda pequeña y sin código fuente ni `node_modules`.

**Truco de caché:** primero se copian solo `package.json` y `package-lock.json` y se corre `npm ci`. Si no cambias
dependencias, Docker reutiliza esa capa y el build es mucho más rápido.

### 5.2 docker-compose.yml

| Servicio | Qué es | Comando | URL |
|---|---|---|---|
| `web` | Producción (Nginx) — así se ve publicado | `docker compose up --build web` | http://localhost:8080 |
| `dev` | Desarrollo con recarga automática | `docker compose --profile dev up --build` | http://localhost:3000 |

En `dev` usamos **volúmenes** (`.:/app`) para que el contenedor vea tus cambios al instante sin reconstruir.

### 5.3 Docker también publica la página

En `.github/workflows/deploy.yml`, GitHub Actions construye el proyecto **con nuestro mismo Dockerfile**
(etapa `builder`), saca la carpeta `/out` del contenedor y la publica en GitHub Pages.

---

## 6. Cómo se mezclan las tres tecnologías

```
   Escribes código                    React: componentes (.jsx)
        │                             Next.js: rutas, imágenes, fuentes, build
        ▼
   npm run build  (Next.js compila los componentes de React)
        │
        ▼
   carpeta out/  (HTML + CSS + JS estático)
        │
        ├──► Docker (Nginx) ──► http://localhost:8080
        └──► GitHub Actions (usa el Dockerfile) ──► GitHub Pages (enlace público)
```

---

## 7. Comandos del día a día

```bash
npm install                 # instalar dependencias (la primera vez)
npm run dev                 # desarrollo en http://localhost:3000 (se recarga solo al guardar)
npm run build               # compilar → carpeta out/
npm run preview             # ver la carpeta out/ como en producción

docker compose up --build web            # producción con Docker → http://localhost:8080
docker compose --profile dev up --build  # desarrollo con Docker → http://localhost:3000
docker compose down                      # apagar los contenedores
```

---

## 8. Cambios comunes (recetas)

| Quiero... | Archivo | Qué hacer |
|---|---|---|
| Cambiar un texto de "Sobre mí" | `src/data/perfil.js` | Editar `sobreMi` |
| Agregar un proyecto | `src/data/perfil.js` | Copiar un objeto del arreglo `proyectos` y cambiarlo |
| Poner mi LinkedIn | `src/data/perfil.js` | Pegar el enlace en `linkedin: ""` |
| Usar mi avatar real | `public/models/avatar.glb` + `perfil.js` | Guardar el .glb y poner `modeloAvatar: "/models/avatar.glb"` |
| Cambiar los colores | `src/app/globals.css` | Variables `--color-...` dentro de `@theme` |
| Cambiar un cartel del juego | `src/components/juego/mundo.js` | Editar el arreglo `CARTELES` |

---

## 9. Glosario rápido

- **Componente**: función que devuelve interfaz (JSX).
- **Props**: datos que entran a un componente.
- **Estado**: datos internos que, al cambiar, repintan el componente.
- **Hook**: función especial de React que empieza por `use` (`useState`, `useEffect`, `useRef`...).
- **Render**: cuando React "pinta" (o vuelve a pintar) un componente.
- **SSR / Server Component**: componente que se genera fuera del navegador.
- **Build**: convertir el código fuente en archivos optimizados para producción.
- **Imagen (Docker)**: plantilla empaquetada. **Contenedor**: una imagen ejecutándose.
- **Volumen (Docker)**: carpeta compartida entre tu PC y el contenedor.
