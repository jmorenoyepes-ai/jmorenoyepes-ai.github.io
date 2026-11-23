# alejo. — Portafolio

Portafolio personal de **Juan Alejandro Moreno Yepes (Alejo)**, desarrollador de software con enfoque en backend.
Medellín, Colombia.

**Hecho con:** React 19 · Next.js 16 · Docker · Tailwind CSS · Motion · React Three Fiber

## ✨ Qué tiene

- 🧍 **Avatar 3D** que saluda y sigue el mouse
- 🃏 **Carta de jugador** con mis habilidades (efecto 3D al mover el mouse)
- 🎮 **Modo carrera**: un mini juego en pixel art que recorre mi historia (de Sabanalarga al estadio), con un penal al final
- ✉️ Formulario de contacto funcional (Web3Forms)
- 🐳 Docker para desarrollo y producción (Nginx), y publicación automática en GitHub Pages

## 🚀 Cómo correrlo

```bash
# Opción 1: con Node.js
npm install
npm run dev                      # http://localhost:3000

# Opción 2: con Docker (producción)
docker compose up --build web    # http://localhost:8080

# Opción 3: con Docker (desarrollo con hot reload)
docker compose --profile dev up --build   # http://localhost:3000
```

Para que el formulario envíe correos, copia `.env.example` como `.env.local` y pon tu clave de Web3Forms.

## 📘 ¿Cómo funciona?

Lee [GUIA-APRENDIZAJE.md](GUIA-APRENDIZAJE.md): explica React, Next.js y Docker con ejemplos de este mismo código.
