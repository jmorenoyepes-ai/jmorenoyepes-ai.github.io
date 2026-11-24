"use client";
/**
 * 🧑‍💻 AVATAR ESTILIZADO DE ALEJO — versión desarrollador (hecho 100% con código)
 * =====================================================================
 * Un muñeco 3D armado con figuras básicas (esferas, cápsulas, cajas):
 * pelo oscuro corto a los lados y con volumen arriba, hoodie oscuro con el logo </>, audífonos al cuello,
 * jean oscuro y tenis. A su lado flota un panel con código y unos símbolos
 * ({ }, </>, ;) que giran a su alrededor.
 *
 * Cómo funciona la animación:
 *  - useRef guarda referencias a partes del cuerpo (cabeza, brazo, ojos...).
 *  - useFrame es un hook de R3F que se ejecuta en CADA FRAME (~60 veces/seg).
 *    Ahí movemos las partes poco a poco usando "lerp" (interpolación lineal):
 *        valor = valor + (objetivo - valor) * 0.1
 *    → el valor se acerca al objetivo suavemente, sin saltos.
 *
 * Las "texturas" (logo, código, símbolos) se dibujan en un <canvas> 2D normal
 * y se convierten en textura 3D con THREE.CanvasTexture.
 *
 * Este avatar se reemplaza por tu modelo real (.glb) cuando lo tengas
 * (ver `modeloAvatar` en src/data/perfil.js).
 * =====================================================================
 */
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { mouseGlobal } from "./mouseGlobal";
import ElementosFlotantes, { VERDE, pintarTexto, useTexturaCanvas } from "./ElementosFlotantes";

// Colores del avatar
const PIEL = "#dba684";
const PIEL_SOMBRA = "#c98f6c";
const PELO = "#17110e";
const PELO_RAPADO = "#2b221d"; // los lados cortos se ven un poco más claros

// Mechones del frente: [x, y, z, inclinación, giro, tamaño]
const MECHONES = [
  [-0.14, 0.47, 0.13, -0.35, 0.35, 0.075],
  [-0.06, 0.5, 0.16, -0.45, 0.12, 0.08],
  [0.04, 0.505, 0.165, -0.45, -0.1, 0.08],
  [0.13, 0.48, 0.13, -0.35, -0.35, 0.075],
  [-0.1, 0.45, 0.2, -0.2, 0.25, 0.06],
  [0.02, 0.465, 0.215, -0.2, -0.05, 0.062],
  [0.0, 0.53, 0.06, -0.6, 0, 0.085],
];
const HOODIE = "#1c2a23";
const HOODIE_OSCURO = "#14201a";
const JEAN = "#1d2b3a";
const BLANCO = "#eef3f0";

