"use client";
/**
 * 🧑 AVATAR REAL (.glb exportado de Avaturn) animado CON CÓDIGO
 * =====================================================================
 * El archivo de Avaturn trae el modelo y su "esqueleto" (52 huesos: Hips,
 * Spine, Neck, Head, LeftArm, RightForeArm...), pero NO trae animaciones.
 * Así que lo animamos nosotros moviendo los huesos en cada frame:
 *
 *  - Brazos: Avaturn entrega el avatar con los brazos abiertos (pose "T").
 *    Para bajarlos usamos la función `apuntar()`: le decimos a un hueso
 *    "apunta en esta dirección" y calculamos la rotación necesaria.
 *  - Saludo: el brazo derecho sube y el antebrazo se mueve de lado a lado.
 *  - Cabeza y cuello: giran hacia el mouse.
 *  - Respiración: la columna se inclina un poquito, como respirando.
 *
 * Conceptos de Three.js que se usan:
 *  - Vector3: una dirección o posición (x, y, z).
 *  - Quaternion: una forma de guardar rotaciones sin errores raros.
 *  - setFromUnitVectors(a, b): la rotación que lleva la dirección a hasta b.
 * =====================================================================
 */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { mouseGlobal } from "./mouseGlobal";
import ElementosFlotantes from "./ElementosFlotantes";

// Objetos reutilizables (crear objetos nuevos en cada frame es lento)
const v1 = new THREE.Vector3();
const v2 = new THREE.Vector3();
const dir = new THREE.Vector3();
const qDelta = new THREE.Quaternion();
const qMundo = new THREE.Quaternion();
const qPadre = new THREE.Quaternion();
const qRaiz = new THREE.Quaternion();
const qGiro = new THREE.Quaternion();
const euler = new THREE.Euler();

/**
 * Gira `hueso` para que la línea hueso → hijo apunte hacia `objetivo`.
 * `objetivo` está en el espacio del avatar (x = su izquierda, y = arriba, z = al frente).
 */
function apuntar(hueso, hijo, objetivo, raiz) {
  hueso.quaternion.copy(hueso.userData.reposo); // partimos siempre de la pose original
  hueso.updateWorldMatrix(true, true);
  hueso.getWorldPosition(v1);
  hijo.getWorldPosition(v2);
  const actual = v2.sub(v1).normalize(); // hacia dónde apunta ahora

  raiz.getWorldQuaternion(qRaiz);
  dir.copy(objetivo).normalize().applyQuaternion(qRaiz); // objetivo en coordenadas del mundo

  qDelta.setFromUnitVectors(actual, dir); // rotación que falta (en el mundo)
  hueso.getWorldQuaternion(qMundo).premultiply(qDelta); // nueva rotación en el mundo
  hueso.parent.getWorldQuaternion(qPadre);
  hueso.quaternion.copy(qPadre.invert().multiply(qMundo)); // la pasamos a rotación local
}

/** Aplica un giro pequeño (en radianes) sobre la pose original de un hueso */
function girar(hueso, x, y, z) {
  qGiro.setFromEuler(euler.set(x, y, z));
  hueso.quaternion.copy(hueso.userData.reposo).multiply(qGiro);
}

// Direcciones de los brazos (en el espacio del avatar)
const BRAZO_IZQ_ABAJO = new THREE.Vector3(0.2, -1, 0.02);
const ANTEBRAZO_IZQ_ABAJO = new THREE.Vector3(0.08, -1, 0.3);
const BRAZO_DER_ABAJO = new THREE.Vector3(-0.2, -1, 0.02);
const ANTEBRAZO_DER_ABAJO = new THREE.Vector3(-0.08, -1, 0.3);
const BRAZO_DER_ARRIBA = new THREE.Vector3(-0.8, -0.05, 0.45);
const tmpBrazo = new THREE.Vector3();
const tmpAntebrazo = new THREE.Vector3();

