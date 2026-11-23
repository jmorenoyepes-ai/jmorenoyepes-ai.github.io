# =====================================================================
# 🐳 DOCKERFILE MULTI-ETAPA (multi-stage build)
# =====================================================================
# Tiene 3 "etapas". Cada FROM empieza una imagen nueva, y solo la última
# es la imagen final. Así la imagen final es pequeñita (solo Nginx + HTML),
# sin Node ni node_modules, que pesan cientos de MB.
#
#   1) deps     → instala las dependencias de npm
#   2) builder  → compila el proyecto con "next build" → genera la carpeta /out
#   3) runner   → Nginx sirve los archivos de /out en el puerto 80
#
# También hay una etapa "dev" que usa docker-compose para desarrollar
# con recarga en caliente (hot reload).
# =====================================================================

# ---------- Etapa base: Node 24 (LTS) en Alpine (Linux muy liviano) ----------
FROM node:24-alpine AS base
WORKDIR /app

# ---------- Etapa 1: dependencias ----------
FROM base AS deps
# Copiamos SOLO los package*.json primero. Docker guarda en caché cada capa:
# si no cambias las dependencias, no vuelve a correr npm ci (¡builds más rápidos!).
COPY package.json package-lock.json ./
RUN npm ci

# ---------- Etapa dev: para desarrollar dentro de Docker ----------
FROM base AS dev
COPY --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 3000
# --webpack + polling: en Windows los cambios de archivos montados en Docker
# no siempre se detectan; el "polling" revisa los archivos cada cierto tiempo.
ENV WATCHPACK_POLLING=true
CMD ["npx", "next", "dev", "--webpack", "-H", "0.0.0.0"]

# ---------- Etapa 2: compilación ----------
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# ARG = variable que solo existe mientras se construye la imagen.
# Se la pasamos desde docker-compose.yml (o con --build-arg).
ARG NEXT_PUBLIC_WEB3FORMS_KEY=""
ARG NEXT_PUBLIC_BASE_PATH=""
ENV NEXT_PUBLIC_WEB3FORMS_KEY=$NEXT_PUBLIC_WEB3FORMS_KEY \
    NEXT_PUBLIC_BASE_PATH=$NEXT_PUBLIC_BASE_PATH \
    NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ---------- Etapa 3: imagen final con Nginx ----------
FROM nginx:1.29-alpine AS runner
# Nuestra configuración de Nginx (rutas, caché, página 404)
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Copiamos SOLO el resultado del build. Nada de Node aquí.
COPY --from=builder /app/out /usr/share/nginx/html
EXPOSE 80
# Nginx ya trae su propio CMD para arrancar, no hace falta escribirlo.
