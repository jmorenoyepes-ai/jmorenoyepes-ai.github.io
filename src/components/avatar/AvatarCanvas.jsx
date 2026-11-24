"use client";
/**
 * 🧍 ESCENA 3D DEL AVATAR
 * =====================================================================
 * Usamos React Three Fiber (R3F): una forma de escribir Three.js con
 * componentes de React. En vez de:
 *     const malla = new THREE.Mesh(new THREE.SphereGeometry(1), material)
 * escribimos:
 *     <mesh><sphereGeometry args={[1]} /><meshStandardMaterial /></mesh>
 *
 * <Canvas> crea el "lienzo" 3D (escena + cámara + renderizador).
 * Dentro van luces, objetos y efectos.
 * =====================================================================
 */
import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import AvatarEstilizado from "./AvatarEstilizado";
import AvatarGLB from "./AvatarGLB";
import { mouseGlobal } from "./mouseGlobal";
import { perfil } from "@/data/perfil";
import { ruta } from "@/lib/ruta";

export default function AvatarCanvas() {
  // Guardamos la posición del mouse en TODA la ventana (no solo sobre el canvas),
  // así el avatar te mira aunque estés leyendo el texto de la izquierda.
  useEffect(() => {
    const mover = (e) => {
      mouseGlobal.x = (e.clientX / window.innerWidth) * 2 - 1; // -1 (izq) a 1 (der)
      mouseGlobal.y = -((e.clientY / window.innerHeight) * 2 - 1); // -1 (abajo) a 1 (arriba)
    };
    window.addEventListener("pointermove", mover);
    return () => window.removeEventListener("pointermove", mover);
  }, []);

  return (
    <Canvas
      camera={{ position: [0, 0.12, 5.4], fov: 32 }}
      dpr={[1, 2]} // nitidez: 1x en pantallas normales, 2x en pantallas retina
      gl={{ antialias: true, alpha: true }} // alpha: fondo transparente
      className="!absolute inset-0"
    >
      {/* Luces: ambiente suave + una principal + una verde por detrás (contraluz) */}
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} />
      <pointLight position={[-3, 2, -3]} intensity={25} color="#2ee67f" />
      <pointLight position={[3, 1, -2]} intensity={12} color="#9ff5c4" />

      {/* Suspense muestra "nada" mientras carga el modelo .glb (si existe) */}
      <Suspense fallback={null}>
        {perfil.modeloAvatar ? <AvatarGLB url={ruta(perfil.modeloAvatar)} /> : <AvatarEstilizado />}
      </Suspense>

      {/* Sombra suave en el piso (solo el avatar estilizado tiene piso visible) */}
      {!perfil.modeloAvatar && <ContactShadows position={[0, -1.25, 0]} opacity={0.6} scale={5} blur={2.5} far={2} color="#000" />}
    </Canvas>
  );
}