export default function AvatarGLB({ url }) {
  const raiz = useRef();
  const { scene } = useGLTF(url);
  // Hasta qué segundo debe saludar (empieza saludando al cargar)
  const saludarHasta = useRef(null); // null = todavía no ha aparecido
  const pedirSaludo = useRef(false);
  const fuerzaSaludo = useRef(0); // 0 = brazo abajo, 1 = brazo arriba saludando

  // Buscamos los huesos una sola vez y guardamos su rotación original
  const h = useMemo(() => {
    const huesos = {};
    scene.traverse((obj) => {
      if (obj.isBone) {
        huesos[obj.name] = obj;
        obj.userData.reposo = obj.quaternion.clone();
      }
      if (obj.isMesh) {
        obj.frustumCulled = false; // evita que desaparezca al moverse
      }
    });
    return huesos;
  }, [scene]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const suave = 1 - Math.pow(0.001, delta);

    // Todo el cuerpo: flota suave y gira un poco hacia el mouse
    raiz.current.position.y = -1.86 + Math.sin(t * 1.3) * 0.02;
    raiz.current.rotation.y = THREE.MathUtils.lerp(raiz.current.rotation.y, mouseGlobal.x * 0.3, suave * 0.5);

    // Respirar: la columna se inclina un poquito
    const respiro = Math.sin(t * 2.2) * 0.02;
    if (h.Spine1) girar(h.Spine1, respiro, 0, 0);

    // Cuello y cabeza miran al mouse (repartimos el giro para que se vea natural)
    if (h.Neck) {
      const y = THREE.MathUtils.lerp(h.Neck.userData.y ?? 0, mouseGlobal.x * 0.25, suave);
      const x = THREE.MathUtils.lerp(h.Neck.userData.x ?? 0, -mouseGlobal.y * 0.12, suave);
      h.Neck.userData.y = y;
      h.Neck.userData.x = x;
      girar(h.Neck, x, y, 0);
      if (h.Head) girar(h.Head, x * 1.2, y * 1.4, 0);
    }

    // ¿Saludar? (al cargar o al hacer clic)
    // El primer frame en que aparece el modelo: saluda
    if (saludarHasta.current === null) saludarHasta.current = t + 2.8;
    if (pedirSaludo.current) {
      saludarHasta.current = t + 2.6;
      pedirSaludo.current = false;
    }
    const saludando = t < saludarHasta.current;
    fuerzaSaludo.current = THREE.MathUtils.lerp(fuerzaSaludo.current, saludando ? 1 : 0, suave * 0.6);
    const f = fuerzaSaludo.current;

    // Brazo izquierdo: abajo, relajado, con un balanceo mínimo
    if (h.LeftArm && h.LeftForeArm && h.LeftHand) {
      tmpBrazo.copy(BRAZO_IZQ_ABAJO);
      tmpBrazo.z += Math.sin(t * 2.2) * 0.03;
      apuntar(h.LeftArm, h.LeftForeArm, tmpBrazo, raiz.current);
      apuntar(h.LeftForeArm, h.LeftHand, ANTEBRAZO_IZQ_ABAJO, raiz.current);
    }

    // Brazo derecho: mezcla entre "abajo" y "saludando" según la fuerza f
    if (h.RightArm && h.RightForeArm && h.RightHand) {
      tmpBrazo.copy(BRAZO_DER_ABAJO).lerp(BRAZO_DER_ARRIBA, f);
      apuntar(h.RightArm, h.RightForeArm, tmpBrazo, raiz.current);
      // El antebrazo apunta hacia arriba y se mueve de lado a lado (la "mano que saluda")
      tmpAntebrazo.set(0.05 + Math.sin(t * 10) * 0.4, 1, 0.2);
      tmpAntebrazo.lerp(ANTEBRAZO_DER_ABAJO, 1 - f);
      apuntar(h.RightForeArm, h.RightHand, tmpAntebrazo, raiz.current);
    }
  });

  return (
    <>
      <ElementosFlotantes />
      <group
        ref={raiz}
        position={[0, -1.86, 0]}
        scale={1.7}
        onClick={(e) => {
          e.stopPropagation();
          pedirSaludo.current = true;
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "auto")}
      >
        <primitive object={scene} />
      </group>
    </>
  );
}