export default function AvatarEstilizado() {
  const raiz = useRef();
  const torso = useRef();
  const cabeza = useRef();
  const ojos = useRef();
  const brazoSaludo = useRef();
  const antebrazoSaludo = useRef();
  const brazoOtro = useRef();
  const anillo = useRef();
  // Hasta qué segundo debe estar saludando (empieza saludando al cargar)
  const saludarHasta = useRef(2.8);
  // Cuando haces clic levantamos esta "bandera"; el próximo frame la lee y saluda
  const pedirSaludo = useRef(false);
  const proximoParpadeo = useRef(2);

  const texLogo = useTexturaCanvas(256, 128, pintarTexto("</>", VERDE, 84));

  // Se ejecuta en cada frame. state.clock.elapsedTime = segundos desde que empezó.
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const suave = 1 - Math.pow(0.001, delta); // lerp independiente de los FPS

    // Entrada: crece desde 0.6 a 1
    const s = THREE.MathUtils.lerp(raiz.current.scale.x, 1, suave * 0.6);
    raiz.current.scale.setScalar(s);

    // Flotar suavemente y girar el cuerpo un poco hacia el mouse
    raiz.current.position.y = Math.sin(t * 1.3) * 0.03;
    raiz.current.rotation.y = THREE.MathUtils.lerp(raiz.current.rotation.y, mouseGlobal.x * 0.35, suave * 0.5);

    // Respirar
    torso.current.scale.y = 1 + Math.sin(t * 2.2) * 0.015;

    // Cabeza: mira hacia el mouse
    cabeza.current.rotation.y = THREE.MathUtils.lerp(cabeza.current.rotation.y, mouseGlobal.x * 0.5, suave);
    cabeza.current.rotation.x = THREE.MathUtils.lerp(cabeza.current.rotation.x, -mouseGlobal.y * 0.3, suave);

    // Parpadeo cada ~3-5 segundos
    if (t > proximoParpadeo.current) {
      ojos.current.scale.y = 0.1;
      if (t > proximoParpadeo.current + 0.12) {
        ojos.current.scale.y = 1;
        proximoParpadeo.current = t + 3 + Math.random() * 2;
      }
    }

    if (pedirSaludo.current) {
      saludarHasta.current = t + 2.4;
      pedirSaludo.current = false;
    }

    // Saludo: sube el brazo y mueve la mano de lado a lado
    const saludando = t < saludarHasta.current;
    const objetivoBrazo = saludando ? 2.65 : 0.14;
    brazoSaludo.current.rotation.z = THREE.MathUtils.lerp(brazoSaludo.current.rotation.z, objetivoBrazo, suave * 0.8);
    antebrazoSaludo.current.rotation.z = saludando ? Math.sin(t * 11) * 0.45 : antebrazoSaludo.current.rotation.z * 0.9;
    // El otro brazo se balancea un poquito
    brazoOtro.current.rotation.z = -0.14 + Math.sin(t * 2.2) * 0.03;

    // El anillo de la plataforma gira despacio
    anillo.current.rotation.z = -t * 0.3;
  });

  const saludar = (e) => {
    e.stopPropagation();
    pedirSaludo.current = true;
  };

  return (
    <>
      <ElementosFlotantes />

      <group
        ref={raiz}
        scale={0.6}
        onClick={saludar}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "auto")}
      >
        {/* ---------- Plataforma tecnológica ---------- */}
        <mesh position={[0, -1.27, 0]}>
          <cylinderGeometry args={[0.95, 1, 0.05, 48]} />
          <meshStandardMaterial color="#0b1a13" roughness={0.6} metalness={0.4} />
        </mesh>
        <mesh ref={anillo} position={[0, -1.24, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          {/* Anillo "punteado": un arco de 3/4 de círculo que gira */}
          <ringGeometry args={[0.8, 0.83, 64, 1, 0, Math.PI * 1.5]} />
          <meshBasicMaterial color={VERDE} transparent opacity={0.8} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -1.243, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.6, 0.61, 64]} />
          <meshBasicMaterial color="#9ff5c4" transparent opacity={0.35} />
        </mesh>

        {/* ---------- Piernas: tenis + jean ---------- */}
        {[-1, 1].map((lado) => (
          <group key={lado} position={[lado * 0.13, 0, 0]}>
            {/* Tenis blanco con suela gris */}
            <RoundedBox args={[0.17, 0.11, 0.31]} radius={0.045} position={[0, -1.18, 0.04]}>
              <meshStandardMaterial color={BLANCO} />
            </RoundedBox>
            <mesh position={[0, -1.225, 0.04]}>
              <boxGeometry args={[0.172, 0.025, 0.31]} />
              <meshStandardMaterial color="#9aa8a1" />
            </mesh>
            {/* Pierna del jean */}
            <mesh position={[0, -0.86, 0]}>
              <capsuleGeometry args={[0.085, 0.5, 6, 12]} />
              <meshStandardMaterial color={JEAN} roughness={0.85} />
            </mesh>
          </group>
        ))}

        {/* ---------- Cadera (jean) ---------- */}
        <RoundedBox args={[0.5, 0.24, 0.3]} radius={0.08} position={[0, -0.52, 0]}>
          <meshStandardMaterial color={JEAN} roughness={0.85} />
        </RoundedBox>

        {/* ---------- Torso con hoodie ---------- */}
        <group ref={torso} position={[0, -0.06, 0]}>
          <RoundedBox args={[0.6, 0.68, 0.34]} radius={0.14} smoothness={6}>
            <meshStandardMaterial color={HOODIE} roughness={0.9} />
          </RoundedBox>
          {/* Resorte inferior del hoodie */}
          <RoundedBox args={[0.58, 0.07, 0.33]} radius={0.03} position={[0, -0.33, 0]}>
            <meshStandardMaterial color={HOODIE_OSCURO} roughness={0.9} />
          </RoundedBox>
          {/* Bolsillo canguro */}
          <RoundedBox args={[0.34, 0.14, 0.02]} radius={0.01} position={[0, -0.2, 0.17]}>
            <meshStandardMaterial color={HOODIE_OSCURO} roughness={0.9} />
          </RoundedBox>
          {/* Logo </> en el pecho */}
          <mesh position={[0, 0.07, 0.172]}>
            <planeGeometry args={[0.26, 0.13]} />
            <meshBasicMaterial map={texLogo} transparent toneMapped={false} />
          </mesh>
          {/* Cordones del hoodie */}
          {[-1, 1].map((lado) => (
            <mesh key={lado} position={[lado * 0.06, 0.2, 0.172]}>
              <capsuleGeometry args={[0.008, 0.12, 4, 6]} />
              <meshStandardMaterial color="#cfd8d3" />
            </mesh>
          ))}
          {/* Capucha recogida detrás del cuello */}
          <mesh position={[0, 0.3, -0.08]} rotation={[Math.PI / 2 + 0.3, 0, 0]}>
            <torusGeometry args={[0.15, 0.06, 10, 24]} />
            <meshStandardMaterial color={HOODIE_OSCURO} roughness={0.9} />
          </mesh>
        </group>

        {/* ---------- Cuello ---------- */}
        <mesh position={[0, 0.32, 0]}>
          <cylinderGeometry args={[0.07, 0.08, 0.14, 16]} />
          <meshStandardMaterial color={PIEL} />
        </mesh>

        {/* ---------- Audífonos alrededor del cuello ---------- */}
        <group position={[0, 0.27, 0.02]}>
          <mesh rotation={[Math.PI / 2 - 0.25, 0, 0]}>
            <torusGeometry args={[0.13, 0.017, 8, 32, Math.PI]} />
            <meshStandardMaterial color="#0c0f0e" metalness={0.5} roughness={0.4} />
          </mesh>
          {[-1, 1].map((lado) => (
            <mesh key={lado} position={[lado * 0.135, 0, 0.02]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.055, 0.055, 0.04, 20]} />
              <meshStandardMaterial color="#0c0f0e" metalness={0.5} roughness={0.4} emissive={VERDE} emissiveIntensity={0.08} />
            </mesh>
          ))}
        </group>

        {/* ---------- Cabeza (gira hacia el mouse) ---------- */}
        <group ref={cabeza} position={[0, 0.36, 0]}>
          {/* Cara: un poco ovalada (más alta que ancha) */}
          <mesh position={[0, 0.27, 0]} scale={[0.95, 1.15, 1]}>
            <sphereGeometry args={[0.27, 32, 32]} />
            <meshStandardMaterial color={PIEL} roughness={0.6} />
          </mesh>

          {/* ---- Pelo: corto a los lados (degradado) y con volumen arriba ---- */}
          {/* Lados y nuca rapados: una capa delgada de color más claro */}
          <mesh position={[0, 0.3, -0.02]} rotation={[-0.45, 0, 0]} scale={[0.97, 1.13, 1.02]}>
            <sphereGeometry args={[0.274, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            <meshStandardMaterial color={PELO_RAPADO} roughness={1} side={THREE.DoubleSide} />
          </mesh>
          {/* Volumen de arriba: un óvalo aplanado */}
          <mesh position={[0, 0.475, 0.0]} scale={[0.92, 0.44, 1.02]}>
            <sphereGeometry args={[0.25, 32, 16]} />
            <meshStandardMaterial color={PELO} roughness={0.85} />
          </mesh>
          {/* Mechones al frente, peinados hacia arriba y un poco hacia adelante */}
          {MECHONES.map(([x, y, z, rx, rz, r], i) => (
            <mesh key={i} position={[x, y, z]} rotation={[rx, 0, rz]} scale={[1.15, 0.6, 1.3]}>
              <sphereGeometry args={[r, 14, 10]} />
              <meshStandardMaterial color={PELO} roughness={0.85} />
            </mesh>
          ))}

          {/* Orejas */}
          {[-1, 1].map((lado) => (
            <mesh key={lado} position={[lado * 0.255, 0.26, 0]} scale={[0.6, 1, 0.8]}>
              <sphereGeometry args={[0.055, 12, 12]} />
              <meshStandardMaterial color={PIEL} />
            </mesh>
          ))}
          {/* Ojos almendrados (se escalan en Y para parpadear) */}
          <group ref={ojos} position={[0, 0.29, 0.243]}>
            {[-1, 1].map((lado) => (
              <group key={lado} position={[lado * 0.088, 0, 0]}>
                <mesh scale={[1.2, 0.85, 0.7]}>
                  <sphereGeometry args={[0.03, 16, 16]} />
                  <meshStandardMaterial color="#120c09" roughness={0.2} />
                </mesh>
                <mesh position={[0.01, 0.009, 0.02]}>
                  <sphereGeometry args={[0.008, 8, 8]} />
                  <meshBasicMaterial color="white" />
                </mesh>
              </group>
            ))}
          </group>
          {/* Cejas gruesas y rectas */}
          {[-1, 1].map((lado) => (
            <mesh key={lado} position={[lado * 0.09, 0.355, 0.252]} rotation={[0.15, lado * 0.15, lado * -0.06]}>
              <boxGeometry args={[0.1, 0.028, 0.02]} />
              <meshStandardMaterial color={PELO} />
            </mesh>
          ))}
          {/* Nariz */}
          <mesh position={[0, 0.225, 0.272]} scale={[0.9, 1.15, 1]}>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshStandardMaterial color={PIEL_SOMBRA} />
          </mesh>
          {/* Sonrisa leve, con la boca cerrada */}
          <mesh position={[0, 0.162, 0.258]} rotation={[0.25, 0, Math.PI * 1.2]}>
            <torusGeometry args={[0.042, 0.008, 8, 20, Math.PI * 0.6]} />
            <meshStandardMaterial color="#7a3d2c" />
          </mesh>
        </group>

        {/* ---------- Brazo que saluda (lado derecho de la pantalla) ---------- */}
        <group ref={brazoSaludo} position={[0.35, 0.16, 0]} rotation={[0, 0, 0.14]}>
          <Brazo refAntebrazo={antebrazoSaludo} />
        </group>
        {/* ---------- Otro brazo ---------- */}
        <group ref={brazoOtro} position={[-0.35, 0.16, 0]} rotation={[0, 0, -0.14]}>
          <Brazo />
        </group>
      </group>
    </>
  );
}

/** Un brazo con manga larga de hoodie: brazo + antebrazo (manga) + puño + mano */
function Brazo({ refAntebrazo }) {
  return (
    <>
      <mesh position={[0, -0.1, 0]}>
        <capsuleGeometry args={[0.088, 0.14, 6, 12]} />
        <meshStandardMaterial color={HOODIE} roughness={0.9} />
      </mesh>
      {/* El "codo": un grupo con su propio pivote para mover el antebrazo */}
      <group ref={refAntebrazo} position={[0, -0.25, 0]}>
        <mesh position={[0, -0.1, 0]}>
          <capsuleGeometry args={[0.075, 0.14, 6, 12]} />
          <meshStandardMaterial color={HOODIE} roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.21, 0]}>
          <cylinderGeometry args={[0.068, 0.068, 0.05, 16]} />
          <meshStandardMaterial color={HOODIE_OSCURO} roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.28, 0]}>
          <sphereGeometry args={[0.066, 16, 16]} />
          <meshStandardMaterial color={PIEL} />
        </mesh>
      </group>
    </>
  );
}
