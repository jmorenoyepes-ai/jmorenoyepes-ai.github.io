"use client";
/**
 * 🧑 AVATAR REAL (.glb exportado de Avaturn)
 * =====================================================================
 * - useGLTF carga el archivo 3D (formato glTF binario = .glb).
 * - useAnimations reproduce las animaciones que traiga el archivo (por ejemplo
 *   un saludo "wave" de Mixamo).
 * - Buscamos el hueso de la cabeza (Head) y del cuello (Neck) del esqueleto
 *   para girarlos hacia el mouse en cada frame.
 * =====================================================================
 */
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useAnimations, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { mouseGlobal } from "./mouseGlobal";

export default function AvatarGLB({ url }) {
  const grupo = useRef();
  const { scene, animations } = useGLTF(url);
  const { actions, names } = useAnimations(animations, grupo);

  // Buscamos los huesos una sola vez (useMemo guarda el resultado)
  const huesos = useMemo(() => {
    let cabeza = null;
    let cuello = null;
    scene.traverse((obj) => {
      if (!obj.isBone) return;
      if (!cabeza && /head$/i.test(obj.name)) cabeza = obj;
      if (!cuello && /neck$/i.test(obj.name)) cuello = obj;
    });
    return { cabeza, cuello };
  }, [scene]);

  const nombreSaludo = names.find((n) => /wave|salud|hello/i.test(n));
  const nombreReposo = names.find((n) => /idle|reposo|breath/i.test(n));

  // Al aparecer: saludar una vez y luego quedar en reposo
  useEffect(() => {
    const reposo = nombreReposo && actions[nombreReposo];
    reposo?.reset().fadeIn(0.5).play();
    saludar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actions]);

  function saludar() {
    const accion = nombreSaludo && actions[nombreSaludo];
    if (!accion) return;
    accion.reset().setLoop(THREE.LoopOnce, 1);
    accion.clampWhenFinished = false;
    accion.fadeIn(0.3).play();
  }

  useFrame((_, delta) => {
    const k = 1 - Math.pow(0.001, delta);
    const { cabeza, cuello } = huesos;
    // Repartimos el giro entre cuello y cabeza para que se vea natural
    if (cuello) {
      cuello.rotation.y = THREE.MathUtils.lerp(cuello.rotation.y, mouseGlobal.x * 0.3, k);
      cuello.rotation.x = THREE.MathUtils.lerp(cuello.rotation.x, -mouseGlobal.y * 0.12, k);
    }
    if (cabeza) {
      cabeza.rotation.y = THREE.MathUtils.lerp(cabeza.rotation.y, mouseGlobal.x * 0.4, k);
      cabeza.rotation.x = THREE.MathUtils.lerp(cabeza.rotation.x, -mouseGlobal.y * 0.2, k);
    }
  });

  return (
    <group
      ref={grupo}
      position={[0, -1.25, 0]}
      onClick={(e) => {
        e.stopPropagation();
        saludar();
      }}
    >
      <primitive object={scene} />
    </group>
  );
}
