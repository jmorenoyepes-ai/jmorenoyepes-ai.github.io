"use client";
/**
 * ✨ ELEMENTOS FLOTANTES alrededor del avatar
 * =====================================================================
 * - Un panel de "editor de código" que flota detrás, a la izquierda.
 * - Símbolos ({ }, </>, ;) que flotan a los lados del avatar.
 * Los usan los dos avatares (el estilizado y el real .glb).
 *
 * Las "texturas" se dibujan en un <canvas> 2D normal y se convierten en
 * textura 3D con THREE.CanvasTexture.
 * =====================================================================
 */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mouseGlobal } from "./mouseGlobal";

export const VERDE = "#2ee67f";
const BLANCO = "#eef3f0";

/** Utilidad: dibuja en un canvas con la función `pintar` y lo vuelve textura */
export function useTexturaCanvas(ancho, alto, pintar) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = ancho;
    c.height = alto;
    pintar(c.getContext("2d"), ancho, alto);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Texto en un canvas transparente (para logos y símbolos) */
export function pintarTexto(texto, color, tam) {
  return (ctx, w, h) => {
    ctx.font = `700 ${tam}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
    ctx.fillStyle = color;
    ctx.fillText(texto, w / 2, h / 2);
  };
}

/** Panel de "editor de código": líneas con colores de resaltado de sintaxis */
function pintarCodigo(ctx, w, h) {
  ctx.fillStyle = "rgba(6, 20, 13, 0.92)";
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, 28);
  ctx.fill();
  ctx.strokeStyle = "rgba(46, 230, 127, 0.55)";
  ctx.lineWidth = 4;
  ctx.stroke();
  // Barra superior con 3 puntos
  ["#4b5a52", "#4b5a52", VERDE].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(34 + i * 30, 32, 9, 0, Math.PI * 2);
    ctx.fill();
  });
  // Cada línea es una lista de [texto, color]
  const lineas = [
    [["const ", "#7fd6ff"], ["api", BLANCO], [" = ", "#8aa397"], ["express", "#ffd27a"], ["();", "#8aa397"]],
    [],
    [["api", BLANCO], [".get(", "#8aa397"], ['"/proyectos"', "#ffd27a"], [", ", "#8aa397"], ["async", "#7fd6ff"]],
    [["  (req, res) => {", "#8aa397"]],
    [["  const ", "#7fd6ff"], ["datos", BLANCO], [" = ", "#8aa397"], ["await", "#7fd6ff"]],
    [["    Proyecto", VERDE], [".find();", "#8aa397"]],
    [["  res", BLANCO], [".json(", "#8aa397"], ["datos", BLANCO], [");", "#8aa397"]],
    [["});", "#8aa397"]],
  ];
  ctx.font = '600 30px "JetBrains Mono", ui-monospace, monospace';
  ctx.textBaseline = "top";
  lineas.forEach((partes, n) => {
    ctx.fillStyle = "#3b4d44";
    ctx.fillText(String(n + 1), 26, 74 + n * 42);
    let x = 70;
    partes.forEach(([txt, color]) => {
      ctx.fillStyle = color;
      ctx.fillText(txt, x, 74 + n * 42);
      x += ctx.measureText(txt).width;
    });
  });
}

// Dónde flota cada símbolo: { } arriba a la izquierda, </> a la derecha, ; abajo a la derecha
const POSICIONES = [
  [-0.85, 0.95, -0.3],
  [0.95, 0.4, -0.2],
  [0.8, -0.55, -0.1],
];
const TAMANOS = [0.32, 0.3, 0.26];

export default function ElementosFlotantes() {
  const panel = useRef();
  const simbolos = useRef();

  const texCodigo = useTexturaCanvas(640, 420, pintarCodigo);
  const texLlaves = useTexturaCanvas(128, 128, pintarTexto("{ }", VERDE, 64));
  const texEtiqueta = useTexturaCanvas(128, 128, pintarTexto("</>", "#9ff5c4", 52));
  const texPuntoComa = useTexturaCanvas(128, 128, pintarTexto(";", "#ffd27a", 80));

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const suave = 1 - Math.pow(0.001, delta);
    // Panel de código: flota y se inclina un poco con el mouse
    panel.current.position.y = 0.42 + Math.sin(t * 1.1 + 1) * 0.05;
    panel.current.rotation.y = THREE.MathUtils.lerp(panel.current.rotation.y, 0.45 + mouseGlobal.x * 0.15, suave * 0.4);
    // Los símbolos suben y bajan, cada uno a su ritmo (sin pasar por delante de la cara)
    simbolos.current.children.forEach((sprite, i) => {
      sprite.position.y = POSICIONES[i][1] + Math.sin(t * 1.2 + i * 2) * 0.06;
      sprite.material.rotation = Math.sin(t * 0.8 + i) * 0.12;
    });
  });

  return (
    <>
      {/* Panel de código flotante (detrás, a la izquierda) */}
      <mesh ref={panel} position={[-0.72, 0.42, -0.55]} rotation={[0, 0.45, 0]}>
        <planeGeometry args={[0.92, 0.6]} />
        <meshBasicMaterial map={texCodigo} transparent toneMapped={false} />
      </mesh>

      {/* Símbolos flotantes (sprites: siempre miran a la cámara) */}
      <group ref={simbolos}>
        {[texLlaves, texEtiqueta, texPuntoComa].map((tex, i) => (
          <sprite key={i} position={POSICIONES[i]} scale={[TAMANOS[i], TAMANOS[i], 1]}>
            <spriteMaterial map={tex} transparent toneMapped={false} />
          </sprite>
        ))}
      </group>
    </>
  );
}
